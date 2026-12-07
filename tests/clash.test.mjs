import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {readCatalog} from '../tools/catalog.mjs';
import {tecnicaChocable, actividadControlHostil, conjuroChocable} from '../scripts/verbe-clash.js';
import {MockActor,MockItem,resetEnvironment} from './helpers/foundry.mjs';
import * as V from '../scripts/verbe.js';
const D=readCatalog();
beforeEach(()=>{resetEnvironment();game.users.get('player').active=false;V.usarDatos(D,'activo');});
function agregar(a,id){const t=D.tecnicas.find(t=>t.id===id),i=new MockItem(V.datosItem(a,t),a);a.items.push(i);return i;}
const actor=()=>new MockActor(11,{valor:100,nats:['fuego','agua','viento'],principal:'forma',rangos:{forma:3}});
function ponerSenuelo(a) {
  const scene={id:'scene-test',grid:{distance:5},updateEmbeddedDocuments:async(_type,updates)=>{
    for(const u of updates){const token=canvas.tokens.placeables.find(t=>t.id===u._id);if(!token)continue;
      Object.assign(token.document,{x:u.x,y:u.y});token.center={x:u.x+50,y:u.y+50};}
    return updates;
  }};
  const token={id:'pj-token',name:a.name,actor:a,center:{x:50,y:50},document:{id:'pj-token',parent:scene,x:0,y:0,width:1,height:1}};
  const propActor={type:'npc',hasPlayerOwner:false,system:{attributes:{hp:{value:12}}}};
  const prop={id:'decoy-token',name:'Poste de madera',actor:propActor,center:{x:150,y:50},
    document:{id:'decoy-token',parent:scene,x:100,y:0,width:1,height:1,getFlag:(_m,k)=>k==='senueloSustitucion'}};
  globalThis.canvas={scene,grid:{size:100},tokens:{placeables:[token,prop]},templates:{placeables:[]}};
  a.getActiveTokens=()=>[token];
  return {token,prop,scene};
}
function flujo(a,b,id='fuego-aliento') {const item=agregar(a,id);return {actor:a,item,activity:Object.values(item.system.activities)[0],targets:new Set([{actor:b,name:b.name}])};}
test('marcar una hoja despierta basta; curación, utilidad y actores dormidos no son choques',async()=>{
  const a=actor(),b=actor();const wf=flujo(a,b);assert.equal(tecnicaChocable(wf.item,wf.activity),true);
  assert.equal(tecnicaChocable(agregar(b,'forma-andar')),false);assert.equal(tecnicaChocable(agregar(b,'pulso-cerrar')),false);
  V.estado(b).despierto=false;let preguntas=0;foundry.applications.api.DialogV2.wait=async()=>{preguntas++;return 'recibir';};
  await V._prueba.choqueAutomatico(wf);assert.equal(preguntas,0);
});
test('la contratécnica paga sin usar reacción ni la cuota de acciones ordinarias',async()=>{
  const a=actor();agregar(a,'fuego-aliento');game.combat={started:true,id:'combate'};
  Object.assign(V.estado(a),{reaccionUsada:true,turnoTecnicas:{combate:'combate',usos:2,altas:1}});
  assert.ok(V._prueba.opcionesChoque(a).length);const antes=V.estado(a).valor;
  const r=await V._prueba.pagarContraTecnica(a,'fuego-aliento',1);assert.ok(r);assert.equal(V.estado(a).valor,antes-r.costo);
  assert.equal(V.estado(a).reaccionUsada,true);assert.equal(V.estado(a).turnoTecnicas.usos,2);
});
test('el choque se ofrece aunque la reacción Verbe ya esté gastada',async()=>{
  const atacante=actor(),defensor=actor();agregar(defensor,'fuego-aliento');
  V.estado(defensor).reaccionUsada=true;
  const wf=flujo(atacante,defensor);
  let preguntas=0;
  foundry.applications.api.DialogV2.wait=async cfg=>{preguntas++;return cfg.window.title.includes('Choque de técnicas')?'fuego-aliento|1':'recibir';};
  await V._prueba.choqueAutomatico(wf);
  assert.equal(preguntas,1);
  assert.equal(V.estado(defensor).reaccionUsada,true);
  assert.equal(V.estado(defensor).valor,99);
});
test('se ofrece una sola vez por workflow aunque varios hooks coincidan y el empate protege solo al defensor',async()=>{
  const a=actor(),b=actor(),c=actor();agregar(b,'fuego-aliento');const wf=flujo(a,b);wf.targets.add({actor:c});
  let preguntas=0;foundry.applications.api.DialogV2.wait=async cfg=>{preguntas++;return cfg.window.title.includes(b.name)&&preguntas===1?'fuego-aliento|1':'recibir';};
  await Promise.all([V._prueba.choqueAutomatico(wf),V._prueba.choqueAutomatico(wf)]);
  assert.equal(preguntas,2);assert.equal(wf.targets.size,1);assert.equal([...wf.targets][0].actor,c);
});
test('recibir, técnica inexistente y grado manipulado no gastan energía ni cancelan el ataque',async()=>{
  const a=actor(),b=actor();agregar(b,'fuego-aliento');const antes=V.estado(b).valor;
  for(const eleccion of ['recibir','no-existe|1','fuego-aliento|11']){
    foundry.applications.api.DialogV2.wait=async()=>eleccion;const wf=flujo(a,b);await V._prueba.choqueAutomatico(wf);assert.equal(wf.targets.size,1);
  }assert.equal(V.estado(b).valor,antes);
});
test('Sustitución se resuelve primero, intercambia posiciones y redirige el golpe al señuelo',async()=>{
  const a=actor(),b=actor();agregar(b,'forma-sustitucion');agregar(b,'fuego-aliento');
  const {token,prop}=ponerSenuelo(b),wf=flujo(a,b);wf.targets=new Set([token]);wf.attackRoll={total:99,isCritical:false};
  const pasos=[];foundry.applications.api.DialogV2.wait=async cfg=>{pasos.push(cfg.window.title);return 'forma-sustitucion|decoy-token';};
  await V._prueba.enfrentamientoAutomatico(wf);
  assert.equal(wf.targets.size,1);assert.equal([...wf.targets][0],prop);
  assert.equal(token.document.x,100);assert.equal(prop.document.x,0);
  assert.equal(V.estado(b).valor<100,true);assert.equal(pasos.length,1);assert.match(pasos[0],/defiendes/);
});
test('flujo nativo pausa su continuación y conserva el coste ya pagado cuando el choque anula',async()=>{
  const a=actor(),b=actor();agregar(b,'fuego-aliento');const wf=flujo(a,b);game.user.targets=wf.targets;
  let continuaciones=0;const ac={...wf.activity,item:wf.item,actor:a,_triggerSubsequentActions:async()=>continuaciones++};
  foundry.applications.api.DialogV2.wait=async()=> 'fuego-aliento|1';
  await V._prueba.choqueNativo(ac,{},{});assert.equal(continuaciones,0);
});
test('Ayuda rápida explica disparador, reacción, coste y orden sin mostrar controles del DM',async()=>{
  game.user=game.users.get('player');const a=actor(),p=new V.PanelVerbe(a);p.pestana='guia';const html=await p._renderHTML();
  assert.match(html,/¿Cómo chocan dos técnicas/);assert.match(html,/Basta una marca/);assert.match(html,/el defensor ya gastó su reacción Verbe/);assert.doesNotMatch(html,/panteonDM/);
});

