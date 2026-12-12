import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {MockActor,MockItem,MockEffect,resetEnvironment,notices} from './helpers/foundry.mjs';
import {readCatalog,validateCatalog} from '../tools/catalog.mjs';
import {NIVEL_GRADO,maximoPorNivel,limiteEscalado,limiteDadosExtra,cuotasPoder,permisoCuota,permisoTurno,validarConcentraciones,permiteDosOceanos,pisoCosto,requisitoDote} from '../scripts/verbe-progression.js';
import * as V from '../scripts/verbe.js';
import {accesoShinobi} from '../scripts/verbe-shinobi.js';
const D=readCatalog(),tec=id=>D.tecnicas.find(t=>t.id===id),dote=id=>D.dotes.find(d=>d.id===id);
const senda=(rama,n=4)=>Array.from({length:n},(_,i)=>`senda-${rama}-${i+1}`);
const todas=D.ramas.flatMap(r=>senda(r.id));
beforeEach(()=>{resetEnvironment();V.usarDatos(D,'activo');});
const actor=(nivel=20,patch={})=>new MockActor(nivel,{progresionVersion:1,shinobiVersion:1,valor:150,principal:'forma',rangos:Object.fromEntries(D.ramas.map(r=>[r.id,5])),dotes:[...todas,'ascension-mitica','ascension-trascendente'],hitosShinobi:['prueba-mitica','prueba-trascendente'],...patch});
const agregar=(a,id)=>{const i=new MockItem(V.datosItem(a,tec(id)),a);a.items.push(i);return i;};
async function usar(a,id,scaling=0){const item=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.id===id)??agregar(a,id),activity={actor:a,item},usage={scaling},updates={};if(V.alConsumir(activity,usage,{},updates)===false)return false;await a.update(updates.actor);await V._prueba.despuesDeUsar(activity,usage);return usage.ecosVerbe;}
async function poder(a,id){const item=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.dote===id),activity={actor:a,item},usage={},updates={};assert.ok(item,id);if(V.alConsumir(activity,usage,{},updates)===false)return false;await a.update(updates.actor);await V._prueba.despuesDeUsar(activity,usage);return true;}
test('dotes: 219 base más las de clones, cuatro pasos para cada rama y requisitos sin ciclos ni referencias rotas',()=>{
  assert.equal(D.dotes.length,219+(D.clones?.dotes??0)+(D.ruptura?.dotes??0)+(D.legados?.dotes??0)+(D.reglas334?.dotes??0)+(D.ajustes362?.dotes??0)+(D.ajustes365?.dotes??0)+(D.ajustes368?.dotes??0));assert.equal(D.dotes.filter(d=>d.evolucion).length,64);assert.deepEqual(validateCatalog(D),[]);
  const visitar=(id,camino=[])=>{assert.ok(!camino.includes(id),id);for(const p of dote(id).requisitos?.dotes??[])visitar(p,[...camino,id]);};
  for(const d of D.dotes)visitar(d.id);for(const r of D.ramas)for(const id of senda(r.id))assert.ok(dote(id));
});
test('los grados fuertes llegan exactamente en las etapas 11,16,18,19,20',()=>{
  for(let g=1;g<=11;g++){assert.equal(maximoPorNivel(NIVEL_GRADO[g]),g);if(NIVEL_GRADO[g]>1)assert.ok(maximoPorNivel(NIVEL_GRADO[g]-1)<g);}
  assert.equal(V.gradoMax(actor(15)),7);assert.equal(V.gradoMax(actor(16)),8);assert.equal(V.gradoMax(actor(17)),8);assert.equal(V.gradoMax(actor(18)),9);
});
test('una senda exige sus anteriores, el nivel y el rango; no se compra por solo tener Trazos',async()=>{
  const a=actor(11,{dotes:[],rangos:{forma:3}});assert.equal(V.cumpleReqDote(a,dote('senda-forma-3')).ok,false);
  for(const id of senda('forma',3))assert.equal(await V.comprarDote(a,id),true,id);
  assert.equal(V.estado(a).gastados,9);assert.equal(V.cumpleReqDote(a,dote('senda-forma-4')).ok,false);
});
test('un rango sin senda no permite aprender un poder mayor; sí puede conservar uno legado',async()=>{
  const a=actor(20,{dotes:[]}),t=tec('forma-ultima');assert.equal(V.requisitos(a,t).ok,false);agregar(a,t.id);
  assert.equal(await usar(a,t.id),false);V.estado(a).poderesLegados=[t.id];assert.ok(await usar(a,t.id));
});
test('regalar una técnica no omite su nivel ni le concede ascensiones',async()=>{
  const a=actor(5,{dotes:[]});assert.equal(await V.aprender(a,tec('forma-ultima'),{gratis:true}),true);
  assert.equal(await usar(a,'forma-ultima'),false);assert.equal(V.estado(a).valor,150);
});
test('ascensiones exigen Leyenda y un hito real del DM; un jugador no puede aprobarse ese hito',async()=>{
  const a=actor(19,{dotes:senda('forma'),hitosShinobi:[]});assert.equal(V.cumpleReqDote(a,dote('ascension-mitica')).ok,false);
  game.user=game.users.get('player');assert.equal(await V.concederShinobi(a,'hito','prueba-mitica'),false);
  game.user=game.users.get('gm');assert.equal(await V.concederShinobi(a,'hito','prueba-mitica'),true);assert.equal(await V.comprarDote(a,'ascension-mitica'),true);
});
test('devolver una dote previa desactiva los beneficios y el acceso de sus descendientes',async()=>{
  const a=actor(20,{dotes:senda('forma')});assert.ok(V.efectosDotes(a).some(e=>e.accesoMayor==='forma'));
  V.estado(a).dotes=V.estado(a).dotes.filter(id=>id!=='senda-forma-1');
  assert.ok(!V.efectosDotes(a).some(e=>e.accesoMayor==='forma'));assert.equal(V.requisitos(a,tec('fuego-sol')).ok,false);
});
test('los usos altos se comparten aunque se cambie de técnica, rama o variante',async()=>{
  const a=actor(11);assert.ok(await usar(a,'forma-lanza'));assert.ok(await usar(a,'agua-cascada'));
  assert.equal(V.estado(a).cuotasPoder.mayores,2);assert.equal(await usar(a,'rayo-cadena'),false);
  await V.alDescansar(a,{}, {type:'short'});assert.equal(await usar(a,'rayo-cadena'),false);
  await V.alDescansar(a,{}, {type:'long'});assert.ok(await usar(a,'rayo-cadena'));
});
test('una sola culminación de grado 11 en total; los modos y remates comparten las culminaciones',async()=>{
  const a=actor();assert.ok(await usar(a,'forma-ultima'));assert.equal(await usar(a,'cuerpo-sin-techo'),false);
  assert.equal(V.estado(a).cuotasPoder.culminaciones,1);assert.equal(V.estado(a).cuotasPoder.trascendentes,1);
});
test('las cuotas son finitas y varias Leyendas no multiplican el uso adicional',()=>{
  for(let n=1;n<=20;n++){const q=cuotasPoder(n,todas);assert.ok(q.mayores<=5&&q.culminaciones<=3&&q.trascendentes<=1);}
  assert.deepEqual(cuotasPoder(20,senda('forma')),cuotasPoder(20,todas));
});
test('elevar una técnica exige dados de escalado, nivel, rango y un máximo de tres grados adicionales',()=>{
  assert.equal(limiteEscalado({g:1,sube:'+1d6'},{nivel:20,rangoMax:11}),4);
  assert.equal(limiteEscalado({g:1,sube:'+1d6'},{nivel:20,rangoMax:11,profundo:2}),6);
  assert.equal(limiteEscalado({g:1,sube:null},{nivel:20,rangoMax:11}),1);
  assert.equal(limiteEscalado({g:11,sube:'+1d6'},{nivel:1,rangoMax:11}),1);
  const a=actor(20,{dotes:[]});assert.equal(V.gradoUsable(a,tec('forma-esfera').item.flags['ecos-frontera'].verbe),5);
});
test('elevar hacia grado 6 sin la senda se bloquea en vista y consumo',async()=>{
  const a=actor(11,{dotes:[]}),t=tec('fuego-gran-soplo');agregar(a,t.id);
  assert.equal(V.previsualizarUso(a,t.item.flags['ecos-frontera'].verbe,6).ok,false);assert.equal(await usar(a,t.id,3),false);
});
test('ni múltiples descuentos ni el clima bajan los poderes altos a un punto de Verbe',()=>{
  const a=actor(20,{dotes:[...todas,'raiz-de-rama','maestria-control','control-fino','combinacion-preparada'],maestria:'forma',cultivos:{'fuego-sol':{nivel:3,mejoras:['verbe','verbe','verbe']}}});
  game.modules.set('ecos-frontera',{api:{climaVerbe:()=>({favor:['fuego']})}});
  for(let g=1;g<=11;g++)assert.ok(V.costoUso(a,{id:'fuego-sol',rama:'forma',sec:'combo',nat:'fuego',g},g)>=pisoCosto(g,D.costo));
});
test('todos los bonos de dados se limitan y los de curación múltiple se reparten',()=>{
  const a=actor(20,{afinidad:{fuego:3},dotes:[...todas,'practica-control','forma-afilada','control-fino','manos-tibias','senda-pulso-2'],cultivos:{'fuego-aliento':{nivel:3,mejoras:['dado','dado','dado']}}});
  const m=tec('fuego-aliento').item.flags['ecos-frontera'].verbe;assert.ok(V.dadosExtraBrutos(a,m)>V.dadosExtra(a,m));assert.equal(V.dadosExtra(a,m),limiteDadosExtra(1));
  assert.ok(V.efectosDotes(a).some(ef=>ef.cura?.pulso),'Pulso medido debe estar activo cuando sus requisitos se cumplen');
  const t=tec('pulso-curacion-red'),data=V.datosItem(a,t),act=Object.values(data.system.activities)[0];assert.match(act.healing.bonus,/floor\(\(@prof\) \/ 6\)/);
});
test('los rituales no se convierten en una acción al conservar un cultivo antiguo de rapidez',()=>{
  const t=tec('pacto-reanimacion'),a=actor(20,{cultivos:{[t.id]:{nivel:1,mejoras:['rapida']}}});
  assert.deepEqual(V.datosItem(a,t).system.activation,t.item.system.activation);
});
test('los aumentos de alcance y área tienen máximos conjuntos',()=>{
  const t=tec('fuego-gran-soplo'),a=actor(20,{dotes:['alcance-largo','area-ancha'],cultivos:{[t.id]:{nivel:2,mejoras:['area','area']}}}),data=V.datosItem(a,t);
  const f=data.system.target.template.units==='ft'?1/0.3:1;
  assert.ok(data.system.target.template.size<=t.item.system.target.template.size*f*2+0.01);
});
test('Dos hilos permite dos concentraciones con una menor y bloquea dos altas o una tercera',()=>{
  assert.equal(validarConcentraciones({existentes:[{id:'a',grado:7}],grado:6,nivel:16,doble:true}).ok,false);
  assert.equal(validarConcentraciones({existentes:[{id:'a',grado:7}],grado:3,nivel:16,doble:true}).ok,true);
  assert.equal(validarConcentraciones({existentes:[{id:'a',grado:7}],grado:5,nivel:17,doble:true}).ok,true);
  assert.equal(validarConcentraciones({existentes:[{id:'a',grado:1},{id:'b',grado:2}],grado:1,nivel:20,doble:true}).ok,false);
});
test('Un latido antes solo está activo con el linaje admitido, fuerza, nivel y Marca de Orun',()=>{
  const dotes=['legado-orun-marca','legado-orun-3-1'];
  const orun=actor(3,{linaje:'orun',fuerza:'debil',dotes:[...todas,...dotes]});
  assert.ok(V.dotesActivas(orun).includes('legado-orun-3-1'),'Orun con sangre Débil, nivel 3 y Marca activa la ventaja');
  const orbita=actor(3,{linaje:'orbe',fuerza:'debil',dotes:[...todas,...dotes]});
  assert.ok(V.dotesActivas(orbita).includes('legado-orun-3-1'),'el sublinaje admitido también recibe el legado');
  V.estado(orun).linaje='ikkra';
  assert.equal(V.dotesActivas(orun).includes('legado-orun-3-1'),false,'cambiar a otra sangre desactiva la ventaja');
  V.estado(orun).linaje='orun';
  V.estado(orun).fuerza='rastro';
  assert.equal(V.dotesActivas(orun).includes('legado-orun-3-1'),false,'Rastro no cumple la fuerza Débil mínima');
  V.estado(orun).fuerza='debil';
  V.estado(orun).dotes=V.estado(orun).dotes.filter(id=>id!=='legado-orun-marca');
  assert.equal(V.dotesActivas(orun).includes('legado-orun-3-1'),false,'sin la Marca no se cumple el prerrequisito de rama');
  const nivelBajo=actor(2,{linaje:'orun',fuerza:'debil',dotes:[...todas,...dotes]});
  assert.equal(V.dotesActivas(nivelBajo).includes('legado-orun-3-1'),false,'no se activa antes del nivel 3');
});

