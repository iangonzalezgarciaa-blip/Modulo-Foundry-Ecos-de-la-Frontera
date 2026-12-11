import test from 'node:test';
import assert from 'node:assert/strict';
import {readCatalog,validateCatalog} from '../tools/catalog.mjs';
import {
  KEKKEI_GENKAI, KEKKEI_TOTA, KEKKEI_MORA_RELACIONADA,
  RANGOS_KEKKEI_ECOS, RANGOS_KEKKEI_GRADOS, TECNICAS_KEKKEI, registrarKekkeiNaruto
} from '../tools/shinobi/kekkei.mjs';
import {accesoShinobi} from '../scripts/verbe-shinobi.js';
import {tecnicaSanguineaVisible} from '../scripts/linajes-shinobi.js';
import {opcionLinajeTexto} from '../scripts/linaje-diario.js';

const D=readCatalog();
const K=D.kekkeiNaruto;
const tecnica=id=>D.tecnicas.find(t=>t.id===id);
const linaje=id=>D.linajes.find(l=>l.id===id);


test('las equivalencias enlazan las técnicas existentes y no crean clones con otro ID',()=>{
  for(const id of ['sangre-ignis-cubo','sangre-varro-sauce','sangre-arcilla-c1','mirada-aster-luna','mirada-ikkra-abrir','kg-rinha-reflejo','kg-ryuzetsu-renacimiento']){
    assert.ok(tecnica(id),id+' debe conservar o implementar su identidad');
  }
  for(const id of ['kg-futton-niebla','kg-jogan-percibir','kg-kokugan-encoger','kg-senrigan-presente','kg-rinha-absorber','kg-ryuzetsu-renacer','kg-jinton-desintegrar','kg-kaguya-astillas']){
    assert.equal(tecnica(id),undefined,id+' duplicaría una técnica existente');
  }
  for(const id of ['futton','meiton','jogan','kokugan','senrigan','rinha','ryuzetsu']){
    const e=K.genkai.find(x=>x.id===id);
    assert.ok(e?.tecnicas?.length,id+' no enlaza técnica equivalente');
  }
  for(const entrada of K.genkai)if(!entrada.stageOnly)assert.ok(entrada.tecnicas?.length,entrada.id+' debe enlazar al menos una técnica');
  const faltantes=K.genkai.flatMap(x=>x.tecnicasFaltantes??[]);
  assert.deepEqual(faltantes,[]);
  assert.ok(K.touta[0].tecnicas.includes('kg-tota-jinton-prisma'));
  assert.ok(!K.touta[0].tecnicas.includes('sangre-ignis-cubo'));
});

test('el inventario tiene 32 Kekkei Genkai distintas, una Tōta y nueve Mōra separadas',()=>{
  const idsGenkaiEsperados = [
    'futton','byakugan','shoton','meiton','bakuton','iburi','hyoton','jogan',
    'jugo','ketsuryugan','kokugan','kurama','yoton','jiton','mangekyo','deiton',
    'ranmaru','rinha','rinnegan','ryuzetsu','sakonu','shakuton','senrigan',
    'sharingan','shikotsumyaku','koton','ranton','swift','tensigan','taifuton',
    'mokuton','yanaru'
  ];
  assert.deepEqual(KEKKEI_GENKAI.map(x=>x.id).sort(),idsGenkaiEsperados.sort());
  assert.equal(KEKKEI_GENKAI.length,32);
  assert.equal(new Set(KEKKEI_GENKAI.map(x=>x.id)).size,32);
  assert.equal(KEKKEI_TOTA.length,1);
  assert.equal(KEKKEI_TOTA[0].id,'jinton');
  assert.deepEqual(KEKKEI_TOTA[0].naturalezas,['tierra','viento','fuego']);
  const idsMoraEsperados = [
    'all-killing-ash-bones','amenominaka','divine-deep-forest-emergence',
    'eighty-gods-vacuum-attack','expansive-truthseeker-orb','infinite-tsukuyomi',
    'rabbit-hair-needle','rinne-sharingan','yomotsu-hirasaka'
  ];
  assert.deepEqual(KEKKEI_MORA_RELACIONADA.map(x=>x.id).sort(),idsMoraEsperados.sort());
  assert.equal(KEKKEI_MORA_RELACIONADA.length,9);
  assert.equal(K.genkai.length,32);
  assert.equal(K.touta.length,1);
  assert.equal(K.mora.length,9);
  assert.equal(K.mora.every(x=>x.excluirDeGenkai),true);
});

