/**
 * Registro exhaustivo de las 32 entradas de Kekkei Genkai y la única Kekkei Tōta
 * documentada (Jinton). Mantiene los nombres de campaña y añade etiquetas canónicas.
 * La escala E–S pertenece a cada jutsu; la sangre conserva la fuerza Rastro/Débil/Media/Plena
 * y las técnicas se compran con grados 0–11 de Ecos.
 */
export const RANGOS_KEKKEI_ECOS = Object.freeze([
  { id:"rastro", nombre:"Rastro", fuerza:"rastro", nivel:1, gradoMaximo:1 },
  { id:"debil", nombre:"Débil", fuerza:"debil", nivel:5, gradoMaximo:3 },
  { id:"media", nombre:"Media", fuerza:"media", nivel:11, gradoMaximo:5 },
  { id:"plena", nombre:"Plena", fuerza:"plena", nivel:16, gradoMaximo:8 },
  { id:"plena-maestria", nombre:"Plena · maestría trascendente", fuerza:"plena", nivel:20, gradoMaximo:11, requiereHito:true }
]);

const e=(id,canon,tipo,medio,etiqueta,herencia,extra={})=>({id,canon,tipo,medio,etiqueta,herencia,...extra});
export const KEKKEI_GENKAI = [
  e("futton","Boil Release · Futton","naturaleza","manga/anime","Ebullición","Ebullición (Futton)",{naturalezas:["fuego","agua"],lineageId:"kg-futton",newLineage:true}),
  e("byakugan","Byakugan","dojutsu","manga/anime","Ojo de vidrio","Byakugan",{lineageId:"ikkra",eyeId:"ikkra",existingLineage:true,sinHerencia:true,stageNote:"Ojo heredado; no equivale a un trasplante."}),
  e("shoton","Crystal Release · Shōton","naturaleza","anime","Cristal vivo","Cristal vivo",{lineageId:"cristal",existingLineage:true,naturalezas:null,links:["sangre-cristal-armadura","sangre-cristal-dragon","sangre-cristal-laberinto"]}),
  e("meiton","Dark Release · Meiton","naturaleza","película","Oscuridad","Oscuridad (Meiton)",{lineageId:"kg-meiton",newLineage:true,naturalezas:null}),
  e("bakuton","Explosion Release · Bakuton","naturaleza","manga/anime","Detonación","Detonación",{lineageId:"detonacion",existingLineage:true,naturalezas:null,compositionStatus:"no confirmada",links:["sangre-detonacion-contacto"]}),
  e("iburi","Iburi Clan's Kekkei Genkai","corporal","anime","Humo vivo","Humo vivo",{lineageId:"humo",existingLineage:true,links:["sangre-humo-cuerpo"]}),
  e("hyoton","Ice Release · Hyōton","naturaleza","manga/anime","Hielo","Hielo (Hyōton)",{lineageId:"kg-hyoton",newLineage:true,naturalezas:["agua","viento"],links:["escarcha-espejos"]}),
  e("jogan","Jōgan","dojutsu","anime Boruto; alcance en manga no resuelto","Ojo de la pureza","Jōgan",{lineageId:"kg-jogan",eyeId:"jogan",newLineage:true,uncertainty:"Clasificación y alcance de sus facultades todavía no están completamente aclarados en el manga."}),
  e("jugo","Jūgo's Clan's Kekkei Genkai","corporal","manga/anime","Cuerpo mutable","Cuerpo mutable",{lineageId:"mutable",existingLineage:true,links:["sangre-mutable-despertar","sangre-mutable-propulsion"]}),
  e("ketsuryugan","Ketsuryūgan","dojutsu","novela/anime","Ojo carmesí","Ketsuryūgan",{lineageId:"carmesi",eyeId:"carmesi",existingLineage:true,sinHerencia:true,links:["carmesi-abrir","carmesi-ilusion","carmesi-sangre"]}),
  e("kokugan","Kokugan","dojutsu","manga/anime Boruto","Ojo negro","Kokugan",{lineageId:"kg-kokugan",eyeId:"kokugan",newLineage:true}),
  e("kurama","Kurama Clan's Kekkei Genkai","genjutsu hereditario","anime","Sueño corpóreo","Sueño corpóreo",{lineageId:"onirica",existingLineage:true,links:["velo-sueno-corporeo"]}),
  e("yoton","Lava Release · Yōton","naturaleza","manga/anime","Magma corrosivo","Fusión (Yōton)",{lineageId:"kg-yoton",newLineage:true,naturalezas:["fuego","tierra"],links:["forma-magma-corrosivo","cuerpo-magma-coraza"]}),
  e("jiton","Magnet Release · Jiton","naturaleza","manga/anime/novela","Magnetismo","Magnetismo",{lineageId:"magnetica",existingLineage:true,naturalezas:null,compositionStatus:"no confirmada",links:["sangre-magnetismo-lluvia","sangre-magnetismo-forma","sangre-magnetismo-espinas","sangre-magnetismo-oro"]}),
  e("mangekyo","Mangekyō Sharingan","dojutsu · etapa del Sharingan","manga/anime","Ojo que registra","Mangekyō Sharingan",{lineageId:"aster",eyeId:"aster",existingLineage:true,sinHerencia:true,stageOnly:true,stage:4}),
  e("deiton","Mud Release · Deiton","naturaleza","novela","Barro","Barro (Deiton)",{lineageId:"kg-deiton",newLineage:true,naturalezas:["tierra","agua"]}),
  e("ranmaru","Ranmaru's Kekkei Genkai","dojutsu","anime","Ojo de la brasa oculta","Dōjutsu de Ranmaru",{lineageId:"brasa",eyeId:"brasa",existingLineage:true,sinHerencia:true,links:["brasa-abrir"]}),
  e("rinha","Rinha Clan's Kekkei Genkai","absorción/copia corporal","videojuego","Rastro de Rinha","Kekkei Genkai del clan Rinha",{lineageId:"kg-rinha",newLineage:true}),
  e("rinnegan","Rinnegan","dojutsu","manga/anime","Ojo de los umbrales","Rinnegan",{lineageId:"orbe",eyeId:"orbe",existingLineage:true,sinHerencia:true,links:["orbe-abrir","orbe-atraer","orbe-repeler","orbe-absorber","orbe-asura","orbe-proyectiles","orbe-humano","orbe-animal","orbe-naraka","orbe-receptores","orbe-seis-cuerpos","orbe-luna","orbe-retorno","orbe-estatua","orbe-limbo","orbe-domar-bestia"]}),
  e("ryuzetsu","Ryūzetsu's Kekkei Genkai","corporal/ritual","película","Reencarnación del dragón","Kekkei Genkai de Ryūzetsu",{lineageId:"kg-ryuzetsu",newLineage:true,uncertainty:"Habilidad sin nombre; solo se ha mostrado su uso para Reencarnación de la Vida del Dragón."}),
  e("sakonu","Sakon and Ukon's Kekkei Genkai","corporal","manga/anime","Gemelos de la misma carne","Gemelos de la misma carne",{lineageId:"gemela",existingLineage:true,links:["sangre-gemelo-fusion"]}),
  e("shakuton","Scorch Release · Shakuton","naturaleza","manga/anime","Calor seco","Calor seco",{lineageId:"calorseco",existingLineage:true,naturalezas:null,compositionStatus:"no confirmada",links:["sangre-calor-esferas"]}),
  e("senrigan","Senrigan","dojutsu/percepción","manga Boruto","Ojo de la visión distante","Senrigan",{lineageId:"kg-senrigan",eyeId:"senrigan",newLineage:true}),
  e("sharingan","Sharingan","dojutsu","manga/anime","Ojo que registra","Sharingan",{lineageId:"aster",eyeId:"aster",existingLineage:true,sinHerencia:true,links:["mirada-aster-copiar"]}),
  e("shikotsumyaku","Shikotsumyaku","corporal/esquelético","manga/anime","Hueso vivo","Shikotsumyaku",{lineageId:"kg-kaguya",newLineage:true,relatedLineageId:"varro",links:["sangre-varro-sauce","sangre-varro-camelia","sangre-varro-alerce","sangre-varro-clematide"]}),
  e("koton","Steel Release · Kōton","naturaleza/corporal","película/novela/videojuego","Acero","Acero (Kōton)",{lineageId:"kg-koton",newLineage:true,naturalezas:null}),
  e("ranton","Storm Release · Ranton","naturaleza","manga/anime","Tormenta","Tormenta (Ranton)",{lineageId:"kg-ranton",newLineage:true,naturalezas:["agua","rayo"]}),
  e("swift","Swift Release · Jinton (迅遁)","corporal/velocidad","película","Velocidad","Velocidad (Swift Release)",{lineageId:"kg-swift",newLineage:true,naturalezas:null,uncertainty:"La lectura Jinton (迅遁) es distinta de Dust Release · Jinton (塵遁), aunque comparten romanización."}),
  e("tensigan","Tenseigan","dojutsu · evolución de Byakugan","película/anime","Ojo del Alba Interior","Tenseigan",{lineageId:"ikkra",eyeId:"ikkra",existingLineage:true,sinHerencia:true,stageOnly:true,stage:4,stageNote:"Etapa avanzada del ojo Byakugan/Ikkra; exige hito del DM y no crea una segunda sangre."}),
  e("taifuton","Typhoon Release","naturaleza","anime","Tifón","Tifón (Typhoon Release)",{lineageId:"kg-taifuton",newLineage:true,naturalezas:null,uncertainty:"No se asigna una composición elemental que las fuentes no confirman."}),
  e("mokuton","Wood Release · Mokuton","naturaleza","manga/anime","Sangre Senju","Senju",{lineageId:"senju",existingLineage:true,naturalezas:["agua","tierra"],links:["sangre-senju-semilla","sangre-senju-muro-corteza","sangre-senju-raices-presa","sangre-senju-lianas","sangre-senju-bosque-profundo","madera-estacas","madera-casa","sello-madera-raices","madera-muro","sello-madera-prision","forma-clon-madera","sello-madera-dragon","sello-madera-bosque","quietud-modo-bosque","sello-madera-flores","hilo-madera-coloso","quietud-puertas-dios","quietud-mil-brazos","quietud-brazos-corona"]}),
  e("yanaru","Yanaru's Kekkei Genkai","comunicación mental","videojuego","Enlace de los clones","Kekkei Genkai de Yanaru",{lineageId:"kg-yanaru",newLineage:true})
];

