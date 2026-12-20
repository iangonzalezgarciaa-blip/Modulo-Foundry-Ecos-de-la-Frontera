import test from 'node:test';
import assert from 'node:assert/strict';
import {readCatalog,validateCatalog} from '../tools/catalog.mjs';
import {
  KEKKEI_GENKAI, KEKKEI_TOTA, KEKKEI_MORA_RELACIONADA,
  HERENCIAS_CLAN_COMPLEMENTARIAS, HIDEN_CLAN, SHINJUTSU, PSEUDO_KEKKEI_TOTA, EXCLUSIONES_SHINJUTSU,
  RANGOS_KEKKEI_ECOS, RANGOS_KEKKEI_GRADOS, TECNICAS_KEKKEI, registrarKekkeiNaruto, vincularTecnicasKekkei
} from '../tools/shinobi/kekkei.mjs';
import {accesoShinobi} from '../scripts/verbe-shinobi.js';
import {tecnicaSanguineaVisible} from '../scripts/linajes-shinobi.js';
import {opcionLinajeTexto, rotuloLinaje} from '../scripts/linaje-diario.js';

const D=readCatalog();
const K=D.kekkeiNaruto;
const tecnica=id=>D.tecnicas.find(t=>t.id===id);
const linaje=id=>D.linajes.find(l=>l.id===id);