test('3.7: cualquier rama ofensiva choca; sin ventaja elemental deciden Control + grado', async () => {
  const { resultadoChoque, desempateChoque } = await import('../scripts/verbe-core.js');
  const cuerpo = D.tecnicas.find(t => t.rama === 'cuerpo' && !t.nat && t.item.system.activation?.type === 'action'
    && Object.values(t.item.system.activities).some(x => ['attack', 'save'].includes(x.type) && x.damage?.parts?.length)
    && !t.item.effects?.some(e => e.flags?.['ecos-frontera']?.verbe?.aplicarUsuario));
  const a = actor(); const i = agregar(a, cuerpo.id);
  assert.equal(tecnicaChocable(i), true, cuerpo.id);
  assert.equal(resultadoChoque(2, 4, 0).dados, true);
  assert.equal(resultadoChoque(2, 4, 0).gana, 0);
  assert.equal(resultadoChoque(3, 3, -1).gana, -1);
  assert.equal(desempateChoque({ ta: 15, tb: 12, ga: 2, gb: 4, dados: true }), 1);
  assert.equal(desempateChoque({ ta: 14, tb: 12, ga: 2, gb: 4, dados: true }), 0);
  assert.equal(desempateChoque({ ta: 14, tb: 12, ga: 2, gb: 4, dados: false }), 1);
});

