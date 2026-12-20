import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {readCatalog} from '../tools/catalog.mjs';
import {tecnicaChocable,reaccionDefensiva,clasificarReaccionVerbe} from '../scripts/verbe-clash.js';
import {MockActor,MockItem,resetEnvironment} from './helpers/foundry.mjs';
import * as V from '../scripts/verbe.js';
const D=readCatalog();
beforeEach(()=>{resetEnvironment();delete globalThis.canvas;delete globalThis.window;game.users.get('player').active=false;V.usarDatos(D,'activo');});
function agregar(a,id){const t=D.tecnicas.find(t=>t.id===id),i=new MockItem(V.datosItem(a,t),a);a.items.push(i);return i;}
const actor=()=>new MockActor(11,{valor:100,nats:['fuego','agua','viento'],principal:'forma',rangos:{forma:3}});
function flujo(a,b,id='fuego-aliento') {const item=agregar(a,id);return {actor:a,item,activity:Object.values(item.system.activities)[0],targets:new Set([{actor:b,name:b.name}])};}
function prepararTokenObjetivo(actor){
  const scene={id:"scene-clash",grid:{type:1,distance:5},async createEmbeddedDocuments(type,data){
    assert.equal(type,"Tile");return data.map(d=>({id:"illus-copy",...d,delete:async()=>{}}));
  }};
  const document={id:actor.id+"-token",_id:actor.id+"-token",x:0,y:0,width:1,height:1,hidden:false,texture:{src:"tokens/illus-test.webp"},parent:scene,
    async update(changes){Object.assign(this,changes);}};
  const token={id:document.id,name:actor.name,x:0,y:0,width:1,height:1,visible:true,actor,document,center:{x:50,y:50}};
  document.object=token;
  actor.getActiveTokens=()=>[token];
  globalThis.window={addEventListener(){},removeEventListener(){}};
  globalThis.canvas={ready:true,grid:{type:1,size:100,units:"ft"},scene,tokens:{placeables:[token],controlled:[]},
    dimensions:{sceneRect:{x:0,y:0,width:1000,height:1000}}};
  return token;
}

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
test('Sustitución calcula el nivel efectivo de un conjuro lanzado con espacio superior',()=>{
 const item={type:'spell',system:{level:2},flags:{dnd5e:{scaling:3}}};
 assert.equal(V.gradoAtaque({item}),5,'nivel base 2 + tres niveles de escalado = espacio 5');
 assert.equal(V.gradoAtaque({item,castData:{castLevel:4}}),5,
  'el escalado efectivo del objeto no puede quedar por debajo del dato de lanzamiento del hook');
});
test('Sustitución evalúa margen, 20 natural y coste según diferencia de grado',()=>{
 const b=new MockActor(5,{valor:100});agregar(b,'forma-sustitucion');
 const base=V._prueba.evaluarSustitucion(b,{total:14,ca:10,grado:3});
 assert.equal(V._prueba.defensasDisponibles(b,{grado:1}).some(o=>o.id==='forma-sustitucion'),false,
  'Sustitución no se vuelve a ofrecer dentro del menú genérico tras rechazarla');
 assert.equal(base.ok,true);assert.equal(base.umbral,4);assert.equal(base.margen,4);assert.equal(base.costo,3);
 assert.equal(V._prueba.evaluarSustitucion(b,{total:15,ca:10,grado:3}).ok,false);
 const fuerte=V._prueba.evaluarSustitucion(b,{total:14,ca:10,grado:6});assert.equal(fuerte.costo,9);
 const avanzado=new MockActor(9,{valor:100});agregar(avanzado,'forma-sustitucion');
 V.estado(avanzado).dotes=['sustitucion-refleja'];
 const instintiva=V._prueba.evaluarSustitucion(avanzado,{total:16,ca:10,grado:6});
 assert.equal(instintiva.ok,true);assert.equal(instintiva.umbral,6);assert.equal(instintiva.costo,6);
 V.estado(avanzado).dotes=['sustitucion-refleja','sustitucion-amplia'];
 const perfeccionada=V._prueba.evaluarSustitucion(avanzado,{total:18,ca:10,grado:3});
 assert.equal(perfeccionada.ok,true);assert.equal(perfeccionada.umbral,8);assert.equal(perfeccionada.recargoMargen,2);
 assert.equal(V._prueba.evaluarSustitucion(b,{total:30,ca:10,grado:3,natural20:true}).ok,false);
 assert.equal(V._prueba.evaluarSustitucion(b,{total:30,ca:10,grado:3,roll:{dice:[{faces:20,results:[{result:20,active:true,discarded:false}]}]}}).ok,false,
  'un 20 natural detectado en la tirada real siempre bloquea Sustitución');
 assert.equal(V._prueba.evaluarSustitucion(b,{total:14,ca:10,grado:3,area:true}).ok,false,
  'una dote de margen nunca permite escapar de un área');
});
test('Midi-QOL no ofrece Sustitución contra ataques con plantilla de área',async()=>{
 const atacante=actor(),defensor=actor();agregar(defensor,'forma-sustitucion');
 const token=prepararTokenObjetivo(defensor),item=agregar(atacante,'fuego-aliento');
 let prompts=0;foundry.applications.api.DialogV2.wait=async()=>{prompts++;return 'no';};
 const wf={actor:atacante,item,activity:{...Object.values(item.system.activities)[0],target:{template:{type:'circle'}}},
  attackRoll:{total:14,isCritical:false,dice:[{faces:20,results:[{result:14,active:true}]}]},targets:new Set([token])};
 await V._prueba.defenderAtaque(wf);
 assert.equal(prompts,0);assert.equal(wf.targets.size,1);
});
test('Unarmed Strike abre Sustitución como cualquier ataque con tirada',async()=>{
 const defensor=actor();agregar(defensor,'forma-sustitucion');
 const token=prepararTokenObjetivo(defensor),atacante=new MockActor(11,{valor:100});
 const item=new MockItem({name:'Unarmed Strike',type:'weapon',system:{},flags:{}},atacante);
 const destino=V._prueba.direccionesAdyacentesSustitucion(token).find(p=>p.direccion==='E');
 assert.ok(destino,'hay una casilla vecina libre');
 foundry.applications.api.DialogV2.wait=async()=>destino.value;
 const wf={actor:atacante,item,activity:{type:'attack',actor:atacante,item},targets:new Set([token]),
  attackRoll:{total:14,isCritical:false,dice:[{faces:20,results:[{result:14,active:true,discarded:false}]}]}};
 await V._prueba.defenderAtaque(wf);
 assert.equal(wf.targets.size,0,'Sustitución saca al defensor de los objetivos de daño');
 assert.equal(token.document.x,destino.x);assert.equal(token.document.y,destino.y);
});
test('Sustitución elige una casilla adyacente, crea copia y excluye al defensor del daño',async()=>{
 const b=new MockActor(11,{valor:100});agregar(b,'forma-sustitucion');
 const scene={id:'scene-sub',grid:{type:1,distance:5},async createEmbeddedDocuments(type,data){
  assert.equal(type,'Tile');return data.map(d=>({id:'tile-illus',...d,delete:async()=>{}}));
 }};
 const doc={id:'token-sust',_id:'token-sust',x:100,y:100,width:1,height:1,rotation:0,texture:{src:'tokens/test.webp'},parent:scene,
  async update(change){Object.assign(this,change);}};
 const token={id:'token-sust',name:b.name,document:doc,actor:b,x:100,y:100,width:1,height:1};
 b.getActiveTokens=()=>[token];
 globalThis.canvas={scene,grid:{size:100},dimensions:{sceneRect:{x:0,y:0,width:1000,height:1000}},
  tokens:{placeables:[token,{id:'other',document:{id:'other',x:300,y:100,width:1,height:1}}]}};
 const destinos=V._prueba.direccionesAdyacentesSustitucion(token);
 assert.ok(destinos.some(p=>p.direccion==='N'));
 const destino=destinos.find(p=>p.direccion==='N');
 foundry.applications.api.DialogV2.wait=async()=>destino.value;
 const atacante=new MockActor(11),item=agregar(atacante,'fuego-aliento');
 const wf={actor:atacante,item,activity:Object.values(item.system.activities)[0],targets:new Set([token]),
  attackRoll:{total:14,isCritical:false,dice:[{faces:20,results:[{result:14,active:true}]}]}};
 await V._prueba.defenderAtaque(wf);
 assert.equal(wf.targets.size,0);assert.equal(doc.x,destino.x);assert.equal(doc.y,destino.y);
});test('las técnicas Imparables sobreviven a hojas antiguas, no se interceptan y cobran el precio en la transacción',async()=>{
  const tec=V.tecnicaPorId('forma-tierra-puno-montana'),meta=tec.item.flags['ecos-frontera'].verbe;
  assert.equal(meta.imparable,true);assert.equal(meta.precioImparable.agotamiento,1);
  const a=actor(),b=actor();Object.assign(V.estado(a),{nats:['tierra'],canalizada:{id:tec.id,lista:true}});
  const legacyData=V.datosItem(a,tec);delete legacyData.flags['ecos-frontera'].verbe.imparable;delete legacyData.flags['ecos-frontera'].verbe.precioImparable;
  const item=new MockItem(legacyData,a);a.items.push(item);
  assert.equal(V._prueba.esImparable(item),true,'la ficha antigua se reconoce por su ID canónico');
  assert.equal(tecnicaChocable(item),true);assert.equal(V._prueba.opcionesChoque(a).some(o=>o.id===tec.id),false);
  let preguntas=0;foundry.applications.api.DialogV2.wait=async()=>{preguntas++;return 'recibir';};
  await V._prueba.choqueAutomatico({actor:a,item,activity:Object.values(item.system.activities)[0],targets:new Set([{actor:b,name:b.name}])});assert.equal(preguntas,0);
  const usage={},updates={};assert.notEqual(V.alConsumir({actor:a,item},usage,{},updates),false);
  assert.equal(updates.actor['system.attributes.exhaustion'],1);
  assert.deepEqual(usage.ecosVerbe.precioImparable,{antes:0,cantidad:1,despues:1});
  await a.update(updates.actor);await V._prueba.despuesDeUsar({actor:a,item},usage);
  assert.equal(a.system.attributes.exhaustion,1,'la ejecución posterior no vuelve a cobrar el precio');
  assert.equal(a.savingThrows,0,'el precio no permite salvación para evitar Agotamiento');
});