test('las equivalencias enlazan las técnicas existentes y no crean clones con otro ID',()=>{
  for(const id of ['sangre-ignis-cubo','sangre-varro-sauce','sangre-arcilla-c1','mirada-aster-luna','mirada-ikkra-abrir','kg-rinha-reflejo','kg-ryuzetsu-renacimiento']){
    assert.ok(tecnica(id),id+' debe conservar o implementar su identidad');
  }
  for(const id of ['kg-jogan-percibir','kg-rinha-absorber','kg-ryuzetsu-renacer','kg-jinton-desintegrar']){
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

test('el inventario tiene 32 registros Genkai, 30 linajes, dos etapas oculares, una Tōta y nueve Mōra',()=>{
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
  assert.equal(KEKKEI_GENKAI.filter(x=>x.stageOnly).length,2);
  assert.equal(K.totalLinajesGenkai,30);
  assert.equal(K.totalEtapasOculares,2);
  assert.equal(K.touta.length,1);
  assert.equal(K.mora.length,9);
  assert.equal(K.mora.every(x=>x.excluirDeGenkai),true);
});

test('Mei Terumī tiene dos Kekkei Genkai distintas y las referencias DM las distinguen',()=>{
  const futton=KEKKEI_GENKAI.find(x=>x.id==='futton');
  const yoton=KEKKEI_GENKAI.find(x=>x.id==='yoton');
  assert.ok(futton&&yoton);
  assert.notEqual(futton.id,yoton.id);
  assert.notEqual(futton.canon,yoton.canon);
  assert.ok(linaje('kg-futton').referenciaDM.includes('Mei Terumī (Futton'));
  assert.ok(linaje('kg-yoton').referenciaDM.includes('Mei Terumī (Yōton'));
  assert.doesNotMatch(linaje('kg-futton').referenciaDM,/Yōton/i);
  assert.doesNotMatch(linaje('kg-yoton').referenciaDM,/Futton/i);
});

test('registra herencias de clan, Hiden, pseudo-Tōta y Shinjutsu sin mezclarlos con Genkai',()=>{
  assert.equal(HERENCIAS_CLAN_COMPLEMENTARIAS.length,2);
  const uzumaki=HERENCIAS_CLAN_COMPLEMENTARIAS.find(x=>x.id==='uzumaki');
  assert.ok(uzumaki);
  assert.match(uzumaki.facultades,/fuerza vital/i);
  assert.match(uzumaki.singularidades,/manifestación excepcional, no común/i);
  assert.match(uzumaki.separacion,/Hiden/i);
  assert.deepEqual(uzumaki.progresion.map(x=>[x.nivel,x.grado]),[[1,0],[7,4],[11,6],[18,9]]);
  assert.equal(uzumaki.progresion[1].tecnica,'sello-clan-uzumaki-cadenas');
  assert.equal(uzumaki.progresion[1].hito,'cadenas-uzumaki-despertar');
  assert.equal(uzumaki.progresion[2].tecnica,'sangre-uzumaki-pulso-vital');
  assert.equal(uzumaki.progresion[2].hito,'vitalidad-uzumaki-despertar');
  assert.equal(uzumaki.progresion[3].tecnica,'sello-clan-uzumaki-cadenas-sello');
  assert.equal(uzumaki.progresion[3].hito,'cadenas-uzumaki-despertar');
  assert.ok(HERENCIAS_CLAN_COMPLEMENTARIAS.some(x=>x.id==='fluyente'));
  assert.match(HERENCIAS_CLAN_COMPLEMENTARIAS.find(x=>x.id==='fluyente').tipo,/Hiden/);
  assert.match(HIDEN_CLAN.find(x=>x.id==='uzumaki-chains').nota,/No se conceden automáticamente/);
  assert.match(HIDEN_CLAN.find(x=>x.id==='hozuki-hydrification').nota,/Suika no Jutsu|licua/i);
  assert.equal(HIDEN_CLAN.length,10);
  assert.ok(['nara','yamanaka','akimichi','aburame','inuzuka','hyuga','uzumaki-fuinjutsu','uzumaki-chains','hozuki-hydrification','hozuki-agua'].every(id=>HIDEN_CLAN.some(x=>x.id===id)));
  assert.equal(PSEUDO_KEKKEI_TOTA.length,1);
  assert.equal(PSEUDO_KEKKEI_TOTA[0].formal,false);
  assert.deepEqual(PSEUDO_KEKKEI_TOTA[0].componentes,['Lava Release · Yōton','Steel Release · Kōton']);
  assert.equal(SHINJUTSU.length,8);
  assert.equal(EXCLUSIONES_SHINJUTSU.length,1);
  assert.match(EXCLUSIONES_SHINJUTSU[0].nota,/No se cuenta como Shinjutsu/);
  assert.equal(K.totalHiden,10);
  assert.equal(K.totalShinjutsu,8);
  for(const id of ['karma','sukunahikona','daikokuten','omnipotencia','prescience-ten-directions','senrigan','claw-marks','reflection'])
    assert.ok(SHINJUTSU.some(x=>x.id===id),id+' debe figurar como Shinjutsu');
  assert.equal(K.herenciasComplementarias.length,2);
  assert.equal(K.hiden.length,10);
  assert.equal(K.pseudoTota.length,1);
  assert.equal(K.shinjutsu.length,8);
  assert.equal(K.totalGenkai,32);
  assert.equal(K.totalTota,1);
});
test('las Genkai no oculares derivan progresión de sus técnicas y excluyen miradas especializadas',()=>{
  const esperadas=KEKKEI_GENKAI.filter(x=>x.lineageId&&!x.eyeId&&!x.stageOnly);
  const progresiones=D.kekkeiNaruto.progresionLinajesGenkai;
  assert.equal(progresiones.length,esperadas.length);
  assert.equal(D.kekkeiNaruto.totalProgresionesGenkai,esperadas.length);
  assert.equal(KEKKEI_GENKAI.length,32,'el conteo formal Genkai no debe cambiar');
  assert.equal(KEKKEI_TOTA.length,1,'el conteo formal Tōta no debe cambiar');
  for(const entrada of esperadas){
    const linaje=D.linajes.find(x=>x.id===entrada.lineageId);
    const progresion=linaje?.progresionGenkai;
    assert.ok(progresion,entrada.id+' debe tener progresión en su linaje '+entrada.lineageId);
    assert.equal(progresion.genkaiId,entrada.id);
    assert.equal(progresion.otorgaTecnicas,false,'la progresión nunca concede técnicas automáticamente');
    assert.deepEqual(progresion.pasos.map(x=>x.nivelMinimo),
      [...progresion.pasos.map(x=>x.nivelMinimo)].sort((a,b)=>a-b),
      entrada.id+' debe estar ordenada por nivel mínimo');
    assert.deepEqual(progresion.pasos.map(x=>x.tecnica).sort(),[...new Set(entrada.links??[])].sort(),
      entrada.id+' debe cubrir exactamente sus enlaces declarados');
    for(const paso of progresion.pasos){
      const tecnica=D.tecnicas.find(x=>x.id===paso.tecnica);
      assert.ok(tecnica,paso.tecnica+' debe existir en el catálogo');
      assert.equal(paso.grado,Number(tecnica.g),paso.tecnica+' debe conservar su grado real');
      assert.equal(paso.nivelMinimo,RANGOS_KEKKEI_GRADOS.find(x=>x.grado===paso.grado)?.nivel,
        paso.tecnica+' debe derivar el nivel mínimo del grado');
      const meta=tecnica.item?.flags?.['ecos-frontera']?.verbe;
      if(meta?.acceso?.tradicion)assert.equal(paso.acceso.tradicion,meta.acceso.tradicion);
      if(meta?.acceso?.hito)assert.equal(paso.acceso.hito,meta.acceso.hito);
      if(meta?.acceso?.hitoAprendizaje)assert.equal(paso.acceso.hitoAprendizaje,meta.acceso.hitoAprendizaje);
    }
  }
  for(const ocular of KEKKEI_GENKAI.filter(x=>x.eyeId||x.stageOnly)){
    assert.ok(D.kekkeiNaruto.progresionesGenkaiOcularesExcluidas.includes(ocular.id),
      ocular.id+' debe conservar su sistema de etapas oculares');
  }
  assert.ok(D.linajes.find(x=>x.id==='mutable').progresionGenkai.pasos.length>=2,
    'la línea de Jūgo debe cubrir sus dos facultades');
  assert.ok(D.linajes.find(x=>x.id==='gemela').progresionGenkai.pasos.length>=3,
    'Sakon/Ukon debe cubrir fusión y técnicas enlazadas');
});
test('Cuerpo fluyente ordena sus facultades por nivel real y distingue herencia de Hiden',()=>{
  const h=HERENCIAS_CLAN_COMPLEMENTARIAS.find(x=>x.id==='fluyente');
  assert.ok(h,'Cuerpo fluyente debe figurar como herencia complementaria');
  const etapas=h.progresion;
  assert.deepEqual(etapas.map(x=>[x.nivel,x.grado]),[[1,0],[5,3],[5,3],[7,4],[11,6],[13,7]]);
  for(const etapa of etapas){
    const rango=RANGOS_KEKKEI_GRADOS.find(x=>x.grado===etapa.grado);
    assert.equal(rango?.nivel,etapa.nivel,'el nivel debe derivarse del grado de técnica');
    if(etapa.tecnica)assert.ok(D.tecnicas.some(t=>t.id===etapa.tecnica),etapa.tecnica+' debe existir en el catálogo');
  }
  assert.deepEqual(etapas.filter(x=>x.via==='hiden').map(x=>x.tecnica),[
    'forma-clan-hozuki-chorro','cuerpo-clan-hozuki-manto'
  ]);
  assert.ok(etapas.filter(x=>x.via==='hiden').every(x=>x.acceso.tradicion==='hozukis-agua'));
  assert.ok(etapas.filter(x=>x.via==='herencia').every(x=>x.acceso.herencia==='Cuerpo fluyente'));
});
test('cada entrada conserva equivalencias canónicas sin revelarlas en el nombre del jugador',()=>{
  for(const e of KEKKEI_GENKAI){
    const l=linaje(e.lineageId);
    assert.ok(l, e.id+' sin linaje');
    assert.ok(l.alias && l.alias.trim(), e.id+' sin nombre de campaña');
    for(const tag of l.kekkeiGenkaiTags ?? [])
      assert.ok(!l.alias.toLocaleLowerCase().includes(tag.toLocaleLowerCase()), e.id+' filtra una etiqueta canónica');
    assert.ok(l.referenciaDM, e.id+' sin referencia exclusiva del DM');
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
  assert.doesNotMatch(linaje('aster').alias,/Sharingan/i);
  assert.doesNotMatch(linaje('ikkra').alias,/Byakugan/i);
  assert.doesNotMatch(linaje('orbe').alias,/Rinnegan/i);
  assert.match(rotuloLinaje(linaje('aster'),{dm:true}),/Sharingan/i);
  assert.match(rotuloLinaje(linaje('ikkra'),{dm:true}),/Byakugan/i);
  assert.match(rotuloLinaje(linaje('orbe'),{dm:true}),/Rinnegan/i);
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
  assert.doesNotMatch(linaje('varro').alias,/Shikotsumyaku/);
  assert.match(rotuloLinaje(linaje('varro'),{dm:true}),/Shikotsumyaku/);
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


test('restaura las cinco facultades ausentes con acceso, límites y actividades nativas correctos',()=>{
  const ids=['kg-futton-niebla','kg-kaguya-astillas','kg-kokugan-encoger','kg-senrigan-presente','kg-tensigan-capa'];
  for(const id of ids){
    assert.ok(TECNICAS_KEKKEI.some(x=>x.id===id),id+' debe existir en el registro fuente');
    assert.ok(tecnica(id),id+' debe estar generado en el catálogo activo');
  }
  const links={futton:'kg-futton-niebla',shikotsumyaku:'kg-kaguya-astillas',kokugan:'kg-kokugan-encoger',senrigan:'kg-senrigan-presente',tensigan:'kg-tensigan-capa'};
  for(const [entryId,id] of Object.entries(links)){
    const entry=K.genkai.find(x=>x.id===entryId);
    assert.ok(entry?.tecnicas?.includes(id),entryId+' debe enlazar '+id);
    assert.ok(!entry.tecnicasFaltantes?.includes(id),id+' no debe quedar como enlace huérfano');
  }
  const niebla=tecnica('kg-futton-niebla');
  assert.equal(niebla.g,3);
  assert.equal(niebla.item.flags['ecos-frontera'].verbe.acceso.herencia,'Ebullición (Futton)');
  assert.equal(niebla.item.system.level,3);
  assert.ok(niebla.item.system.properties.includes('concentration'));
  assert.equal(niebla.item.system.duration.units,'round');
  assert.equal(niebla.item.system.duration.value,1);
  const actividadNiebla=Object.values(niebla.item.system.activities)[0];
  assert.deepEqual(actividadNiebla.save.ability,['con']);
  assert.equal(actividadNiebla.damage.onSave,'half');
  assert.ok(actividadNiebla.damage.parts[0].types.includes('acid'));
  const astillas=tecnica('kg-kaguya-astillas');
  assert.equal(astillas.item.flags['ecos-frontera'].verbe.acceso.herencia,'Shikotsumyaku');
  assert.ok(tecnicaSanguineaVisible(astillas,'Varro',['Shikotsumyaku']),'Shikotsumyaku también debe ser visible para Varro por su equivalencia hereditaria');
  const reducir=tecnica('kg-kokugan-encoger');
  assert.deepEqual(reducir.item.flags['ecos-frontera'].verbe.acceso.ojo,{id:'kokugan',etapa:1});
  assert.equal(reducir.item.system.activation.type,'action');
  assert.equal(reducir.item.system.range.units,'self');
  assert.equal(reducir.item.system.target.affects.type,'self');
  assert.equal(reducir.item.system.duration.units,'inst');
  assert.match(reducir.item.system.description.value,/un único objeto inanimado/i);
  assert.match(reducir.item.system.description.value,/vestido, equipado, sostenido, empuñado o transportado/i);
  const vigilia=tecnica('kg-senrigan-presente');
  assert.deepEqual(vigilia.item.flags['ecos-frontera'].verbe.acceso.ojo,{id:'senrigan',etapa:1});
  assert.equal(vigilia.item.system.range.units,'self');
  assert.equal(vigilia.item.system.target.affects.type,'self');
  assert.equal(vigilia.item.system.duration.units,'minute');
  assert.equal(vigilia.item.system.duration.value,1);
  assert.ok(vigilia.item.system.properties.includes('concentration'));
  assert.match(vigilia.item.system.description.value,/escena activa/i);
  assert.match(vigilia.item.system.description.value,/no otras escenas ni el pasado/i);
  const manto=tecnica('kg-tensigan-capa');
  const accesoManto=manto.item.flags['ecos-frontera'].verbe.acceso;
  assert.deepEqual(accesoManto.ojo,{id:'ikkra',etapa:4});
  assert.equal(accesoManto.hito,'tensigan-despertar');
  assert.ok(manto.item.effects.some(e=>e.changes?.some(c=>c.key==='system.attributes.movement.fly')),'el manto aplica vuelo mediante Active Effect');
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

test('los hitos de aprendizaje se registran, validan y solo se exigen al aprender',()=>{
  const referencias=D.tecnicas
    .map(t=>({id:t.id,acceso:t.item?.flags?.['ecos-frontera']?.verbe?.acceso??{}}))
    .filter(x=>x.acceso.hitoAprendizaje);
  assert.ok(referencias.length>0,'el catálogo debe ejercitar al menos un hito de aprendizaje');
  for(const {id,acceso} of referencias){
    assert.ok(D.hitosShinobi.some(h=>h.id===acceso.hitoAprendizaje),id+' debe registrar el hito en el compendio DM');
    const requisito={acceso:{hitoAprendizaje:acceso.hitoAprendizaje}};
    assert.equal(accesoShinobi(requisito,{estado:{hitosShinobi:[]}},false).ok,false,id+' bloquea el aprendizaje sin hito');
    assert.equal(accesoShinobi(requisito,{estado:{hitosShinobi:[acceso.hitoAprendizaje]}},false).ok,true,id+' permite aprender al recibir el hito');
    assert.equal(accesoShinobi(requisito,{estado:{hitosShinobi:[]}},true).ok,true,id+' no revoca un aprendizaje histórico al usarlo');
  }
  const aislado=structuredClone(D);
  const objetivo=aislado.tecnicas.find(t=>t.item?.flags?.['ecos-frontera']?.verbe?.acceso?.hitoAprendizaje);
  const hito=objetivo.item.flags['ecos-frontera'].verbe.acceso.hitoAprendizaje;
  aislado.hitosShinobi=aislado.hitosShinobi.filter(x=>x.id!==hito);
  assert.ok(validateCatalog(aislado).some(x=>x.includes(`${objetivo.id}: requisito inexistente hitoAprendizaje`)),
    'el validador debe detectar hitos de aprendizaje no registrados');
});

test('el compilador registra en el compendio DM los hitos usados solo para aprender',()=>{
  const aislado=structuredClone(D);
  const id='hito-hereditario-de-regresion';
  aislado.hitosShinobi=aislado.hitosShinobi.filter(x=>x.id!==id);
  aislado.tecnicas.push({id:'tecnica-hereditaria-de-regresion',acceso:{hitoAprendizaje:id}});
  vincularTecnicasKekkei(aislado);
  assert.ok(aislado.hitosShinobi.some(x=>x.id===id&&x.referenciadoPor==='tecnica-hereditaria-de-regresion'));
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

test('Varro y Shikotsumyaku comparten las cuatro técnicas óseas sin fusionar sus linajes',()=>{
  const varro=linaje('varro'), huesoVivo=linaje('kg-kaguya');
  assert.ok(varro);
  assert.doesNotMatch(varro.alias,/Shikotsumyaku/);
  assert.match(rotuloLinaje(varro,{dm:true}),/Shikotsumyaku/);
  assert.ok(varro.aliasHerencias.includes('Shikotsumyaku'));
  assert.ok(huesoVivo.kekkeiGenkaiTags.includes('Shikotsumyaku'));
  assert.ok(huesoVivo.aliasHerencias.includes('Hueso vivo'));
  assert.ok(huesoVivo.aliasHerencias.includes('Shikotsumyaku'));
  assert.equal(KEKKEI_GENKAI.find(x=>x.id==='shikotsumyaku').lineageId,'kg-kaguya');
  assert.equal(KEKKEI_GENKAI.find(x=>x.id==='shikotsumyaku').relatedLineageId,'varro');

  const IDs=['sangre-varro-sauce','sangre-varro-camelia','sangre-varro-alerce','sangre-varro-clematide'];
  const esperadas={
    'sangre-varro-sauce':['attack',0],
    'sangre-varro-camelia':['utility',1],
    'sangre-varro-alerce':['utility',1],
    'sangre-varro-clematide':['save',1]
  };
  for(const id of IDs){
    const t=tecnica(id);
    assert.ok(t,id+' no existe');
    const meta=t.item.flags['ecos-frontera'].verbe;
    const a=meta.acceso;
    assert.ok(a.herencias.includes('Hueso vivo'),id+' no reconoce la etiqueta de hueso');
    assert.ok(a.herencias.includes('Shikotsumyaku'),id+' no reconoce Shikotsumyaku');
    assert.ok(tecnicaSanguineaVisible(t,'Varro',['Shikotsumyaku']),id+' no es visible para Varro');
    assert.ok(tecnicaSanguineaVisible(t,'Shikotsumyaku',['Hueso vivo']),id+' no es visible para la Genkai');
    assert.ok(t.id.startsWith('sangre-varro-'),id+' perdió su identidad original de Varro');
    assert.equal(t.costo,D.costo[t.g],id+' coste de Verbe por grado');
    assert.equal(t.trazos,Math.max(1,t.g)+(t.rara?1:0),id+' coste de aprendizaje');
    assert.equal(Object.values(t.item.system.activities).length,1,id+' actividad nativa única');
    const [tipo,efectos]=esperadas[id];
    assert.equal(Object.values(t.item.system.activities)[0].type,tipo,id+' tipo de actividad Foundry');
    assert.equal(t.item.effects.length,efectos,id+' efectos declarados');
    assert.equal(accesoShinobi(meta,{estado:{},herencia:varro.req,aliasHerencias:varro.aliasHerencias}).ok,true,id+' el validador autoriza Varro');
    assert.equal(accesoShinobi(meta,{estado:{},herencia:huesoVivo.req,aliasHerencias:huesoVivo.aliasHerencias}).ok,true,id+' el validador autoriza Shikotsumyaku');
    assert.equal(accesoShinobi(meta,{estado:{},herencia:'Sangre Antigua'}).ok,false,id+' bloquea una sangre ajena');
  }

  const sauce=tecnica('sangre-varro-sauce');
  const sauceAct=Object.values(sauce.item.system.activities)[0];
  assert.ok(sauceAct.damage.parts[0].types.includes('piercing'),'sauce: daño perforante nativo');
  assert.equal(sauce.item.system.range.value,1.5);

  const camelia=tecnica('sangre-varro-camelia');
  assert.ok(camelia.item.system.properties.includes('concentration'),'camelia: concentración');
  assert.ok(camelia.item.effects.some(e=>e.changes?.some(x=>x.key==='system.bonuses.mwak.damage'&&x.value==='1d4[piercing]')),'camelia: bonificación perforante');

  const alerce=tecnica('sangre-varro-alerce');
  assert.ok(alerce.item.system.properties.includes('concentration'),'alerce: concentración');
  assert.ok(alerce.item.effects.some(e=>e.changes?.some(x=>x.key==='system.attributes.ac.bonus'&&Number(x.value)===2)),'alerce: +2 CA');

  const clematide=tecnica('sangre-varro-clematide');
  const clematideAct=Object.values(clematide.item.system.activities)[0];
  assert.deepEqual(clematideAct.save.ability,['str'],'clematide: salvación de FUE');
  assert.ok(clematide.item.effects.some(e=>e.statuses?.includes('restrained')),'clematide: Apresado');
  assert.equal(clematide.item.system.range.value,9);
  assert.match(clematide.item.system.description.value,/Repite Fuerza cada turno/);
});

test('Meiton: el circuito de carga exige linaje más implante Chimera, costes, límites y actividades nativas',()=>{
  const meiton=K.genkai.find(x=>x.id==='meiton');
  const oscuridad=linaje('kg-meiton');
  assert.ok(meiton);
  assert.ok(oscuridad);
  assert.equal(meiton.lineageId,'kg-meiton');
  assert.equal(meiton.newLineage,true);
  assert.equal(meiton.req,'Oscuridad (Meiton)');
  assert.equal(oscuridad.req,'Oscuridad (Meiton)');
  assert.equal(meiton.naturalezas,null,'Meiton no exige una composición elemental no documentada');
  assert.equal(meiton.tecnicasFaltantes?.length??0,0);
  assert.deepEqual(meiton.tecnicas,[
    'kg-meiton-absorber',
    'kg-meiton-devolver',
    'kg-meiton-estallido'
  ]);

  assert.deepEqual(oscuridad.obtencionKekkei,{tipo:'implante-quimera',etiqueta:'Implantación por técnica Chimera',nota:'Hiruko obtiene esta facultad al absorber poderes ajenos con Chimera. El módulo no presume un clan transmisor ni herencia familiar natural.'});
  const contextoPleno={
    estado:{fuerza:'plena',hitosShinobi:['implante-quimera']},
    linaje:'kg-meiton',
    nivel:20,
    rangoSangre:5,
    herencia:oscuridad.req,
    aliasHerencias:oscuridad.aliasHerencias??[]
  };
  const expected={
    'kg-meiton-absorber':{g:7,type:'utility',activation:'reaction'},
    'kg-meiton-devolver':{g:5,type:'attack',activation:'action'},
    'kg-meiton-estallido':{g:7,type:'save',activation:'action'}
  };
  for(const id of meiton.tecnicas){
    const t=tecnica(id);
    assert.ok(t,id+': documento nativo presente');
    const meta=t.item.flags['ecos-frontera'].verbe;
    const activities=Object.values(t.item.system.activities);
    assert.equal(t.g,expected[id].g,id+': grado');
    assert.equal(t.item.system.level,t.g,id+': nivel de conjuro sincronizado');
    assert.equal(t.costo,D.costo[t.g],id+': coste de Verbe por grado');
    assert.equal(t.trazos,Math.max(1,t.g)+(t.rara?1:0),id+': coste de aprendizaje');
    assert.equal(meta.acceso.herencia,'Oscuridad (Meiton)',id+': identidad del linaje preservada');
    assert.equal(meta.acceso.hito,'implante-quimera',id+': requiere implantación concedida por el DM');
    assert.equal(tecnicaSanguineaVisible(t,'Oscuridad (Meiton)'),true,id+': filtro de visibilidad');
    assert.equal(tecnicaSanguineaVisible(t,'Hueso vivo'),false,id+': no se abre a una sangre ajena');
    assert.equal(accesoShinobi(meta,contextoPleno).ok,true,id+': motor permite la herencia Meiton plena');
    assert.equal(accesoShinobi(meta,{...contextoPleno,herencia:'Hueso vivo',aliasHerencias:[]}).ok,false,
      id+': motor rechaza una herencia ajena');
    assert.equal(accesoShinobi(meta,{...contextoPleno,estado:{fuerza:'plena',hitosShinobi:[]}}).ok,false,
      id+': el motor exige que el DM conceda el implante Chimera');
    assert.equal(activities.length,1,id+': una actividad Foundry');
    assert.equal(activities[0].type,expected[id].type,id+': tipo de Activity');
    assert.equal(t.item.system.activation.type,expected[id].activation,id+': activación del objeto');
  }

  const absorber=tecnica('kg-meiton-absorber');
  const absorberMeta=absorber.item.flags['ecos-frontera'].verbe;
  const absorberAct=Object.values(absorber.item.system.activities)[0];
  assert.equal(absorber.item.system.range.units,'self','absorber: alcance personal');
  assert.equal(absorber.item.system.target.affects.type,'self','absorber: no selecciona un objetivo ajeno');
  assert.equal(absorber.item.system.uses.max,'1','absorber: un uso por Descanso Largo');
  assert.deepEqual(absorber.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}]);
  assert.equal(absorber.item.effects.length,0,'absorber: no inventa un estado automático de absorción');
  assert.equal(absorberAct.damage,undefined,'absorber: no causa daño');
  assert.equal(absorberMeta.cargaAbsorbida,'meiton');
  assert.match(absorber.item.system.activation.condition,/técnica de energía válida/i);
  assert.match(absorber.automatizacion,/DM confirma/i);
  assert.match(absorber.automatizacion,/No absorbe taijutsu, materia/i);
  assert.match(absorber.automatizacion,/la reducción\/absorción concreta se adjudica en mesa/i);

  const devolver=tecnica('kg-meiton-devolver');
  const devolverMeta=devolver.item.flags['ecos-frontera'].verbe;
  const devolverAct=Object.values(devolver.item.system.activities)[0];
  assert.equal(devolver.item.system.range.value,18,'devolver: alcance 18 m');
  assert.equal(devolver.item.system.target.affects.type,'creature','devolver: apunta a criatura');
  assert.equal(devolver.item.system.target.affects.count,'1','devolver: un objetivo');
  assert.equal(devolver.item.system.uses.max,'','devolver: no añade una cuota diaria aparte de la carga');
  assert.equal(devolverAct.attack.type.value,'ranged','devolver: ataque a distancia');
  assert.deepEqual(devolverAct.damage.parts[0].types,['force'],'devolver: daño de fuerza');
  assert.equal(devolverMeta.consumirCarga,'meiton');
  assert.equal(devolver.rupturaAuto.tipo,'ecosGrieta','devolver: el daño de Fuerza sigue la regla de Grieta de rama Sangre');
  assert.equal(devolver.rupturaAuto.factor,0.7,'devolver: recorte global de dados');
  assert.ok(devolver.item.effects.some(e=>e.statuses.includes('ecosGrieta')),'devolver: Grieta aplicada');
  assert.ok(devolverAct.effects.some(e=>e._id===devolver.item.effects[0]._id&&e.onSave===false),
    'devolver: Grieta se enlaza al impacto');
  assert.match(devolver.texto,/El DM limita el daño/i);
  assert.match(devolver.texto,/no duplica el daño/i);

  const estallido=tecnica('kg-meiton-estallido');
  const estallidoMeta=estallido.item.flags['ecos-frontera'].verbe;
  const estallidoAct=Object.values(estallido.item.system.activities)[0];
  assert.equal(estallido.item.system.range.value,18,'estallido: alcance 18 m');
  assert.equal(estallido.item.system.target.template.type,'sphere','estallido: plantilla esférica');
  assert.equal(estallido.item.system.target.template.size,6,'estallido: radio 6 m');
  assert.deepEqual(estallidoAct.save.ability,['dex'],'estallido: salvación DES');
  assert.equal(estallidoAct.damage.onSave,'half','estallido: mitad al superar');
  assert.deepEqual(estallidoAct.damage.parts[0].types,['force'],'estallido: daño de fuerza');
  assert.equal(estallido.item.system.uses.max,'1','estallido: un uso por Descanso Largo');
  assert.deepEqual(estallido.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}]);
  assert.equal(estallidoMeta.consumirCarga,'meiton');
  assert.equal(estallido.rupturaAuto.tipo,'ecosQuebrado','estallido: el grado 7 aplica Quebrado');
  assert.equal(estallido.rupturaAuto.factor,0.7,'estallido: conserva el recorte global de dados');
  assert.ok(estallido.item.effects.some(e=>e.statuses.includes('ecosQuebrado')),'estallido: Quebrado aplicado');
  assert.ok(estallidoAct.effects.some(e=>e._id===estallido.item.effects[0]._id&&e.onSave===false),
    'estallido: Quebrado se aplica cuando falla la salvación');
  assert.match(estallido.texto,/El DM limita el área y el daño/i);
  assert.match(estallido.texto,/no absorbe ni devuelve una técnica ilimitada/i);
});

test('Jiton/Magnetismo: las cuatro técnicas exigen la herencia, no la tradición Hiden, y conservan sus datos nativos',()=>{
  const jiton=KEKKEI_GENKAI.find(x=>x.id==='jiton');
  const magnetismo=linaje('magnetica');
  assert.ok(jiton);
  assert.ok(magnetismo);
  assert.equal(jiton.lineageId,'magnetica');
  assert.deepEqual(jiton.links,[
    'sangre-magnetismo-lluvia',
    'sangre-magnetismo-forma',
    'sangre-magnetismo-espinas',
    'sangre-magnetismo-oro'
  ]);
  assert.equal(magnetismo.req,'Magnetismo');
  assert.equal(magnetismo.dios,'varro','Magnetismo es sublinaje del legado Varro');
  assert.equal(D.tradicionesShinobi.some(x=>x.id==='magnetica'),false);
  assert.equal(D.tradicionesShinobi.some(x=>x.id==='magnetismo'),true);

  const esperadas={
    'sangre-magnetismo-lluvia':{g:4,tipo:'save',efecto:'ecosBrecha',dano:true},
    'sangre-magnetismo-forma':{g:5,tipo:'attack',efecto:'ecosBrecha',dano:true},
    'sangre-magnetismo-espinas':{g:7,tipo:'save',efecto:'ecosQuebrado',dano:true},
    'sangre-magnetismo-oro':{g:6,tipo:'save',efecto:'restrained',dano:false}
  };
  const contextoSangrePlena={
    estado:{fuerza:'plena'},
    linaje:magnetismo.id,
    nivel:20,
    rangoSangre:5,
    herencia:magnetismo.req,
    aliasHerencias:magnetismo.aliasHerencias??[]
  };
  for(const id of jiton.links){
    const t=tecnica(id);
    assert.ok(t,id+': técnica vinculada presente');
    const meta=t.item.flags['ecos-frontera'].verbe;
    const actitudes=Object.values(t.item.system.activities);
    assert.equal(t.g,esperadas[id].g,id+': grado esperado');
    assert.equal(t.item.system.level,t.g,id+': nivel nativo sincronizado');
    assert.equal(t.costo,D.costo[t.g],id+': coste de Verbe por grado');
    assert.equal(t.trazos,Math.max(1,t.g)+(t.rara?1:0),id+': Trazos por grado y rareza');
    assert.equal(meta.acceso.herencia,'Magnetismo',id+': requisito de sangre');
    assert.equal(meta.acceso.tradicion,undefined,id+': no depende de tradición');
    assert.equal(actitudes.length,1,id+': una actividad nativa');
    assert.equal(actitudes[0].type,esperadas[id].tipo,id+': actividad Foundry');
    assert.equal(t.item.effects.length,1,id+': un único efecto nativo; declarados='+JSON.stringify(t.item.effects));
    const efecto=t.item.effects[0];
    assert.ok(efecto.statuses.includes(esperadas[id].efecto),id+': estado esperado');
    assert.equal(tecnicaSanguineaVisible(t,'Magnetismo'),true,id+': visible para su herencia');
    if(esperadas[id].dano){
      assert.equal(t.rupturaAuto.tipo,esperadas[id].efecto,id+': ruptura automática por daño/grado');
      assert.equal(t.rupturaAuto.factor,0.7,id+': recorte de dados de la regla de ruptura');
      assert.ok(t.texto.includes('Ablanda:'),id+': descripción explica el desencadenante de ruptura');
      assert.ok(actitudes[0].effects.some(ref=>ref._id===efecto._id&&ref.onSave===false),id+': efecto enlazado a actividad solo al fallar/impactar');
    } else {
      assert.equal(t.rupturaAuto,undefined,id+': control sin daño no recibe ruptura automática');
      assert.ok(efecto.statuses.includes('restrained'),id+': el control conserva Apresado');
      assert.ok(actitudes[0].effects.some(ref=>ref._id===efecto._id&&ref.onSave===false),id+': Apresado se aplica con salvación fallida');
    }
    assert.equal(tecnicaSanguineaVisible(t,'Hueso vivo'),false,id+': no se filtra a Shikotsumyaku');
    assert.equal(accesoShinobi(meta,contextoSangrePlena).ok,true,
      id+': el motor admite Magnetismo con fuerza activa y progresión suficiente');
    assert.equal(accesoShinobi(meta,{...contextoSangrePlena,estado:{fuerza:'rastro'},rangoSangre:1}).ok,false,
      id+': una sangre diluida no supera el tope de grado');
    assert.equal(accesoShinobi(meta,{...contextoSangrePlena,herencia:null,aliasHerencias:[],estado:{fuerza:'plena',tradiciones:['magnetismo']}}).ok,false,
      id+': una tradición Hiden sin sangre no concede Jiton');
    assert.equal(accesoShinobi(meta,{...contextoSangrePlena,herencia:'Hueso vivo',aliasHerencias:[]}).ok,false,
      id+': una sangre ajena no pasa el validador');
  }

  const lluvia=tecnica('sangre-magnetismo-lluvia');
  const lluviaAct=Object.values(lluvia.item.system.activities)[0];
  assert.deepEqual(lluviaAct.save.ability,['dex'],'lluvia: salvación DES');
  assert.equal(lluviaAct.damage.onSave,'half','lluvia: mitad con éxito');
  assert.ok(lluviaAct.damage.parts[0].types.includes('piercing'),'lluvia: daño perforante');
  assert.equal(lluvia.item.system.range.units,'self','lluvia: parte de quien la usa');
  assert.equal(lluvia.item.system.target.template.type,'line','lluvia: plantilla lineal');
  assert.equal(lluvia.item.system.target.template.size,18,'lluvia: longitud de 18 m');

  const forma=tecnica('sangre-magnetismo-forma');
  const formaAct=Object.values(forma.item.system.activities)[0];
  assert.equal(forma.item.system.range.value,18,'forma: alcance 18 m');
  assert.equal(forma.item.system.target.affects.count,'1','forma: un solo objetivo');
  assert.equal(formaAct.attack.type.value,'ranged','forma: ataque a distancia nativo');
  assert.ok(formaAct.damage.parts[0].types.includes('piercing'),'forma: daño perforante');

  const espinas=tecnica('sangre-magnetismo-espinas');
  const espinasAct=Object.values(espinas.item.system.activities)[0];
  assert.deepEqual(espinasAct.save.ability,['dex'],'espinas: salvación DES');
  assert.equal(espinasAct.damage.onSave,'half','espinas: mitad con éxito');
  assert.ok(espinasAct.damage.parts[0].types.includes('piercing'),'espinas: daño perforante');
  assert.equal(espinas.item.system.range.value,36,'espinas: alcance 36 m');
  assert.equal(espinas.item.system.target.template.type,'sphere','espinas: plantilla esférica');
  assert.equal(espinas.item.system.target.template.size,9,'espinas: radio 9 m');
  assert.equal(espinas.item.system.uses.max,'1','espinas: un uso');
  assert.deepEqual(espinas.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}],'espinas: recupera con Descanso Largo');

  const oro=tecnica('sangre-magnetismo-oro');
  const oroAct=Object.values(oro.item.system.activities)[0];
  assert.deepEqual(oroAct.save.ability,['str'],'oro: salvación FUE');
  assert.equal(oro.item.system.range.value,36,'oro: alcance 36 m');
  assert.equal(oro.item.system.target.affects.count,'2','oro: hasta dos blancos');
  assert.ok(oro.item.system.properties.includes('concentration'),'oro: Concentración');
  assert.equal(oro.item.system.duration.value,1,'oro: duración de un minuto');
  assert.equal(oro.item.system.duration.units,'minute','oro: unidad de duración nativa');
  assert.equal(oro.item.system.uses.max,'1','oro: un uso');
  assert.deepEqual(oro.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}],'oro: recupera con Descanso Largo');
  assert.ok(oro.item.effects.some(e=>e.statuses?.includes('restrained')),'oro: estado Apresado');
  assert.match(oro.item.system.description.value,/Repite Fuerza cada turno/,'oro: repetición de Fuerza explicada');
  assert.equal(oro.item.effects[0].flags['ecos-frontera'].verbe.salvacionRepetida,'str','oro: deja registrada la salvación repetida de Fuerza');
  assert.match(oro.automatizacion,/Repeticiones de salvación.*DM/i,'oro: aclara que las salvaciones repetidas las adjudica el DM');
});

test('Shōton/Cristal vivo: las cuatro técnicas están enlazadas, tienen acceso sanguíneo y sus actividades respetan sus efectos reales',()=>{
  const shoton=K.genkai.find(x=>x.id==='shoton');
  const cristal=linaje('cristal');
  assert.ok(shoton,'Shōton registrado');
  assert.ok(cristal,'linaje Cristal vivo registrado');
  assert.equal(shoton.lineageId,'cristal');
  assert.equal(cristal.req,'Cristal vivo');
  assert.deepEqual(shoton.links,[
    'sangre-cristal-armadura',
    'sangre-cristal-prision',
    'sangre-cristal-dragon',
    'sangre-cristal-laberinto'
  ]);
  const contextoCristalPlena={
    estado:{fuerza:'plena'},
    linaje:cristal.id,
    nivel:20,
    rangoSangre:5,
    herencia:cristal.req,
    aliasHerencias:cristal.aliasHerencias??[]
  };
  const esperadas={
    'sangre-cristal-armadura':{g:4,type:'utility'},
    'sangre-cristal-prision':{g:5,type:'save'},
    'sangre-cristal-dragon':{g:6,type:'save'},
    'sangre-cristal-laberinto':{g:7,type:'utility'}
  };
  for(const id of shoton.links){
    const t=tecnica(id);
    assert.ok(t,id+': técnica presente en catálogo');
    const meta=t.item.flags['ecos-frontera'].verbe;
    const activity=Object.values(t.item.system.activities)[0];
    assert.equal(t.g,esperadas[id].g,id+': grado');
    assert.equal(t.item.system.level,t.g,id+': nivel de item sincronizado');
    assert.equal(t.costo,D.costo[t.g],id+': coste Verbe');
    assert.equal(t.trazos,Math.max(1,t.g)+(t.rara?1:0),id+': coste Trazos');
    assert.equal(meta.acceso.herencia,'Cristal vivo',id+': requisito de herencia');
    assert.equal(Object.keys(t.item.system.activities).length,1,id+': una actividad nativa');
    assert.equal(activity.type,esperadas[id].type,id+': tipo de actividad Foundry');
    assert.equal(tecnicaSanguineaVisible(t,'Cristal vivo'),true,id+': visible con Cristal vivo');
    assert.equal(accesoShinobi(meta,contextoCristalPlena).ok,true,id+': motor autoriza a Cristal vivo con sangre plena');
    assert.equal(accesoShinobi(meta,{...contextoCristalPlena,herencia:'Hueso vivo',aliasHerencias:[]}).ok,false,
      id+': bloquea una sangre ajena');
    assert.equal(accesoShinobi(meta,{...contextoCristalPlena,estado:{fuerza:'rastro'},rangoSangre:1}).ok,false,
      id+': bloquea fuerza sanguínea diluida para este grado');
  }

  const armadura=tecnica('sangre-cristal-armadura');
  const armaduraEffect=armadura.item.effects[0];
  assert.equal(armadura.item.system.activation.type,'bonus','armadura: acción adicional');
  assert.equal(armadura.item.system.duration.units,'minute','armadura: unidad minuto');
  assert.equal(armadura.item.system.duration.value,1,'armadura: duración de un minuto');
  assert.ok(armadura.item.system.properties.includes('concentration'),'armadura: Concentración');
  assert.equal(armadura.item.effects.length,1,'armadura: efecto único');
  assert.ok(armaduraEffect.changes.some(c=>c.key==='system.attributes.ac.bonus'&&c.value==='2'),
    'armadura: +2 CA nativo');
  assert.equal(armaduraEffect.duration.seconds,60,'armadura: expiración del efecto 60 segundos');
  assert.equal(armaduraEffect.flags['ecos-frontera'].verbe.grupoModo,'guardia','armadura: grupo no acumulable');
  assert.equal(armaduraEffect.flags['ecos-frontera'].verbe.aplicarUsuario,true,'armadura: efecto aplicado al lanzador');
  assert.equal(armadura.item.system.uses.max,'','armadura: no tiene límite de usos inventado');

  const prision=tecnica('sangre-cristal-prision');
  const prisionAct=Object.values(prision.item.system.activities)[0];
  const prisionEffect=prision.item.effects[0];
  assert.equal(prisionAct.type,'save','prisión: Activity de salvación');
  assert.deepEqual(prisionAct.save.ability,['con'],'prisión: salvación inicial CON');
  assert.ok(prisionEffect.statuses.includes('restrained'),'prisión: aplica Apresado al fallar');
  assert.ok(prisionAct.effects.some(e=>e._id===prisionEffect._id&&e.onSave===false),
    'prisión: enlace del Active Effect solo cuando falla la salvación');
  assert.equal(prisionEffect.flags['ecos-frontera'].verbe.salvacionRepetida,'str',
    'prisión: el seguimiento usa Fuerza, no repite Constitución');
  assert.match(prision.item.system.description.value,/Repite Fuerza cada turno/,'prisión: ficha explica repetición de Fuerza');
  assert.match(prision.automatizacion,/Repeticiones de salvación.*DM/i,
    'prisión: repetición queda adjudicada al DM, no se declara automatizada');

  const dragon=tecnica('sangre-cristal-dragon');
  const dragonAct=Object.values(dragon.item.system.activities)[0];
  const dragonEffect=dragon.item.effects[0];
  assert.deepEqual(dragonAct.save.ability,['dex'],'dragón: salvación DES');
  assert.equal(dragonAct.damage.onSave,'half','dragón: mitad de daño al superar');
  assert.equal(dragonAct.damage.parts[0].number,8,'dragón: ocho dados');
  assert.equal(dragonAct.damage.parts[0].denomination,6,'dragón: d6');
  assert.ok(dragonAct.damage.parts[0].types.includes('piercing'),'dragón: daño perforante');
  assert.equal(dragon.item.system.range.units,'self','dragón: origen en el usuario');
  assert.equal(dragon.item.system.target.template.type,'line','dragón: plantilla lineal');
  assert.equal(dragon.item.system.target.template.size,18,'dragón: línea de 18 m');
  assert.equal(dragon.item.system.uses.max,'1','dragón: un uso por descanso');
  assert.deepEqual(dragon.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}],
    'dragón: recarga en Descanso Largo');
  assert.ok(dragonEffect.statuses.includes('ecosBrecha'),'dragón: ruptura Brecha');
  assert.equal(dragon.rupturaAuto.tipo,'ecosBrecha','dragón: ruptura automática');
  assert.equal(dragon.rupturaAuto.factor,0.7,'dragón: recorte de dados reglado');
  assert.ok(dragonAct.effects.some(e=>e._id===dragonEffect._id&&e.onSave===false),
    'dragón: Brecha solo cuando falla la salvación');

  const laberinto=tecnica('sangre-cristal-laberinto');
  assert.equal(laberinto.item.system.range.value,36,'laberinto: alcance 36 m');
  assert.equal(laberinto.item.system.duration.units,'minute','laberinto: unidad minuto');
  assert.equal(laberinto.item.system.duration.value,10,'laberinto: duración diez minutos');
  assert.ok(laberinto.item.system.properties.includes('concentration'),'laberinto: Concentración');
  assert.equal(laberinto.item.system.uses.max,'1','laberinto: un uso');
  assert.deepEqual(laberinto.item.system.uses.recovery,[{period:'lr',type:'recoverAll'}],
    'laberinto: recarga en Descanso Largo');
  assert.equal(laberinto.item.effects.length,0,'laberinto: no finge crear efectos de escena');
  assert.match(laberinto.texto,/CA 16 y 30 PG por tramo de 3 m/,'laberinto: parámetros de cada tramo');
  assert.match(laberinto.texto,/El DM dibuja rutas y muros/,'laberinto: colocación manual');
  assert.match(laberinto.automatizacion,/no crea tokens ni cambia el escenario automáticamente/i,
    'laberinto: advierte que no modifica el escenario');
});