test('Sustitución no aparece si no hay un señuelo marcado y válido',()=>{
  const a=actor();agregar(a,'forma-sustitucion');
  globalThis.canvas={grid:{size:100},tokens:{placeables:[]},templates:{placeables:[]}};
  const bloqueadas=[];
  assert.equal(V.defensasDisponibles(a,{grado:1,bloqueadas}).some(o=>o.id==='forma-sustitucion'),false);
  assert.match(bloqueadas.find(x=>x.id==='forma-sustitucion')?.motivo??'',/señuelo/);
});
test('3.1c: la ventana de defensa ofrece cualquier reacción defensiva del catálogo, no solo Sustitución', async () => {
  const { reaccionDefensiva } = await import('../scripts/verbe-clash.js');
  const defensivas = D.tecnicas.filter(reaccionDefensiva);
  assert.ok(defensivas.length >= 10, `${defensivas.length}`);
  const t = defensivas.find(x => !D.defensas[x.id] && x.g <= 3 && !x.req && x.rama === 'cuerpo') ?? defensivas.find(x => !D.defensas[x.id] && x.g <= 3);
  const a = actor(); agregar(a, t.id); agregar(a, 'forma-sustitucion');
  const {token}=ponerSenuelo(a);
  const ops = V.defensasDisponibles(a, { grado: 1, targetTokenId: token.id });
  assert.ok(ops.some(o => o.id === 'forma-sustitucion'));
  const g = ops.find(o => o.id === t.id);
  assert.ok(g?.generica, t.id);
  const antes = V.estado(a).valor;
  assert.equal(await V.usarDefensa(a, t.id, { grado: 1 }), true);
  assert.equal(V.estado(a).valor, antes - g.costo);
  assert.equal(reaccionDefensiva(D.tecnicas.find(x => x.id === 'fuego-aliento')), false);
});

test('3.2: dos contratécnicas por rama no elemental (reacción defensiva y otra para chocar), grados 0 a 5', async () => {
  const { reaccionDefensiva } = await import('../scripts/verbe-clash.js');
  const nuevas = D.tecnicas.filter(t => t.contra);
  assert.equal(nuevas.length, 18);
  for (const rama of ['cuerpo', 'hilo', 'velo', 'sello', 'rastro', 'umbral', 'quietud', 'vasija', 'pacto']) {
    const de = nuevas.filter(t => t.rama === rama);
    assert.equal(de.length, 2, rama);
    assert.ok(de.every(t => t.g >= 0 && t.g <= 5 && t.costo > 0 && !t.nat));
    assert.ok(de.some(t => reaccionDefensiva(t)), `${rama}: reacción`);
    const a = actor(); const i = agregar(a, de.find(t => !reaccionDefensiva(t)).id);
    // 3.67 (pedido del autor): los sellos no chocan.
    assert.equal(tecnicaChocable(i), rama !== 'sello', `${rama}: choque`);
  }
  const a = actor(); agregar(a, 'cuerpo-palma-desvia');
  assert.equal(await V.usarDefensa(a, 'cuerpo-palma-desvia', { grado: 1 }), true);
  assert.ok(a.effects.some(e => e.changes?.some(c => c.key === 'system.attributes.ac.bonus')));
});

