import test, {beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readCatalog,validateCatalog} from '../tools/catalog.mjs';
import {compendioDMHTML,compendioJugadoresHTML} from '../scripts/verbe-compendio.js';
import {CLANES_NARUTO,TECNICAS_CLAN,FACULTADES_PERSONALES} from '../tools/shinobi/clanes.mjs';
import { TECNICAS_PACTO_ANIMAL, ANIMALES_PACTO } from '../tools/shinobi/pacto-animals.mjs';
import {accesoShinobi,dividirReserva,depositoReserva} from '../scripts/verbe-shinobi.js';
import {asegurarHerenciaUzumaki} from '../scripts/linajes-shinobi.js';
import {MockActor,MockItem,resetEnvironment} from './helpers/foundry.mjs';
import * as V from '../scripts/verbe.js';
const D=readCatalog(), tec=id=>D.tecnicas.find(t=>t.id===id);
beforeEach(()=>{resetEnvironment();V.usarDatos(D,'activo');});
const actor=(patch={})=>new MockActor(20,{valor:80,principal:'umbral',rangos:Object.fromEntries(D.ramas.map(r=>[r.id,5])),...patch});
const agregar=(a,id)=>{const it=new MockItem(V.datosItem(a,tec(id)),a);a.items.push(it);return it;};
async function usar(a,id,extra={}){
  const it=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.id===id)??agregar(a,id),activity={item:it,actor:a},usage={...extra},updates={};
  if(V.alConsumir(activity,usage,{},updates)===false)return false;
  await a.update(updates.actor);await V._prueba.despuesDeUsar(activity,usage);return usage.ecosVerbe;
}
test('las transformaciones de clan habilitan las técnicas que exigen su modo activo',async()=>{
  const rangos=Object.fromEntries(D.ramas.map(r=>[r.id,11]));
  const casos=[
    {nombre:'Inuzuka',tradicion:'colmillo',ninken:{id:'inuzuka',nombre:'Ninken de prueba'},hitosShinobi:['sotoro-inuzuka'],activar:'cuerpo-clan-inuzuka-sotoro',continuar:'cuerpo-clan-inuzuka-colmillo-lobo',modo:'inuzuka-forma'},
    {nombre:'Onikuma',tradicion:'onikuma-posesion',activar:'pacto-clan-onikuma-posesion',continuar:'pacto-clan-onikuma-desborde',modo:'onikuma-posesion'},
    {nombre:'Tenrō',tradicion:'tenro-manada',activar:'cuerpo-clan-tenro-piel-loba',continuar:'cuerpo-clan-tenro-mordida',modo:'tenro-piel'}
  ];
  for(const c of casos){
    const a=actor({rangos,tradiciones:[c.tradicion],ninken:c.ninken,hitosShinobi:c.hitosShinobi??[]});
    assert.ok(await usar(a,c.activar),`No se pudo activar la forma de ${c.nombre}.`);
    assert.ok(a.effects.some(e=>e.getFlag('ecos-frontera','verbe')?.modo===c.modo),`La forma de ${c.nombre} no registró su modo activo.`);
    assert.ok(await usar(a,c.continuar),`El modo activo de ${c.nombre} no habilitó su técnica derivada.`);
  }
});