test('cada entrada conserva categoría, procedencia y etiqueta canónica entre paréntesis',()=>{
  for(const e of KEKKEI_GENKAI){
    const l=linaje(e.lineageId);
    assert.ok(l, e.id+' sin linaje');
    assert.ok(l.alias.includes(e.canon), e.id+' sin etiqueta canónica');
    assert.ok(l.alias.includes(`(${e.canon})`), e.id+' sin etiqueta canónica entre paréntesis');
    assert.ok(l.kekkeiGenkaiTags.includes(e.canon), e.id+' sin índice de equivalencia');
    assert.ok(e.tipo && e.medio, e.id+' sin clasificación/procedencia');
    if(e.eyeId) assert.ok(D.miradas.some(m=>m.id===e.eyeId),e.id+' sin Mirada');
  }
  assert.deepEqual(validateCatalog(D),[]);
});

test('los rangos de sangre y los grados de técnica son escalas distintas',()=>{
  assert.deepEqual(RANGOS_KEKKEI_ECOS.map(x=>x.nombre),['Rastro','Débil','Media','Plena','Plena · maestría trascendente']);
  assert.deepEqual(RANGOS_KEKKEI_ECOS.map(x=>x.nivel),[1,5,11,16,20]);
  assert.deepEqual(RANGOS_KEKKEI_ECOS.map(x=>x.gradoMaximo),[1,3,5,8,11]);
  assert.deepEqual(RANGOS_KEKKEI_GRADOS.map(x=>x.grado),Array.from({length:12},(_,i)=>i));
  assert.deepEqual(RANGOS_KEKKEI_GRADOS.map(x=>x.nivel),[1,1,3,5,7,9,11,13,16,18,19,20]);
  assert.equal(K.rangoPorGrado.length,12);
  assert.ok(TECNICAS_KEKKEI.every(x=>Number.isInteger(x.g)&&x.g>=0&&x.g<=11));
});

test('Sharingan y Mangekyō reutilizan Aster; Byakugan y Tenseigan reutilizan Ikkra; Rinnegan reutiliza Orbe',()=>{
  const sharingan=KEKKEI_GENKAI.find(x=>x.id==='sharingan');
  const mangekyo=KEKKEI_GENKAI.find(x=>x.id==='mangekyo');
  const byakugan=KEKKEI_GENKAI.find(x=>x.id==='byakugan');
  const tenseigan=KEKKEI_GENKAI.find(x=>x.id==='tensigan');
  const rinnegan=KEKKEI_GENKAI.find(x=>x.id==='rinnegan');
  assert.equal(sharingan.lineageId,'aster');
  assert.equal(mangekyo.lineageId,'aster');
  assert.equal(mangekyo.stageOnly,true);
  assert.equal(byakugan.lineageId,'ikkra');
  assert.equal(tenseigan.lineageId,'ikkra');
  assert.equal(tenseigan.stageOnly,true);
  assert.equal(rinnegan.lineageId,'orbe');
  assert.equal(D.linajes.filter(x=>x.id==='aster').length,1);
  assert.equal(D.linajes.filter(x=>x.id==='ikkra').length,1);
  assert.equal(D.linajes.filter(x=>x.id==='orbe').length,1);
  assert.ok(linaje('aster').alias.includes('Sharingan'));
  assert.ok(linaje('ikkra').alias.includes('Byakugan'));
  assert.ok(linaje('orbe').alias.includes('Rinnegan'));
  const aster=D.miradas.find(x=>x.id==='aster');
  const ikkra=D.miradas.find(x=>x.id==='ikkra');
  assert.ok(aster.etapas.length>=5);assert.ok(aster.kekkeiGenkaiTags.includes('Mangekyō Sharingan'));
  assert.ok(ikkra.etapas.length>=4);assert.ok(ikkra.kekkeiGenkaiTags.includes('Tenseigan'));
  assert.deepEqual(aster.requisitosEtapa[4],{hito:'mangekyo-despertar',ojo:{id:'aster',etapa:3}});
  assert.deepEqual(ikkra.requisitosEtapa[4],{hito:'tensigan-despertar',ojo:{id:'ikkra',etapa:3}});
});