test('Dos océanos permite una segunda concentración de grado alto solo si ambas técnicas son de Agua',()=>{
  assert.match(dote('legado-thalos-1-3').automatizacion,/^Automática:/,'la dote hereditaria debe estar registrada como efecto automatizado');
  const agua=[{id:'efecto-agua',grado:9,nat:'agua'}];
  assert.equal(permiteDosOceanos({herencia:true,naturaleza:'agua',existentes:agua}),true);
  assert.equal(permiteDosOceanos({herencia:false,naturaleza:'agua',existentes:agua}),false);
  assert.equal(permiteDosOceanos({herencia:true,naturaleza:'fuego',existentes:agua}),false);
  assert.equal(permiteDosOceanos({herencia:true,naturaleza:'agua',existentes:[{id:'efecto-fuego',grado:2,nat:'fuego'}]}),false);
  assert.equal(permiteDosOceanos({herencia:true,naturaleza:'agua',existentes:[...agua,{id:'otro',grado:2,nat:'agua'}]}),false);
  assert.equal(validarConcentraciones({existentes:agua,grado:9,nivel:16,doble:true,dobleSinLimite:true}).ok,true,'no aplica el tope de Dos hilos');
  assert.equal(validarConcentraciones({existentes:[...agua,{id:'otro',grado:2,nat:'agua'}],grado:9,nivel:20,doble:true,dobleSinLimite:true}).ok,false,'nunca permite una tercera concentración');
});
test('Dos océanos aplica en el consumo nativo con una técnica real de Agua y Concentración',()=>{
  const agua=tec('forma-burbuja-transporte');
  assert.ok(agua,'Burbuja del viajero debe existir en el catálogo');
  assert.equal(agua.item.flags['ecos-frontera'].verbe.nat,'agua','la naturaleza debe proceder del catálogo, no de un parche de prueba');
  assert.ok(agua.item.system.properties.includes('concentration'),'la ficha real debe declarar Concentración');
  const a=actor(16,{linaje:'thalos',fuerza:'plena',dotes:[...todas,'legado-thalos-marca','legado-thalos-1-1','legado-thalos-1-2','legado-thalos-1-3'],tradiciones:['sabio-sapo']});
  const anterior=agregar(a,'forma-burbuja-transporte');
  const actual=agregar(a,'forma-burbuja-transporte');
  assert.equal(anterior.getFlag('ecos-frontera','verbe').nat,'agua');
  assert.equal(actual.getFlag('ecos-frontera','verbe').nat,'agua');
  a.effects.push(new MockEffect({statuses:['concentrating'],flags:{dnd5e:{item:{id:anterior.id}}}},a));
  const usage={},updates={};
  assert.notEqual(V.alConsumir({actor:a,item:actual},usage,{},updates),false,'Dos océanos debe permitir la segunda Concentración de Agua sin falsificar la naturaleza');
});
test('Dos océanos se desactiva cuando el DM cambia la sangre del portador',()=>{
  const a=actor(16,{
    linaje:'thalos',
    fuerza:'plena',
    dotes:[...todas,'legado-thalos-marca','legado-thalos-1-1','legado-thalos-1-2','legado-thalos-1-3'],
    tradiciones:['sabio-sapo']
  });
  assert.ok(V.dotesActivas(a).includes('legado-thalos-1-3'),'el linaje y la cadena completa activan Dos océanos');
  const anterior=agregar(a,'forma-burbuja-transporte');
  const actual=agregar(a,'forma-burbuja-transporte');
  a.effects.push(new MockEffect({statuses:['concentrating'],flags:{dnd5e:{item:{id:anterior.id}}}},a));
  V.estado(a).linaje='ikkra';
  assert.equal(V.dotesActivas(a).includes('legado-thalos-1-3'),false,'el cambio de sangre invalida el legado anterior');
  const antes=V.estado(a).valor,usage={},updates={};
  assert.equal(V.alConsumir({actor:a,item:actual},usage,{},updates),false,'no conserva una excepción de concentración de la sangre anterior');
  assert.equal(V.estado(a).valor,antes,'el intento incompatible no cobra Verbe');
});
test('una dote hereditaria conservada en el historial se marca inactiva al cambiar de sangre',async()=>{
  const arbol=['legado-thalos-marca','legado-thalos-1-1','legado-thalos-1-2','legado-thalos-1-3'];
  const a=actor(16,{linaje:'thalos',fuerza:'plena',dotes:[...todas,...arbol]});
  await V._prueba.asegurarRasgos(a);
  const id='legado-thalos-1-3';
  let item=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.dote===id);
  assert.ok(item);
  assert.doesNotMatch(item.system.description.value,/Legado inactivo/);
  V.estado(a).linaje='ikkra';
  await V._prueba.asegurarRasgos(a);
  item=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.dote===id);
  assert.ok(item,'no se elimina la dote histórica');
  assert.match(item.system.description.value,/Legado inactivo/);
  assert.ok(V.estado(a).dotes.includes(id),'no se borra la compra del historial');
});
test('el consumo nativo rechaza una concentración incompatible y conserva la reserva',async()=>{
  const a=actor(16,{dotes:[...todas,'dos-hilos'],tradiciones:['sabio-sapo']});const it=new MockItem({type:'spell',system:{level:7}},a);a.items.push(it);
  a.effects.push(new MockEffect({statuses:['concentrating'],flags:{dnd5e:{item:{id:it.id}}}},a));
  assert.equal(await usar(a,'quietud-modo-sapo'),false);assert.equal(V.estado(a).valor,150);assert.match(notices.at(-1).msg,/Dos hilos/);
});
test('el efecto propio se liga a la concentración de su técnica y no a otra anterior',async()=>{
  const a=actor(),it=agregar(a,'quietud-modo-sapo');
  const vieja=new MockEffect({statuses:['concentrating'],flags:{dnd5e:{item:{id:'otra'}}}},a),nueva=new MockEffect({statuses:['concentrating'],flags:{dnd5e:{item:{id:it.id}}}},a);
  a.effects.push(vieja,nueva);await V._prueba.despuesDeUsar({item:it,actor:a},{ecosVerbe:{nonce:'prueba',despues:10,grado:5}});
  assert.equal(a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.modo==='sabio').getFlag('ecos-frontera','verbe').deConcentracion,nueva.id);
});
test('las dotes activables pagan una vez, no aceptan deuda y duran lo anunciado',async()=>{
  const a=actor(20,{dotes:['guardia-concentrada','concentracion-hierro'],valor:8});await V._prueba.asegurarRasgos(a);
  const it=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.dote==='guardia-concentrada'),act=Object.values(it.system.activities)[0];
  assert.equal(act.activation.override,true);assert.equal(act.activation.type,'bonus');assert.equal(act.target.affects.type,'self');
  assert.ok(await poder(a,'guardia-concentrada'));assert.equal(V.estado(a).valor,6);assert.ok(a.effects.some(e=>e.duration.seconds===18));
  assert.equal(await poder(a,'guardia-concentrada'),false);await V.alDescansar(a,{}, {type:'short'});assert.equal(await poder(a,'guardia-concentrada'),false);
  await V.alDescansar(a,{}, {type:'long'});V.estado(a).valor=-1;assert.equal(await poder(a,'guardia-concentrada'),false);
});
test('Cuerpo de agua crea una actividad de acción y aplica resistencia a los tres daños físicos durante un asalto',async()=>{
  const id='legado-thalos-1-2', d=dote(id);
  assert.ok(d?.poder,'el catálogo debe declarar el poder activo del legado');
  assert.equal(d.poder.descansoCorto,true);
  assert.equal(d.poder.tiempo,'action');
  assert.equal(d.poder.duracion,6);
  assert.deepEqual(d.poder.ae.map(([key,mode,value])=>[key,mode,value]),[
    ['system.traits.dr.value',2,'bludgeoning'],
    ['system.traits.dr.value',2,'piercing'],
    ['system.traits.dr.value',2,'slashing']
  ]);
  const a=actor(7,{linaje:'thalos',fuerza:'media',linajeVisible:true,dotes:['legado-thalos-marca','legado-thalos-1-1',id]});
  await V._prueba.asegurarRasgos(a);
  const item=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.dote===id);
  assert.ok(item,'la dote debe generar su rasgo en la hoja');
  assert.equal(item.system.uses.recovery[0].period,'sr','Foundry también debe mostrar la recuperación en descanso corto');
  const activity=Object.values(item.system.activities)[0];
  assert.equal(activity.activation.type,'action');
  assert.equal(activity.duration.units,'round');
  assert.equal(activity.duration.value,1);
  assert.deepEqual(item.effects[0].changes.map(c=>[c.key,Number(c.mode),c.value]),d.poder.ae.map(([key,mode,value])=>[key,mode,String(value)]));
  assert.ok(await poder(a,id),'el legado activo debe poder liberarse');
  const effect=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.grupoModo===`dote:${id}`);
  assert.ok(effect,'la activación debe crear el efecto sobre el usuario');
  assert.equal(effect.duration.seconds,6);
  assert.deepEqual(effect.changes.map(c=>[c.key,Number(c.mode),c.value]),d.poder.ae.map(([key,mode,value])=>[key,mode,String(value)]));
});
test('Cuerpo de agua se recupera en Descanso Corto sin renovar los poderes diarios',async()=>{
  const id='legado-thalos-1-2';
  const a=actor(7,{linaje:'thalos',fuerza:'media',linajeVisible:true,dotes:['legado-thalos-marca','legado-thalos-1-1',id,'segundo-aliento']});
  await V._prueba.asegurarRasgos(a);
  assert.ok(await poder(a,id));
  assert.equal(V.estado(a).usosDote[id],true);
  assert.equal(await poder(a,id),false,'no puede activarse dos veces antes del descanso');
  V.estado(a).usosDote['segundo-aliento']=true;
  await V.alDescansar(a,{}, {type:'short'});
  assert.equal(V.estado(a).usosDote[id],false,'el descanso corto restaura Cuerpo de agua');
  assert.equal(V.estado(a).usosDote['segundo-aliento'],true,'el descanso corto no renueva poderes diarios');
  assert.ok(await poder(a,id),'se puede volver a activar después del descanso corto');
  await V.alDescansar(a,{}, {type:'long'});
  assert.equal(V.estado(a).usosDote[id],false);
  assert.equal(V.estado(a).usosDote['segundo-aliento'],false,'el descanso largo restaura también los poderes diarios');
});
test('Renovación del centenar exige dieciséis puntos y los consume sin devolverlos',async()=>{
  const a=actor(16,{valor:50,reservaSellada:15,dotes:[...todas,'practica-control','control-fino']});
  assert.equal(await usar(a,'pulso-renovacion-centenar'),false);assert.equal(V.estado(a).valor,50);
  V.estado(a).reservaSellada=16;const uso=await usar(a,'pulso-renovacion-centenar');assert.ok(uso);
  assert.equal(V.estado(a).reservaSellada,0);assert.equal(V.estado(a).valor,50-uso.costo);
});
test('Corona requiere realmente el avatar y el modo compuesto conserva sus claves de energía',()=>{
  const m=tec('quietud-brazos-corona').item.flags['ecos-frontera'].verbe;
  assert.equal(accesoShinobi(m,{estado:{},herencia:'Savia en las venas',modos:['sabio']},true).ok,false);
  assert.equal(accesoShinobi(m,{estado:{},herencia:'Savia en las venas',modos:['sabio','mil-brazos']},true).ok,true);
  assert.ok(tec('vasija-modo-combinado').item.effects.some(e=>e.flags['ecos-frontera'].verbe.modosConcedidos.includes('sabio')));
});
test('recuperación activable paga deuda a 2:1 y comparte el presupuesto breve',async()=>{
  const a=actor(11,{dotes:['ultima-gota','segundo-aliento'],valor:-5});await V._prueba.asegurarRasgos(a);
  assert.ok(await poder(a,'ultima-gota'));assert.equal(V.estado(a).valor,-4);assert.equal(V.estado(a).recResto,1);
  assert.ok(await poder(a,'segundo-aliento'));assert.equal(V.estado(a).valor,-2);assert.equal(V.estado(a).recCortos,6);
});
test('refrescar dotes conserva sus usos nativos y no duplica rasgos',async()=>{
  const a=actor(20,{dotes:['segundo-aliento']});await V._prueba.asegurarRasgos(a);const it=a.items.find(i=>i.getFlag('ecos-frontera','verbe')?.dote==='segundo-aliento');it.system.uses.spent=1;
  it.flags['ecos-frontera'].verbe.firma='vieja';await V._prueba.asegurarRasgos(a);
  assert.equal(a.items.filter(i=>i.getFlag('ecos-frontera','verbe')?.dote==='segundo-aliento').length,1);assert.equal(it.system.uses.spent,1);
});
test('refrescar migra requisitos nuevos aunque solo cambien metadatos del catálogo',async()=>{
  const a=actor(),it=agregar(a,'forma-esfera'),copia=structuredClone(D);
  copia.tecnicas.find(t=>t.id==='forma-esfera').item.flags['ecos-frontera'].verbe.acceso={hito:'campo-preparado'};
  V.usarDatos(copia,'activo');await V.refrescar(a);
  assert.equal(it.getFlag('ecos-frontera','verbe').acceso.hito,'campo-preparado');assert.equal(await usar(a,'forma-esfera'),false);
});
test('reorientar un cultivo requiere DM y conserva exactamente el gasto y su registro',async()=>{
  const a=actor(11,{dotes:[],gastados:3,cultivos:{'forma-esfera':{nivel:1,mejoras:['dado']}},compras:[{id:'c',tipo:'cultivo',datos:{tecId:'forma-esfera',nivel:1,mejora:'dado'},trazos:3}]});agregar(a,'forma-esfera');
  game.user=game.users.get('player');assert.equal(await V.reorientarCultivo(a,'forma-esfera','gestos'),false);
  game.user=game.users.get('gm');assert.equal(await V.reorientarCultivo(a,'forma-esfera','gestos'),true);
  assert.equal(V.estado(a).gastados,3);assert.equal(V.estado(a).compras[0].datos.mejora,'gestos');assert.deepEqual(V.estado(a).cultivos['forma-esfera'].mejoras,['gestos']);
});
test('la migración conserva compras y descuenta los usos ya gastados de las cuotas nuevas',async()=>{
  const a=actor(20,{progresionVersion:0,dotes:[],gastados:40,usosAltos:{'forma-ultima':true}});agregar(a,'forma-ultima');
  await V._prueba.asegurarRasgos(a);assert.equal(V.estado(a).gastados,40);assert.deepEqual(V.estado(a).poderesLegados,['forma-ultima']);assert.equal(V.estado(a).cuotasPoder.trascendentes,1);
});
test('el límite por turno permite dos técnicas, una alta y la acción separada de las réplicas',()=>{
  let e={};const uno=permisoTurno(6,{combate:'c',estado:e});assert.ok(uno.ok);e=uno.cambios;
  assert.equal(permisoTurno(7,{combate:'c',estado:e}).ok,false);
  const dos=permisoTurno(2,{combate:'c',estado:e});assert.ok(dos.ok);
  assert.equal(permisoTurno(1,{combate:'c',estado:dos.cambios}).ok,false);
  assert.equal(permisoTurno(1,{combate:'c',estado:dos.cambios,reaccion:true}).ok,true);
  assert.equal(permisoTurno(2,{combate:'c',estado:dos.cambios,replica:true}).ok,true);
});
test('una tercera técnica del turno se rechaza sin cobrar y el turno siguiente recupera las acciones',async()=>{
  const a=actor();game.combat={started:true,id:'c'};assert.ok(await usar(a,'fuego-aliento'));assert.ok(await usar(a,'forma-esfera'));
  const antes=V.estado(a).valor;assert.equal(await usar(a,'rayo-arco'),false);assert.equal(V.estado(a).valor,antes);
  await V._prueba.inicioDeTurno({combatant:{actor:a}});assert.ok(await usar(a,'rayo-arco'));
});