test('repertorio: conserva 401, integra linajes, clanes y árboles Hiden, con más del 90% fuera de Forma',()=>{
  const nuevos=D.tecnicas.filter(t=>t.item.flags['ecos-frontera'].verbe.shinobi);
  assert.equal(D.tecnicas.length,754+(D.divinidad?.nuevas??0)+(D.vida?.nuevas??0)+(D.entrenamiento?.nuevas??0)+(D.contra?.nuevas??0)+(D.cargadas?.nuevas??0)+(D.clones?.tecnicas??0)+(D.formaPura?.nuevas??0)+(D.ruptura?.tecnicas??0)+(D.reglas334?.escapes??0)+14+(D.kekkeiNaruto?.tecnicas??0)+(D.umbralTacticas?.nuevas??0)+TECNICAS_CLAN.length+TECNICAS_PACTO_ANIMAL.length);assert.equal(nuevos.length,363+(D.kekkeiNaruto?.tecnicas??0)+TECNICAS_CLAN.length+TECNICAS_PACTO_ANIMAL.length);
  assert.ok(nuevos.filter(t=>t.rama!=='forma').length/nuevos.length>.9);
  assert.deepEqual(validateCatalog(D),[]);
});
test('referencias, requisitos, dados, grados y unidades nativas son coherentes en toda la expansión',()=>{
  const nativos=new Set();
  for(const t of D.tecnicas.filter(t=>t.item.flags['ecos-frontera'].verbe.shinobi)){
    const m=t.item.flags['ecos-frontera'].verbe,a=m.acceso;
    assert.equal(t.origen.obra,"Nimerios",t.id);assert.ok(t.alias.includes(t.origen.nombre));
    for(const [campo,lista,clave]of [['tradicion',D.tradicionesShinobi,'id'],['hito',D.hitosShinobi,'id'],['herencia',D.linajes,'req'],['artefacto',D.artefactosShinobi,'id'],['bestia',D.bestiasShinobi,'id']])
      if(a[campo])assert.ok(lista.some(x=>x[clave]===a[campo]),`${t.id}: ${campo}`);
    if(a.ojo)assert.ok(D.miradas.some(x=>x.id===a.ojo.id&&x.etapas.length>=a.ojo.etapa),t.id);
    if(t.previa)assert.ok(tec(t.previa),t.id);
    assert.ok(['inst','round','minute','hour','day'].includes(t.item.system.duration.units),t.id);
    for(const x of Object.values(t.item.system.activities)){
      assert.match(x._id,/^[a-f0-9]{16}$/);assert.ok(!nativos.has(x._id),t.id);nativos.add(x._id);
      if(x.save)assert.ok(x.save.ability.every(a=>['str','dex','con','int','wis','cha'].includes(a)),t.id);
      for(const p of [x.healing,...(x.damage?.parts??[])].filter(Boolean)){assert.ok(Number.isInteger(p.number)&&p.number>0,t.id);assert.ok([4,6,8,10,12].includes(p.denomination),t.id);}
    }
    if(t.g>=6)assert.equal(t.item.system.uses.max,'1',t.id);
  }
});
test('no hay ciclos entre técnicas previas',()=>{
  const visitar=(id,camino=[])=>{assert.ok(!camino.includes(id),camino.join(' > '));const t=tec(id);if(t?.previa)visitar(t.previa,[...camino,id]);};
  for(const t of D.tecnicas)visitar(t.id);
});
test('aprender no exige activar el ojo; usar sí exige ojo y etapa efectivos',()=>{
  const m={acceso:{ojo:{id:'aster',etapa:4}}},c={estado:{miradas:{aster:4}}};
  assert.equal(accesoShinobi(m,c).ok,true);assert.equal(accesoShinobi(m,c,true).ok,false);
  assert.equal(accesoShinobi(m,{...c,ojosAbiertos:['aster']},true).ok,true);
  assert.equal(accesoShinobi(m,{estado:{miradas:{aster:3}},ojosAbiertos:['aster']}).ok,false);
});
test('abrir los nuevos ojos no exige tenerlos ya abiertos',async()=>{
  for(const [id,tecnicaId] of [
    ['orbe','mirada-orbe-abrir'],['carmesi','mirada-carmesi-abrir'],['brasa','mirada-brasa-abrir'],
    ['aster','mirada-aster-abrir'],['ikkra','mirada-ikkra-abrir'],
    ['jogan','kg-jogan-abrir'],['kokugan','kg-kokugan-abrir'],['senrigan','kg-senrigan-abrir']
  ]){
    const a=actor({miradas:{[id]:1},linaje:id,fuerza:'plena'});
    assert.ok(await usar(a,tecnicaId),id);
    assert.ok(a.effects.some(e=>e.getFlag('ecos-frontera','verbe')?.ojo===id),id);
  }
});
test('las técnicas Kekkei Tōta exigen cada naturaleza y el hito de despertar',()=>{
  const t=tec('kg-tota-jinton-prisma'),m=t.item.flags['ecos-frontera'].verbe;
  const base={estado:{nats:['tierra','viento','fuego'],tradiciones:['jinton'],hitosShinobi:['jinton-maestro']},naturalezas:['tierra','viento','fuego'],familiasSangre:[]};
  assert.equal(accesoShinobi(m,{...base,estado:{...base.estado,nats:['tierra','viento']},naturalezas:['tierra','viento']}).ok,false);
  assert.equal(accesoShinobi(m,{...base,estado:{...base.estado,tradiciones:[]}}).ok,false);
  assert.equal(accesoShinobi(m,{...base,estado:{...base.estado,hitosShinobi:[]}}).ok,false);
  assert.deepEqual(accesoShinobi(m,base),{ok:true});
  assert.equal(D.hitosShinobi.find(h=>h.id==='jinton-maestro').abreSangre,true);
  const maestro=actor({principal:'forma',hitosShinobi:['jinton-maestro']});
  const sinHito=actor({principal:'forma',hitosShinobi:[]});
  assert.equal(V.ramaAbierta(maestro,'sangre'),true);
  assert.equal(V.ramaAbierta(sinHito,'sangre'),false);
});
test('las ramas especiales de Mirada, Vasija y Pacto respetan sus puertas de acceso',()=>{
  const sin=actor({abiertas:[],miradas:{},vasija:{},pactos:[],hitosShinobi:[]});
  assert.equal(V.ramaAbierta(sin,'mirada'),false);
  assert.equal(V.ramaAbierta(actor({miradas:{aster:0}}),'mirada'),false);
  assert.equal(V.ramaAbierta(actor({miradas:{aster:1}}),'mirada'),true);
  assert.equal(V.ramaAbierta(sin,'vasija'),false);
  assert.equal(V.ramaAbierta(actor({vasija:{bestia:'kurama'}}),'vasija'),true);
  assert.equal(V.ramaAbierta(actor({hitosShinobi:['seis-caminos']}),'vasija'),true);
  assert.equal(V.ramaAbierta(sin,'pacto'),false);
  assert.equal(V.ramaAbierta(actor({pactos:[{id:'pacto-test'}]}),'pacto'),true);
});
test('tradición, herencia, hito y huésped son requisitos distintos',()=>{
  assert.equal(accesoShinobi({acceso:{tradicion:'sombra'}},{estado:{tradiciones:['sombra']}}).ok,true);
  assert.equal(accesoShinobi({acceso:{herencia:'Hueso vivo'}},{estado:{tradiciones:['sombra']}}).ok,false);
  assert.equal(accesoShinobi({acceso:{hito:'seis-caminos'}},{estado:{}}).ok,false);
  assert.equal(accesoShinobi({acceso:{bestia:'kurama',vinculo:3}},{estado:{vasija:{bestia:'kurama',vinculo:2}}}).ok,false);
});
test('un artefacto o modo se comprueba también al usar una técnica aprendida',()=>{
  const m={acceso:{artefacto:'totsuka',modo:'susanoo'}};
  assert.equal(accesoShinobi(m,{estado:{}},false).ok,true);
  assert.equal(accesoShinobi(m,{estado:{},artefactos:['totsuka']},true).ok,false);
  assert.equal(accesoShinobi(m,{estado:{},artefactos:['totsuka'],modos:['susanoo']},true).ok,true);
});
test('el desgaste y el sacrificio ocular persisten; la etapa eterna solo evita desgaste nuevo',()=>{
  const m={acceso:{ojo:{id:'aster',etapa:4}},desgasteOjo:'aster'},c={estado:{miradas:{aster:4},desgasteOcular:{aster:6}},ojosAbiertos:['aster']};
  assert.equal(accesoShinobi(m,c,true).ok,false);c.estado.miradas.aster=5;assert.equal(accesoShinobi(m,c,true).ok,true);
  c.estado.ojosSacrificados={aster:2};assert.equal(accesoShinobi(m,c,true).ok,false);
});
test('dividir clones conserva exactamente la energía después del coste y no crea deuda',()=>{
  for(let v=0;v<100;v++)for(let n=1;n<7;n++){
    const r=dividirReserva(v,4,n);assert.equal(r.original+r.comprometido,Math.max(0,v-4));assert.ok(r.porCuerpo>=0);
  }
  assert.equal(dividirReserva(-5,2,3).comprometido,0);
});
test('los clones reservan un saldo real separado y no pueden crear otra formación desde él',async()=>{
  const a=actor({valor:30});const r=await usar(a,'forma-replica-solida');assert.ok(r);
  const e=V.estado(a);assert.equal(e.valor+e.reservaReplicas,30-r.costo);assert.ok(e.reservaReplicas>0);
  assert.equal(await usar(a,'forma-replica-solida',{ecosReplica:true}),false);
  assert.match(tec('forma-replica-solida').texto,/grado 0–2/);assert.doesNotMatch(tec('forma-replica-solida').texto,/No usa técnicas/);
});
test('todas las copias comparten una acción de técnica y gastan solo el saldo dividido',async()=>{
  const a=actor({valor:30});await usar(a,'forma-replica-solida');const antes=V.estado(a).valor,pool=V.estado(a).reservaReplicas;
  game.combat={started:true};const uso=await usar(a,'fuego-aliento',{ecosReplica:true});assert.ok(uso);
  assert.equal(V.estado(a).valor,antes);assert.equal(V.estado(a).reservaReplicas,pool-uso.costo);
  assert.equal(await usar(a,'fuego-aliento',{ecosReplica:true}),false);
  await V._prueba.inicioDeTurno({combatant:{actor:a}});assert.ok(await usar(a,'fuego-aliento',{ecosReplica:true}));
});
test('disipar la formación borra su saldo; una formación vieja no borra la actual',async()=>{
  const a=actor();await usar(a,'forma-replica-solida');const fx=a.effects.find(x=>x.getFlag('ecos-frontera','verbe')?.replicas);
  await V._prueba.alQuitarEfecto({parent:a,getFlag:()=>({replicas:true,nonce:'viejo'})},{});assert.ok(V.estado(a).reservaReplicas>0);
  await V._prueba.alQuitarEfecto(fx,{});assert.equal(V.estado(a).reservaReplicas,0);
});
test('un clon no genera reservas mediante utilidad ni usa técnicas de grado alto',async()=>{
  const a=actor();await usar(a,'forma-replica-solida');
  assert.equal(await usar(a,'forma-andar',{ecosReplica:true}),false);
  assert.equal(await usar(a,'forma-esfera-mayor',{ecosReplica:true}),false);
});
test('depósitos: solo enteros positivos existentes, máximo dos por nivel',()=>{
  assert.deepEqual(depositoReserva({valor:20,almacenado:2,cantidad:8,nivel:5}),{ok:true,valor:12,almacenado:10});
  for(const cantidad of [-1,0,1.5,21,Infinity])assert.equal(depositoReserva({valor:20,almacenado:0,cantidad,nivel:5}).ok,false);
});
test('almacenar descuenta al original y exige aprender el sello',async()=>{
  const a=actor({valor:20});assert.equal(await V.almacenarVerbe(a,5),false);agregar(a,'pulso-centenar-sello');
  assert.equal(await V.almacenarVerbe(a,5),true);assert.equal(V.estado(a).valor,15);assert.equal(V.estado(a).reservaSellada,5);
});
test('retirar una tradición impide usar su técnica ya aprendida',async()=>{
  const t=D.tecnicas.find(t=>t.item.flags['ecos-frontera'].verbe.acceso?.tradicion==='sombra');
  const a=actor();assert.equal(await usar(a,t.id),false);
  V.estado(a).tradiciones=['sombra'];assert.ok(await usar(a,t.id));
  V.estado(a).tradiciones=[];assert.equal(await usar(a,t.id),false);
});
test('un permiso ritual sirve una vez y un descanso largo no vuelve a autorizarlo',async()=>{
  const t=tec('pulso-regeneracion-colectiva');
  assert.ok(t);const a=actor({tradiciones:['medicina-avanzada']});agregar(a,t.id);
  assert.equal(await usar(a,t.id),false);assert.equal(await V.concederShinobi(a,'ritual',t.id),true);
  assert.ok(await usar(a,t.id));assert.equal(V.estado(a).permisosRituales[t.id],false);
  await V.alDescansar(a,{}, {type:'long'});assert.equal(await usar(a,t.id),false);
});
test('la familia de usos se repone solo en descanso largo',async()=>{
  const a=actor({usosFamilia:{'avatar-ocular':true}});
  await V.alDescansar(a,{}, {type:'short'});assert.equal(V.estado(a).usosFamilia['avatar-ocular'],true);
  await V.alDescansar(a,{}, {type:'long'});assert.equal(V.estado(a).usosFamilia['avatar-ocular'],false);
});
test('un jugador no se concede tradiciones, hitos, bestias, permisos o reliquias',async()=>{
  const a=actor();game.user=game.users.get('player');
  for(const [c,v]of [['tradicion','sombra'],['hito',D.hitosShinobi[0].id],['vasija','kurama'],['ritual','x'],['ocular','aster']])assert.equal(await V.concederShinobi(a,c,v),false);
  assert.equal(await V.concederArtefacto(a,'samehada'),false);assert.equal(a.items.length,0);
});
test('transferir descuenta del origen y paga la deuda del receptor a 2:1',async()=>{
  const a=actor({valor:12}),b=actor({valor:-4});assert.equal(await V.transferirVerbe(a,b,6),true);
  assert.equal(V.estado(a).valor,6);assert.equal(V.estado(b).valor,-1);
  assert.equal(await V.transferirVerbe(a,b,7),false);
});
test('transferencia fallida compensa al donante y no duplica energía',async()=>{
  const a=actor({valor:12}),b=actor({valor:0});b.failNextUpdate=true;
  await assert.rejects(V.transferirVerbe(a,b,4));assert.equal(V.estado(a).valor,12);assert.equal(V.estado(b).valor,0);
});
test('una transferencia no pisa el gasto de una actividad nativa pendiente',async()=>{
  const a=actor({valor:12}),b=actor({valor:0}),it=agregar(a,'fuego-aliento'),usage={},updates={};
  assert.notEqual(V.alConsumir({item:it,actor:a},usage,{},updates),false);
  assert.equal(await V.transferirVerbe(a,b,4),false);assert.equal(V.estado(a).valor,12);assert.equal(V.estado(b).valor,0);
  await a.update(updates.actor);await V._prueba.despuesDeUsar({item:it,actor:a},usage);assert.equal(V.estado(a).valor,12-usage.ecosVerbe.costo);
});
test('transferencias opuestas concurrentes no pierden cambios ni se bloquean',async()=>{
  const a=actor({valor:12}),b=actor({valor:12});
  await Promise.all([V.transferirVerbe(a,b,4),V.transferirVerbe(b,a,3)]);
  assert.equal(V.estado(a).valor,11);assert.equal(V.estado(b).valor,13);
});
test('la reliquia se concede una vez y no enseña gratis sus técnicas',async()=>{
  const a=actor();assert.equal(await V.concederArtefacto(a,'samehada'),true);assert.equal(await V.concederArtefacto(a,'samehada'),false);
  assert.equal(a.items.length,1);assert.equal(a.items[0].system.equipped,true);assert.equal(a.items[0].getFlag('ecos-frontera','verbe').id,undefined);
});
test('migrar la antigua puerta fatal conserva gasto y compra y ocurre solo una vez',async()=>{
  const a=actor({cerrojos:7,gastados:38,compras:[{id:'fatal',tipo:'cerrojo',datos:{n:7},trazos:11}]});
  await V._prueba.asegurarRasgos(a);assert.equal(V.estado(a).cerrojos,8);assert.equal(V.estado(a).gastados,38);assert.equal(V.estado(a).compras[0].datos.n,8);
  const n=a.updates.length;await V._prueba.asegurarRasgos(a);assert.equal(a.updates.length,n);
});
test('el séptimo nuevo no mata; el octavo informa el precio fatal al DM',async()=>{
  const a=actor();const e=n=>({parent:a,getFlag:()=>({cerrojo:n})});
  await V._prueba.alQuitarEfecto(e(7),{});assert.equal(a.system.attributes.hp.value,100);assert.equal(a.system.attributes.exhaustion,3);
  await V._prueba.alQuitarEfecto(e(8),{});assert.equal(a.system.attributes.hp.value,0);
});
test('Tormenta pide Agua y Rayo; las naturalezas de sangre no se ocultan tras dos elementos',()=>{
  assert.deepEqual(D.combos.tormenta.de,['agua','rayo']);const a=actor({nats:['fuego','agua']});
  const sangre=D.tecnicas.find(t=>t.nat?.startsWith('sangre:'));assert.ok(sangre);assert.equal(V.naturalezaVisible(a,sangre),true);
});
test('los paneles de huésped, ojos, depósito y clones se renderizan y separan permisos',async()=>{
  const a=actor({linaje:'aster',fuerza:'plena',miradas:{aster:4},vasija:{bestia:'kurama',vinculo:3},reservaReplicas:12});
  agregar(a,'fuego-aliento');agregar(a,'pulso-centenar-sello');
  await a.createEmbeddedDocuments('ActiveEffect',[{flags:{'ecos-frontera':{verbe:{replicas:true}}}}]);
  const p=new V.PanelVerbe(a);p.pestana='dm';let html=await p._renderHTML();assert.match(html,/shinobiTradicion/);assert.match(html,/shinobiBestia/);assert.match(html,/shinobiRitual/);
  game.user=game.users.get('player');p.pestana='jugar';html=await p._renderHTML();assert.match(html,/Usar desde réplica/);assert.match(html,/12 Verbe/);assert.doesNotMatch(html,/shinobiDM/);
  p.pestana='ramas';html=await p._renderHTML();assert.match(html,/Sello del centenar/);assert.match(html,/Aurenox/);
});
test('Meiton absorbe una sola carga validada por el DM y la descarga la consume',async()=>{
  const a=actor({linaje:'kg-meiton',fuerza:'plena',linajeVisible:true,hitosShinobi:['implante-quimera']});
  assert.ok(await usar(a,'kg-meiton-absorber'));
  assert.ok(V.estado(a).cargasShinobi?.meiton,'la reacción debe registrar una carga');
  assert.equal(V.estado(a).cargasShinobi.meiton.grado,7,'la carga conserva el grado efectivo de la reacción');
  assert.equal(await usar(a,'kg-meiton-absorber'),false,'no permite almacenar dos cargas');
  assert.ok(await usar(a,'kg-meiton-devolver'),'el rebote consume la carga almacenada');
  assert.equal(V.estado(a).cargasShinobi?.meiton,null);
  assert.equal(await usar(a,'kg-meiton-devolver'),false,'no puede reflejar sin carga');
  await a.update({'flags.ecos-frontera.verbe.cargasShinobi.meiton':{nonce:'carga-baja',tecnica:'fixture',grado:3}});
  assert.equal(await usar(a,'kg-meiton-devolver'),false,'una carga de grado 3 no alimenta una descarga de grado 5');
  assert.equal(await usar(a,'kg-meiton-estallido'),false,'una carga de grado 3 no alimenta una descarga de grado 7');
  assert.equal(V.estado(a).cargasShinobi.meiton.grado,3,'el intento fallido no consume ni eleva la carga existente');
  await a.update({'flags.ecos-frontera.verbe.cargasShinobi.meiton':null});
  assert.equal(await usar(a,'kg-meiton-absorber'),false,'la absorción de alto grado solo se usa una vez por descanso largo');
  await V.alDescansar(a,{}, {type:'long'});
  assert.ok(await usar(a,'kg-meiton-absorber'),'el descanso largo renueva la absorción');
  assert.ok(await usar(a,'kg-meiton-estallido'));
  assert.equal(V.estado(a).cargasShinobi?.meiton,null);
});