test('el flujo nativo espera Sustitución antes de continuar y no vuelve a preguntar al mismo defensor',async()=>{
 const atacante=actor(),defensor=new MockActor(11,{valor:100});
 agregar(defensor,'forma-sustitucion');
 const item=agregar(atacante,'fuego-aliento');
 const scene={id:'scene-native',grid:{type:1,distance:5},async createEmbeddedDocuments(type,data){
  assert.equal(type,'Tile');return data.map(d=>({id:'tile-native',...d,delete:async()=>{}}));
 }};
 const doc={id:'token-native',_id:'token-native',x:100,y:100,width:1,height:1,rotation:0,
  texture:{src:'tokens/native.webp'},parent:scene,async update(change){Object.assign(this,change);}};
 const token={id:'token-native',name:defensor.name,document:doc,actor:defensor,x:100,y:100,width:1,height:1};
 defensor.getActiveTokens=()=>[token];
 globalThis.canvas={scene,grid:{size:100},dimensions:{sceneRect:{x:0,y:0,width:1000,height:1000}},tokens:{placeables:[token]}};
 game.user.targets=new Set([token]);
 let prompts=0;const destino=V._prueba.direccionesAdyacentesSustitucion(token).find(p=>p.direccion==='N');
 foundry.applications.api.DialogV2.wait=async()=>{prompts++;return destino.value;};
 const activity={actor:atacante,item,system:item.system,target:{}};
 await V._prueba.defensaNativa([{total:14,isCritical:false,dice:[{faces:20,results:[{result:14,active:true}]}]}],activity);
 await V._prueba.choqueNativo(activity,{}, {message:null});
 assert.equal(prompts,1,'la pregunta de Sustitución ocurre una vez antes de continuar');
 assert.equal(doc.x,destino.x);assert.equal(doc.y,destino.y);
 assert.ok(!V.estado(defensor).reaccionUsada,'fuera de combate no se agota reacción por ronda');
});
test('el ataque nativo ofrece una defensa genérica después de rechazar Sustitución y no la repite',async()=>{
 const atacante=new MockActor(11,{valor:100}),defensor=new MockActor(11,{valor:100});
 agregar(defensor,'cuerpo-palma-desvia');
 const item=new MockItem({name:'Golpe normal',type:'weapon',system:{level:0}},atacante);
 atacante.items.push(item);
 const token={id:'native-defender',name:defensor.name,actor:defensor,document:{id:'native-defender'}};
 game.user.targets=new Set([token]);
 game.combat={started:true,id:'native-order',combatants:[{actor:atacante},{actor:defensor}]};
 let preguntas=0;
 foundry.applications.api.DialogV2.wait=async cfg=>{
  preguntas++;
  return cfg.window.title.includes('¿Te defiendes?')?'cuerpo-palma-desvia':'no';
 };
 const activity={actor:atacante,item,system:{},target:{}};
 await V._prueba.defensaNativa([{total:99,isCritical:false,dice:[{faces:20,results:[{result:19,active:true}]}]}],activity);
 assert.equal(preguntas,1,'la ventana genérica aparece después de la ventana de Sustitución no elegible');
 assert.ok(V.estado(defensor).reaccionUsada,'la defensa general gasta la reacción Verbe');
 await V._prueba.choqueNativo(activity,{},null);
 assert.equal(preguntas,1,'la continuación del choque no vuelve a abrir la defensa genérica');
});
test('Sustitución migra a Velo y mantiene el ID para fichas heredadas',()=>{
 const datos=JSON.parse(JSON.stringify(D));V._prueba.aplicarExcepcionesCatalogo(datos);
 const t=datos.tecnicas.find(x=>x.id==='forma-sustitucion');
 assert.equal(t.rama,'velo');assert.equal(t.item.flags['ecos-frontera'].verbe.rama,'velo');
 assert.match(t.texto,/copia ilusoria/);assert.match(t.texto,/20 natural/);
 assert.match(t.texto,/Sustitución instintiva \(nivel 5\)/);
 assert.match(t.texto,/Sustitución perfeccionada \(nivel 9\)/);
 assert.match(t.texto,/Sustitución maestra \(nivel 13\)/);
 assert.match(t.texto,/Sustitución excepcional \(nivel 17\)/);
 assert.match(t.texto,/cuadrícula cuadrada/);
 assert.doesNotMatch(t.texto,/objeto inanimado|señuelo marcado/);
 assert.equal(datos.defensas['forma-sustitucion'],undefined);
});
test('Imparable cobra su precio completo dentro del consumo, antes de resolver el ataque',()=>{
  const a=actor(),item=agregar(a,'forma-sustitucion');
  const meta=item.getFlag('ecos-frontera','verbe');
  Object.assign(meta,{imparable:true,precioImparable:{agotamiento:2}});
  const usageConfig={},updates={};
  assert.notEqual(V.alConsumir({item,actor:a},usageConfig,{},updates),false);
  assert.equal(updates.actor['system.attributes.exhaustion'],2);
  assert.deepEqual(usageConfig.ecosVerbe.precioImparable,{antes:0,cantidad:2,despues:2});
  assert.equal(a.system.attributes.exhaustion,0,'Foundry aplica el paquete de cambios devuelto por el hook');
});