export const KEKKEI_TOTA = [
  {id:"jinton",canon:"Dust Release · Jinton (塵遁)",nombre:"Dominio Tōta (Dust Release · Jinton · 塵遁)",medio:"manga/anime",naturalezas:["tierra","viento","fuego"],tradicion:"jinton"}
];

export const KEKKEI_MORA_RELACIONADA = [
  {id:"all-killing-ash-bones",canon:"All-Killing Ash Bones",nombre:"Huesos de Ceniza Asesinos",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"amenominaka",canon:"Amenominaka",nombre:"Amenominaka",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"divine-deep-forest-emergence",canon:"Divine Deep Forest Emergence",nombre:"Emergencia del Bosque Profundo Divino",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"eighty-gods-vacuum-attack",canon:"Eighty Gods Vacuum Attack",nombre:"Ataque de Vacío de los Ochenta Dioses",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"expansive-truthseeker-orb",canon:"Expansive Truthseeker Orb",nombre:"Orbe Expansivo Buscador de la Verdad",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"infinite-tsukuyomi",canon:"Infinite Tsukuyomi",nombre:"Tsukuyomi Infinito",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"rabbit-hair-needle",canon:"Rabbit Hair Needle",nombre:"Aguja de Cabello de Conejo",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"rinne-sharingan",canon:"Rinne Sharingan",nombre:"Ojo del Horizonte Quebrado (Rinne Sharingan · Kekkei Mōra)",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true},
  {id:"yomotsu-hirasaka",canon:"Yomotsu Hirasaka",nombre:"Yomotsu Hirasaka",categoria:"Kekkei Mōra",usuario:"Kaguya Ōtsutsuki",medio:"manga/anime",excluirDeGenkai:true}
];