test('la ficha explica requisitos estructurados aunque ya se cumplan',async()=>{
  const a=actor({linaje:'aster',fuerza:'plena',miradas:{aster:4}}),p=new V.PanelVerbe(a);let config;
  foundry.applications.api.DialogV2.wait=c=>{config=c;return Promise.resolve();};
  V.PanelVerbe.DEFAULT_OPTIONS.actions.ficha.call(p,{preventDefault(){}},{dataset:{id:'mirada-aster-luna'}});
  assert.match(config.content,/etapa 4/);assert.match(config.content,/abrir para usar/);assert.match(config.content,/Luna de la pesadilla/);
});


test('el vistazo de sangre oculta técnicas al jugador hasta que el DM revela su linaje',async()=>{
  const tecnicaOsea=tec('sangre-varro-sauce');
  assert.ok(tecnicaOsea,'la técnica ósea de Varro debe existir');
  const a=actor({linaje:'varro',fuerza:'plena',linajeVisible:false});
  let config=null;
  const waitOriginal=foundry.applications.api.DialogV2.wait;
  foundry.applications.api.DialogV2.wait=async opciones=>{config=opciones;return null;};
  try{
    await V.vistazoRama(a,'sangre');
    assert.ok(config?.content,'el vistazo debe abrirse');
    assert.equal(config.content.includes(tecnicaOsea.n),false,'no revela técnicas antes de que el personaje conozca su sangre');

    await a.update({'flags.ecos-frontera.verbe.linajeVisible':true});
    config=null;
    await V.vistazoRama(a,'sangre');
    assert.ok(config?.content,'el vistazo debe poder abrirse tras revelar la sangre');
    assert.equal(config.content.includes(tecnicaOsea.n),true,'la técnica aparece al revelar la sangre');
  } finally {
    if(waitOriginal===undefined) delete foundry.applications.api.DialogV2.wait;
    else foundry.applications.api.DialogV2.wait=waitOriginal;
  }
});