test('las etapas oculares avanzadas quedan identificadas y la migración es idempotente',()=>{
  const copia=structuredClone(D);
  registrarKekkeiNaruto(copia);
  const leer=()=>Object.fromEntries(['aster','ikkra'].map(id=>{
    const m=copia.miradas.find(x=>x.id===id);
    return [id,{etapas:m.etapas,trazos:m.trazos,niveles:m.niveles,requisitosEtapa:m.requisitosEtapa}];
  }));
  const primera=leer();
  assert.equal(primera.aster.etapas.length,5);
  assert.equal(primera.aster.etapas[3],"Ojo del dolor despierto (Corona del Recuerdo): permite aprender facultades oculares excepcionales. Cada uso marcado suma desgaste hasta obtener la etapa eterna.");
  assert.equal(primera.aster.etapas[4],"Ojo eterno: las facultades marcadas dejan de generar desgaste nuevo. No concede por sí solo las Sendas del Firmamento ni todas las técnicas de otro usuario.");
  assert.deepEqual(primera.aster.trazos,[3,5,8,8,10]);
  assert.deepEqual(primera.aster.niveles,[1,1,1,11,17]);
  assert.equal(primera.ikkra.etapas.length,4);
  assert.equal(primera.ikkra.etapas[3],"Ojo del Alba Interior: evolución avanzada de Ikkra; requiere el hito del DM.");
  assert.deepEqual(primera.ikkra.trazos,[3,5,8,12]);
  assert.deepEqual(primera.ikkra.niveles,[1,3,7,17]);
  registrarKekkeiNaruto(copia);
  assert.deepEqual(leer(),primera);
});
test('Aster e Ikkra reutilizan una sola apertura histórica con un ActiveEffect funcional',()=>{
  assert.ok(tecnica('mirada-aster-abrir'));
  assert.ok(tecnica('mirada-ikkra-abrir'));
  assert.equal(tecnica('kg-sharingan-abrir'),undefined);
  assert.equal(tecnica('kg-byakugan-abrir'),undefined);
  for(const [id,eye] of [['mirada-aster-abrir','aster'],['mirada-ikkra-abrir','ikkra']]){
    const t=tecnica(id),meta=t.item.flags['ecos-frontera'].verbe;
    assert.equal(meta.abrirOjo,true);
    assert.equal(meta.acceso.ojo.id,eye);
    assert.ok(t.item.effects.some(e=>e.flags?.['ecos-frontera']?.verbe?.ojo===eye&&e.flags?.['ecos-frontera']?.verbe?.aplicarUsuario));
  }
});
test('reutiliza también Carmesí, Brasa, Cristal, Humo, Detonación, Magnetismo, Calor seco y Sueño corpóreo',()=>{
  const expected={
    ketsuryugan:'carmesi',ranmaru:'brasa',shoton:'cristal',iburi:'humo',
    bakuton:'detonacion',jiton:'magnetica',shakuton:'calorseco',kurama:'onirica',
    jugo:'mutable',sakonu:'gemela'
  };
  for(const [id,lineageId] of Object.entries(expected)){
    assert.equal(KEKKEI_GENKAI.find(x=>x.id===id).lineageId,lineageId,id);
    assert.ok(linaje(lineageId),lineageId+' no existe');
  }
});