export const RANGOS_KEKKEI_GRADOS = Object.freeze([
  {grado:0,nivel:1},{grado:1,nivel:1},{grado:2,nivel:3},{grado:3,nivel:5},
  {grado:4,nivel:7},{grado:5,nivel:9},{grado:6,nivel:11},{grado:7,nivel:13},
  {grado:8,nivel:16},{grado:9,nivel:18},{grado:10,nivel:19},{grado:11,nivel:20}
]);

const etiqueta=(base,canon)=>{const s=String(base??canon);if(s.includes(canon))return s;const i=s.lastIndexOf(" (");return i>=0&&s.endsWith(")")?`${s.slice(0,i)} (${s.slice(i+2,-1)} · ${canon})`:`${s} (${canon})`;};
function asegurarHerencia(D,nombre,sangre,datos){
  D.herencias??=[];
  const x=D.herencias.find(h=>h.nombre===nombre);
  const h={nombre,sangre,rasgo:datos.rasgo??`Herencia ${datos.canon}; las facultades concretas se aprenden según su progresión.`,despertar:datos.despertar??"El DM determina el despertar, el origen familiar y las condiciones de aprendizaje.",kekkeiGenkai:datos.canon,medio:datos.medio,tipoKekkei:datos.tipo,rangosEcos:RANGOS_KEKKEI_ECOS,gradosEcos:RANGOS_KEKKEI_GRADOS,...(datos.naturalezas?{componentes:datos.naturalezas}:{})};
  if(x)Object.assign(x,h);else D.herencias.push(h);
}
function asegurarLinaje(D,datos){
  D.linajes??=[];
  const id=datos.lineageId;
  let l=D.linajes.find(x=>x.id===id);
  if(!l){
    l={id,nombre:datos.etiqueta,alias:datos.etiqueta,real:datos.canon,req:datos.herencia,herencia:datos.herencia,shinobi:true};
    D.linajes.push(l);
  }
  l.alias=etiqueta(l.alias??l.nombre,datos.canon);
  l.real??=datos.canon;
  l.kekkeiGenkaiTags=[...new Set([...(l.kekkeiGenkaiTags??[]),datos.canon])];
  l.kekkeiGenkai=l.kekkeiGenkai??datos.canon;
  l.kekkeiId=datos.id;
  l.tipoKekkei=datos.tipo;
  l.medioKekkei=datos.medio;
  l.rangosKekkei=RANGOS_KEKKEI_ECOS;
  l.gradosKekkei=RANGOS_KEKKEI_GRADOS;
  if(datos.naturalezas?.length)l.componentesKekkei=[...new Set([...(l.componentesKekkei??[]),...datos.naturalezas])];
  if(datos.natResultado)l.nats=[...new Set([...(l.nats??[]),datos.natResultado])];
  if(datos.herencia){l.req??=datos.herencia;l.herencia??=datos.herencia;asegurarHerencia(D,datos.herencia,id,datos);}
  return l;
}
export function registrarKekkeiGenkai(D){
  D.kekkeiGenkai=KEKKEI_GENKAI.map(x=>({...x,rangosEcos:RANGOS_KEKKEI_ECOS,gradosEcos:RANGOS_KEKKEI_GRADOS}));
  D.kekkeiTota=KEKKEI_TOTA.map(x=>({...x,rangosEcos:RANGOS_KEKKEI_ECOS,gradosEcos:RANGOS_KEKKEI_GRADOS}));
  D.kekkeiMoraRelacionada=KEKKEI_MORA_RELACIONADA.map(x=>({...x}));
  for(const x of KEKKEI_GENKAI){
    if(x.eyeId){
      D.miradas??=[];
      let m=D.miradas.find(o=>o.id===x.eyeId);
      if(!m){
        m={id:x.eyeId,nombre:x.etiqueta,real:x.canon,alias:x.etiqueta,linaje:x.lineageId,etapas:["Despertar inicial","Dominio básico","Dominio avanzado"],trazos:[3,5,8],niveles:[1,3,7]};
        D.miradas.push(m);
      }
      m.alias=etiqueta(m.alias??m.nombre,x.canon);
      m.kekkeiGenkaiTags=[...new Set([...(m.kekkeiGenkaiTags??[]),x.canon])];
      m.kekkeiGenkai=m.kekkeiGenkai??x.canon;
      m.medioKekkei=x.medio;
      m.rangosKekkei=RANGOS_KEKKEI_ECOS;
      m.gradosKekkei=RANGOS_KEKKEI_GRADOS;
      if(x.id==="tensigan"&&x.stageOnly&&x.stage===4){
        m.etapas??=[];m.trazos??=[];m.niveles??=[];
        const etapaNombre="Tenseigan · Ojo del Alba Interior";
        if(!m.etapas.some(z=>String(z).includes(etapaNombre))){
          m.etapas.push(etapaNombre);m.trazos.push(12);m.niveles.push(17);
        }
        if(x.id==="tensigan"){
          m.requisitosEtapa??={};
          m.requisitosEtapa[4]={hito:"tensigan-despertar",ojo:{id:"ikkra",etapa:3}};
        }
      }
      if(x.id==="mangekyo"&&x.stageOnly&&x.stage===4){
        m.etapas??=[];m.trazos??=[];m.niveles??=[];
        const etapaNombre="Mangekyō Sharingan · Ojo que registra";
        if(!m.etapas.some(z=>String(z).includes("Mangekyō Sharingan"))){
          m.etapas.push(etapaNombre);m.trazos.push(12);m.niveles.push(17);
        }
        m.requisitosEtapa??={};
        m.requisitosEtapa[4]={hito:"mangekyo-despertar",ojo:{id:"aster",etapa:3}};
      }
      const l=asegurarLinaje(D,{...x,herencia:x.sinHerencia?null:(x.herencia??x.canon)});
      l.mirada=x.lineageId==="ikkra"&&x.id==="tensigan"?"ikkra":x.eyeId;
    }else if(x.lineageId)asegurarLinaje(D,x);
  }
  // Las nueve facultades clasificadas como Kekkei Mōra se mantienen fuera de Genkai/Tōta; son poderes, no linajes.
  const nombresTradicion=["jinton"];
  D.tradicionesShinobi??=[];
  for(const id of nombresTradicion)if(!D.tradicionesShinobi.some(x=>x.id===id))
    D.tradicionesShinobi.push({id,nombre:"Dominio Tōta (Dust Release · Jinton · 塵遁)",tipo:"kekkei-tota",naturalezas:["tierra","viento","fuego"],noConsanguinea:true});
  D.combos??={};
  const combos=[
    ["vapor","Vapor",["agua","fuego"]],
    ["escarcha","Escarcha",["agua","viento"]],
    ["magma","Magma",["fuego","tierra"]],
    ["madera","Madera",["agua","tierra"]],
    ["tormenta","Tormenta",["agua","rayo"]]
  ];
  for(const [id,nombre,de] of combos)if(!D.combos[id])D.combos[id]={nombre,de};
  D.hitosShinobi??=[];
  const hitosNuevos=[
    {id:"jinton-maestro",nombre:"Maestría de tres naturalezas (Jinton)",abreSangre:false,naturalezas:["tierra","viento","fuego"]},
    {id:"mangekyo-despertar",nombre:"Despertar del Mangekyō Sharingan",abreSangre:false},
    {id:"tensigan-despertar",nombre:"Despertar del Tenseigan",abreSangre:false},
    {id:"kokugan-daikokuten",nombre:"Dominio de Daikokuten",abreSangre:false},
    {id:"senrigan-vision-pasada",nombre:"Lectura del pasado con Senrigan",abreSangre:false},
    {id:"ryuzetsu-sacrificio",nombre:"Autorización del rito de Ryūzetsu",abreSangre:false}
  ];
  for(const h of hitosNuevos)if(!D.hitosShinobi.some(x=>x.id===h.id))D.hitosShinobi.push(h);
  const ikkra=D.miradas.find(m=>m.id==="ikkra");
  if(ikkra){
    ikkra.etapas??=[];ikkra.trazos??=[];ikkra.niveles??[];
    if(!ikkra.etapas.some(s=>String(s).includes("Tenseigan"))){
      ikkra.etapas.push("Tenseigan · Ojo del Alba Interior (requiere hito del DM)");
      ikkra.trazos.push(12);ikkra.niveles.push(17);
    }
    ikkra.requisitosEtapa??={};ikkra.requisitosEtapa[4]={hito:"tensigan-despertar",ojo:{id:"ikkra",etapa:3}};
    ikkra.alias=etiqueta(ikkra.alias??ikkra.nombre,"Byakugan");
  }
  const senju=D.linajes.find(l=>l.id==="senju");if(senju)senju.alias=etiqueta(senju.alias??senju.nombre,"Wood Release · Mokuton");
  const varro=D.linajes.find(l=>l.id==="varro");if(varro)varro.alias=etiqueta(varro.alias??varro.nombre,"Shikotsumyaku");
  const r=D.tecnicas?.find(t=>t.id==="sangre-ignis-cubo");
  if(r){const meta=r.item?.flags?.["ecos-frontera"]?.verbe;if(meta){meta.referenciaTota="Jinton · referencia técnica de campaña";meta.noEquivaleAKekkeiTota=true;}}
  return D;
}
function agregarHerencia(meta,nombre){
  meta.acceso??={};
  const directa=meta.acceso.herencia;
  const existentes=Array.isArray(meta.acceso.herencias)?meta.acceso.herencias:[];
  const actuales=[...new Set([...existentes,...(directa?[directa]:[])])];
  if(actuales.includes(nombre))return;
  if(!actuales.length){meta.acceso.herencia=nombre;return;}
  meta.acceso.herencias=[...actuales,nombre];
  delete meta.acceso.herencia;
}
export function vincularKekkeiTecnicas(D){
  const mapa={
    "humo":["sangre-humo-cuerpo"],"mutable":["sangre-mutable-despertar","sangre-mutable-propulsion"],
    "gemela":["sangre-gemelo-fusion"],"onirica":["velo-sueno-corporeo"],
    "detonacion":["sangre-detonacion-contacto"],"calorseco":["sangre-calor-esferas"],
    "magnetica":["sangre-magnetismo-lluvia","sangre-magnetismo-forma","sangre-magnetismo-espinas","sangre-magnetismo-oro"],
    "cristal":["sangre-cristal-armadura","sangre-cristal-dragon","sangre-cristal-laberinto"],
    "fluyente":["sangre-fluyente-agua","sangre-fluyente-bala","sangre-fluyente-vapor"],
    "kg-yoton":["forma-magma-corrosivo","cuerpo-magma-coraza"],
    "kg-hyoton":["escarcha-espejos"]
  };
  for(const [linaje,ids]of Object.entries(mapa)){
    const l=D.linajes.find(x=>x.id===linaje);if(!l?.req)continue;
    for(const id of ids){
      const t=D.tecnicas.find(x=>x.id===id);if(!t)continue;
      const meta=t.item?.flags?.["ecos-frontera"]?.verbe;if(!meta)continue;
      agregarHerencia(meta,l.req);t.acceso=meta.acceso;
    }
  }
  // La tradición de arcilla es Hiden: no regala por sí sola Bakuton.
  for(const t of D.tecnicas.filter(x=>/^sangre-arcilla-c[0-4]$/.test(x.id))){
    const meta=t.item?.flags?.["ecos-frontera"]?.verbe;if(!meta)continue;
    meta.acceso??={};delete meta.acceso.herencia;meta.acceso.tradicion="arcilla";t.acceso=meta.acceso;
  }
  // Las técnicas preexistentes conservan su identidad: se enlazan a la herencia canónica correcta.
  for(const [id,nombre] of [
    ["sangre-varro-sauce","Shikotsumyaku"],["sangre-varro-camelia","Shikotsumyaku"],
    ["sangre-varro-alerce","Shikotsumyaku"],["sangre-varro-clematide","Shikotsumyaku"]
  ]){
    const t=D.tecnicas.find(x=>x.id===id),meta=t?.item?.flags?.["ecos-frontera"]?.verbe;
    if(meta){agregarHerencia(meta,nombre);t.acceso=meta.acceso;}
  }
  // El hueso de Varro sigue siendo una herencia de Nimerios; la sangre Kaguya puede aprender la misma rama.
  // El cubo de Nimerios ya existe; se documenta como equivalente parcial, pero el acceso Tōta se concede aparte.
  return D;
}