test('clanes y árboles Hiden están registrados en el DM, con patronazgo sin crear nuevas sangres',()=>{
  assert.equal(CLANES_NARUTO.length,52);
  assert.equal(D.clanesShinobi.length,52);
  assert.equal(new Set(D.clanesShinobi.map(x=>x.id)).size,52);
  const dioses=new Set(["maethra","ignis","orun","thalos","nerys","ashka","vhaeros","aster","cendra","varro","nocta","bastio","ennia","moneta","gracefeel","cazador","verde","ikkra","ahnkree","seyra","dhoren"]);
  for(const c of D.clanesShinobi){
    assert.ok(c.nombre&&c.referencia&&c.aldea&&c.categoria&&c.medio,c.id+" debe documentar origen y continuidad");
    assert.ok(dioses.has(c.deidadAsociada),c.id+" debe enlazar a una deidad existente");
    assert.ok(c.vinculoDivino,c.id+" debe explicar que el vínculo es patronazgo/eco");
  }
  assert.equal(D.arbolesHiden.length,15);
  for(const a of D.arbolesHiden){
    assert.ok(D.tradicionesShinobi.some(x=>x.id===a.tradicion),a.id+" tradición inexistente");
    for(const id of a.tecnicas)assert.ok(D.tecnicas.some(x=>x.id===id),a.id+" referencia rota: "+id);
  }
  for(const t of TECNICAS_CLAN){
    const existente=D.tecnicas.find(x=>x.id===t.id);
    assert.ok(existente,"técnica no construida: "+t.rama+"-"+t.id);
    assert.ok(existente.g>=0&&existente.g<=11);
    assert.ok(existente.item.system.activities&&Object.keys(existente.item.system.activities).length);
  }
  assert.ok(D.facultadesPersonales.some(x=>x.id==="hidan"));
  assert.ok(D.facultadesPersonales.some(x=>x.id==="kakuzu"));
  assert.ok(D.facultadesPersonales.some(x=>x.id==="deidara"));
  assert.ok(D.facultadesPersonales.some(x=>x.id==="sasori"));
  for(const facultad of FACULTADES_PERSONALES){
    assert.ok(facultad.nombre&&facultad.referencia,facultad.id+" separa nombre Nimerios y referencia canónica");
    assert.ok(facultad.tecnicas.length>0,facultad.id+" no debe quedar sin técnicas enlazadas");
    for(const id of facultad.tecnicas)assert.ok(D.tecnicas.some(t=>t.id===id),facultad.id+" técnica no enlazada: "+id);
  }
  assert.deepEqual(validateCatalog(D),[]);
});