test('repartirse cuesta: +1 Trazo por rango desde la tercera rama y +2 desde la quinta', () => {
  const a = new MockActor(10, { principal: 'forma', ordenRamas: ['forma', 'cuerpo', 'velo', 'pulso', 'hilo'], rangos: { forma: 1, cuerpo: 1, velo: 1, pulso: 1, hilo: 1 } });
  const base = n => D.rangos[n].trazos;
  assert.equal(V.costoRango(a, 'forma', 2), base(2) - 1);
  assert.equal(V.costoRango(a, 'cuerpo', 2), base(2));
  assert.equal(V.costoRango(a, 'velo', 2), base(2) + 1);
  assert.equal(V.costoRango(a, 'pulso', 2), base(2) + 1);
  assert.equal(V.costoRango(a, 'hilo', 2), base(2) + 2);
  assert.equal(V.costoRango(a, 'sello', 1), base(1) + 2); // una rama nueva va al final: sexta
  assert.deepEqual([0, 1, 2, 3, 4, 7].map(V.recargoRama), [0, 0, 1, 1, 2, 2]);
});

test('auditoría de 516 dotes: todos los requisitos declarados se reconocen y tienen una ruta válida',()=>{
  const ids=D.dotes.map(d=>d.id),tecnicas=D.tecnicas.map(t=>t.id);
  const ramas=Object.fromEntries(D.ramas.map(r=>[r.id,r.id==='forma'?5:4]));
  const naturalezas=(D.naturalezas??[]).map(n=>n.id);
  const hitos=[...new Set(D.dotes.map(d=>d.requisitos?.hito).filter(Boolean))];
  const miradas=Object.fromEntries((D.miradas??[]).map(m=>[m.id,m.etapas.length]));
  const baseEstado={
    rangos:ramas,dotes:ids,hitosShinobi:hitos,miradas,
    trasplantes:['ojo-auditado'],cerrojos:D.cerrojos?.length??8,
    cultivos:{'tecnica-auditada':{nivel:3}},
    afinidad:{fuego:99,agua:99,viento:99,tierra:99,rayo:99}
  };
  assert.equal(D.dotes.length,516);
  for(const d of D.dotes){
    const req=d.requisitos??{};
    // Una ficha no puede pertenecer simultáneamente a todos los linajes exclusivos.
    // La auditoría construye un personaje válido para cada dote, manteniendo satisfacibles
    // el resto de sus requisitos sin falsear la semántica de req.linajes.
    const fuerza=req.fuerzas?.includes('plena')?'plena':(req.fuerzas?.[0]??req.fuerzaMin??'plena');
    const linaje=req.linajes?.[0]??'prueba-auditada';
    const ctx={
      nivel:20,conocidas:tecnicas,naturalezas,herencia:true,
      estado:{...baseEstado,fuerza,linaje}
    };
    const r=requisitoDote(req,ctx);
    assert.equal(r.ok,true,`${d.id}: ${r.motivo??'su conjunto de prerrequisitos debe poder satisfacerse'}`);
    if(req.dm)assert.equal(r.pideDM,true,d.id);
  }
});