test('Varro mantiene su linaje y técnicas óseas; Shikotsumyaku se añade como requisito compatible',()=>{
  assert.ok(linaje('varro'));
  assert.match(linaje('varro').alias,/Shikotsumyaku/);
  for(const id of ['sangre-varro-sauce','sangre-varro-camelia','sangre-varro-alerce','sangre-varro-clematide']){
    const t=tecnica(id);
    assert.ok(t,id+' no existe');
    const a=t.item.flags['ecos-frontera'].verbe.acceso;
    assert.ok(a.herencia==='Shikotsumyaku'||(a.herencias??[]).includes('Shikotsumyaku'),id+' no reconoce Shikotsumyaku');
    assert.ok(tecnicaSanguineaVisible(t,'Varro',['Shikotsumyaku']),id+' no es visible para Varro mediante su alias');
    assert.ok(t.id.startsWith('sangre-varro-'),id+' perdió su identidad de Varro');
  }
  assert.ok(linaje('kg-kaguya').kekkeiGenkaiTags.includes('Shikotsumyaku'));
  assert.ok(linaje('kg-kaguya').aliasHerencias.includes('Hueso vivo'));
});

test('Hōzuki permanece relacionado y no se duplica como una 33.ª Genkai; Hiden y Mōra quedan separados',()=>{
  assert.ok(K.relacionadas.some(x=>x.id==='fluyente'));
  assert.equal(KEKKEI_GENKAI.some(x=>x.lineageId==='fluyente'),false);
  assert.ok(K.exclusiones.some(x=>x.nombre==='Kekkei Mōra'));
  assert.ok(K.exclusiones.some(x=>x.nombre==='Hiden'));
  const arcilla=tecnica('sangre-arcilla-c1');
  assert.ok(arcilla);
  const acceso=arcilla.item.flags['ecos-frontera'].verbe.acceso;
  assert.equal(acceso.tradicion,'arcilla');
  assert.equal(acceso.herencia,undefined);
  assert.deepEqual(acceso.herencias??[],[]);
});

test('Jinton (塵遁) exige tradición Tōta, hito de maestría y las tres naturalezas; Swift (迅遁) es distinto',()=>{
  const t=tecnica('kg-tota-jinton-prisma');
  assert.ok(t);
  const m=t.item.flags['ecos-frontera'].verbe;
  const contexto=(nats,tradiciones=['jinton'],hitos=['jinton-maestro'])=>({
    estado:{nats,tradiciones,hitosShinobi:hitos},
    naturalezas:nats,
    familiasSangre:[]
  });
  assert.equal(accesoShinobi(m,contexto(['tierra','viento'])).ok,false);
  assert.equal(accesoShinobi(m,contexto(['tierra','fuego'])).ok,false);
  assert.equal(accesoShinobi(m,contexto(['viento','fuego'])).ok,false);
  assert.equal(accesoShinobi(m,contexto(['tierra','viento','fuego'],[],['jinton-maestro'])).ok,false);
  assert.equal(accesoShinobi(m,contexto(['tierra','viento','fuego'],['jinton'],[])).ok,false);
  assert.equal(m.sec,'kekkei-tota');
  assert.equal(accesoShinobi(m,contexto(['tierra','viento','fuego'])).ok,true);
  assert.equal(t.rupturaAuto.tipo,'ecosQuebrado');
  assert.deepEqual(t.rupturaAuto.antes,[14]);
  assert.equal(t.dmg,'10d6');
  assert.match(t.texto,/deja Quebrado/);
  assert.ok(t.item.effects.some(e=>e.statuses?.includes('ecosQuebrado')&&e.duration?.rounds===1));
  const swift=KEKKEI_GENKAI.find(x=>x.id==='swift');
  assert.ok(swift.canon.includes('迅遁'));
  assert.ok(KEKKEI_TOTA[0].canon.includes('塵遁'));
  assert.ok(!tecnica('kg-jinton-desintegrar'),'no se crea una segunda técnica para la Tōta');
  assert.notEqual(swift.canon,KEKKEI_TOTA[0].canon);
  const hito= D.hitosShinobi.find(x=>x.id==='jinton-maestro');
  assert.equal(hito.nombre,'Maestría de tres naturalezas (Dominio Tōta)');
  assert.equal(hito.abreSangre,true);
  assert.deepEqual(hito.naturalezas,['tierra','viento','fuego']);
  const ignis=tecnica('sangre-ignis-cubo'),mi=ignis.item.flags['ecos-frontera'].verbe;
  assert.equal(ignis.sec,'sangre');
  assert.equal(mi.acceso.herencia,'Disolución');
  assert.equal(mi.acceso.tradicion,undefined);
  assert.equal(mi.kekkeiTota,undefined);
  assert.equal(ignis.origen.obra,'Nimerios');
  assert.equal(ignis.origen.nombre,'Cubo de disolución');
});