test('el Compendio DM muestra los 50 relatos divinos y patronazgos sin filtrarlos a jugadores',()=>{
  const linajesConLore=D.linajes.filter(l=>l.loreDivino&&l.vinculoDivino);
  assert.equal(linajesConLore.length,51,'deben estar presentes las 50 sangres previas y la herencia complementaria Uzumaki');
  for(const g of D.kekkeiNaruto.genkai){
    const linaje=D.linajes.find(l=>l.id===g.lineageId);
    assert.ok(linaje?.loreDivino&&linaje.vinculoDivino,g.id+': falta el relato o vínculo divino');
    assert.ok(g.tecnicas.every(id=>D.tecnicas.some(t=>t.id===id)||(g.tecnicasFaltantes??[]).includes(id)),g.id+': enlace ausente no documentado');
  }
  const dm=compendioDMHTML(D);
  assert.match(dm,/Linajes y sangres · relatos divinos/);
  for(const l of linajesConLore)assert.ok(dm.includes(l.loreDivino),l.id+': lore ausente del Compendio DM');
  for(const c of D.clanesShinobi)assert.ok(dm.includes(c.vinculoDivino),c.id+': patronazgo ausente del Compendio DM');
  const jugadores=compendioJugadoresHTML(D);
  assert.equal(jugadores.includes('loreDivino'),false,'el compendio de jugadores no debe exponer el registro divino interno');
  assert.equal(jugadores.includes('Mei Terumī'),false,'el compendio de jugadores no debe revelar referencias canónicas reservadas');
});

test('todos los árboles Hiden conservan una progresión completa, ordenada y enlazada al catálogo',()=>{
  assert.ok(Array.isArray(D.arbolesHiden)&&D.arbolesHiden.length>0);
  for(const arbol of D.arbolesHiden){
    assert.equal(arbol.progresion.length,arbol.tecnicas.length,
      arbol.id+' debe ofrecer un escalón por cada técnica');
    assert.deepEqual(arbol.progresion.map(x=>x.nivelMinimo),
      [...arbol.progresion.map(x=>x.nivelMinimo)].sort((a,b)=>a-b),
      arbol.id+' debe ordenar sus técnicas por nivel mínimo');
    for(const paso of arbol.progresion){
      const tecnica=D.tecnicas.find(x=>x.id===paso.tecnica);
      assert.ok(tecnica,arbol.id+' enlaza una técnica real: '+paso.tecnica);
      assert.equal(paso.grado,Number(tecnica.g),paso.tecnica+' debe mantener el grado del catálogo');
      assert.ok(Number.isInteger(paso.nivelMinimo)&&paso.nivelMinimo>=1,
        paso.tecnica+' debe tener un nivel mínimo válido');
      const meta=tecnica.item?.flags?.["ecos-frontera"]?.verbe;
      const tradicionEsperada=meta?.acceso?.tradicion??arbol.tradicion;
      assert.equal(paso.acceso.tradicion,tradicionEsperada,
        paso.tecnica+' debe conservar el requisito de tradición efectivo de la técnica');
    }
  }
});