const base=(id,nombre,origen,pagina,g,tipo,texto,o={})=>({rama:"sangre",id,nombre,origen,pagina,g,tipo,texto,...o});
const eye=(id,nombre,origen,pagina,g,tipo,texto,o={})=>({rama:"mirada",id,nombre,origen,pagina,g,tipo,texto,...o});
const h=(id,nombre,canonical,g,tipo,texto,o={})=>{
  const req=KEKKEI_GENKAI.find(x=>x.canon===canonical)?.herencia??canonical;
  return base(id,nombre,canonical,18,g,tipo,texto,{acceso:{herencia:req},...o});
};
const m=(id,nombre,canonical,g,tipo,texto,o={})=>eye(id,nombre,canonical,23,g,tipo,texto,o);
export const TECNICAS_KEKKEI = [
  m("kg-jogan-abrir","Abrir el Jōgan","Jōgan",0,"utility","Despiertas el Jōgan y percibes señales del flujo de chakra y de alteraciones espaciales durante un minuto.",{t:"AA",alcance:0,duracion:60,incl:true,acceso:{ojo:{id:"jogan",etapa:1}},limite:"Abrirlo no revela automáticamente portales, seres invisibles ni información fuera de tu percepción. Las facultades concretas se aprenden aparte."}),
  m("kg-kokugan-abrir","Abrir el Kokugan","Kokugan",0,"utility","Despiertas el Kokugan durante un minuto y reconoces el espacio que puede afectar Sukunahikona.",{t:"AA",alcance:0,duracion:60,incl:true,acceso:{ojo:{id:"kokugan",etapa:1}},limite:"Abrirlo no concede Sukunahikona ni Daikokuten automáticamente; ambas facultades requieren aprendizaje y sus propios hitos."}),
  m("kg-senrigan-abrir","Abrir el Senrigan","Senrigan",0,"utility","Despiertas el Senrigan durante un minuto y preparas la percepción remota de escenas.",{t:"AA",alcance:0,duracion:60,incl:true,acceso:{ojo:{id:"senrigan",etapa:1}},limite:"La apertura no revela escenas por sí sola. La observación presente y la lectura del pasado se aprenden como facultades independientes."}),

  h("kg-futton-niebla","Niebla de ebullición","Boil Release · Futton",3,"save","Exhalas una nube cáustica en una esfera de 6 m; las criaturas expuestas salvan CON o reciben daño ácido.",{alcance:18,area:6,salv:"con",dano:"acid",mitad:true,nat:"vapor",duracion:6,conc:true,limite:"La niebla afecta también a aliados expuestos. El DM determina cómo la disipa el viento; no derrite cualquier material sin una tirada."}),
  h("kg-futton-presion","Presión hirviente","Boil Release · Futton",4,"buff","Aumentas durante un asalto la presión del vapor que envuelve tu cuerpo; ganas velocidad y tus impactos cuerpo a cuerpo suman 1d6 de fuego.",{t:"AA",duracion:6,cambios:[["system.attributes.movement.walk",2,"3"],["system.bonuses.mwak.damage",2,"1d6[fire]"]],grupoModo:"transformacion",nat:"vapor",limite:"Una forma de refuerzo; no concede acciones adicionales ni aumenta el número de ataques."}),
  h("kg-futton-aliento","Aliento de vapor corrosivo","Boil Release · Futton",6,"save","Descargas vapor a presión en un cono de 9 m; DES reduce a la mitad el daño de fuego.",{alcance:0,area:9,formaArea:"cono",salv:"dex",dano:"fire",mitad:true,nat:"vapor",familiaUso:"futton-gran-descarga",limite:"Afecta a todas las criaturas en el cono, incluidos aliados. No equivale a un aliento de dragón ni se mantiene después de la descarga."}),
  h("kg-meiton-absorber","Palma de oscuridad","Dark Release · Meiton",3,"buff","Preparas la palma marcada para absorber una técnica de energía dirigida contra ti y resistir su descarga.",{t:"R",disparador:"Cuando una técnica de energía te vaya a impactar, antes del daño.",duracion:6,grupoModo:"guardia",limite:"El DM determina si la técnica es energía absorbible; no absorbe ataques físicos, materia ni daño ya aplicado. Su resolución no elimina el coste del rival."}),
  h("kg-meiton-devolver","Rebote de oscuridad","Dark Release · Meiton",5,"attack","Tras absorber energía válida, la devuelves en un rayo concentrado contra un objetivo visible.",{alcance:18,dano:"force",limite:"Requiere una absorción válida previa. El daño depende de la energía que realmente se absorbió y no excede el presupuesto de la técnica."}),
  h("kg-meiton-estallido","Descarga de energía robada","Dark Release · Meiton",7,"save","Libera la energía almacenada en una explosión de 6 m; DES reduce a la mitad.",{alcance:18,area:6,salv:"dex",dano:"force",mitad:true,limite:"Consume la energía almacenada y termina la guardia. No absorbe ni devuelve una técnica ilimitada."}),
  h("kg-hyoton-aguja","Agujas de hielo","Ice Release · Hyōton",2,"attack","Proyectas una línea de agujas de hielo contra un blanco a distancia; el impacto causa daño perforante y frío.",{alcance:18,dano:"piercing",nat:"escarcha",limite:"Una descarga de agujas; no inmoviliza automáticamente ni crea hielo permanente."}),
  h("kg-hyoton-prision","Prisión de hielo","Ice Release · Hyōton",4,"control","El hielo surge alrededor de una criatura a 18 m; salvación de DES o queda Apresada.",{alcance:18,salv:"dex",estados:["restrained"],nat:"escarcha",limite:"Repite FUE al final de cada turno. El hielo tiene CA 15 y 20 PG; fuego intenso puede abrir una salida."}),
  h("kg-yoton-muro","Muro de lava","Lava Release · Yōton",3,"utility","Levantas una barrera de roca fundida de 6 m de largo que obstruye el paso y da cobertura.",{alcance:18,duracion:60,nat:"magma",conc:true,limite:"El muro ocupa terreno y puede afectar aliados. El DM fija los espacios y su enfriamiento; no crea lava permanente."}),
  h("kg-yoton-oleada","Oleada de fusión","Lava Release · Yōton",6,"save","Una masa de lava barre una línea de 18 m; DES reduce a la mitad el daño de fuego.",{alcance:0,area:18,formaArea:"línea",salv:"dex",dano:"fire",mitad:true,nat:"magma",limite:"La lava no atraviesa barreras selladas y su persistencia se resuelve en mesa."}),
  h("kg-deiton-hoyo","Pozo de barro sin fondo","Mud Release · Deiton",2,"control","El suelo se licua bajo una criatura a 18 m; salvación de FUE o cae Derribada y queda Apresada.",{alcance:18,salv:"str",estados:["prone","restrained"],nat:"tierra",limite:"No se forma sobre suelo completamente artificial o suspendido. Repite FUE al final de cada turno."}),
  h("kg-deiton-deslizamiento","Deslizamiento de lodo","Mud Release · Deiton",4,"save","Una avalancha de barro recorre una franja de 18 m; DES reduce a la mitad el daño contundente.",{alcance:0,area:18,formaArea:"línea",salv:"dex",dano:"bludgeoning",mitad:true,nat:"tierra",limite:"El lodo desplaza como máximo 3 m; no derriba edificios ni arrastra criaturas enormes automáticamente."}),
  h("kg-deiton-muro","Muro de barro endurecido","Mud Release · Deiton",1,"buff","Endureces barro presente y levantas una placa que da media cobertura hasta el comienzo de tu siguiente turno.",{t:"R",disparador:"Cuando un ataque a distancia te tenga como objetivo, antes de resolverlo.",duracion:6,limite:"Requiere barro o tierra húmeda al alcance; una reacción para un ataque."}),
  h("kg-koton-coraza","Coraza de acero","Steel Release · Kōton",4,"buff","Endureces la superficie de tu cuerpo con acero; obtienes +2 a la CA mientras mantengas Concentración.",{conc:true,duracion:60,grupoModo:"guardia",cambios:[["system.attributes.ac.bonus",2,"2"]],limite:"No vuelve intangible ni inmune al usuario; vulnerabilidades y salvaciones normales siguen vigentes."}),
  h("kg-koton-proyectil","Proyectil de acero","Steel Release · Kōton",3,"attack","Modelas una punta de acero y la lanzas contra una criatura visible a 36 m.",{alcance:36,dano:"piercing",nat:"hierro",limite:"Una pieza de acero por uso; no crea munición o equipo permanente."}),
  h("kg-koton-muro","Escudo de acero","Steel Release · Kōton",5,"buff","Un escudo de acero refuerza tu guardia hasta el comienzo de tu siguiente turno.",{t:"R",disparador:"Cuando un ataque vaya a golpearte, antes de resolverlo.",duracion:6,cambios:[["system.attributes.ac.bonus",2,"2"]],limite:"Una reacción para un ataque concreto; no se acumula con otras guardias."}),
  h("kg-ranton-circus","Circo de rayos","Storm Release · Ranton",3,"attack","Curvas rayos de luz y electricidad alrededor de obstáculos abiertos para alcanzar hasta dos blancos visibles.",{alcance:36,blancos:2,dano:"lightning",nat:"tormenta",limite:"No dobla esquinas cerradas ni atraviesa paredes. Una tirada por blanco; no busca objetivos invisibles."}),
  h("kg-ranton-laser","Láser de tormenta","Storm Release · Ranton",5,"attack","Concentras un rayo eléctrico de alta presión contra un objetivo visible a 45 m.",{alcance:45,dano:"lightning",nat:"tormenta",limite:"Un único objetivo y una línea de visión; no atraviesa cobertura total."}),
  h("kg-ranton-red","Red de luz tormentosa","Storm Release · Ranton",7,"save","Una red de descargas ocupa una esfera de 6 m a 36 m; DES reduce a la mitad el daño eléctrico.",{alcance:36,area:6,salv:"dex",dano:"lightning",mitad:true,nat:"tormenta",limite:"Afecta también a aliados expuestos. El efecto no sigue a los objetivos fuera del área."}),
  h("kg-hayaton-impulso","Impulso de velocidad","Swift Release · Jinton (迅遁)",2,"buff","Aceleras tu cuerpo con una ráfaga de movimiento; tu velocidad aumenta 6 m durante un asalto.",{duracion:6,cambios:[["system.attributes.movement.walk",2,"6"]],limite:"No concede acciones, ataques ni turnos adicionales."}),
  h("kg-hayaton-impacto","Golpe relámpago","Swift Release · Jinton (迅遁)",4,"attack","Atraviesas una distancia abierta y golpeas con velocidad explosiva; el ataque causa daño contundente.",{alcance:9,dano:"bludgeoning",limite:"No atraviesa muros ni sustituye movimiento libre; se resuelve como un único ataque."}),
  h("kg-taifuton-vortice","Vórtice de tifón","Typhoon Release",3,"control","Un torbellino encierra a una criatura a 18 m; salvación de FUE o queda Derribada y es empujada 3 m.",{alcance:18,salv:"str",estados:["prone"],nat:"viento",limite:"No absorbe proyectiles ni desplaza criaturas enormes. El DM verifica si hay espacio libre para el empuje."}),
  h("kg-taifuton-tormenta","Tormenta envolvente","Typhoon Release",6,"save","Una columna de viento ocupa un radio de 6 m; FUE reduce a la mitad el daño contundente.",{alcance:36,area:6,salv:"str",dano:"bludgeoning",mitad:true,nat:"viento",limite:"La técnica afecta a todos en el área y no crea control climático permanente."}),
  h("kg-kaguya-astillas","Lluvia de astillas óseas","Shikotsumyaku",2,"attack","Extraes y disparas astillas del esqueleto contra un objetivo visible a 18 m.",{alcance:18,dano:"piercing",limite:"La extracción no daña al usuario; no fabrica huesos externos permanentes."}),
  h("kg-rinha-absorber","Rostro y memoria prestados","Kekkei Genkai del clan Rinha",6,"control","Tras tocar a una criatura voluntaria o incapacitada, absorbes parte de su chakra y reproduces su apariencia y recuerdos superficiales durante una escena.",{alcance:1.5,salv:"wis",limite:"No copia técnicas, nivel, linaje, contraseñas, voluntad ni recuerdos inaccesibles. El DM define qué memoria superficial llega al usuario."}),
  h("kg-ryuzetsu-renacer","Reencarnación de la Vida del Dragón","Kekkei Genkai de Ryūzetsu",9,"ritual","Entregas tu vida para devolver la vida a una criatura cuyo cuerpo y alma puedan reunirse, como la facultad mostrada por Ryūzetsu.",{t:"1 h",acceso:{herencia:"Kekkei Genkai de Ryūzetsu",hito:"ryuzetsu-sacrificio"},soloDM:true,limite:"Habilidad de película de alcance desconocido. Requiere aprobación expresa del DM; el precio vital se aplica al oficiante original y no se anula con un clon."}),
  h("kg-yanaru-enlace","Enlace mental de los clones","Kekkei Genkai de Yanaru",2,"utility","Puedes comunicar mentalmente órdenes breves y recibir impresiones sensoriales de tus propios clones de sombra.",{duracion:60,conc:true,limite:"Solo conecta clones creados por ti. No lee mentes de terceros, no amplía el alcance de la técnica de clonación y no concede acciones adicionales."}),
  m("kg-jogan-percibir","Visión del flujo y los umbrales","Jōgan",3,"utility","Percibes alteraciones del flujo de chakra y aperturas espaciales que estén en tu línea de visión.",{alcance:0,duracion:60,acceso:{ojo:{id:"jogan",etapa:1}},limite:"La capacidad exacta del Jōgan continúa poco aclarada; el DM limita la información a señales perceptibles, nunca a revelar el mapa o los secretos de una escena."}),
  m("kg-jogan-rastro","Rastro de la ruptura dimensional","Jōgan",5,"utility","Sigues el rastro residual de una brecha dimensional que haya estado abierta recientemente.",{alcance:36,duracion:60,conc:true,acceso:{ojo:{id:"jogan",etapa:2}},limite:"Solo rastrea un portal o alteración reciente y detectable; no abre portales ni localiza cualquier persona a distancia."}),
  m("kg-kokugan-encoger","Sukunahikona · reducción","Kokugan",6,"utility","Reduces un objeto no vivo que puedas tocar hasta un tamaño diminuto y lo recuperas al volver a ampliarlo.",{alcance:1.5,duracion:60,acceso:{ojo:{id:"kokugan",etapa:1}},limite:"No reduce seres vivos ni criaturas. El tamaño y la masa deben ser razonables; el DM decide si el objeto cabe en el espacio de almacenamiento."}),
  m("kg-kokugan-daikokuten","Daikokuten · depósito temporal","Kokugan",8,"utility","Almacenas o recuperas objetos no vivos previamente reducidos desde un espacio inaccesible al tiempo ordinario.",{t:"A",duracion:0,acceso:{ojo:{id:"kokugan",etapa:2},hito:"kokugan-daikokuten"},limite:"No almacena criaturas vivas ni detiene el tiempo de una criatura. El DM controla el número de objetos y el espacio disponible."}),
  m("kg-senrigan-presente","Vigilia a distancia","Senrigan",4,"utility","Observas en una visión remota un lugar o suceso presente que conozcas por una referencia válida.",{duracion:60,conc:true,acceso:{ojo:{id:"senrigan",etapa:1}},limite:"No permite actuar, hablar, atacar ni escuchar más allá de lo que realmente se percibe. Barreras y ocultación especial pueden impedir la visión."}),
  m("kg-senrigan-pasado","Memoria de lo ocurrido","Senrigan",7,"utility","Observas un suceso pasado relacionado con un lugar o una persona cuya firma conozcas.",{t:"1 min",duracion:60,conc:true,acceso:{ojo:{id:"senrigan",etapa:2},hito:"senrigan-vision-pasada"},limite:"La visión no altera el pasado y puede ser incompleta; el DM decide qué recuerdos o escenas son legibles."}),
  m("kg-tensigan-orbe","Orbes de la búsqueda","Tenseigan",7,"buff","Un conjunto de orbes de energía te rodea y puede protegerte mientras mantengas la concentración.",{duracion:60,conc:true,acceso:{ojo:{id:"ikkra",etapa:4},hito:"tensigan-despertar"},cambios:[["system.attributes.ac.bonus",2,"2"]],grupoModo:"orbes-tensigan",limite:"Los orbes no añaden ataques ni reacciones automáticas; su uso ofensivo se resuelve mediante técnicas aprendidas."}),
  m("kg-tensigan-capa","Manto de chakra celestial","Tenseigan",9,"buff","Una forma de chakra avanzada envuelve tu cuerpo y permite volar a 18 m mientras dura el Despertar.",{duracion:60,conc:true,acceso:{ojo:{id:"ikkra",etapa:4},hito:"tensigan-despertar"},cambios:[["system.attributes.movement.fly",4,"18"]],grupoModo:"tensigan",limite:"El vuelo termina al finalizar el efecto. No concede otras técnicas o una resurrección automática."}),
  base("kg-jinton-desintegrar","Prisma de desintegración","Dust Release · Jinton (塵遁)",40,9,"save","Formas un prisma de polvo que avanza por una franja de 9 m y descompone la materia expuesta; DES reduce a la mitad el daño de fuerza.",{alcance:45,area:9,formaArea:"cubo",salv:"dex",dano:"force",mitad:true,acceso:{tradicion:"jinton",hito:"jinton-maestro",naturalezas:["tierra","viento","fuego"]},limite:"Requiere dominio de Tierra, Viento y Fuego y permiso de maestro/DM. No ignora salvaciones, cobertura total, inmunidad a fuerza ni protecciones especiales. El cubo no aparece dentro de una criatura y no desintegra edificios enteros automáticamente."})
];


