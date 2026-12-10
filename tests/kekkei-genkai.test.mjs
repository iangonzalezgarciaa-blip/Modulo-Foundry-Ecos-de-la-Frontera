import test from "node:test";
import assert from "node:assert/strict";
import {
  KEKKEI_GENKAI, KEKKEI_TOTA, KEKKEI_MORA_RELACIONADA,
  RANGOS_KEKKEI_ECOS, RANGOS_KEKKEI_GRADOS,
  registrarKekkeiGenkai, vincularKekkeiTecnicas, TECNICAS_KEKKEI
} from "../tools/shinobi/kekkei-genkai.mjs";
import { accesoShinobi } from "../scripts/verbe-shinobi.js";

test("inventario exhaustivo: 32 Kekkei Genkai distintas, una Tōta y Mōra separada", () => {
  assert.equal(KEKKEI_GENKAI.length, 32);
  assert.equal(new Set(KEKKEI_GENKAI.map(x => x.id)).size, 32);
  assert.equal(KEKKEI_TOTA.length, 1);
  assert.equal(KEKKEI_TOTA[0].id, "jinton");
  assert.deepEqual(KEKKEI_TOTA[0].naturalezas, ["tierra", "viento", "fuego"]);
  assert.equal(KEKKEI_MORA_RELACIONADA.length, 9);
  assert.equal(KEKKEI_MORA_RELACIONADA.every(x => x.categoria === "Kekkei Mōra" && x.excluirDeGenkai), true);
  assert.equal(KEKKEI_MORA_RELACIONADA.some(x => D.linajes.some(l => KEKKEI_MORA_RELACIONADA.some(m => m.id === l.id))), false, "las facultades Mōra no crean linajes automáticos");
  assert.deepEqual(KEKKEI_MORA_RELACIONADA.map(x => x.id), [
    "all-killing-ash-bones", "amenominaka", "divine-deep-forest-emergence",
    "eighty-gods-vacuum-attack", "expansive-truthseeker-orb", "infinite-tsukuyomi",
    "rabbit-hair-needle", "rinne-sharingan", "yomotsu-hirasaka"
  ]);
});

test("las 32 entradas tienen linaje/herencia, etiquetas canónicas y ambas progresiones", () => {
  const D={linajes:[],herencias:[],miradas:[],tradicionesShinobi:[],hitosShinobi:[],combos:{},tecnicas:[]};
  registrarKekkeiGenkai(D);
  for(const x of KEKKEI_GENKAI){
    const l=D.linajes.find(y=>y.id===x.lineageId);
    assert.ok(l, `${x.id}: linaje`);
    assert.ok(l.alias.includes(x.canon)&&l.alias.includes("(")&&l.alias.endsWith(")"), `${x.id}: etiqueta canónica entre paréntesis`);
    assert.ok(l.kekkeiGenkaiTags.includes(x.canon), `${x.id}: etiqueta indexada`);
    assert.equal(l.rangosKekkei.length,5, `${x.id}: rangos de sangre`);
    assert.equal(l.gradosKekkei.length,12, `${x.id}: grados Verbe`);
    if(x.sinHerencia) assert.equal(D.herencias.some(h=>h.nombre===x.herencia),false, `${x.id}: no duplica una herencia de ojos existente`);
    else assert.ok(D.herencias.some(h=>h.nombre===x.herencia), `${x.id}: herencia`);
    if(x.eyeId)assert.ok(D.miradas.some(o=>o.id===x.eyeId), `${x.id}: dōjutsu`);
  }
});

test("rangos de fuerza del addon y grados Verbe no se confunden con los rangos canónicos E–S", () => {
  assert.deepEqual(RANGOS_KEKKEI_ECOS.map(x => x.fuerza), ["rastro", "debil", "media", "plena", "plena"]);
  assert.deepEqual(RANGOS_KEKKEI_ECOS.map(x => x.nivel), [1,5,11,16,20]);
  assert.deepEqual(RANGOS_KEKKEI_ECOS.map(x => x.gradoMaximo), [1,3,5,8,11]);
  assert.deepEqual(RANGOS_KEKKEI_GRADOS.map(x => x.grado), Array.from({length:12},(_,i)=>i));
  assert.deepEqual(RANGOS_KEKKEI_GRADOS.map(x => x.nivel), [1,1,3,5,7,9,11,13,16,18,19,20]);
  assert.ok(TECNICAS_KEKKEI.every(x => Number.isInteger(x.g) && x.g >= 0 && x.g <= 11));
});