test('requisitoDote bloquea cada familia de condición cuando falta y acepta alternativas OR',()=>{
  const base={nivel:20,conocidas:['tecnica-previa'],naturalezas:['fuego','agua'],herencia:true,
    estado:{rangos:{forma:2},dotes:['previa-a'],hitosShinobi:['hito-prueba'],miradas:{aster:4},
      fuerza:'plena',trasplantes:['ojo'],cerrojos:1,cultivos:{tecnica:{nivel:3}},afinidad:{fuego:2}}};
  const checks=[
    [{nivel:21},{}],
    [{ramas:{forma:3}},{}],
    [{dotes:['previa-b']},{}],
    [{tecnicas:['tecnica-ausente']},{}],
    [{hito:'hito-ausente'},{}],
    [{ojo:5},{}],
    [{naturaleza:'rayo'},{}],
    [{minNaturalezas:3},{}],
    [{herencia:true},{herencia:false}],
    [{fuerzas:['media']},{}],
    [{linajes:['linaje-requerido']},{}],
    [{fuerzaMin:'plena'},{estado:{...base.estado,fuerza:'media'}}],
    [{trasplante:true},{estado:{...base.estado,trasplantes:[]} }],
    [{cerrojo:2},{}],
    [{propia:true},{estado:{...base.estado,cultivos:{}}}],
    [{afinidad:3},{}]
  ];
  for(const [req,patch] of checks)assert.equal(requisitoDote(req,{...base,...patch}).ok,false,JSON.stringify(req));
  assert.equal(requisitoDote({algunaDote:['senda-a','senda-b']},{...base,estado:{...base.estado,dotes:['senda-b']}}).ok,true);
  assert.equal(requisitoDote({dm:true},base).pideDM,true);
});