test('Rinha y Ryūzetsu tienen facultades propias con límites de campaña',()=>{
  const rinha=tecnica('kg-rinha-reflejo'),ryu=tecnica('kg-ryuzetsu-renacimiento');
  assert.ok(rinha);assert.ok(ryu);
  assert.equal(rinha.item.flags['ecos-frontera'].verbe.acceso.herencia,'Kekkei Genkai del clan Rinha');
  assert.equal(ryu.item.flags['ecos-frontera'].verbe.acceso.herencia,'Kekkei Genkai de Ryūzetsu');
  assert.equal(ryu.item.flags['ecos-frontera'].verbe.acceso.hito,'ryuzetsu-sacrificio');
  assert.equal(ryu.item.flags['ecos-frontera'].verbe.soloDM,true);
  assert.match(rinha.texto,/apariencia y recuerdos/i);
  assert.match(ryu.texto,/vida del usuario original/i);
});

test('la tradición de arcilla no concede Bakuton y Magnetismo no se registra como Hiden',()=>{
  assert.ok(KEKKEI_GENKAI.find(x=>x.id==='bakuton'));
  assert.equal(D.tradicionesShinobi.some(x=>x.id==='magnetica'),false);
  assert.equal(D.tradicionesShinobi.some(x=>x.id==='magnetismo'),true);
  const bakuton=tecnica('sangre-detonacion-contacto');
  assert.ok(bakuton);
  const a=bakuton.item.flags['ecos-frontera'].verbe.acceso;
  assert.ok(a.herencia==='Detonación'||(a.herencias??[]).includes('Detonación'));
});

test('Meiton tiene productor y consumidores de carga; no hay absorción ni reflejo ilimitados',()=>{
  const meiton=K.genkai.find(x=>x.id==='meiton');
  assert.ok(meiton);
  for(const id of ['kg-meiton-absorber','kg-meiton-devolver','kg-meiton-estallido'])
    assert.ok(meiton.tecnicas.includes(id),id+' debe estar enlazada al registro');
  assert.deepEqual(meiton.tecnicasFaltantes??[],[]);
  const absorber=tecnica('kg-meiton-absorber');
  const devolver=tecnica('kg-meiton-devolver');
  const estallido=tecnica('kg-meiton-estallido');
  assert.equal(absorber.item.system.activation.type,'reaction');
  assert.equal(absorber.g,7,'la absorción de grado 7 establece el techo del circuito');
  assert.equal(absorber.item.system.uses.max,'1','una absorción potente por descanso largo');
  assert.equal(absorber.item.system.range.units,'self','la reacción solo protege al propio usuario');
  assert.equal(absorber.item.flags['ecos-frontera'].verbe.cargaAbsorbida,'meiton');
  assert.equal(devolver.item.flags['ecos-frontera'].verbe.consumirCarga,'meiton');
  assert.equal(estallido.item.flags['ecos-frontera'].verbe.consumirCarga,'meiton');
  assert.match(absorber.automatizacion,/DM confirma/i);
  assert.deepEqual(validateCatalog(D),[]);
});