test('las técnicas Inuzuka requieren un ninken del clan, separado del Pacto de nacimiento',()=>{
  const meta={acceso:{tradicion:'colmillo',ninken:true}};
  assert.equal(accesoShinobi(meta,{estado:{tradiciones:['colmillo']}}).ok,false);
  assert.equal(accesoShinobi(meta,{estado:{tradiciones:['colmillo'],ninken:{id:'inuzuka'}}}).ok,true);
  assert.equal(accesoShinobi(meta,{estado:{tradiciones:['colmillo'],pactoAnimal:{id:'perro'}}}).ok,false,
    'un Pacto d100 no sustituye el ninken de nacimiento Inuzuka');
});
test('las técnicas conjuntas Inuzuka y los cuatro adiestramientos comparten el requisito ninken',()=>{
  const ids=[
    'cuerpo-clan-inuzuka-gatsuga','cuerpo-clan-inuzuka-sotoro',
    'cuerpo-clan-inuzuka-colmillo-lobo','rastro-inuzuka-adiestramiento-vigor',
    'rastro-inuzuka-adiestramiento-guardia','rastro-inuzuka-adiestramiento-instinto','rastro-inuzuka-adiestramiento-fuerza'
  ];
  for(const id of ids){
    const tecnica=D.tecnicas.find(x=>x.id===id);
    assert.ok(tecnica,id);
    assert.equal(tecnica.item.flags['ecos-frontera'].verbe.acceso.ninken,true,id);
    assert.equal(tecnica.item.flags['ecos-frontera'].verbe.acceso.tradicion,'colmillo',id);
  }
  const arbol=D.arbolesHiden.find(x=>x.id==='inuzuka');
  assert.ok(ids.every(id=>arbol.tecnicas.includes(id)),'el árbol Inuzuka debe incluir técnicas de firma y adiestramientos');
  assert.ok(ids.every(id=>arbol.progresion.some(x=>x.tecnica===id)),'cada técnica Inuzuka debe tener escalón calculado');
});
test('los árboles Hiden exponen niveles mínimos reales y respetan las etapas oculares',()=>{
  const hyuga=D.arbolesHiden.find(x=>x.id==='hyuga');
  assert.ok(hyuga,'la Senda del Puño Suave debe conservar su árbol Hiden');
  assert.deepEqual(hyuga.progresion.map(x=>[x.tecnica,x.grado,x.nivelMinimo]),[
    ['cuerpo-clan-hyuga-tenketsu',2,3],
    ['cuerpo-rotacion-palmas',3,5],
    ['cuerpo-guardian-cauces',4,7],
    ['cuerpo-clan-hyuga-sesenta-y-cuatro',5,9],
    ['cuerpo-clan-hyuga-paso-ocho',7,13],
    ['cuerpo-clan-hyuga-leones',8,16]
  ]);
  const byId=Object.fromEntries(hyuga.progresion.map(x=>[x.tecnica,x]));
  for(const id of hyuga.tecnicas){
    const p=byId[id];
    assert.ok(p,'cada técnica Hiden necesita su escalón: '+id);
    assert.equal(p.acceso.tradicion,'puño-suave',id+' debe exigir enseñanza del Puño Suave');
    assert.equal(p.acceso.ojo?.id,'ikkra',id+' debe depender de Ikkra/Byakugan');
    const etapaEsperada=id==='cuerpo-clan-hyuga-tenketsu'?1:2;
    assert.equal(p.acceso.ojo?.etapa,etapaEsperada,id+' debe exigir la etapa ocular correcta');
  }
  assert.equal(D.linajes.filter(x=>x.id==='ikkra').length,1,
    'Byakugan permanece dentro de la línea Ikkra; no se duplica como otra sangre.');
  assert.equal(D.miradas.filter(x=>x.id==='ikkra').length,1,
    'la mirada Ikkra conserva un único registro ocular.');

  const hozuki=D.arbolesHiden.find(x=>x.id==='hozuki');
  assert.deepEqual(hozuki.tecnicas,['forma-clan-hozuki-chorro','cuerpo-clan-hozuki-manto'],
    'el árbol Hiden Hōzuki solo contiene artes que exigen la tradición acuática');
  const sangre=D.herencias.find(x=>x.sangre==='fluyente');
  assert.ok(sangre.progresion.some(x=>x.tecnica==='sangre-fluyente-bala'));
  assert.ok(sangre.progresion.some(x=>x.tecnica==='sangre-fluyente-agua'));
  assert.ok(sangre.progresion.some(x=>x.tecnica==='sangre-fluyente-vapor'));
});