test('los bloqueos de dote muestran exactamente las fuerzas y el número de naturalezas exigidos',()=>{
  const e={fuerza:'rastro'};
  const c={nivel:20,estado:e,naturalezas:[]};
  const fuerza=requisitoDote({fuerzas:['media','plena']},c);
  assert.equal(fuerza.ok,false);
  assert.match(fuerza.motivo,/Media o Plena/);
  const naturaleza=requisitoDote({minNaturalezas:3},{...c,naturalezas:['fuego','agua']});
  assert.equal(naturaleza.ok,false);
  assert.match(naturaleza.motivo,/3 naturalezas/);
  assert.equal(requisitoDote({minNaturalezas:3},{...c,naturalezas:['fuego','agua','viento']}).ok,true);
});

test('los requisitos de linaje aceptan solo los IDs permitidos y fuerzan la sangre mínima',()=>{
  const base={nivel:20,estado:{linaje:'varro',fuerza:'plena'}};
  assert.equal(requisitoDote({linajes:['varro','senju']},base).ok,true);
  assert.equal(requisitoDote({linajes:['senju']},base).ok,false);
  assert.equal(requisitoDote({linajes:['varro'],fuerzaMin:'media'},base).ok,true);
  assert.equal(requisitoDote({linajes:['varro'],fuerzaMin:'plena'},{...base,estado:{...base.estado,fuerza:'media'}}).ok,false);
});