test('las composiciones elementales solo se imponen cuando están documentadas',()=>{
  const by=id=>KEKKEI_GENKAI.find(x=>x.id===id);
  assert.deepEqual(by('futton').naturalezas,['fuego','agua']);
  assert.deepEqual(by('hyoton').naturalezas,['agua','viento']);
  assert.deepEqual(by('yoton').naturalezas,['fuego','tierra']);
  assert.deepEqual(by('mokuton').naturalezas,['agua','tierra']);
  assert.deepEqual(by('ranton').naturalezas,['agua','rayo']);
  for(const id of ['bakuton','jiton','shakuton','shoton','meiton','koton','swift','taifuton']) {
    assert.equal(by(id).naturalezas,null,id+' no debe exigir una combinación no confirmada');
  }
});

test('las aperturas oculares nuevas son técnicas funcionales y cada ojo conserva su etapa',()=>{
  for(const [eye,id] of [['jogan','kg-jogan-abrir'],['kokugan','kg-kokugan-abrir'],['senrigan','kg-senrigan-abrir']]){
    const t=tecnica(id);
    assert.ok(t,id+' sin técnica de apertura');
    const meta=t.item.flags['ecos-frontera'].verbe;
    assert.equal(meta.abrirOjo,true);
    assert.equal(meta.acceso.ojo.id,eye);
    assert.equal(meta.acceso.ojo.etapa,1);
  }
});


test('cada técnica enlazada a una Kekkei conserva acceso hereditario/ocular y ficha nativa de Foundry',()=>{
  const validDuration=new Set(['inst','round','minute','hour','day']);
  const inherited=m=>[m.herencia,...(m.herencias??[])].filter(Boolean);
  let revisadas=0;
  for(const entry of K.genkai){
    const lineage=linaje(entry.lineageId);
    assert.ok(lineage,entry.id+' sin linaje al auditar técnicas');
    assert.ok(entry.tecnicas?.length||entry.stageOnly,entry.id+' no tiene técnicas o es etapa ocular');
    for(const id of entry.tecnicas??[]){
      const t=tecnica(id);
      assert.ok(t,id+' enlazada pero no está en el catálogo');
      const meta=t.item?.flags?.['ecos-frontera']?.verbe;
      assert.ok(meta,id+' no conserva metadatos de acceso');
      if(meta.shinobi)assert.equal(meta.g,t.g,id+' grado distinto entre metadatos y catálogo');
      assert.equal(t.item.system.level,t.g,id+' nivel de objeto distinto al grado');
      assert.ok(Number.isSafeInteger(t.trazos)&&t.trazos>=0,id+' no define un coste de aprendizaje válido');
      assert.ok(Number.isSafeInteger(D.costo[t.g])&&D.costo[t.g]>=0,id+' no tiene coste base de uso por grado');
      const duration=t.item.system.duration??{};
      if(meta.shinobi||duration.value!=null)assert.ok(validDuration.has(duration.units),id+' duración no compatible con dnd5e');
      assert.ok(t.item.system.activation?.type,id+' sin tipo de activación nativo');
      assert.ok(t.item.system.range?.units,id+' sin unidad de alcance nativa');
      const activities=Object.values(t.item.system.activities??{});
      assert.ok(activities.length,id+' no tiene Activity nativa');
      assert.ok(activities.every(a=>a._id&&a.type),id+' tiene una Activity incompleta');
      for(const activity of activities){
        for(const effect of activity.effects??[])
          assert.ok(t.item.effects?.some(x=>x._id===effect._id),id+' referencia un ActiveEffect inexistente');
      }
      if(t.item.system.uses?.max){
        assert.ok(Number(t.item.system.uses.max)>0||t.item.system.uses.max==='0',id+' declara un límite de usos inválido');
        assert.ok(Array.isArray(t.item.system.uses.recovery),id+' limita usos pero no declara recuperación');
      }
      const access=meta.acceso??{};
      if(entry.eyeId){
        if(t.rama==='mirada'&&access.ojo)assert.equal(access.ojo.id,entry.eyeId,id+' está vinculado a otro ojo');
        if(t.rama==='mirada'&&entry.stageOnly)assert.ok(access.ojo?.id===entry.eyeId,id+' etapa ocular sin requisito de ojo');
      }else if(!entry.stageOnly){
        const allowed=[entry.herencia,entry.canon,lineage.req,lineage.herencia,...(lineage.aliasHerencias??[])].filter(Boolean);
        const actual=inherited(access);
        const requisitoLegacy=String(t.req??'');
        const comboElemental=typeof t.nat==='string'&&!!D.combos[t.nat]
          &&Array.isArray(entry.naturalezas)&&D.combos[t.nat].de?.length===entry.naturalezas.length
          &&D.combos[t.nat].de.every(n=>entry.naturalezas.includes(n));
        assert.ok(actual.some(x=>allowed.includes(x))||access.tradicion||access.hito||
          allowed.some(x=>requisitoLegacy.includes(x))||comboElemental,
          id+' no conserva requisito de sangre/tradición/hito ni combinación elemental coincidente');
        if(comboElemental&&t.rama==='forma')assert.equal(t.sec,'combo',id+' debe estar marcado como técnica de combinación elemental');
      }
      if(access.hito)assert.ok(D.hitosShinobi.some(x=>x.id===access.hito),id+' referencia un hito inexistente');
      if(access.ojo)assert.ok(D.miradas.some(x=>x.id===access.ojo.id&&x.etapas.length>=access.ojo.etapa),id+' referencia una etapa ocular inexistente');
      revisadas++;
    }
  }
  assert.ok(revisadas>=32,'la auditoría debe recorrer las técnicas enlazadas, no solo comprobar 32 nombres');
});