test('Cuerpo fluyente Hōzuki se registra como herencia complementaria y conserva los gates Hiden',()=>{
  const linaje=D.linajes.find(x=>x.id==='fluyente');
  const herencia=D.herencias.find(x=>x.sangre==='fluyente');
  assert.ok(linaje,'Cuerpo fluyente debe estar registrado como linaje');
  assert.ok(herencia,'Cuerpo fluyente debe estar registrado como herencia');
  assert.equal(linaje.tipoHerencia,'complementaria');
  assert.equal(linaje.deidadAsociada,'thalos');
  assert.equal(herencia.tipo,'herencia complementaria de clan');
  assert.deepEqual(herencia.progresion.map(x=>x.nivel),[1,5,5,7,11,13]);

  const bala=tec('sangre-fluyente-bala').item.flags['ecos-frontera'].verbe;
  const corriente=tec('sangre-fluyente-agua').item.flags['ecos-frontera'].verbe;
  const manguera=tec('forma-clan-hozuki-chorro').item.flags['ecos-frontera'].verbe;
  const manto=tec('cuerpo-clan-hozuki-manto').item.flags['ecos-frontera'].verbe;
  const dobleTecnica=tec('sangre-fluyente-vapor');
  const doble=dobleTecnica.item.flags['ecos-frontera'].verbe;
  for(const meta of [bala,corriente,manguera,manto,doble])assert.equal(meta.acceso.herencia,'Cuerpo fluyente');
  for(const meta of [bala,corriente,doble])assert.equal(meta.acceso.tipoHerencia,'complementaria',
    'las técnicas de sangre Hōzuki deben usar el contrato de herencia complementaria, no el de sangre divina');
  assert.equal(manguera.acceso.tradicion,'hozukis-agua');
  assert.equal(manto.acceso.tradicion,'hozukis-agua');
  assert.equal(accesoShinobi(manguera,{estado:{tradiciones:[]},herencia:'Cuerpo fluyente'}).ok,false,
    'la sangre sola no entrega artes acuáticas Hiden');
  assert.equal(accesoShinobi(manguera,{estado:{tradiciones:['hozukis-agua']},herencia:'Cuerpo fluyente'}).ok,true);
  assert.equal(accesoShinobi(manto,{estado:{tradiciones:['hozukis-agua']},herencia:'Cuerpo fluyente'}).ok,true);
  assert.equal(accesoShinobi(corriente,{estado:{tradiciones:[]},herencia:'Cuerpo fluyente'}).ok,true,
    'la facultad hereditaria no debe exigir una tradición Hiden ajena');
  assert.match(dobleTecnica.item.system.description.value,/única acción ofensiva|una vez por turno/i,
    'el límite del clon debe constar en la descripción nativa de Foundry');
});
test('Vitalidad de la Espiral separa herencia complementaria, Hiden, Pulso y Cadenas',()=>{
  const catalogo={linajes:[],herencias:[],tecnicas:[],combos:{}};
  assert.equal(asegurarHerenciaUzumaki(catalogo),true);
  assert.equal(asegurarHerenciaUzumaki(catalogo),true,'el registro es idempotente');
  assert.equal(catalogo.linajes.filter(x=>x.id==='uzumaki').length,1);
  assert.equal(catalogo.herencias.filter(x=>x.sangre==='uzumaki').length,1);
  const heredada=catalogo.herencias.find(x=>x.sangre==='uzumaki');
  assert.deepEqual(heredada.progresion.map(x=>[x.nivel,x.grado]),[[1,0],[7,4],[11,6],[18,9]],
    'la función idempotente del registro debe exponer el mismo escalonado completo que el compilador');

  const linaje=D.linajes.find(x=>x.id==='uzumaki');
  const herencia=D.herencias.find(x=>x.sangre==='uzumaki');
  assert.ok(linaje,'Uzumaki debe estar registrado en el catálogo');
  assert.ok(D.hitosShinobi.some(x=>x.id==='vitalidad-uzumaki-despertar'),
    'el generador debe conservar el hito de Pulso aun cuando el acceso viva en las flags Foundry');
  assert.ok(D.hitosShinobi.some(x=>x.id==='cadenas-uzumaki-despertar'),
    'el generador debe registrar el despertar excepcional de las Cadenas');
  assert.equal(linaje.tipoHerencia,'complementaria');
  assert.equal(linaje.deidadAsociada,'maethra');
  assert.equal(herencia.tipo,'herencia complementaria de clan');
  assert.deepEqual(herencia.progresion.map(x=>[x.nivel,x.grado]),[[1,0],[7,4],[11,6],[18,9]]);
  assert.deepEqual(herencia.progresion.map(x=>x.tecnica??null),[
    null,'sello-clan-uzumaki-cadenas','sangre-uzumaki-pulso-vital','sello-clan-uzumaki-cadenas-sello'
  ]);
  assert.equal(herencia.progresion[1].hito,'cadenas-uzumaki-despertar');
  assert.equal(herencia.progresion[1].via,'hiden');
  assert.equal(herencia.progresion[1].acceso.tradicion,'uzumaki-fuinjutsu');
  assert.equal(herencia.progresion[2].hito,'vitalidad-uzumaki-despertar');
  assert.equal(herencia.progresion[2].via,'herencia');
  assert.equal(herencia.progresion[3].hito,'cadenas-uzumaki-despertar');
  assert.equal(herencia.progresion[3].via,'hiden');
  for(const paso of herencia.progresion.slice(1)){
    const tecnica=tec(paso.tecnica);
    assert.ok(tecnica,paso.tecnica+' debe existir');
    assert.equal(tecnica.g,paso.grado,'grado de progresión debe coincidir con el catálogo');
    assert.equal(paso.acceso.herencia,'Vitalidad de la Espiral');
    assert.equal(paso.acceso.hitoAprendizaje,paso.hito);
    if(paso.via==='hiden')assert.equal(paso.acceso.tradicion,'uzumaki-fuinjutsu');
  }

  const pulso=tec('sangre-uzumaki-pulso-vital');
  const cadenas=tec('sello-clan-uzumaki-cadenas');
  const historica=tec('sello-cadenas-adamantinas');
  const prision=tec('sello-clan-uzumaki-cadenas-sello');
  const marca=tec('sello-clan-uzumaki-marca');
  assert.ok(pulso&&cadenas&&prision&&marca);
  const pulsoMeta=pulso.item.flags['ecos-frontera'].verbe;
  assert.equal(pulsoMeta.acceso.hitoAprendizaje,'vitalidad-uzumaki-despertar',
    'Pulso debe exigir el hito para aprenderlo, no para usar una compra histórica.');
  assert.equal(pulsoMeta.acceso.hito,undefined);
  assert.equal(accesoShinobi(pulsoMeta,{estado:{hitosShinobi:[]},herencia:'Vitalidad de la Espiral'},true).ok,true,
    'una compra histórica de Pulso sigue siendo utilizable sin conservar el hito de aprendizaje');
  const cadenaMeta=cadenas.item.flags['ecos-frontera'].verbe;
  assert.equal(cadenaMeta.acceso.hitoAprendizaje,'cadenas-uzumaki-despertar');
  assert.equal(cadenaMeta.acceso.hito,undefined);
  assert.equal(accesoShinobi(cadenaMeta,{estado:{tradiciones:['uzumaki-fuinjutsu'],hitosShinobi:[]},herencia:'Vitalidad de la Espiral'},true).ok,true,
    'las Cadenas ya aprendidas no pierden su uso si el hito de adquisición deja de figurar');
  const historicaMeta=historica.item.flags['ecos-frontera'].verbe;
  const prisionMeta=prision.item.flags['ecos-frontera'].verbe;

  assert.equal(accesoShinobi(pulsoMeta,{estado:{hitosShinobi:[]},herencia:'Vitalidad de la Espiral'}).ok,false);
  assert.equal(accesoShinobi(pulsoMeta,{estado:{hitosShinobi:['vitalidad-uzumaki-despertar'],fuerza:'ninguna'},herencia:'Vitalidad de la Espiral'}).ok,true,
    'la herencia complementaria no requiere escala de sangre divina');
  assert.equal(accesoShinobi(pulsoMeta,{estado:{hitosShinobi:['vitalidad-uzumaki-despertar']},herencia:'otra'}).ok,false);

  const soloTradicion={estado:{tradiciones:['uzumaki-fuinjutsu'],hitosShinobi:[]},herencia:'Vitalidad de la Espiral'};
  const conHito={estado:{tradiciones:['uzumaki-fuinjutsu'],hitosShinobi:['cadenas-uzumaki-despertar'],fuerza:'ninguna'},herencia:'Vitalidad de la Espiral'};
  assert.equal(accesoShinobi(cadenaMeta,soloTradicion).ok,false,'la tradición sola no despierta las Cadenas');
  assert.equal(accesoShinobi(cadenaMeta,conHito).ok,true);
  assert.equal(accesoShinobi(cadenaMeta,{...conHito,herencia:'otra'}).ok,false);
  assert.equal(accesoShinobi(prisionMeta,soloTradicion).ok,false,'la Prisión también exige el hito individual');
  assert.equal(prisionMeta.acceso.hitoAprendizaje,'cadenas-uzumaki-despertar');
  assert.equal(prisionMeta.acceso.hito,undefined);
  assert.equal(accesoShinobi(prisionMeta,conHito).ok,true);
  assert.equal(accesoShinobi(prisionMeta,{...soloTradicion},true).ok,true,
    'la Prisión autorizada y ya aprendida no vuelve a exigir el hito de adquisición');
  assert.equal(accesoShinobi(marca,{estado:{tradiciones:['uzumaki-fuinjutsu']}}).ok,true,
    'las fórmulas comunes no piden despertar de Cadenas');

  assert.equal(historica.id,'sello-cadenas-adamantinas','se conserva el ID histórico');
  assert.equal(historicaMeta.acceso.tradicion,'uzumaki-fuinjutsu');
  assert.equal(historicaMeta.acceso.hitoAprendizaje,'cadenas-uzumaki-despertar');
  const legadoSinHito={estado:{tradiciones:['uzumaki-fuinjutsu'],hitosShinobi:[],fuerza:'ninguna'},herencia:'Reserva desbordada'};
  const legadoConHito={estado:{tradiciones:['uzumaki-fuinjutsu'],hitosShinobi:['cadenas-uzumaki-despertar'],fuerza:'ninguna'},herencia:'Reserva desbordada'};
  assert.equal(accesoShinobi(historicaMeta,legadoSinHito).ok,false,
    'el ID histórico exige el hito para aprenderlo de nuevo');
  assert.equal(accesoShinobi(historicaMeta,legadoConHito).ok,true);
  assert.equal(accesoShinobi(historicaMeta,legadoSinHito,true).ok,true,
    'una técnica histórica ya adquirida sigue siendo utilizable sin revocar la compra');

  const actividad=Object.values(pulso.item.system.activities)[0];
  assert.equal(actividad.type,'heal');
  assert.equal(pulso.item.system.target.affects.type,'self');
  assert.equal(pulso.item.system.uses.max,'1');
  assert.deepEqual(pulso.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}]);
  assert.match(pulso.texto,/Una vez por Descanso Largo/);
  assert.match(pulso.texto,/no resucita/i);
  assert.ok(linaje.loreDivino?.includes('no desciende de Maethra'));
  assert.equal(linaje.vinculoDivino?.tipo,'patronazgo mortal');
});