test('Frío que canta aplica solo resistencia al frío mientras la Marca de Nerys está activa',async()=>{
  const id='legado-nerys-marca';
  const a=new MockActor(1,{progresionVersion:1,shinobiVersion:1,linaje:'nerys',fuerza:'rastro',dotes:[id]});
  const ajeno=new MockEffect({name:'Resistencia al fuego · otra fuente',changes:[
    {key:'system.traits.dr.value',mode:2,value:'fire'}
  ],flags:{otraFuente:{origen:'equipo'}}},a);
  a.effects.push(ajeno);

  assert.ok(V.dotesActivas(a).includes(id),'Rastro de Nerys y la Marca concedida activan el pasivo');
  await V._prueba.asegurarRasgos(a);
  const automaticos=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.ok(automaticos,'la automatización crea el efecto pasivo agregado');
  assert.deepEqual(automaticos.changes.map(c=>[c.key,Number(c.mode),c.value]),[
    ['system.traits.dr.value',2,'cold']
  ]);
  assert.ok(a.effects.includes(ajeno),'no altera un efecto que procede de otro origen');
  assert.ok(V.efectosDotes(a).some(e=>e.parcial===true),'el catálogo identifica que la automatización es parcial');

  V.estado(a).linaje='ikkra';
  await V._prueba.asegurarRasgos(a);
  assert.equal(V.dotesActivas(a).includes(id),false,'cambiar de sangre desactiva la Marca');
  assert.equal(a.effects.some(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE &&
    e.changes.some(c=>c.key==='system.traits.dr.value' && c.value==='cold')),false,
    'la resistencia desaparece al perder los requisitos del legado');
  assert.ok(a.effects.includes(ajeno),'retirar el pasivo no elimina efectos ajenos');
});

test('Frío que canta no se activa con otra sangre ni con fuerza inferior a Rastro',()=>{
  const ajeno=new MockActor(1,{progresionVersion:1,shinobiVersion:1,linaje:'ikkra',fuerza:'plena',dotes:['legado-nerys-marca']});
  const debil=new MockActor(1,{progresionVersion:1,shinobiVersion:1,linaje:'nerys',fuerza:'ninguna',dotes:['legado-nerys-marca']});
  assert.equal(V.dotesActivas(ajeno).includes('legado-nerys-marca'),false);
  assert.equal(V.dotesActivas(debil).includes('legado-nerys-marca'),false);
});