test('el desplegable de despertar muestra al DM la referencia de cada Genkai y no la revela al jugador',()=>{
  for(const entry of KEKKEI_GENKAI){
    const lineage=linaje(entry.lineageId);
    const dmText=opcionLinajeTexto(lineage,D,{dm:true});
    const playerText=opcionLinajeTexto(lineage,D,{dm:false});
    assert.ok(dmText.includes(lineage.referenciaDM),entry.id+' la referencia debe aparecer en el rótulo real del DM');
    assert.equal(playerText,lineage.alias??lineage.nombre,entry.id+' el jugador solo recibe el alias de campaña');
    assert.ok(!playerText.includes(lineage.referenciaDM),entry.id+' no debe filtrar la referencia al jugador');
  }
});

test('cada referencia orientativa del selector DM está definida para las 32 entradas del inventario',()=>{
  for(const entry of KEKKEI_GENKAI){
    const lineage=linaje(entry.lineageId);
    assert.ok(lineage?.referenciaDM,entry.id+' necesita referencia breve de clan/personaje o nota de procedencia');
    assert.ok(lineage.referenciaDM.length<=100,entry.id+' tiene referencia demasiado larga para el selector');
  }
});


test('Prisión de hielo repite Fuerza aunque la salvación inicial sea Destreza',()=>{
  const t=tecnica('kg-hyoton-prision');
  const meta=t.item.flags['ecos-frontera'].verbe;
  assert.equal(meta.acceso.herencia,'Hielo (Hyōton)');
  const efecto=t.item.effects.find(e=>e.flags?.['ecos-frontera']?.verbe?.salvacionRepetida);
  assert.equal(efecto?.flags?.['ecos-frontera']?.verbe?.salvacionRepetida,'str');
  assert.match(t.texto,/repite FUE/i);
  assert.match(t.automatizacion,/CA 15 y 20 PG/i);
});