test('las Genkai restantes tienen progresión por etapas, enlazan técnicas reales y no duplican identidades históricas',()=>{
  const porId=id=>K.genkai.find(x=>x.id===id);
  const esperadas={
    bakuton:['kg-bakuton-onda-suelo','kg-bakuton-palmas-defensa'],
    iburi:['kg-iburi-infiltracion'],
    kurama:['kg-kurama-escenario-ilusorio'],
    ketsuryugan:['mirada-carmesi-transformacion','mirada-carmesi-dragon'],
    ranmaru:['mirada-brasa-ver-tras-velo','mirada-brasa-red-falsa','mirada-brasa-luz-vital','rastro-sensor-carmesí'],
    sakonu:['kg-sakon-punos-conectados','kg-sakon-invasion-celular'],
    shakuton:['kg-shakuton-oleada'],
    shikotsumyaku:['sangre-varro-bosque']
  };
  for(const [id,nuevas] of Object.entries(esperadas)){
    const e=porId(id);
    assert.ok(e,id+': registro Genkai presente');
    for(const tecnicaId of nuevas){
      assert.ok(e.tecnicas.includes(tecnicaId),id+': falta enlace '+tecnicaId);
      assert.ok(tecnica(tecnicaId),id+': no existe '+tecnicaId+' en el catálogo');
    }
    assert.deepEqual(e.tecnicasFaltantes??[],[],id+': quedan enlaces a técnicas sin implementar');
  }

  for(const id of [
    'kg-bakuton-onda-suelo','kg-bakuton-palmas-defensa','kg-iburi-infiltracion',
    'kg-kurama-escenario-ilusorio','mirada-carmesi-transformacion','mirada-carmesi-dragon',
    'mirada-brasa-ver-tras-velo','mirada-brasa-red-falsa','mirada-brasa-luz-vital',
    'kg-sakon-punos-conectados','kg-sakon-invasion-celular','kg-shakuton-oleada'
  ]){
    const t=tecnica(id),meta=t.item.flags['ecos-frontera'].verbe;
    assert.equal(t.item.system.level,t.g,id+': nivel nativo sincronizado con grado');
    assert.equal(t.costo,D.costo[t.g],id+': coste Verbe por grado');
    assert.equal(t.trazos,Math.max(1,t.g)+(t.rara?1:0),id+': coste de aprendizaje');
    assert.equal(Object.keys(t.item.system.activities).length,1,id+': una actividad nativa');
    assert.ok(meta.acceso?.herencia||meta.acceso?.ojo,id+': falta requisito sanguíneo u ocular');
  }

  const carmesi=D.miradas.find(x=>x.id==='carmesi');
  const brasa=D.miradas.find(x=>x.id==='brasa');
  assert.deepEqual(carmesi.etapas,[
    'Percepción sanguínea y lectura de flujo.',
    'Ilusión y control de sangre expuesta.',
    'Dominio del hierro vital: transformación sanguínea y dragón carmesí.'
  ]);
  assert.deepEqual(carmesi.trazos,[3,5,8]);
  assert.deepEqual(carmesi.niveles,[5,11,16]);
  assert.deepEqual(brasa.etapas,[
    'Percepción vital, firmas de Verbe y lectura del entorno.',
    'Visión y escucha a través de obstáculos ordinarios.',
    'Polvo carmesí: rutas de Verbe falsas y transferencia limitada de fuerza vital.'
  ]);
  assert.deepEqual(brasa.trazos,[3,5,8]);
  assert.deepEqual(brasa.niveles,[5,11,16]);

  const dragon=tecnica('mirada-carmesi-dragon').item.flags['ecos-frontera'].verbe;
  assert.deepEqual(dragon.acceso.ojo,{id:'carmesi',etapa:3});
  const luz=tecnica('mirada-brasa-luz-vital').item.flags['ecos-frontera'].verbe;
  assert.deepEqual(luz.acceso.ojo,{id:'brasa',etapa:3});
  assert.ok(luz.acceso.hito);
  assert.ok(D.hitosShinobi.some(x=>x.id===luz.acceso.hito),'la transferencia vital debe requerir un hito DM registrado');

  const shakuton=tecnica('kg-shakuton-oleada').item.flags['ecos-frontera'].verbe;
  assert.equal(shakuton.familiaUso,'shakuton-orbes');
  assert.equal(tecnica('sangre-calor-esferas').item.flags['ecos-frontera'].verbe.familiaUso,'shakuton-orbes',
    'la esfera y la gran explosión comparten el mismo uso limitado');

  assert.ok(tecnica('sangre-varro-bosque'),'Sawarabi debe conservar su ID histórico');
  assert.equal(tecnica('kg-kaguya-sawarabi'),undefined,'no crear una copia del Bosque de huesos histórico');
  assert.ok(tecnica('sangre-varro-bosque').item.flags['ecos-frontera'].verbe.acceso.herencias.includes('Shikotsumyaku') ||
    tecnica('sangre-varro-bosque').item.flags['ecos-frontera'].verbe.acceso.herencia==='Shikotsumyaku' ||
    tecnica('sangre-varro-bosque').item.flags['ecos-frontera'].verbe.acceso.herencias.includes('Hueso vivo') ||
    tecnica('sangre-varro-bosque').item.flags['ecos-frontera'].verbe.acceso.herencia==='Hueso vivo',
    'Sawarabi admite el acceso sanguíneo sin cambiar de identidad');

  assert.equal(porId('rinha').tecnicas.length,1,'Rinha mantiene una técnica integrada de absorción/copia');
  assert.equal(porId('ryuzetsu').tecnicas.length,1,'Ryūzetsu mantiene la aplicación demostrada en la película');
  assert.equal(porId('yanaru').tecnicas.length,1,'Yanaru mantiene la facultad de intercambio mental descrita en la novela');
  assert.equal(porId('yanaru').medio,'novela');
  const rinhaText=tecnica('kg-rinha-reflejo').texto;
  assert.match(rinhaText,/Absorbes una muestra de Verbe/i);
  assert.match(rinhaText,/apariencia y recuerdos/i);
  const yanaruText=tecnica('kg-yanaru-enlace').texto;
  assert.match(yanaruText,/Intercambias información mentalmente/i);
  assert.doesNotMatch(yanaruText,/impresiones sensoriales/i);
  assert.equal(tecnica('kg-rinha-reflejo').item.flags['ecos-frontera'].verbe.acceso.herencia,'Kekkei Genkai del clan Rinha');
  assert.equal(tecnica('kg-ryuzetsu-renacimiento').item.flags['ecos-frontera'].verbe.acceso.hito,'ryuzetsu-sacrificio');
  assert.deepEqual(validateCatalog(D),[]);
});