test('4.1c: un conjuro ofensivo de D&D choca con la naturaleza de su daño y la potencia de su nivel', async () => {
  const { conjuroChocable, naturalezaConjuro } = await import('../scripts/verbe-clash.js');
  const bola = { type: 'spell', flags: {}, system: { school: 'evo', activation: { type: 'action' }, activities: { a: { type: 'save', damage: { parts: [{ types: ['fire'] }] } } } } };
  assert.equal(conjuroChocable(bola), true);
  assert.equal(naturalezaConjuro(bola), 'fuego');
  const cura = { type: 'spell', flags: {}, system: { activation: { type: 'action' }, activities: { a: { type: 'heal', damage: { parts: [] } } } } };
  assert.equal(conjuroChocable(cura), false);
  assert.equal(naturalezaConjuro({ system: { school: 'trs', activities: {} } }), 'agua');
  const tecnica = D.tecnicas.find(t => t.id === 'fuego-aliento').item;
  assert.equal(conjuroChocable(tecnica), false);
});
test('3.12: solo choca lo que cuesta Verbe; una técnica de coste 0 no abre el choque ni sirve para chocar',async()=>{
  const a=actor(),b=actor();agregar(b,'fuego-aliento');agregar(b,'rastro-cerca');
  // 3.34: lo que hace daño cuesta al menos 1 (la Brasa ya choca); lo de grado 0 sin daño sigue gratis.
  const pb=agregar(actor(),'fuego-brasa');assert.equal(V.cuestaVerbe(pb.parent??pb.actor,pb.getFlag('ecos-frontera','verbe'),0),true);
  const brasa=a.items.find(i=>i.getFlag?.('ecos-frontera','verbe')?.id==='rastro-cerca')??agregar(a,'rastro-cerca');
  assert.equal(V.cuestaVerbe(a,brasa.getFlag('ecos-frontera','verbe'),0),false);
  assert.ok(V._prueba.opcionesChoque(b).every(o=>o.costo>0),'ninguna opción gratis');
  assert.ok(!V._prueba.opcionesChoque(b).some(o=>o.id==='rastro-cerca'));
  let preguntas=0;foundry.applications.api.DialogV2.wait=async()=>{preguntas++;return 'recibir';};
  const wf={actor:a,item:brasa,activity:Object.values(brasa.system.activities)[0],targets:new Set([{actor:b,name:b.name}])};
  await V._prueba.choqueAutomatico(wf);assert.equal(preguntas,0,'contra una técnica de coste 0 no hay choque');
  const wf2=flujo(a,b);await V._prueba.choqueAutomatico(wf2);assert.equal(preguntas,1,'contra una que cuesta, sí');
});

test('Voluntad que no se reconoce no puede ser anulada ni ofrecida como contratécnica',()=>{
  const a=actor(),t=agregar(a,'mirada-aster-voluntad');
  const meta=t.getFlag('ecos-frontera','verbe');
  assert.equal(meta.irrefutable,true);
  assert.equal(meta.sacrificarOjo,'aster');
  assert.equal(tecnicaChocable(t),false);
  assert.equal(V._prueba.opcionesChoque(a).some(o=>o.id==='mirada-aster-voluntad'),false);
});
test('una técnica irrefutable no puede ser contrarrestada, pero conserva la ventana de defensas previas',async()=>{
  const atacante=actor(),defensor=actor();
  const item=agregar(atacante,'fuego-aliento'),meta=item.getFlag('ecos-frontera','verbe');
  meta.irrefutable=true;meta.precioForzoso={tipo:'pg',cantidad:3,descripcion:'Sacrificas tres PG actuales al liberar el poder.'};
  assert.equal(tecnicaChocable(item),false,'no puede ser una fuente de choque ni una contratécnica');
  const itemDef=agregar(defensor,'fuego-aliento');
  assert.equal(V._prueba.opcionesChoque(defensor).some(o=>o.id==='fuego-aliento'),true);
  itemDef.getFlag('ecos-frontera','verbe').irrefutable=true;
  itemDef.getFlag('ecos-frontera','verbe').precioForzoso={tipo:'agotamiento',cantidad:1,descripcion:'Sacrificas vigor.'};
  assert.equal(V._prueba.opcionesChoque(defensor).some(o=>o.id==='fuego-aliento'),false,'no se ofrece como contratécnica');
  let preguntas=0;
  foundry.applications.api.DialogV2.wait=async()=>{preguntas++;return 'recibir';};
  const wf={actor:atacante,item,activity:Object.values(item.system.activities)[0],targets:new Set([{actor:defensor,name:defensor.name}])};
  await V._prueba.choqueAutomatico(wf);
  assert.equal(preguntas,0,'no aparece la ventana de choque frente a una técnica irrefutable');
});