test('Imparable no trunca el precio para caber en Agotamiento ni permite que el GM lo omita',()=>{
  const a=actor(),item=agregar(a,'forma-sustitucion');
  const meta=item.getFlag('ecos-frontera','verbe');
  Object.assign(meta,{imparable:true,precioImparable:{agotamiento:2}});
  a.system.attributes.exhaustion=5;
  const updates={};
  assert.equal(V.alConsumir({item,actor:a},{},{},updates),false);
  assert.equal(updates.actor,undefined,'rechaza el uso sin cobrar una parte del precio');

  a.system.attributes.exhaustion=0;
  const originalGM=game.user.isGM;
  game.user.isGM=true;
  try {
    assert.equal(V.alConsumir({item,actor:a},{consume:false},{},{}),false);
  } finally {
    game.user.isGM=originalGM;
  }
});

test('flujo nativo pausa su continuación y conserva el coste ya pagado cuando el choque anula',async()=>{
  const a=actor(),b=actor();agregar(b,'fuego-aliento');const wf=flujo(a,b);game.user.targets=wf.targets;
  let continuaciones=0;const ac={...wf.activity,item:wf.item,actor:a,_triggerSubsequentActions:async()=>continuaciones++};
  foundry.applications.api.DialogV2.wait=async()=> 'fuego-aliento|1';
  await V._prueba.choqueNativo(ac,{},{});assert.equal(continuaciones,0);
});
test('Ayuda rápida explica disparador, reacción, coste y orden sin mostrar controles del DM',async()=>{
  game.user=game.users.get('player');const a=actor(),p=new V.PanelVerbe(a);p.pestana='guia';const html=await p._renderHTML();
  assert.match(html,/¿Cómo chocan dos técnicas/);assert.match(html,/Basta una marca/);assert.match(html,/aunque ya hayas gastado tu reacción de D&amp;D/);assert.doesNotMatch(html,/panteonDM/);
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

test('3.1c: otras reacciones defensivas siguen en el menú general; Sustitución tiene su propia ventana', async () => {
  const { reaccionDefensiva } = await import('../scripts/verbe-clash.js');
  const defensivas = D.tecnicas.filter(reaccionDefensiva);
  assert.ok(defensivas.length >= 10, `${defensivas.length}`);
  const t = defensivas.find(x => !D.defensas[x.id] && x.g <= 3 && !x.req && x.rama === 'cuerpo') ?? defensivas.find(x => !D.defensas[x.id] && x.g <= 3);
  const a = actor(); agregar(a, t.id); agregar(a, 'forma-sustitucion');
  const ops = V.defensasDisponibles(a, { grado: 1 });
  assert.equal(ops.some(o => o.id === 'forma-sustitucion'), false);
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

test('Umbral: solo chocan las técnicas con trayectoria o manifestación hostil y en la dirección permitida', () => {
  const casos = [
    { id: 'umbral-aguja-pliegue', entrante: true, contratécnica: true },
    { id: 'umbral-ancla-salida', entrante: false, contratécnica: false },
    { id: 'umbral-pua-entre-pliegues', entrante: true, contratécnica: true },
    { id: 'umbral-intercambio-esquina', entrante: false, contratécnica: false },
    { id: 'umbral-traba-horizonte', entrante: true, contratécnica: false },
    { id: 'umbral-retorno-anclado', entrante: false, contratécnica: false },
    { id: 'umbral-flanco', entrante: false, contratécnica: false },
    { id: 'umbral-puerta-guardia', entrante: true, contratécnica: false },
    { id: 'umbral-puerta-colapso', entrante: false, contratécnica: false },
    { id: 'umbral-segundo-paso', entrante: true, contratécnica: false },
    { id: 'umbral-kamui-corte', entrante: false, contratécnica: false }
  ];
  for (const caso of casos) {
    const a = actor();
    const item = agregar(a, caso.id);
    assert.ok(item, caso.id + ': debe existir en el catálogo');
    assert.equal(tecnicaChocable(item, null, 'entrante'), caso.entrante,
      caso.id + ': elegibilidad como amenaza entrante');
    assert.equal(tecnicaChocable(item, null, 'contratécnica'), caso.contratécnica,
      caso.id + ': elegibilidad como contratécnica');
  }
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

test('3.92.71: las reacciones distinguen ataques individuales de efectos de área', () => {
  const reaccion = condicion => ({
    item: {
      system: { activation: { type: 'reaction', condition: condicion } },
      flags: { 'ecos-frontera': { verbe: { id: 'reaccion-prueba' } } }
    },
    texto: condicion
  });
  const ataqueIndividual = reaccion('Cuando un ataque cuerpo a cuerpo te impacta, puedes apartarte.');
  const area = reaccion('Cuando una explosión o efecto de área te afecta, antes de la salvación de Destreza.');
  const salvacion = reaccion('Cuando fallas una salvación contra una zona o efecto que afecta a varios objetivos.');
  assert.equal(reaccionDefensiva(ataqueIndividual), false,
    'un ataque que ya impactó pertenece a la fase posterior al impacto');
  assert.equal(reaccionDefensiva(ataqueIndividual, { fase: 'postDamage' }), true);
  assert.equal(reaccionDefensiva(ataqueIndividual, { area: true }), false,
    'una respuesta al golpe individual no debe ofrecerse como defensa universal de área');
  assert.equal(reaccionDefensiva(area, { area: true }), true);
  assert.equal(reaccionDefensiva(salvacion, { area: true }), true);
  const accion = reaccion('Cuando una explosión te afecta, puedes moverte.');
  accion.item.system.activation.type = 'action';
  assert.equal(reaccionDefensiva(accion, { area: true }), false,
    'solo las técnicas declaradas como reacción entran en la ventana');
});

test('3.92.71: auditoría de cobertura de reacciones del catálogo', () => {
  const reacciones = D.tecnicas.filter(t => t.item?.system?.activation?.type === 'reaction');
  const danoTypes = ['fire','cold','bludgeoning','slashing','piercing','acid','lightning','thunder','force','psychic','necrotic','radiant'];
  const individuales = reacciones.filter(t => reaccionDefensiva(t, { tecnica: true }));
  const areas = reacciones.filter(t => danoTypes.some(tipo => reaccionDefensiva(t, { area: true, tecnica: true, tiposDano: [tipo] })));
  const postSave = reacciones.filter(t => clasificarReaccionVerbe(t).postSave);
  const postDamage = reacciones.filter(t => danoTypes.some(tipo => reaccionDefensiva(t, { fase: 'postDamage', tiposDano: [tipo] }))
    || danoTypes.some(tipo => reaccionDefensiva(t, { fase: 'postDamage', area: true, tiposDano: [tipo] })));
  const postEffect = reacciones.filter(t => clasificarReaccionVerbe(t).postEffect);
  const observadores = reacciones.filter(t => clasificarReaccionVerbe(t).observador);
  const aliados = reacciones.filter(t => clasificarReaccionVerbe(t).aliado);
  const cubiertas = new Set([...individuales, ...areas, ...postDamage, ...postSave, ...postEffect, ...observadores, ...aliados]);
  const noClasificadas = reacciones.filter(t => !cubiertas.has(t));
  console.log('AUDITORIA_REACCIONES ' + JSON.stringify({
    total: reacciones.length,
    individual: individuales.map(t => t.id),
    area: areas.map(t => t.id),
    postDamage: postDamage.map(t => t.id),
    postSave: postSave.map(t => t.id),
    postEffect: postEffect.map(t => t.id),
    observadores: observadores.map(t => t.id),
    aliados: aliados.map(t => t.id),
    noClasificadas: noClasificadas.map(t => ({ id: t.id, nombre: t.n, condicion: t.item.system.activation?.condition ?? '', texto: String(t.texto ?? '').slice(0, 240) }))
  }));
  assert.ok(reacciones.length > 0, 'el catálogo debe contener técnicas de reacción');
  assert.equal(noClasificadas.length, 0,
    'cada reacción debe tener un disparador individual, de área, posterior al daño/salvación/efecto, observacional o de aliado');
});
test('3.92.71: cada reacción se clasifica por su disparador real y no por sus límites', () => {
  const tec = id => {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, 'falta ' + id);
    return t;
  };
  // Las guardias contra un ataque no se muestran ante cualquier área por mencionar la palabra «área» en sus límites.
  assert.equal(reaccionDefensiva(tec('forma-sustitucion')), true);
  assert.equal(reaccionDefensiva(tec('forma-sustitucion'), { tecnica: true }), true,
    'Sustitución también responde a ataques directos de técnicas');
  assert.equal(reaccionDefensiva(tec('forma-sustitucion'), { area: true }), false);
  assert.equal(reaccionDefensiva(tec('forma-sustitucion'), { area: true, tecnica: true }), false);
  assert.equal(reaccionDefensiva(tec('tierra-escudo'), { area: true }), false);
  assert.equal(reaccionDefensiva(tec('agua-cortina')), true,
    'Cortina de agua debe poder adelantarse a un ataque que va a impactar');
  assert.equal(reaccionDefensiva(tec('agua-cortina'), { fase: 'postDamage', tiposDano: ['fire'] }), true);
  assert.equal(reaccionDefensiva(tec('agua-cortina'), { fase: 'postDamage', tiposDano: ['cold'] }), false);
  assert.equal(reaccionDefensiva(tec('pulso-amortiguador')), false,
    'Pulso amortiguador no aparece antes de confirmar el impacto');
  assert.equal(reaccionDefensiva(tec('pulso-amortiguador'), { fase: 'postDamage', tiposDano: ['fire'] }), true);
  assert.equal(reaccionDefensiva(tec('sangre-vhaeros-endurecer'), { area: true }), false,
    'Endurecer se pregunta al daño pendiente, no antes de la salvación');
  assert.equal(reaccionDefensiva(tec('agua-cortina'), { fase: 'postDamage', area: true, tiposDano: ['fire'] }), true);
  assert.equal(reaccionDefensiva(tec('agua-cortina'), { fase: 'postDamage', area: true, tiposDano: ['cold'] }), false,
    'Cortina de agua no debe responder a una zona sin daño de fuego');
  assert.equal(reaccionDefensiva(tec('cuerpo-aguantar'), { fase: 'postDamage', area: true, tiposDano: ['bludgeoning'] }), true);
  assert.equal(reaccionDefensiva(tec('cuerpo-aguantar'), { fase: 'postDamage', area: true, tiposDano: ['fire'] }), false,
    'Aguantar el golpe solo responde a contundente, cortante o perforante');
  assert.equal(reaccionDefensiva(tec('sangre-vhaeros-endurecer'), { fase: 'postDamage', area: true, tiposDano: ['cold'] }), true);
  assert.equal(reaccionDefensiva(tec('pulso-amortiguador'), { fase: 'postDamage', tiposDano: ['fire'] }), true);
  assert.equal(reaccionDefensiva(tec('pulso-amortiguador'), { fase: 'postDamage', area: true, tiposDano: ['fire'] }), false);
  assert.equal(reaccionDefensiva(tec('pulso-amortiguador'), { area: true, tiposDano: ['fire'] }), false,
    'una reacción que exige un ataque que impacta no debe aparecer ante una salvación de área');
  assert.equal(reaccionDefensiva(tec('mirada-ennia-coser'), { area: true, tiposDano: ['fire'] }), false,
    'una reacción para ayudar a otra criatura no debe aparecer al objetivo que recibe el ataque');
  assert.equal(reaccionDefensiva(tec('sangre-bastio-puesto')), false);
  assert.equal(reaccionDefensiva(tec('sangre-bastio-puesto'), { fase: 'aliado' }), true);
  assert.equal(reaccionDefensiva(tec('hilo-yata'), { area: true, tiposDano: ['fire'] }), true);

  // Las respuestas posteriores a una salvación no se piden antes de tirar.
  assert.equal(reaccionDefensiva(tec('velo-devolver')), false);
  assert.equal(reaccionDefensiva(tec('velo-devolver'), { fase: 'postSave', tecnica: true, rama: 'velo' }), true);
  assert.equal(reaccionDefensiva(tec('velo-devolver'), { fase: 'postSave', tecnica: true, rama: 'forma' }), false);
  assert.equal(reaccionDefensiva(tec('mirada-ahnkree-devolver'), { fase: 'postSave', tecnica: true }), true);
  assert.equal(reaccionDefensiva(tec('mirada-ahnkree-devolver'), { fase: 'postSave', tecnica: true, area: true }), false);

  // Observar o intervenir por un aliado son disparadores distintos de defender al objetivo atacado.
  assert.equal(reaccionDefensiva(tec('rastro-anticipar')), false);
  assert.equal(clasificarReaccionVerbe(tec('mirada-moneta-pesar')).postDamage, true);
  assert.equal(reaccionDefensiva(tec('mirada-moneta-pesar')), false);
  assert.equal(reaccionDefensiva(tec('mirada-moneta-pesar'), { fase: 'postDamage', tiposDano: ['fire'] }), true);
  assert.equal(reaccionDefensiva(tec('umbral-retorno-anclado')), false);
  assert.equal(reaccionDefensiva(tec('umbral-retorno-anclado'), { fase: 'postDamage', tiposDano: ['slashing'] }), true);
  assert.equal(clasificarReaccionVerbe(tec('rastro-anticipar')).observador, true);
  assert.equal(clasificarReaccionVerbe(tec('mirada-aster-copiar')).observador, true);
  assert.equal(clasificarReaccionVerbe(tec('sello-corte')).observador, true);
  assert.equal(clasificarReaccionVerbe(tec('sangre-bastio-puesto')).aliado, true);
});


test('la defensa Bakuton reconoce un disparador de proyectil físico y no se ofrece contra áreas',()=>{
  const palmas=D.tecnicas.find(t=>t.id==='kg-bakuton-palmas-defensa');
  assert.ok(palmas);
  assert.equal(clasificarReaccionVerbe(palmas).ataque,true);
  assert.equal(reaccionDefensiva(palmas,{tecnica:true}),true);
  assert.equal(reaccionDefensiva(palmas,{area:true,tecnica:true}),false);
});