test('Jōgan, Deiton, Kokugan, Senrigan, Tenseigan, Hyōton, Kōton, Ranton, Swift y Tifón enlazan sus facultades reales',()=>{
  const by=id=>K.genkai.find(x=>x.id===id);
  const expected={
    jogan:['kg-jogan-abrir','kg-jogan-flujo','kg-jogan-rastro'],
    deiton:['kg-deiton-hoyo','kg-deiton-deslizamiento','kg-deiton-muro','kg-deiton-muddy-wall','kg-deiton-mud-doll'],
    kokugan:['kg-kokugan-abrir','kg-kokugan-encoger','kg-kokugan-daikokuten'],
    senrigan:['kg-senrigan-abrir','kg-senrigan-presente','kg-senrigan-pasado'],
    tensigan:['kg-tensigan-orbe','kg-tensigan-capa'],
    hyoton:['escarcha-espejos','kg-hyoton-aguja','kg-hyoton-prision'],
    koton:['kg-koton-coraza','kg-koton-proyectil','kg-koton-muro'],
    ranton:['kg-ranton-circus','kg-ranton-laser','kg-ranton-red'],
    swift:['kg-hayaton-impulso','kg-hayaton-impacto'],
    taifuton:['kg-taifuton-vortice','kg-taifuton-tormenta']
  };
  for(const [entryId,ids] of Object.entries(expected)){
    const entry=by(entryId);
    assert.ok(entry,entryId+' debe permanecer en el registro');
    for(const id of ids){
      assert.ok(entry.tecnicas.includes(id),entryId+' debe enlazar '+id);
      assert.ok(tecnica(id),id+' debe existir en el catálogo activo');
      assert.ok(!entry.tecnicasFaltantes?.includes(id),id+' no debe quedar huérfana');
    }
  }
  assert.deepEqual(by('deiton').naturalezas,['tierra','agua']);
  assert.deepEqual(by('ranton').naturalezas,['agua','rayo']);
  assert.equal(by('taifuton').naturalezas,null);
  assert.ok(by('jogan').uncertainty.includes('anime'));
  assert.equal(by('koton').obtencion.tipo,'implante-quimera');
  assert.match(by('koton').obtencion.etiqueta,/Chimera/);
  assert.equal(by('swift').obtencion.tipo,'implante-quimera');
  assert.match(by('swift').obtencion.etiqueta,/Chimera/);
  assert.equal(by('meiton').obtencion.tipo,'implante-quimera');
  assert.match(by('meiton').obtencion.etiqueta,/Chimera/);
  const hito=D.hitosShinobi.find(x=>x.id==='implante-quimera');
  assert.ok(hito&&!hito.abreSangre,'Chimera se concede como implante DM, no como permiso de sangre natural');

  const flujo=tecnica('kg-jogan-flujo');
  assert.deepEqual(flujo.item.flags['ecos-frontera'].verbe.acceso.ojo,{id:'jogan',etapa:1});
  assert.match(flujo.texto,/no abre portales/i);
  const muneco=tecnica('kg-deiton-mud-doll');
  assert.equal(muneco.item.effects[0].flags['ecos-frontera'].verbe.manifestacion?.max,1);
  assert.equal(muneco.item.effects[0].flags['ecos-frontera'].verbe.manifestacion?.perfil,'apoyo');
  assert.equal(muneco.item.effects[0].flags['ecos-frontera'].verbe.manifestacion?.sinRecursosPropios,true);
  assert.match(muneco.automatizacion,/no se crea un actor o token automático/i);
  assert.match(muneco.automatizacion,/ahogamiento.*no se automatiza/i);
  const muro=tecnica('kg-deiton-muddy-wall');
  assert.ok(muro.item.effects.some(e=>e.statuses?.includes('restrained')));
  assert.equal(muro.item.effects[0].flags['ecos-frontera'].verbe.salvacionRepetida,'str');
  assert.match(muro.automatizacion,/No llena pulmones ni causa ahogamiento automático/i);
  for(const id of ['kg-meiton-absorber','kg-meiton-devolver','kg-meiton-estallido','kg-koton-coraza','kg-koton-proyectil','kg-koton-muro','kg-hayaton-impulso','kg-hayaton-impacto']){
    assert.equal(tecnica(id).item.flags['ecos-frontera'].verbe.acceso.hito,'implante-quimera',id+' requiere implante otorgado por el DM');
  }
  assert.deepEqual(validateCatalog(D),[]);
});