test('las píldoras Akimichi exigen la secuencia verde-amarilla-roja y cobran el precio final',async()=>{
  const a=actor({valor:80,tradiciones:['expansion'],hitosShinobi:['pildora-chile-rojo','mariposa-akimichi']});
  const verde='cuerpo-clan-akimichi-pildora-verde', amarilla='cuerpo-clan-akimichi-pildora-amarilla', roja='cuerpo-clan-akimichi-pildora-roja';
  assert.equal(await usar(a,amarilla),false,'la amarilla no puede saltarse la verde');
  assert.equal(await usar(a,roja),false,'la roja no puede saltarse la amarilla');
  assert.ok(await usar(a,verde));
  assert.ok(a.effects.some(e=>e.getFlag('ecos-frontera','verbe')?.modo==='akimichi-pildora-verde'));
  assert.ok(await usar(a,amarilla));
  assert.equal(a.effects.filter(e=>e.getFlag('ecos-frontera','verbe')?.grupoModo==='akimichi-mariposa').length,1,'la amarilla sustituye a la verde, no acumula el modo');
  assert.equal(await usar(a,verde),false,'cada etapa solo puede ingerirse una vez por Descanso Largo');
  assert.ok(await usar(a,roja));
  const rojaActiva=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.caerAlTerminar);
  assert.ok(rojaActiva,'la píldora roja debe registrar su secuela de cierre');
  assert.equal(await usar(a,'cuerpo-clan-akimichi-mariposa'),false,'la forma controlada no puede reemplazar la roja para eludir su precio');
  await V._prueba.alQuitarEfecto(rojaActiva,{ecosSinCierre:true});
  assert.equal(a.system.attributes.hp.value,0,'al terminar, la píldora roja deja al usuario inconsciente a 0 PG');
  assert.equal(a.system.attributes.exhaustion,2,'al terminar, la píldora roja aplica dos niveles de Agotamiento');
});

test('los hitos de aprendizaje plurales exigen todos los requisitos solo al aprender',()=>{
  const tecnica={acceso:{
    herencia:'Vitalidad de la Espiral',
    hitoAprendizaje:'maestro-de-sellos',
    hitos:['pergamino-recuperado','entrenamiento-completado']
  }};
  const base={herencia:'Vitalidad de la Espiral',estado:{hitosShinobi:[]}};
  assert.equal(accesoShinobi(tecnica,base).ok,false,'no debe comprar sin ninguno de los hitos');
  assert.equal(accesoShinobi(tecnica,{...base,estado:{hitosShinobi:['maestro-de-sellos','pergamino-recuperado']}}).ok,false,
    'no debe bastar con solo una parte de la lista plural');
  assert.equal(accesoShinobi(tecnica,{...base,estado:{hitosShinobi:['maestro-de-sellos','pergamino-recuperado','entrenamiento-completado']}}).ok,true,
    'debe permitir aprender al cumplir los tres hitos');
  assert.equal(accesoShinobi(tecnica,base,true).ok,true,
    'los hitos de adquisición no bloquean la ejecución de una técnica ya comprada');
});