test('Manos de aprendiz concede las 17 herramientas de artesano de D&D 5e sin sustituir competencias superiores',async()=>{
  const id='legado-varro-1-1';
  const herramientas=[
    'alchemist','brewer','calligrapher','carpenter','cartographer','cobbler',
    'cook','glassblower','jeweler','leatherworker','mason','painter',
    'potter','smith','tinker','weaver','woodcarver'
  ];
  const esperadas=herramientas.map(h=>[`system.tools.${h}.value`,5,1]);
  const d=dote(id);
  assert.ok(d,'Varro conserva la dote Manos de aprendiz');
  assert.equal(d.nombre,'Manos de aprendiz');
  assert.deepEqual(d.efecto.ae,esperadas,'solo concede las 17 herramientas de artesano; no juegos, instrumentos, kits generales o vehículos');

  for(const linaje of ['varro','magnetica']){
    const a=actor(7,{linaje,fuerza:'debil',dotes:['legado-varro-marca',id]});
    assert.equal(V.linajeDe(a)?.id,linaje,`${linaje}: el catálogo reconoce el linaje del actor`);
    const permiso=V.cumpleReqDote(a,d);
    assert.ok(permiso.ok,`${linaje}: requisitos de Manos de aprendiz: ${permiso.motivo??'sin motivo'}; estado=${JSON.stringify(V.estado(a))}`);
    assert.ok(V.dotesActivas(a).includes(id),`${linaje}: la dote se activa para los linajes admitidos con sangre suficiente y concedida por el DM`);
    // Una competencia superior existente se conserva porque los cambios usan Upgrade, no Override.
    a.system.tools={smith:{value:2},alchemist:{value:0}};
    await V._prueba.asegurarRasgos(a);
    const agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
    assert.ok(agregado,`${linaje}: el agregador aplica las competencias`);
    assert.deepEqual(agregado.changes.filter(c=>c.key.startsWith('system.tools.')).map(c=>[c.key,Number(c.mode),Number(c.value)]),esperadas, 'compara únicamente las 17 competencias de herramientas, no los efectos agregados de otras dotes');
    assert.equal(agregado.changes.find(c=>c.key==='system.tools.smith.value').mode,5,
      'Smithing usa Upgrade, por lo que una pericia preexistente de valor 2 no se sustituye');

    // Al perder el linaje, el agregador retira solo estas competencias hereditarias.
    V.estado(a).linaje='nerys';
    await V._prueba.asegurarRasgos(a);
    const restante=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
    assert.equal(restante?.changes.some(c=>c.key.startsWith('system.tools.')),false,
      'las herramientas dejan de concederse al perder Varro/Magnetismo');
  }

  const sangreAjena=actor(7,{linaje:'nerys',fuerza:'plena',dotes:['legado-varro-marca',id]});
  assert.equal(V.dotesActivas(sangreAjena).includes(id),false,'un linaje ajeno no recibe la dote de Varro');
  await V._prueba.asegurarRasgos(sangreAjena);
  const efectoAjeno=sangreAjena.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.equal(efectoAjeno?.changes.some(c=>c.key.startsWith('system.tools.')),false,
    'un personaje sin los requisitos no recibe las competencias de herramientas, aunque conserve otros efectos');
});


test('Alas concede vuelo igual a la velocidad caminando dinámica sin reducir otras fuentes',async()=>{
  const id='legado-ashka-3-3';
  const marca='legado-ashka-marca';
  const anteriores=['legado-ashka-3-1','legado-ashka-3-2'];
  const d=dote(id);
  assert.ok(d,'Ashka conserva el último escalón de Aves');
  assert.equal(d.nombre,'Alas');
  assert.deepEqual(d.efecto.ae,[['system.attributes.movement.fly',4,'@attributes.movement.walk']],
    'usa la fórmula dinámica oficial de dnd5e, no una velocidad fija');

  const a=actor(13,{linaje:'ashka',fuerza:'plena',dotes:[marca,...anteriores,id]});
  assert.equal(V.linajeDe(a)?.id,'ashka');
  const permiso=V.cumpleReqDote(a,d);
  assert.ok(permiso.ok, `Ashka cumple nivel, fuerza, cadena de Aves y concesión DM: ${permiso.motivo??'sin motivo'}`);
  assert.ok(V.dotesActivas(a).includes(id));
  await V._prueba.asegurarRasgos(a);
  let agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  let vuelo=agregado?.changes.find(c=>c.key==='system.attributes.movement.fly');
  assert.ok(vuelo,'se aplica el efecto de vuelo pasivo');
  assert.equal(Number(vuelo.mode),4,'usa Upgrade; mode 5 sería Override');
  assert.equal(vuelo.value,'@attributes.movement.walk','la velocidad se resuelve desde el movimiento caminando actual');
  assert.equal(agregado.changes.some(c=>/hover/i.test(c.key)),false,'no inventa vuelo estacionario');

  V.estado(a).linaje='nerys';
  await V._prueba.asegurarRasgos(a);
  agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.equal(agregado?.changes.some(c=>c.key==='system.attributes.movement.fly'),false,
    'el vuelo hereditario se retira al perder Ashka');

  const sangreAjena=actor(13,{linaje:'varro',fuerza:'plena',dotes:[marca,...anteriores,id]});
  assert.equal(V.dotesActivas(sangreAjena).includes(id),false,'una sangre ajena no activa Alas');
  await V._prueba.asegurarRasgos(sangreAjena);
  const ajeno=sangreAjena.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.equal(ajeno?.changes.some(c=>c.key==='system.attributes.movement.fly'),false,
    'una sangre ajena no recibe la velocidad de vuelo de Ashka');
});


test('Paso del vendaval automatiza solo +3 m de velocidad y conserva manual su excepción de ataque de oportunidad',async()=>{
  const id='legado-ashka-1-1',marca='legado-ashka-marca',d=dote(id);
  assert.ok(d,'Ashka conserva el primer escalón de Viento');
  assert.equal(d.nombre,'Paso del vendaval');
  assert.equal(d.efecto.parcial,true);
  assert.deepEqual(d.efecto.ae,[['system.attributes.movement.walk',2,3]]);
  assert.match(d.automatizacion,/Automática parcial/);
  assert.match(d.automatizacion,/ataque de oportunidad.*mesa/);

  // La rama Cuerpo puede conceder otro aumento caminando independiente; se excluye
  // para aislar el efecto de sangre y comprobar que no se confunden sus procedencias.
  const rangosSinBonoCuerpo={...Object.fromEntries(D.ramas.map(r=>[r.id,5])),cuerpo:0};
  const a=actor(3,{linaje:'ashka',fuerza:'debil',dotes:[marca,id],rangos:rangosSinBonoCuerpo});
  assert.ok(V.cumpleReqDote(a,d).ok,'Ashka, Débil, nivel 3 y Marca cumplen los requisitos');
  assert.ok(V.dotesActivas(a).includes(id),'la automatización requiere que el beneficio esté activo');

  a.system.attributes.movement.units='ft';
  a.system.attributes.movement.walk=30;
  const externo=new MockEffect({name:'Movimiento de otra fuente',changes:[
    {key:'system.attributes.movement.walk',mode:2,value:'5'}
  ],flags:{otraFuente:{origen:'objeto'}}},a);
  a.effects.push(externo);

  await V._prueba.asegurarRasgos(a);
  const agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.ok(agregado,'el efecto pasivo se agrega a la hoja');
  const cambio=agregado.changes.find(x=>x.key==='system.attributes.movement.walk');
  assert.ok(cambio,'se aplica el aumento de velocidad caminando');
  assert.equal(Number(cambio.mode),2,'se suma al movimiento existente, no lo sustituye');
  assert.equal(String(cambio.value),'10','3 m se convierten a 10 ft en la ficha imperial');
  assert.equal(agregado.changes.some(x=>/disengage|desenganch|opportunity/i.test(x.key)),false,
    'no activa Desenganchado global ni automatiza la excepción por criatura');
  assert.ok(a.effects.includes(externo),'el agregador no modifica efectos de movimiento ajenos');

  V.estado(a).dotes=V.estado(a).dotes.filter(x=>x!==id);
  await V._prueba.asegurarRasgos(a);
  const restante=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.ok(!restante||!restante.changes.some(x=>x.key==='system.attributes.movement.walk'),
    'olvidar Paso del vendaval retira sus 3 m; el agregado se elimina si queda vacío');
  assert.ok(a.effects.includes(externo),'la retirada conserva la velocidad concedida por otra fuente');

  const ajena=actor(3,{linaje:'varro',fuerza:'plena',dotes:[marca,id],rangos:rangosSinBonoCuerpo});
  assert.equal(V.dotesActivas(ajena).includes(id),false,'otra sangre no activa la dote');
  await V._prueba.asegurarRasgos(ajena);
  const efectoAjeno=ajena.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.ok(!efectoAjeno||!efectoAjeno.changes.some(x=>x.key==='system.attributes.movement.walk'),
    'otra sangre no recibe el aumento de Ashka');
});