test('3.90: el control hostil sin daño puede chocar; utilidades, mejoras propias y efectos beneficiosos no',()=>{
  const make=(id,statuses,{tipo='save',self=false,refs=true,damage=[]}={})=>{
    const efecto={_id:'ef-control',statuses,flags:{'ecos-frontera':{verbe:{...(self?{aplicarUsuario:true}:{})}}}};
    const actividad={type:tipo,damage:{parts:damage},effects:refs?[{_id:'ef-control',onSave:false}]:[]};
    return {name:id,type:'spell',system:{activation:{type:'action'},activities:{a:actividad}},
      flags:{'ecos-frontera':{verbe:{id}}},effects:[efecto]};
  };
  const apresar=make('control-apresar',['restrained']);
  assert.equal(actividadControlHostil(apresar,Object.values(apresar.system.activities)[0]),true);
  assert.equal(tecnicaChocable(apresar),true,'una salvación que aplica Apresado es una amenaza hostil aunque no cause daño');
  const cegado=make('control-cegar',new Set(['blinded']));
  assert.equal(tecnicaChocable(cegado),true,'acepta estados almacenados en Set');
  const utilidad=make('utilidad',[],{tipo:'utility'});
  assert.equal(tecnicaChocable(utilidad),false);
  const sinEstado=make('salvacion-vacia',[]);
  assert.equal(tecnicaChocable(sinEstado),false);
  const controlManual=make('control-manual',[],{refs:false});
  controlManual.flags['ecos-frontera'].verbe.controlHostil=true;
  assert.equal(tecnicaChocable(controlManual),true,'puede declararse un control hostil resuelto en mesa sin ActiveEffect');
  const shinobiSinMarca=make('shinobi-sin-control',[],{refs:false});
  shinobiSinMarca.flags['ecos-frontera'].verbe.shinobi=true;
  assert.equal(tecnicaChocable(shinobiSinMarca),false,'ser shinobi no convierte toda salvación sin daño en ofensiva');
  const controlIlusorio=D.tecnicas.find(t=>t.id==='velo-cuervos-sonados');
  if(controlIlusorio){
    assert.equal(controlIlusorio.item.flags['ecos-frontera'].verbe.shinobi,true);
    assert.equal(actividadControlHostil(controlIlusorio.item,Object.values(controlIlusorio.item.system.activities)[0]),true);
    assert.equal(tecnicaChocable(agregar(actor(),controlIlusorio.id)),true,'la ceguera ilusoria relativa al usuario sigue siendo un control hostil manual');
  }
  const buffPropio=make('mejora-propia',['invisible'],{self:true});
  assert.equal(tecnicaChocable(buffPropio),false);
  const efectoBeneficioso=make('mejora-objetivo',['invisible']);
  assert.equal(tecnicaChocable(efectoBeneficioso),false,'invisibilidad no se confunde con control hostil');
  const soloTexto=make('control-sin-vinculo',['restrained'],{refs:false});
  assert.equal(tecnicaChocable(soloTexto),false,'no basta tener un ActiveEffect desconectado de la actividad');
  const cura={...make('cura',['poisoned']),system:{activation:{type:'action'},activities:{a:{type:'save',effects:[{_id:'ef-control'}],damage:{parts:[{types:['healing']}]}}}}};
  assert.equal(tecnicaChocable(cura),false);
  const sello=make('sello-apresar',['restrained']);
  sello.flags['ecos-frontera'].verbe.sinChoque=true;
  assert.equal(tecnicaChocable(sello),false,'se conserva la regla Sello no choca');
  const ritual=make('ritual-apresar',['restrained']);
  ritual.flags['ecos-frontera'].verbe.ritual=true;
  assert.equal(tecnicaChocable(ritual),false);
  const spell={...make('spell-control',['frightened']),type:'spell',flags:{}};
  assert.equal(conjuroChocable(spell),true,'un conjuro de control hostil también puede chocar');
});