/**
 * Compatibilidad con el expandidor y compendio actuales.
 * Los identificadores históricos de Nimerios permanecen intactos; las etiquetas
 * canónicas se guardan como metadatos y nunca crean una segunda sangre para Aster,
 * Ikkra, Orbe, Carmesí, Brasa, Senju, Varro o las demás equivalencias existentes.
 */
export const TECS_KEKKEI = TECNICAS_KEKKEI;

function rangosPorGrado() {
  return RANGOS_KEKKEI_GRADOS.map(g => {
    const r = RANGOS_KEKKEI_ECOS.find(x => x.gradoMaximo >= g.grado) ?? RANGOS_KEKKEI_ECOS.at(-1);
    return { grado:g.grado, nivelMin:g.nivel, rango:r.nombre, fuerza:r.fuerza, gradoMaximo:r.gradoMaximo };
  });
}

function sincronizarRegistroNaruto(D) {
  const ids = new Set((D.tecnicas ?? []).map(t => t.id));
  const genkai = KEKKEI_GENKAI.map(x => {
    const tecnicas = [...new Set([
      ...(x.links ?? []),
      ...TECNICAS_KEKKEI.filter(t => t.origen === x.canon).map(t => t.id)
    ])];
    return {
      ...x,
      nombre:x.etiqueta,
      tag:x.canon,
      medio:x.medio,
      estado:x.medio,
      req:x.herencia ?? null,
      miradaId:x.eyeId ?? null,
      esEtapa:!!x.stageOnly,
      derivada:!!x.relatedLineageId,
      tecnicas,
      tecnicasFaltantes:tecnicas.filter(id => !ids.has(id))
    };
  });
  const jinton=KEKKEI_TOTA[0];
  D.kekkeiNaruto = {
    version:2,
    rangos:RANGOS_KEKKEI_ECOS.map(x=>({...x})),
    rangoPorGrado:rangosPorGrado(),
    genkai,
    touta:KEKKEI_TOTA.map(x=>({
      ...x,
      tag:x.canon,
      componentes:[...x.naturalezas],
      usuarios:["Mū","Ōnoki"],
      hito:"jinton-maestro",
      tecnicas:["kg-jinton-desintegrar"]
    })),
    relacionadas:[{
      id:"fluyente",
      nombre:"Cuerpo fluyente",
      etiqueta:"Cuerpo fluyente (clan Hōzuki · hidratación corporal)",
      tipo:"rasgo hereditario relacionado, fuera del conteo formal de 32",
      nota:"Se conserva como herencia del addon; no se fuerza una clasificación formal como Kekkei Genkai."
    }],
    exclusiones:[
      {nombre:"Kekkei Mōra",ejemplos:KEKKEI_MORA_RELACIONADA.map(x=>x.canon),nota:"Categoría superior y distinta; no se suma a Genkai ni Tōta."},
      {nombre:"Hiden",ejemplos:["Sombras Nara","Expansión Akimichi","Insectos Aburame","Técnicas mentales Yamanaka","Arcilla explosiva de Deidara"],nota:"Artes secretas de clan; no conceden sangre genética por defecto."},
      {nombre:"Etapas oculares",ejemplos:["Mangekyō Sharingan","Mangekyō Sharingan Eterno","Tenseigan"],nota:"Evoluciones de ojos preexistentes; no crean linajes duplicados."}
    ],
    mora:KEKKEI_MORA_RELACIONADA.map(x=>({...x})),
    tecnicas:TECNICAS_KEKKEI.length,
    totalGenkai:KEKKEI_GENKAI.length,
    totalTota:KEKKEI_TOTA.length
  };
  return D.kekkeiNaruto;
}

export function registrarKekkeiNaruto(D) {
  registrarKekkeiGenkai(D);
  return sincronizarRegistroNaruto(D);
}

export function vincularTecnicasKekkei(D) {
  const result = vincularKekkeiTecnicas(D);
  sincronizarRegistroNaruto(D);
  return result;
}