test('Pulmón de marea concede nado dinámico igual a caminar y mantiene manual la respiración acuática',async()=>{
  const id='legado-thalos-marca',d=dote(id);
  assert.ok(d,'Thalos conserva Pulmón de marea');
  assert.equal(d.nombre,'Pulmón de marea');
  assert.equal(d.efecto.parcial,true);
  assert.deepEqual(d.efecto.ae,[['system.attributes.movement.swim',4,'@attributes.movement.walk']]);
  assert.match(d.automatizacion,/Automática parcial/);
  assert.match(d.automatizacion,/Respirar bajo el agua sigue siendo una facultad manual/);

  for(const linaje of ['thalos','fluyente']){
    const a=actor(1,{linaje,fuerza:'rastro',dotes:[id]});
    assert.equal(V.linajeDe(a)?.id,linaje,linaje+': el catálogo reconoce la raíz o el sublinaje');
    assert.ok(V.cumpleReqDote(a,d).ok,linaje+': Rastro y nivel 1 cumplen la Marca');
    assert.ok(V.dotesActivas(a).includes(id),linaje+': la Marca activa su pasivo');

    const externo=new MockEffect({name:'Nado de otra fuente',changes:[
      {key:'system.attributes.movement.swim',mode:5,value:'18'}
    ],flags:{otraFuente:{origen:'objeto'}}},a);
    a.effects.push(externo);

    await V._prueba.asegurarRasgos(a);
    const agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
    assert.ok(agregado,linaje+': el efecto heredado se agrega a la ficha');
    const nado=agregado.changes.find(x=>x.key==='system.attributes.movement.swim');
    assert.ok(nado,linaje+': la velocidad de nado está presente');
    assert.equal(Number(nado.mode),4,'Upgrade no reduce una velocidad de nado superior');
    assert.equal(nado.value,'@attributes.movement.walk','el nado sigue el movimiento caminando actual');
    assert.ok(a.effects.includes(externo),'el agregador conserva la fuente externa de nado');

    V.estado(a).linaje='ikkra';
    await V._prueba.asegurarRasgos(a);
    const restante=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
    assert.ok(!restante||!restante.changes.some(x=>x.key==='system.attributes.movement.swim'),
      'cambiar de sangre retira el nado hereditario; el agregado se elimina si queda vacío');
    assert.ok(a.effects.includes(externo),'la retirada no elimina el nado de otra fuente');
  }

  const sinSangre=actor(1,{linaje:'thalos',fuerza:'ninguna',dotes:[id]});
  assert.equal(V.dotesActivas(sinSangre).includes(id),false,'Sin sangre no activa Pulmón de marea');
  const sangreAjena=actor(1,{linaje:'ikkra',fuerza:'plena',dotes:[id]});
  assert.equal(V.dotesActivas(sangreAjena).includes(id),false,'otra sangre no recibe Pulmón de marea');
});



test('Piel escamosa suma +1 a la CA para Vhaeros y Calor seco sin sustituir otras fuentes',async()=>{
  const id='legado-vhaeros-1-1';
  const d=dote(id);
  assert.ok(d,'Vhaeros conserva Piel escamosa');
  assert.equal(d.nombre,'Piel escamosa');
  assert.deepEqual(d.efecto.ae,[['system.attributes.ac.bonus',2,1]],
    'usa un modificador de CA aditivo, no una fórmula de CA natural');

  for(const linaje of ['vhaeros','calorseco']){
    const a=actor(3,{linaje,fuerza:'debil',dotes:['legado-vhaeros-marca',id]});
    assert.equal(V.linajeDe(a)?.id,linaje,`${linaje}: el catálogo reconoce el linaje admitido`);
    const permiso=V.cumpleReqDote(a,d);
    assert.ok(permiso.ok,`${linaje}: cumple Marca, nivel 3, fuerza Débil y linaje: ${permiso.motivo??'sin motivo'}`);
    assert.ok(V.dotesActivas(a).includes(id));
    await V._prueba.asegurarRasgos(a);
    let agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
    const ca=agregado?.changes.filter(c=>c.key==='system.attributes.ac.bonus')??[];
    assert.ok(ca.some(c=>Number(c.mode)===2 && Number(c.value)===1),
      'añade exactamente el +1 de Piel escamosa en modo aditivo');
    assert.equal(ca.filter(c=>Number(c.mode)===2 && Number(c.value)===1).length,1,
      'la bonificación no se duplica');

    V.estado(a).linaje='ashka';
    await V._prueba.asegurarRasgos(a);
    agregado=a.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
    assert.equal(agregado?.changes.some(c=>c.key==='system.attributes.ac.bonus' && Number(c.value)===1),false,
      'retira el +1 al perder Vhaeros/Calor seco');
  }

  const sangreAjena=actor(3,{linaje:'ashka',fuerza:'plena',dotes:['legado-vhaeros-marca',id]});
  assert.equal(V.dotesActivas(sangreAjena).includes(id),false,'una sangre ajena no activa Piel escamosa');
  await V._prueba.asegurarRasgos(sangreAjena);
  const ajeno=sangreAjena.effects.find(e=>e.getFlag('ecos-frontera','verbe')?.dotesAE);
  assert.equal(ajeno?.changes.some(c=>c.key==='system.attributes.ac.bonus' && Number(c.value)===1),false,
    'una sangre ajena no recibe el +1 CA de Vhaeros');
});