test("las etiquetas se añaden entre paréntesis sin renombrar IDs o borrar el alias de Nimerios", () => {
  const D = {
    linajes: [
      { id:"ikkra", nombre:"Ikkra", alias:"Ojo de vidrio", req:"Ojo de vidrio", herencia:"Ojo de vidrio" },
      { id:"aster", nombre:"Aster", alias:"Ojo que registra", req:"Ojo que registra", herencia:"Ojo que registra" },
      { id:"orbe", nombre:"Orbe", alias:"Ojo de los umbrales", req:"Ojo de los umbrales", herencia:"Ojo de los umbrales" },
      { id:"senju", nombre:"Sangre Senju", alias:"Sangre Senju", req:"Senju", herencia:"Senju" },
      { id:"fluyente", nombre:"Cuerpo fluyente", alias:"Cuerpo fluyente", req:"Cuerpo fluyente", herencia:"Cuerpo fluyente" },
      { id:"varro", nombre:"Varro", alias:"Sangre de hueso", req:"Hueso vivo", herencia:"Hueso vivo" }
    ],
    herencias:[],
    miradas:[
      {id:"ikkra",nombre:"Ojo de vidrio",alias:"Ojo de vidrio",linaje:"ikkra",etapas:["I","II","III"],trazos:[3,5,8],niveles:[1,3,7]},
      {id:"aster",nombre:"Ojo que registra",alias:"Ojo que registra",linaje:"aster",etapas:["I","II","III"],trazos:[3,5,8],niveles:[1,3,7]},
      {id:"orbe",nombre:"Ojo de los umbrales",alias:"Ojo de los umbrales",linaje:"orbe",etapas:["I","II","III"],trazos:[3,5,8],niveles:[1,3,7]}
    ],
    tradicionesShinobi:[],hitosShinobi:[],combos:{},tecnicas:[]
  };
  registrarKekkeiGenkai(D);
  assert.match(D.linajes.find(x=>x.id==="ikkra").alias,/Ojo de vidrio \(Byakugan/);
  assert.match(D.linajes.find(x=>x.id==="aster").alias,/Ojo que registra \(/);
  assert.match(D.linajes.find(x=>x.id==="orbe").alias,/Ojo de los umbrales \(Rinnegan/);
  assert.match(D.linajes.find(x=>x.id==="senju").alias,/Sangre Senju \(Wood Release · Mokuton/);
  assert.equal(D.linajes.find(x=>x.id==="fluyente").alias,"Cuerpo fluyente");
  assert.equal(KEKKEI_GENKAI.some(x=>x.lineageId==="fluyente"),false,"Hōzuki/Suika no Jutsu no se etiqueta como KKG formal sin prueba confirmatoria");
  assert.match(D.linajes.find(x=>x.id==="varro").alias,/Shikotsumyaku/);
  assert.equal(D.linajes.filter(x=>x.id==="aster").length,1);
  assert.equal(D.linajes.filter(x=>x.id==="ikkra").length,1);
  assert.equal(D.miradas.find(x=>x.id==="ikkra").etapas.some(x=>String(x).includes("Tenseigan")),true);
  const aster=D.miradas.find(x=>x.id==="aster");
  assert.equal(aster.etapas.some(x=>String(x).includes("Mangekyō")),true);
  assert.deepEqual(aster.requisitosEtapa[4],{hito:"mangekyo-despertar",ojo:{id:"aster",etapa:3}});
});

test("Jinton es una tradición Tōta con hito de maestría, no una nueva sangre consanguínea", () => {
  const D={linajes:[],herencias:[],miradas:[],tradicionesShinobi:[],hitosShinobi:[],combos:{},tecnicas:[]};
  registrarKekkeiGenkai(D);
  const jinton=D.tradicionesShinobi.find(x=>x.id==="jinton");
  assert.ok(jinton);
  assert.equal(jinton.tipo,"kekkei-tota");
  assert.equal(jinton.noConsanguinea,true);
  assert.deepEqual(jinton.naturalezas,["tierra","viento","fuego"]);
  assert.ok(D.hitosShinobi.some(x=>x.id==="jinton-maestro"));
  assert.equal(D.linajes.some(x=>x.id==="jinton"),false);
});

test("las técnicas de legado preexistentes se vinculan a herencias sin cambiar sus IDs", () => {
  const D={
    linajes:[
      {id:"humo",req:"Humo vivo"},
      {id:"kg-yoton",req:"Fusión (Yōton)"},
      {id:"kg-hyoton",req:"Hielo (Hyōton)"},
      {id:"kg-kaguya",req:"Shikotsumyaku"}
    ],
    tecnicas:[
      ...["sangre-humo-cuerpo","forma-magma-corrosivo","cuerpo-magma-coraza","escarcha-espejos","sangre-varro-sauce"].map(id=>({
        id,item:{flags:{"ecos-frontera":{verbe:{id,acceso:{}}}}}
      }))
    ],
    tradicionesShinobi:[{id:"arcilla"}]
  };
  vincularKekkeiTecnicas(D);
  const get=id=>D.tecnicas.find(x=>x.id===id).item.flags["ecos-frontera"].verbe;
  const tiene=(id,nombre)=>{const a=get(id).acceso??{};return a.herencia===nombre||(a.herencias??[]).includes(nombre);};
  assert.ok(tiene("sangre-humo-cuerpo","Humo vivo"));
  assert.ok(tiene("forma-magma-corrosivo","Fusión (Yōton)"));
  assert.ok(tiene("cuerpo-magma-coraza","Fusión (Yōton)"));
  assert.ok(tiene("escarcha-espejos","Hielo (Hyōton)"));
  assert.ok(tiene("sangre-varro-sauce","Shikotsumyaku"));
  assert.deepEqual(D.tecnicas.map(x=>x.id),["sangre-humo-cuerpo","forma-magma-corrosivo","cuerpo-magma-coraza","escarcha-espejos","sangre-varro-sauce"]);
});


test("Jinton exige la tradición, el hito y las tres naturalezas; no basta con la etiqueta", () => {
  const meta={acceso:{tradicion:"jinton",hito:"jinton-maestro",naturalezas:["tierra","viento","fuego"]}};
  const contexto={estado:{tradiciones:["jinton"],hitosShinobi:["jinton-maestro"]},naturalezas:["tierra","viento","fuego"],familiasSangre:[]};
  assert.equal(accesoShinobi(meta,contexto).ok,true);
  assert.equal(accesoShinobi(meta,{...contexto,naturalezas:["tierra","fuego"]}).ok,false);
  assert.equal(accesoShinobi(meta,{...contexto,estado:{tradiciones:["jinton"],hitosShinobi:[]}}).ok,false);
  assert.equal(accesoShinobi(meta,{...contexto,estado:{tradiciones:[],hitosShinobi:["jinton-maestro"]}}).ok,false);
});

test("Tenseigan queda como etapa del Byakugan/Ikkra con requisito de hito y no como segunda sangre", () => {
  const D={linajes:[{id:"ikkra",nombre:"Ikkra",alias:"Ojo de vidrio",req:"Ojo de vidrio",herencia:"Ojo de vidrio"}],herencias:[],
    miradas:[{id:"ikkra",nombre:"Ojo de vidrio",alias:"Ojo de vidrio",linaje:"ikkra",etapas:["I","II","III"],trazos:[3,5,8],niveles:[1,3,7]}],
    tradicionesShinobi:[],hitosShinobi:[],combos:{},tecnicas:[]};
  registrarKekkeiGenkai(D);
  const eye=D.miradas.find(x=>x.id==="ikkra");
  assert.match(eye.etapas[3],/Tenseigan/);
  assert.deepEqual(eye.requisitosEtapa[4],{hito:"tensigan-despertar",ojo:{id:"ikkra",etapa:3}});
  assert.equal(D.linajes.filter(x=>x.id==="ikkra").length,1);
});

test("la arcilla de Deidara es Hiden y no concede por sí sola la herencia Bakuton", () => {
  const D={linajes:[{id:"detonacion",req:"Detonación"}],tecnicas:[
    {id:"sangre-arcilla-c1",item:{flags:{"ecos-frontera":{verbe:{acceso:{herencia:"Detonación"}}}}}},
    {id:"sangre-detonacion-contacto",item:{flags:{"ecos-frontera":{verbe:{acceso:{herencia:"Detonación"}}}}}}
  ],tradicionesShinobi:[{id:"arcilla"}]};
  vincularKekkeiTecnicas(D);
  const clay=D.tecnicas[0].item.flags["ecos-frontera"].verbe;
  const bakuton=D.tecnicas[1].item.flags["ecos-frontera"].verbe;
  assert.equal(clay.acceso.tradicion,"arcilla");
  assert.equal(clay.acceso.herencia,undefined);
  assert.equal(bakuton.acceso.herencia,"Detonación","la técnica Bakuton conserva su acceso hereditario; la arcilla sigue siendo Hiden");
  assert.ok(bakuton.acceso.herencia==="Detonación"||(bakuton.acceso.herencias??[]).includes("Detonación"));
});

test("vincular técnicas Kekkei es idempotente y preserva una herencia directa ya existente",()=>{
  const D={
    linajes:[{id:"fluyente",req:"Cuerpo fluyente"},{id:"kg-hyoton",req:"Hielo (Hyōton)"}],
    tecnicas:[
      {id:"sangre-fluyente-agua",item:{flags:{"ecos-frontera":{verbe:{acceso:{herencia:"Cuerpo fluyente"}}}}}},
      {id:"escarcha-espejos",item:{flags:{"ecos-frontera":{verbe:{acceso:{}}}}}}
    ]
  };
  vincularKekkeiTecnicas(D);
  const una=JSON.parse(JSON.stringify(D.tecnicas.map(t=>t.item.flags["ecos-frontera"].verbe.acceso)));
  vincularKekkeiTecnicas(D);
  const dos=D.tecnicas.map(t=>t.item.flags["ecos-frontera"].verbe.acceso);
  assert.deepEqual(dos,una);
  assert.equal(dos[0].herencia,"Cuerpo fluyente");
  assert.equal(dos[0].herencias,undefined);
  assert.ok(dos[1].herencia==="Hielo (Hyōton)"||(dos[1].herencias??[]).includes("Hielo (Hyōton)"));
});

test("Swift Release Jinton (迅遁) y Dust Release Jinton (塵遁) son entradas distintas",()=>{
  const swift=KEKKEI_GENKAI.find(x=>x.id==="swift");
  const dust=KEKKEI_TOTA.find(x=>x.id==="jinton");
  assert.ok(swift.canon.includes("迅遁"));
  assert.ok(dust.canon.includes("塵遁"));
  assert.notEqual(swift.canon,dust.canon);
  assert.equal(KEKKEI_GENKAI.some(x=>x.id==="hayaton"),false);
});

test("Magnetismo es Kekkei Genkai, no tradición Hiden pública",()=>{
  const D={linajes:[],herencias:[],miradas:[],tradicionesShinobi:[],hitosShinobi:[],combos:{},tecnicas:[]};
  registrarKekkeiGenkai(D);
  assert.ok(D.linajes.some(x=>x.id==="magnetica"));
  assert.equal(D.tradicionesShinobi.some(x=>x.id==="magnetica"||/magnetismo/i.test(x.nombre)),false);
});

test("solo las composiciones documentadas crean requisitos elementales",()=>{
  const by=id=>KEKKEI_GENKAI.find(x=>x.id===id);
  assert.deepEqual(by("hyoton").naturalezas,["agua","viento"]);
  assert.deepEqual(by("mokuton").naturalezas,["agua","tierra"]);
  assert.deepEqual(by("ranton").naturalezas,["agua","rayo"]);
  for(const id of ["bakuton","jiton","shakuton"]) {
    assert.equal(by(id).naturalezas,null);
    assert.equal(by(id).compositionStatus,"no confirmada");
  }
});
