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

const REFERENCIAS_LINAJE_DM = Object.freeze({
  "kg-futton":"Mei Terumī (Futton · Ebullición)",
  "ikkra":"Clan Hyūga (Hinata/Neji) · Toneri Ōtsutsuki (Tenseigan)",
  "cristal":"Guren (Cristal vivo, anime)",
  "kg-meiton":"Hiruko (Oscuridad; obtenida mediante Chimera, película)",
  "detonacion":"Gari (Explosión; no arcilla de Deidara)",
  "humo":"Clan Iburi (Yukimi)",
  "kg-hyoton":"Clan Yuki (Haku)",
  "kg-jogan":"Boruto Uzumaki",
  "mutable":"Clan de Jūgo (Jūgo)",
  "carmesi":"Clan Chinoike (Chino)",
  "kg-kokugan":"Isshiki Ōtsutsuki / Kawaki",
  "onirica":"Clan Kurama (Yakumo)",
  "kg-yoton":"Mei Terumī (Yōton · Lava) / Rōshi / Kurotsuchi",
  "magnetica":"Tercer Kazekage / Rasa / Toroi",
  "aster":"Clan Uchiha (Itachi/Sasuke/Shisui)",
  "kg-deiton":"Ameyuki (Akatsuki Hiden · novela)",
  "brasa":"Ranmaru (anime)",
  "kg-rinha":"Clan Rinha (videojuego)",
  "orbe":"Hagoromo · Nagato/Madara/Sasuke",
  "kg-ryuzetsu":"Ryūzetsu (Prisión de sangre)",
  "gemela":"Sakon y Ukon",
  "calorseco":"Pakura (Quemar)",
  "kg-senrigan":"Eida",
  "kg-kaguya":"Clan Kaguya (Kimimaro)",
  "kg-koton":"Hiruko (Acero; obtenido mediante Chimera, película)",
  "kg-ranton":"Darui (Tormenta)",
  "kg-swift":"Hiruko (Velocidad; obtenida mediante Chimera, película/juego)",
  "kg-taifuton":"Nowaki / Fūshin (anime, episodio 487)",
  "kg-yanaru":"Yanaru (Naruto Retsuden: Naruto Uzumaki and the Spiral Destiny, novela)",
  "senju":"Clan Senju (Hashirama)"
});
export const KEKKEI_GENKAI = [
  e("futton","Boil Release · Futton","naturaleza","manga/anime","Ebullición","Ebullición (Futton)",{naturalezas:["fuego","agua"],lineageId:"kg-futton",newLineage:true,links:["kg-futton-niebla","kg-futton-presion","kg-futton-aliento"]}),
  e("byakugan","Byakugan","dojutsu","manga/anime","Ojo de vidrio","Byakugan",{lineageId:"ikkra",eyeId:"ikkra",existingLineage:true,sinHerencia:true,links:["mirada-ikkra-abrir","mirada-ikkra-lejos","mirada-ikkra-cortar"],stageNote:"Ojo heredado; no equivale a un trasplante."}),
  e("shoton","Crystal Release · Shōton","naturaleza","anime","Cristal vivo","Cristal vivo",{lineageId:"cristal",existingLineage:true,naturalezas:null,links:["sangre-cristal-armadura","sangre-cristal-prision","sangre-cristal-dragon","sangre-cristal-laberinto"]}),
  e("meiton","Dark Release · Meiton","naturaleza","película","Oscuridad","Oscuridad (Meiton)",{lineageId:"kg-meiton",newLineage:true,links:["kg-meiton-absorber","kg-meiton-devolver","kg-meiton-estallido"],naturalezas:null,obtencion:{tipo:"implante-quimera",etiqueta:"Implantación por técnica Chimera",nota:"Hiruko obtiene esta facultad al absorber poderes ajenos con Chimera. El módulo no presume un clan transmisor ni herencia familiar natural."}}),
  e("bakuton","Explosion Release · Bakuton","naturaleza","manga/anime","Detonación","Detonación",{lineageId:"detonacion",existingLineage:true,naturalezas:null,compositionStatus:"no confirmada",links:["sangre-detonacion-contacto","kg-bakuton-onda-suelo","kg-bakuton-palmas-defensa"]}),
  e("iburi","Iburi Clan's Kekkei Genkai","corporal","anime","Humo vivo","Humo vivo",{lineageId:"humo",existingLineage:true,links:["sangre-humo-cuerpo","kg-iburi-infiltracion"]}),
  e("hyoton","Ice Release · Hyōton","naturaleza","manga/anime","Hielo","Hielo (Hyōton)",{lineageId:"kg-hyoton",newLineage:true,naturalezas:["agua","viento"],links:["escarcha-espejos","kg-hyoton-aguja","kg-hyoton-prision"]}),
  e("jogan","Jōgan","dojutsu","anime Boruto; alcance en manga no resuelto","Ojo de la pureza","Jōgan",{lineageId:"kg-jogan",eyeId:"jogan",newLineage:true,links:["kg-jogan-abrir","kg-jogan-flujo","kg-jogan-rastro"],uncertainty:"La apertura, lectura del flujo y rastreo dimensional aquí implementados reflejan escenas del anime; el alcance y clasificación de esta mirada en el manga siguen sin resolverse."}),
  e("jugo","Jūgo's Clan's Kekkei Genkai","corporal","manga/anime","Cuerpo mutable","Cuerpo mutable",{lineageId:"mutable",existingLineage:true,links:["sangre-mutable-despertar","sangre-mutable-propulsion"]}),
  e("ketsuryugan","Ketsuryūgan","dojutsu","novela/anime","Ojo carmesí","Ketsuryūgan",{lineageId:"carmesi",eyeId:"carmesi",existingLineage:true,sinHerencia:true,links:["mirada-carmesi-abrir","mirada-carmesi-ilusion","mirada-carmesi-sangre","mirada-carmesi-transformacion","mirada-carmesi-dragon"]}),
  e("kokugan","Kokugan","dojutsu","manga/anime Boruto","Ojo negro","Kokugan",{lineageId:"kg-kokugan",eyeId:"kokugan",newLineage:true,links:["kg-kokugan-abrir","kg-kokugan-encoger","kg-kokugan-daikokuten"]}),
  e("kurama","Kurama Clan's Kekkei Genkai","genjutsu hereditario","anime","Sueño corpóreo","Sueño corpóreo",{lineageId:"onirica",existingLineage:true,links:["kg-kurama-escenario-ilusorio","velo-sueno-corporeo"]}),
  e("yoton","Lava Release · Yōton","naturaleza","manga/anime","Magma corrosivo","Fusión (Yōton)",{lineageId:"kg-yoton",newLineage:true,naturalezas:["fuego","tierra"],links:["forma-magma-corrosivo","cuerpo-magma-coraza"]}),
  e("jiton","Magnet Release · Jiton","naturaleza","manga/anime/novela","Magnetismo","Magnetismo",{lineageId:"magnetica",existingLineage:true,naturalezas:null,compositionStatus:"no confirmada",links:["sangre-magnetismo-lluvia","sangre-magnetismo-forma","sangre-magnetismo-espinas","sangre-magnetismo-oro"]}),
  e("mangekyo","Mangekyō Sharingan","dojutsu · etapa del Sharingan","manga/anime","Ojo que registra","Mangekyō Sharingan",{lineageId:"aster",eyeId:"aster",existingLineage:true,sinHerencia:true,stageOnly:true,stage:4,links:["mirada-aster-luna","mirada-aster-llama-negra","mirada-aster-forma-llama","mirada-aster-voluntad","mirada-aster-izanagi","mirada-aster-izanami","mirada-aster-costillas","mirada-aster-guerrero","mirada-aster-armadura","mirada-aster-perfecto","mirada-aster-magatama","mirada-aster-arco","mirada-aster-indra"]}),
  e("deiton","Mud Release · Deiton","naturaleza","novela","Barro","Barro (Deiton)",{lineageId:"kg-deiton",newLineage:true,naturalezas:["tierra","agua"],links:["kg-deiton-hoyo","kg-deiton-deslizamiento","kg-deiton-muro","kg-deiton-muddy-wall","kg-deiton-mud-doll"]}),
  e("ranmaru","Ranmaru's Kekkei Genkai","dojutsu","anime","Ojo de la brasa oculta","Dōjutsu de Ranmaru",{lineageId:"brasa",eyeId:"brasa",existingLineage:true,sinHerencia:true,links:["mirada-brasa-abrir","rastro-sensor-carmesí","mirada-brasa-ver-tras-velo","mirada-brasa-red-falsa","mirada-brasa-luz-vital"]}),
  e("rinha","Rinha Clan's Kekkei Genkai","absorción/copia corporal","videojuego","Rastro de Rinha","Kekkei Genkai del clan Rinha",{lineageId:"kg-rinha",newLineage:true,links:["kg-rinha-reflejo"]}),
  e("rinnegan","Rinnegan","dojutsu","manga/anime","Ojo de los umbrales","Rinnegan",{lineageId:"orbe",eyeId:"orbe",existingLineage:true,sinHerencia:true,links:["mirada-orbe-abrir","mirada-orbe-atraer","mirada-orbe-repeler","mirada-orbe-absorber","mirada-orbe-asura","mirada-orbe-proyectiles","mirada-orbe-humano","mirada-orbe-animal","mirada-orbe-naraka","mirada-orbe-receptores","mirada-orbe-seis-cuerpos","mirada-orbe-luna","mirada-orbe-retorno","mirada-orbe-estatua","mirada-orbe-limbo","mirada-orbe-domar-bestia"]}),
  e("ryuzetsu","Ryūzetsu's Kekkei Genkai","corporal/ritual","película","Reencarnación del dragón","Kekkei Genkai de Ryūzetsu",{lineageId:"kg-ryuzetsu",newLineage:true,links:["kg-ryuzetsu-renacimiento"],uncertainty:"Habilidad sin nombre; solo se ha mostrado su uso para Reencarnación de la Vida del Dragón."}),
  e("sakonu","Sakon and Ukon's Kekkei Genkai","corporal","manga/anime","Gemelos de la misma carne","Gemelos de la misma carne",{lineageId:"gemela",existingLineage:true,links:["sangre-gemelo-fusion","kg-sakon-punos-conectados","kg-sakon-invasion-celular"]}),
  e("shakuton","Scorch Release · Shakuton","naturaleza","manga/anime","Calor seco","Calor seco",{lineageId:"calorseco",existingLineage:true,naturalezas:null,compositionStatus:"no confirmada",links:["sangre-calor-esferas","kg-shakuton-oleada"]}),
  e("senrigan","Senrigan","dojutsu/percepción","manga Boruto","Ojo de la visión distante","Senrigan",{lineageId:"kg-senrigan",eyeId:"senrigan",newLineage:true,links:["kg-senrigan-abrir","kg-senrigan-presente","kg-senrigan-pasado"]}),
  e("sharingan","Sharingan","dojutsu","manga/anime","Ojo que registra","Sharingan",{lineageId:"aster",eyeId:"aster",existingLineage:true,sinHerencia:true,links:["mirada-aster-abrir","mirada-aster-copiar","mirada-aster-luna","mirada-aster-llama-negra","mirada-aster-forma-llama","mirada-aster-voluntad","mirada-aster-izanagi","mirada-aster-izanami","mirada-aster-costillas","mirada-aster-guerrero","mirada-aster-armadura","mirada-aster-perfecto","mirada-aster-magatama","mirada-aster-arco","mirada-aster-indra"]}),
  e("shikotsumyaku","Shikotsumyaku","corporal/esquelético","manga/anime","Hueso vivo","Shikotsumyaku",{lineageId:"kg-kaguya",newLineage:true,relatedLineageId:"varro",links:["kg-kaguya-astillas","sangre-varro-sauce","sangre-varro-camelia","sangre-varro-alerce","sangre-varro-clematide","sangre-varro-bosque"]}),
  e("koton","Steel Release · Kōton","naturaleza/corporal","película/novela/videojuego","Acero","Acero (Kōton)",{lineageId:"kg-koton",newLineage:true,naturalezas:null,obtencion:{tipo:"implante-quimera",etiqueta:"Implantación por técnica Chimera",nota:"La película muestra a Hiruko usando Acero tras absorber facultades ajenas. No se atribuye un clan transmisor ni descendencia natural."},links:["kg-koton-coraza","kg-koton-proyectil","kg-koton-muro"]}),
  e("ranton","Storm Release · Ranton","naturaleza","manga/anime","Tormenta","Tormenta (Ranton)",{lineageId:"kg-ranton",newLineage:true,naturalezas:["agua","rayo"],links:["kg-ranton-circus","kg-ranton-laser","kg-ranton-red"]}),
  e("swift","Swift Release · Jinton (迅遁)","corporal/velocidad","película","Velocidad","Velocidad (Swift Release)",{lineageId:"kg-swift",newLineage:true,naturalezas:null,obtencion:{tipo:"implante-quimera",etiqueta:"Implantación por técnica Chimera",nota:"Hiruko emplea la facultad de velocidad absorbida mediante Chimera. La película no demuestra un clan transmisor; los nombres de las técnicas son adaptaciones del módulo."},links:["kg-hayaton-impulso","kg-hayaton-impacto"],uncertainty:"Jinton (迅遁) no es Dust Release · Jinton (塵遁). Hiruko obtiene esta facultad mediante Chimera; no se presume una herencia familiar natural."}),
  e("tensigan","Tenseigan","dojutsu · evolución de Byakugan","película/anime","Ojo del Alba Interior","Tenseigan",{lineageId:"ikkra",eyeId:"ikkra",existingLineage:true,sinHerencia:true,stageOnly:true,stage:4,links:["kg-tensigan-orbe","kg-tensigan-capa"],stageNote:"Etapa avanzada del ojo Byakugan/Ikkra; exige hito del DM y no crea una segunda sangre."}),
  e("taifuton","Typhoon Release","naturaleza","anime","Tifón","Tifón (Typhoon Release)",{lineageId:"kg-taifuton",newLineage:true,naturalezas:null,links:["kg-taifuton-vortice","kg-taifuton-tormenta"],uncertainty:"Nowaki/Fūshin muestra estas técnicas en el anime (episodio 487). No se asigna una composición elemental que las fuentes no confirman."}),
  e("mokuton","Wood Release · Mokuton","naturaleza","manga/anime","Sangre Senju","Senju",{lineageId:"senju",existingLineage:true,naturalezas:["agua","tierra"],links:["sangre-senju-semilla","sangre-senju-muro-corteza","sangre-senju-raices-presa","sangre-senju-lianas","sangre-senju-bosque-profundo","madera-estacas","madera-casa","sello-madera-raices","madera-muro","sello-madera-prision","forma-clon-madera","sello-madera-dragon","sello-madera-bosque","quietud-modo-bosque","sello-madera-flores","hilo-madera-coloso","quietud-puertas-dios","quietud-mil-brazos","quietud-brazos-corona"]}),
  e("yanaru","Yanaru's Kekkei Genkai","comunicación mental","novela","Enlace de los clones","Kekkei Genkai de Yanaru",{lineageId:"kg-yanaru",newLineage:true,links:["kg-yanaru-enlace"]})
];

export const KEKKEI_TOTA = [
  {id:"jinton",canon:"Dust Release · Jinton (塵遁)",nombre:"Dominio Tōta (Dust Release · Jinton · 塵遁)",medio:"manga/anime",naturalezas:["tierra","viento","fuego"],tradicion:"jinton",links:["kg-tota-jinton-prisma"]}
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

// Los nombres canónicos quedan en kekkeiGenkaiTags y referenciaDM; el alias visible es de campaña.
const construirAliasKekkei=(base,_tags)=>String(base??"Linaje");
const agregarTagsKekkei=(o,canon)=>{
  o.kekkeiAliasBase??=String(o.nombre??o.alias??"Linaje");
  o.kekkeiGenkaiTags=[...new Set([...(o.kekkeiGenkaiTags??[]),canon].filter(Boolean))];
  o.alias=construirAliasKekkei(o.kekkeiAliasBase,o.kekkeiGenkaiTags);
};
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
  if(REFERENCIAS_LINAJE_DM[id])l.referenciaDM=REFERENCIAS_LINAJE_DM[id];
  if(datos.obtencion)l.obtencionKekkei={...datos.obtencion};
  l.real??=datos.canon;
  agregarTagsKekkei(l,datos.canon);
  l.aliasHerencias=[...new Set([...(l.aliasHerencias??[]),...(datos.herencia?[datos.herencia]:[])])];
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
      agregarTagsKekkei(m,x.canon);
      m.kekkeiGenkai=m.kekkeiGenkai??x.canon;
      m.medioKekkei=x.medio;
      m.rangosKekkei=RANGOS_KEKKEI_ECOS;
      m.gradosKekkei=RANGOS_KEKKEI_GRADOS;
      if(x.id==="tensigan"&&x.stageOnly&&x.stage===4){
        m.etapas??=[];m.trazos??=[];m.niveles??=[];
        const registradas=new Set(m.kekkeiEtapasRegistradas??[]);
        if(!registradas.has("tensigan")){
          if(m.etapas.length<x.stage){
            m.etapas.push("Tenseigan · Ojo del Alba Interior");m.trazos.push(12);m.niveles.push(17);
          }
          m.kekkeiEtapasRegistradas=[...registradas,"tensigan"];
        }
        m.requisitosEtapa??={};
        m.requisitosEtapa[4]={hito:"tensigan-despertar",ojo:{id:"ikkra",etapa:3}};
      }
      if(x.id==="mangekyo"&&x.stageOnly&&x.stage===4){
        m.etapas??=[];m.trazos??=[];m.niveles??=[];
        const registradas=new Set(m.kekkeiEtapasRegistradas??[]);
        if(!registradas.has("mangekyo")){
          if(m.etapas.length<x.stage){
            m.etapas.push("Mangekyō Sharingan · Ojo que registra");m.trazos.push(12);m.niveles.push(17);
          }
          m.kekkeiEtapasRegistradas=[...registradas,"mangekyo"];
        }
        m.requisitosEtapa??={};
        m.requisitosEtapa[4]={hito:"mangekyo-despertar",ojo:{id:"aster",etapa:3}};
      }
      const l=asegurarLinaje(D,{...x,herencia:x.sinHerencia?null:(x.herencia??x.canon)});
      l.mirada=x.lineageId==="ikkra"&&x.id==="tensigan"?"ikkra":x.eyeId;
      if(x.relatedLineageId==="varro")l.aliasHerencias=[...new Set([...(l.aliasHerencias??[]),"Hueso vivo"])];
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
    {id:"jinton-maestro",nombre:"Maestría de tres naturalezas (Dominio Tōta)",abreSangre:true,naturalezas:["tierra","viento","fuego"]},
    {id:"mangekyo-despertar",nombre:"Despertar de la Corona del Recuerdo",abreSangre:false},
    {id:"tensigan-despertar",nombre:"Despertar del Ojo del Alba Interior",abreSangre:false},
    {id:"kokugan-daikokuten",nombre:"Dominio de Daikokuten",abreSangre:false},
    {id:"senrigan-vision-pasada",nombre:"Lectura del pasado con el Ojo de la visión distante",abreSangre:false},
    {id:"ryuzetsu-sacrificio",nombre:"Autorización del rito de Ryūzetsu",abreSangre:false},
    {id:"implante-quimera",nombre:"Implante de facultad por técnica Chimera",abreSangre:false}
  ];
  for(const h of hitosNuevos){
    const existente=D.hitosShinobi.find(x=>x.id===h.id);
    if(existente)Object.assign(existente,h);
    else D.hitosShinobi.push({...h});
  }
  const ikkra=D.miradas.find(m=>m.id==="ikkra");
  if(ikkra){
    ikkra.requisitosEtapa??={};ikkra.requisitosEtapa[4]={hito:"tensigan-despertar",ojo:{id:"ikkra",etapa:3}};
    agregarTagsKekkei(ikkra,"Byakugan");
  }
  // Normaliza etapas duplicadas de migraciones anteriores sin reescribir las tres etapas base.
  // Los nombres ya usan el vocabulario de Nimerios para que el paso de identidad no los duplique.
  for(const id of ["aster","ikkra"]){
    const m=D.miradas.find(x=>x.id===id);if(!m)continue;
    const baseEtapas=[...(m.etapas??[]).slice(0,3)];
    while(baseEtapas.length<3)baseEtapas.push("");
    if(id==="aster"){
      m.etapas=[...baseEtapas,
        "Ojo del dolor despierto (Corona del Recuerdo): permite aprender facultades oculares excepcionales. Cada uso marcado suma desgaste hasta obtener la etapa eterna.",
        "Ojo eterno: las facultades marcadas dejan de generar desgaste nuevo. No concede por sí solo las Sendas del Firmamento ni todas las técnicas de otro usuario."
      ];
      m.trazos=[3,5,8,8,10];
      m.niveles=[1,1,1,11,17];
      m.kekkeiEtapasRegistradas=[...new Set([...(m.kekkeiEtapasRegistradas??[]),"mangekyo"])];
    }else{
      m.etapas=[...baseEtapas,
        "Ojo del Alba Interior: evolución avanzada de Ikkra; requiere el hito del DM."
      ];
      m.trazos=[3,5,8,12];
      m.niveles=[1,3,7,17];
      m.kekkeiEtapasRegistradas=[...new Set([...(m.kekkeiEtapasRegistradas??[]),"tensigan"])];
    }
  }
  const senju=D.linajes.find(l=>l.id==="senju");if(senju)agregarTagsKekkei(senju,"Wood Release · Mokuton");
  const varro=D.linajes.find(l=>l.id==="varro");if(varro){agregarTagsKekkei(varro,"Shikotsumyaku");varro.aliasHerencias=[...new Set([...(varro.aliasHerencias??[]),"Shikotsumyaku"])];}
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
  // Los enlaces son metadatos. Las técnicas ya presentes conservan acceso, coste, potencia y efectos.
  const addAliases=(id,aliases)=>{
    const l=D.linajes.find(x=>x.id===id);if(l)l.aliasHerencias=[...new Set([...(l.aliasHerencias??[]),...aliases])];
  };
  addAliases("varro",["Shikotsumyaku"]);
  addAliases("kg-kaguya",["Hueso vivo","Shikotsumyaku"]);
  for(const id of ["sangre-varro-sauce","sangre-varro-camelia","sangre-varro-alerce","sangre-varro-clematide","sangre-varro-bosque"]){
    const t=D.tecnicas.find(x=>x.id===id),meta=t?.item?.flags?.["ecos-frontera"]?.verbe;
    if(!meta)continue;
    meta.acceso??={};
    const actuales=[...(meta.acceso.herencias??[]),...(meta.acceso.herencia?[meta.acceso.herencia]:[])];
    meta.acceso.herencias=[...new Set([...actuales,"Hueso vivo","Shikotsumyaku"])];
    delete meta.acceso.herencia;
    t.acceso=meta.acceso;
  }
  addAliases("aster",["Sharingan","Mangekyō Sharingan"]);
  addAliases("ikkra",["Byakugan","Tenseigan"]);
  addAliases("orbe",["Rinnegan"]);
  // Repara datos migrados antes de separar Jinton de la sangre de Ignis.
  // Cubo de disolución es una técnica de Disolución de Nimerios, no una Tōta.
  const ignis=D.tecnicas.find(x=>x.id==="sangre-ignis-cubo");
  const metaIgnis=ignis?.item?.flags?.["ecos-frontera"]?.verbe;
  if(ignis&&metaIgnis){
    ignis.sec="sangre";ignis.req="Disolución";
    delete ignis.acceso;
    metaIgnis.sec="sangre";
    metaIgnis.acceso={herencia:"Disolución"};
    delete metaIgnis.kekkeiTota;
  }
  const jinton=D.tecnicas.find(x=>x.id==="kg-tota-jinton-prisma");
  const metaJinton=jinton?.item?.flags?.["ecos-frontera"]?.verbe;
  if(metaJinton){
    metaJinton.acceso={tradicion:"jinton",hito:"jinton-maestro",naturalezas:["tierra","viento","fuego"]};
    metaJinton.sec="kekkei-tota";metaJinton.kekkeiTota="Dust Release · Jinton (塵遁)";
    jinton.sec="kekkei-tota";jinton.req=null;jinton.acceso=metaJinton.acceso;
  }
  const hitoJinton=D.hitosShinobi.find(x=>x.id==="jinton-maestro");
  if(hitoJinton)hitoJinton.abreSangre=true;
  for(const [id,eyeId] of [
    ["mirada-aster-abrir","aster"],["mirada-ikkra-abrir","ikkra"],
    ["kg-jogan-abrir","jogan"],["kg-kokugan-abrir","kokugan"],["kg-senrigan-abrir","senrigan"]
  ]){
    const t=D.tecnicas.find(x=>x.id===id),meta=t?.item?.flags?.["ecos-frontera"]?.verbe;
    if(!meta)continue;
    meta.g??=t.g;
    meta.acceso??={};meta.acceso.ojo={id:eyeId,etapa:1};meta.abrirOjo=true;t.acceso=meta.acceso;
    t.item.effects??=[];
    const has=t.item.effects.some(f=>f.flags?.["ecos-frontera"]?.verbe?.ojo===eyeId&&f.flags?.["ecos-frontera"]?.verbe?.aplicarUsuario);
    if(!has)t.item.effects.push({
      _id:eyeId==="aster"?"a57e700a57e70001":"1a2b30001a2b3001",
      name:t.n,img:"systems/dnd5e/icons/svg/items/feature.svg",statuses:[],changes:[],
      duration:{seconds:60,rounds:10},transfer:false,disabled:false,
      description:"<p>Marca temporal de Mirada abierta; termina al vencer el minuto.</p>",
      flags:{"ecos-frontera":{verbe:{shinobi:true,aplicarUsuario:true,modo:null,grupoModo:null,ojo:eyeId}}}
    });
  }
  const legacy=new Set(KEKKEI_GENKAI.flatMap(x=>x.links??[]).filter(id=>D.tecnicas.some(t=>t.id===id)));
  const nuevas=new Set(TECNICAS_KEKKEI.map(t=>t.id));
  const links=new Set(KEKKEI_GENKAI.flatMap(e=>e.links??[]));
  const bajas=new Set([...links,...legacy,...nuevas].filter(id=>{
    const t=D.tecnicas.find(x=>x.id===id);
    return t&&!t.retirada&&Number(t.g)<=1;
  }));
  D.kekkeiNaruto??={};
  D.kekkeiNaruto.tecnicasLegadas=legacy.size;
  D.kekkeiNaruto.tecnicasGradoBajo=bajas.size;
  return {genkai:KEKKEI_GENKAI.length,tota:KEKKEI_TOTA.length,tecnicasNuevas:TECNICAS_KEKKEI.length,tecnicasLegadas:legacy.size,tecnicasGradoBajo:bajas.size};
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

  m("kg-kokugan-encoger","Sukunahikona · reducción","Kokugan",6,"utility","Reduces un único objeto inanimado que estés tocando; permanece diminuto hasta que lo amplíes de nuevo.",{t:"A",alcance:0,duracion:0,acceso:{ojo:{id:"kokugan",etapa:1}},manual:"El DM verifica que tocas un solo objeto inanimado, su tamaño y masa razonables y dónde queda guardado. No afecta criaturas ni seres vivos, ni objetos que cualquier criatura lleve puestos, vista, sostenga, empuñe, equipe o transporte. El objeto permanece reducido hasta que se amplíe de nuevo.",limite:"Un objeto por uso. Excluye criaturas, seres vivos y cualquier objeto vestido, equipado, sostenido, empuñado o transportado por una criatura. El DM decide tamaño, masa y almacenamiento; no concede espacio ilimitado."}),
  m("kg-senrigan-presente","Vigilia a distancia","Senrigan",4,"utility","Observas durante un minuto un lugar o suceso presente de la escena activa, siempre que tengas una referencia válida de ese lugar. No permite mirar otras escenas ni acontecimientos pasados.",{t:"A",alcance:0,duracion:60,conc:true,acceso:{ojo:{id:"senrigan",etapa:1}},manual:"El DM confirma que el punto observado pertenece a la escena activa y describe únicamente aquello que el personaje podría percibir desde allí. La visión no concede interacción, habla, ataques ni escucha sonidos que no lleguen realmente al punto observado.",limite:"Solo permite observar la escena activa: no otras escenas ni el pasado (esa facultad es independiente). No permite actuar, hablar ni atacar. Barreras, cobertura u ocultación especial pueden impedir la visión."}),

  h("kg-futton-presion","Presión hirviente","Boil Release · Futton",4,"buff","Aumentas durante un asalto la presión del vapor que envuelve tu cuerpo; ganas velocidad y tus impactos cuerpo a cuerpo suman 1d6 de fuego.",{t:"AA",duracion:6,cambios:[["system.attributes.movement.walk",2,"3"],["system.bonuses.mwak.damage",2,"1d6[fire]"]],grupoModo:"transformacion",nat:"vapor",limite:"Una forma de refuerzo; no concede acciones adicionales ni aumenta el número de ataques."}),
  h("kg-futton-aliento","Aliento de vapor corrosivo","Boil Release · Futton",6,"save","Descargas vapor a presión en un cono de 9 m; DES reduce a la mitad el daño de fuego.",{alcance:0,area:9,formaArea:"cono",salv:"dex",dano:"fire",mitad:true,nat:"vapor",familiaUso:"futton-gran-descarga",limite:"Afecta a todas las criaturas en el cono, incluidos aliados. No equivale a un aliento de dragón ni se mantiene después de la descarga."}),
  h("kg-futton-niebla","Niebla de ebullición","Boil Release · Futton",3,"save","Exhalas una nube cáustica en una esfera de 6 m; las criaturas expuestas realizan una salvación de Constitución o reciben daño ácido.",{alcance:18,area:6,salv:"con",dano:"acid",mitad:true,nat:"vapor",duracion:6,conc:true,limite:"La niebla afecta también a aliados expuestos. El DM determina cómo la disipa el viento; no derrite cualquier material sin una tirada."}),
  h("kg-meiton-absorber","Palma de absorción oscura","Dark Release · Meiton",7,"utility","Preparas la palma marcada y absorbes una técnica de energía visible que te tenga como objetivo, si su naturaleza y grado son compatibles. La absorción deja una única carga oscura para devolverla o liberarla después.",{t:"R",disparador:"Cuando una técnica de energía válida vaya a impactarte, antes de resolver el daño.",alcance:0,cargaAbsorbida:"meiton",manual:"El DM confirma que la técnica entrante es energía absorbible y que no supera el grado efectivo de esta guardia. La carga conserva ese grado máximo; no puede descargarse con una técnica de grado superior. La ficha registra una carga; la reducción/absorción concreta se adjudica en mesa. No absorbe taijutsu, materia, daño ya aplicado ni energía natural sin riesgo.",limite:"Solo una carga oscura a la vez. No reduce automáticamente el daño: el DM determina la parte absorbida y su precio. Mientras conserves la carga no puedes absorber otra; debes gastarla con Rebote de oscuridad o Descarga de energía robada.",acceso:{herencia:"Oscuridad (Meiton)",hito:"implante-quimera"}}),
  h("kg-meiton-devolver","Rebote de oscuridad","Dark Release · Meiton",5,"attack","Tras absorber energía válida, la devuelves en un rayo concentrado contra un objetivo visible.",{alcance:18,dano:"force",consumirCarga:"meiton",limite:"Consume la carga oscura almacenada. El DM limita el daño al valor de energía que realmente se absorbió; no duplica el daño de la técnica entrante ni devuelve una técnica completa automáticamente.",acceso:{herencia:"Oscuridad (Meiton)",hito:"implante-quimera"}}),
  h("kg-meiton-estallido","Descarga de energía robada","Dark Release · Meiton",7,"save","Libera la energía almacenada en una explosión de 6 m; DES reduce a la mitad.",{alcance:18,area:6,salv:"dex",dano:"force",mitad:true,consumirCarga:"meiton",limite:"Consume la carga oscura almacenada y termina la guardia. El DM limita el área y el daño al valor efectivamente absorbido; no absorbe ni devuelve una técnica ilimitada.",acceso:{herencia:"Oscuridad (Meiton)",hito:"implante-quimera"}}),
  h("kg-hyoton-aguja","Agujas de hielo","Ice Release · Hyōton",2,"attack","Proyectas una línea de agujas de hielo contra un blanco a distancia; el impacto causa daño perforante y frío.",{alcance:18,dano:"piercing",nat:"escarcha",limite:"Una descarga de agujas; no inmoviliza automáticamente ni crea hielo permanente."}),
  h("kg-hyoton-prision","Prisión de hielo","Ice Release · Hyōton",4,"control","El hielo surge alrededor de una criatura a 18 m; salvación de DES o queda Apresada.",{alcance:18,salv:"dex",salvacionRepetida:"str",estados:["restrained"],nat:"escarcha",manual:"Al final de cada turno del objetivo, el DM pide una salvación de Fuerza (no Destreza) para romper el hielo. El bloque de hielo tiene CA 15 y 20 PG; fuego intenso puede abrir una salida. La ficha aplica Apresado, pero el DM controla los PG/CA del bloque y su destrucción.",limite:"Repite FUE al final de cada turno. El hielo tiene CA 15 y 20 PG; fuego intenso puede abrir una salida."}),
  h("kg-kaguya-astillas","Lluvia de astillas óseas","Shikotsumyaku",2,"attack","Extraes y disparas astillas de tu esqueleto contra un objetivo visible a 18 m.",{alcance:18,dano:"piercing",limite:"La extracción no daña al usuario ni fabrica huesos externos permanentes. La técnica no concede ataques adicionales."}),
  h("kg-yoton-muro","Muro de lava","Lava Release · Yōton",3,"utility","Levantas una barrera de roca fundida de 6 m de largo que obstruye el paso y da cobertura.",{alcance:18,duracion:60,nat:"magma",conc:true,manual:"El DM coloca manualmente el muro de 6 m, marca los espacios que ocupa y aplica cobertura/obstrucción según la escena. La Activity no crea terreno, paredes ni tokens automáticamente.",limite:"El muro ocupa terreno y puede afectar aliados. El DM fija los espacios y su enfriamiento; no crea lava permanente."}),
  h("kg-yoton-oleada","Oleada de fusión","Lava Release · Yōton",6,"save","Una masa de lava barre una línea de 18 m; DES reduce a la mitad el daño de fuego.",{alcance:0,area:18,formaArea:"línea",salv:"dex",dano:"fire",mitad:true,nat:"magma",limite:"La lava no atraviesa barreras selladas y su persistencia se resuelve en mesa."}),
  h("kg-deiton-hoyo","Pozo de barro sin fondo","Mud Release · Deiton",2,"control","El suelo se licua bajo una criatura a 18 m; salvación de FUE o cae Derribada y queda Apresada.",{alcance:18,salv:"str",estados:["prone","restrained"],nat:"tierra",limite:"No se forma sobre suelo completamente artificial o suspendido. Repite FUE al final de cada turno."}),
  h("kg-deiton-deslizamiento","Deslizamiento de lodo","Mud Release · Deiton",4,"save","Una avalancha de barro recorre una franja de 18 m; DES reduce a la mitad el daño contundente.",{alcance:0,area:18,formaArea:"línea",salv:"dex",dano:"bludgeoning",mitad:true,nat:"tierra",limite:"El lodo desplaza como máximo 3 m; no derriba edificios ni arrastra criaturas enormes automáticamente."}),
  h("kg-deiton-muro","Muro de barro endurecido","Mud Release · Deiton",1,"buff","Endureces barro presente y levantas una placa que da media cobertura hasta el comienzo de tu siguiente turno.",{t:"R",disparador:"Cuando un ataque a distancia te tenga como objetivo, antes de resolverlo.",duracion:6,manual:"El DM confirma que hay barro o tierra húmeda, coloca la placa en un espacio adyacente y concede media cobertura (+2 CA y +2 a salvaciones de Destreza) hasta el comienzo de tu siguiente turno. La ficha no crea el obstáculo.",limite:"Requiere barro o tierra húmeda al alcance; una reacción para un ataque."}),
  h("kg-koton-coraza","Coraza de acero","Steel Release · Kōton",4,"buff","Endureces la superficie de tu cuerpo con acero; obtienes +2 a la CA mientras mantengas Concentración.",{conc:true,duracion:60,grupoModo:"guardia",cambios:[["system.attributes.ac.bonus",2,"2"]],limite:"No vuelve intangible ni inmune al usuario; vulnerabilidades y salvaciones normales siguen vigentes.",acceso:{herencia:"Acero (Kōton)",hito:"implante-quimera"}}),
  h("kg-koton-proyectil","Proyectil de acero","Steel Release · Kōton",3,"attack","Modelas una punta de acero y la lanzas contra una criatura visible a 36 m.",{alcance:36,dano:"piercing",nat:"hierro",limite:"Una pieza de acero por uso; no crea munición o equipo permanente.",acceso:{herencia:"Acero (Kōton)",hito:"implante-quimera"}}),
  h("kg-koton-muro","Escudo de acero","Steel Release · Kōton",5,"buff","Un escudo de acero refuerza tu guardia hasta el comienzo de tu siguiente turno.",{t:"R",disparador:"Cuando un ataque vaya a golpearte, antes de resolverlo.",duracion:6,cambios:[["system.attributes.ac.bonus",2,"2"]],limite:"Una reacción para un ataque concreto; no se acumula con otras guardias.",acceso:{herencia:"Acero (Kōton)",hito:"implante-quimera"}}),
  h("kg-ranton-circus","Circo de rayos","Storm Release · Ranton",3,"attack","Curvas rayos de luz y electricidad alrededor de obstáculos abiertos para alcanzar hasta dos blancos visibles.",{alcance:36,blancos:2,dano:"lightning",nat:"tormenta",limite:"No dobla esquinas cerradas ni atraviesa paredes. Una tirada por blanco; no busca objetivos invisibles."}),
  h("kg-ranton-laser","Láser de tormenta","Storm Release · Ranton",5,"attack","Concentras un rayo eléctrico de alta presión contra un objetivo visible a 45 m.",{alcance:45,dano:"lightning",nat:"tormenta",limite:"Un único objetivo y una línea de visión; no atraviesa cobertura total."}),
  h("kg-ranton-red","Red de luz tormentosa","Storm Release · Ranton",7,"save","Una red de descargas ocupa una esfera de 6 m a 36 m; DES reduce a la mitad el daño eléctrico.",{alcance:36,area:6,salv:"dex",dano:"lightning",mitad:true,nat:"tormenta",limite:"Afecta también a aliados expuestos. El efecto no sigue a los objetivos fuera del área."}),
  h("kg-hayaton-impulso","Impulso de velocidad","Swift Release · Jinton (迅遁)",2,"buff","Aceleras tu cuerpo con una ráfaga de movimiento; tu velocidad aumenta 6 m durante un asalto.",{duracion:6,cambios:[["system.attributes.movement.walk",2,"6"]],limite:"No concede acciones, ataques ni turnos adicionales.",acceso:{herencia:"Velocidad (Swift Release)",hito:"implante-quimera"}}),
  h("kg-hayaton-impacto","Golpe relámpago","Swift Release · Jinton (迅遁)",4,"attack","Atraviesas una distancia abierta y golpeas con velocidad explosiva; el ataque causa daño contundente.",{alcance:9,dano:"bludgeoning",manual:"La Activity resuelve el ataque; el DM confirma una trayectoria libre y adjudica el desplazamiento de hasta 9 m antes del impacto. No teletransporta ni atraviesa criaturas o muros.",limite:"No atraviesa muros ni sustituye movimiento libre; se resuelve como un único ataque.",acceso:{herencia:"Velocidad (Swift Release)",hito:"implante-quimera"}}),
  h("kg-taifuton-vortice","Vórtice de tifón","Typhoon Release",3,"control","Un torbellino encierra a una criatura a 18 m; salvación de FUE o queda Derribada y es empujada 3 m.",{alcance:18,salv:"str",estados:["prone"],nat:"viento",manual:"La Activity resuelve la salvación y aplica Derribado; el DM desplaza manualmente al objetivo 3 m si falla, verificando espacios libres, tamaño y obstáculos.",limite:"No absorbe proyectiles ni desplaza criaturas enormes. El DM verifica si hay espacio libre para el empuje."}),
  h("kg-taifuton-tormenta","Tormenta envolvente","Typhoon Release",6,"save","Una columna de viento ocupa un radio de 6 m; FUE reduce a la mitad el daño contundente.",{alcance:36,area:6,salv:"str",dano:"bludgeoning",mitad:true,nat:"viento",limite:"La técnica afecta a todos en el área y no crea control climático permanente."}),
  h("kg-yanaru-enlace","Enlace mental de los clones","Kekkei Genkai de Yanaru",2,"utility","Intercambias información mentalmente con tus propios clones de sombra: recibes la información que ellos reúnen y les transmites la tuya.",{duracion:60,conc:true,medio:"novela",fuente:"Naruto Retsuden: Naruto Uzumaki and the Spiral Destiny (2019).",limite:"Solo conecta clones creados por ti. No lee la mente de terceros, no permite coordinar clones ajenos y no concede acciones adicionales ni información que el original o sus clones no hayan obtenido."}),
  m("kg-jogan-rastro","Rastro de la ruptura dimensional","Jōgan",5,"utility","Sigues el rastro residual de una brecha dimensional que haya estado abierta recientemente.",{alcance:36,duracion:60,conc:true,acceso:{ojo:{id:"jogan",etapa:2}},limite:"Solo rastrea un portal o alteración reciente y detectable; no abre portales ni localiza cualquier persona a distancia."}),
  m("kg-kokugan-daikokuten","Daikokuten · depósito temporal","Kokugan",8,"utility","Almacenas o recuperas objetos no vivos previamente reducidos desde un espacio inaccesible al tiempo ordinario.",{t:"A",duracion:0,acceso:{ojo:{id:"kokugan",etapa:2},hito:"kokugan-daikokuten"},limite:"No almacena criaturas vivas ni detiene el tiempo de una criatura. El DM controla el número de objetos y el espacio disponible."}),
  m("kg-senrigan-pasado","Memoria de lo ocurrido","Senrigan",7,"utility","Observas un suceso pasado relacionado con un lugar o una persona cuya firma conozcas.",{t:"1 min",duracion:60,conc:true,acceso:{ojo:{id:"senrigan",etapa:2},hito:"senrigan-vision-pasada"},limite:"La visión no altera el pasado y puede ser incompleta; el DM decide qué recuerdos o escenas son legibles."}),
  m("kg-tensigan-orbe","Orbes de la búsqueda","Tenseigan",7,"buff","Un conjunto de orbes de energía te rodea y puede protegerte mientras mantengas la concentración.",{duracion:60,conc:true,acceso:{ojo:{id:"ikkra",etapa:4},hito:"tensigan-despertar"},cambios:[["system.attributes.ac.bonus",2,"2"]],grupoModo:"orbes-tensigan",limite:"Los orbes no añaden ataques ni reacciones automáticas; su uso ofensivo se resuelve mediante técnicas aprendidas."}),
  m("kg-tensigan-capa","Manto de chakra celestial","Tenseigan",9,"buff","Una forma avanzada de chakra envuelve tu cuerpo y te permite volar a 18 m mientras dure el Despertar.",{duracion:60,conc:true,acceso:{ojo:{id:"ikkra",etapa:4},hito:"tensigan-despertar"},cambios:[["system.attributes.movement.fly",4,"18"]],grupoModo:"tensigan",limite:"El vuelo termina al finalizar el efecto o perder Concentración. No concede otras técnicas ni una resurrección automática."}),
  h("kg-tota-jinton-prisma","Prisma del polvo","Dust Release · Jinton (塵遁)",9,"save","Compones Tierra, Viento y Fuego en un prisma de polvo que descompone una pequeña zona al impactar.",{alcance:36,area:3,formaArea:"cubo",salv:"dex",dano:"force",mitad:true,acceso:{tradicion:"jinton",hito:"jinton-maestro",naturalezas:["tierra","viento","fuego"]},limite:"Una única descarga de alto coste, 3 m de cubo y salvación de Destreza. No mata automáticamente, no desintegra objetos o criaturas sin resolver daño y salvación, no atraviesa barreras cerradas y no ignora inmunidades. El alcance y el volumen los controla el DM."}),
  h("kg-rinha-reflejo","Reflejo espiritual","Rinha Clan's Kekkei Genkai",5,"control","Absorbes una muestra de chakra de una persona y reproduces su apariencia y recuerdos relevantes para la escena.",{t:"A",alcance:1.5,salv:"con",self:true,duracion:86400,grupoModo:"reflejo-rinha",limite:"El objetivo puede resistirse con CON. Solo registra un objetivo por uso. Copia apariencia y recuerdos que el DM determine accesibles; no copia nivel, atributos, habilidades, dotes, técnicas, equipo, permisos ni secretos no conocidos. El drenaje no genera Verbe ni permite superar la reserva máxima."}),
  h("kg-ryuzetsu-renacimiento","Reencarnación del dragón de vida","Ryūzetsu's Kekkei Genkai",11,"ritual","Transfieres tu propia fuerza vital a una criatura muerta para devolverla a la vida y restaurar su cuerpo.",{t:"8 h",alcance:1.5,soloDM:true,ritual:true,acceso:{herencia:"Kekkei Genkai de Ryūzetsu",hito:"ryuzetsu-sacrificio"},limite:"El precio es la vida del usuario original y no puede pagarlo una réplica, un depósito, un aliado ni una reserva ajena. Requiere alma y cuerpo válidos y autorización del DM; no restaura a cualquiera ni revierte consecuencias de historia automáticamente."}),
  h("kg-bakuton-onda-suelo","Onda de mina terrestre","Explosion Release · Bakuton",3,"control","Golpeas el suelo y liberas una descarga explosiva que levanta tierra y escombros; las criaturas cercanas pueden perder el equilibrio.",{alcance:0,area:6,salv:"dex",estados:["prone"],anime:true,acceso:{herencia:"Detonación"},fuente:"Naruto Shippūden · Gari (aplicación adicional de anime).",manual:"El DM confirma que el objetivo toca el suelo dentro del área y desplaza los escombros. No atraviesa pisos, no derriba estructuras y no afecta a criaturas en vuelo.",limite:"La onda es una descarga de equilibrio, no una explosión letal automática. Las criaturas en vuelo o sobre una superficie aislada no caen por este efecto."}),
  h("kg-bakuton-palmas-defensa","Palmas de rechazo explosivo","Explosion Release · Bakuton",5,"buff","Concentras una detonación breve en las palmas para desviar un ataque a distancia o apartar una atadura antes de que te alcance.",{t:"R",disparador:"Cuando un ataque a distancia con arma te tenga como objetivo.",duracion:6,cambios:[["system.attributes.ac.bonus",2,"2"]],anime:true,acceso:{herencia:"Detonación"},fuente:"Naruto Shippūden · Gari (aplicación adicional de anime).",manual:"Se usa como una reacción defensiva contra un solo ataque de proyectil. El bono de CA representa la desviación; no devuelve automáticamente el proyectil ni destruye equipo protegido.",limite:"Una reacción, un ataque. No desvía conjuros, explosiones, áreas ni proyectiles que ya hayan impactado."}),
  h("kg-iburi-infiltracion","Infiltración del cuerpo de humo","Iburi Clan's Kekkei Genkai",8,"control","Te deshaces en humo y tratas de entrar por una abertura natural en el cuerpo de una criatura para interferir brevemente en sus movimientos.",{alcance:1.5,salv:"con",estados:["incapacitated"],duracion:6,anime:true,acceso:{herencia:"Humo vivo"},fuente:"Naruto Shippūden · arco del clan Iburi, episodio 352.",manual:"Requiere tener activa la forma de humo y una ruta física abierta. El objetivo realiza CON; si falla, queda Incapacitado hasta el final de su siguiente turno mientras el humo interfiere con su cuerpo. El usuario no elige movimientos suicidas ni acciones irreversibles. Si el huésped recibe daño, el usuario debe superar una prueba de Concentración o es expulsado; viento fuerte o sellos también lo expulsan.",limite:"No es posesión indefinida, no mata desde dentro y no permite controlar la ficha del objetivo. No atraviesa recipientes herméticos ni protecciones selladas."}),
  h("kg-kurama-escenario-ilusorio","Escenario del sueño pintado","Kurama Clan's Kekkei Genkai",4,"control","Proyectas un entorno ilusorio completo sobre la percepción de una criatura, como si la escena pintada se hubiera vuelto real para sus sentidos.",{alcance:18,salv:"wis",estados:["frightened"],duracion:6,anime:true,acceso:{herencia:"Sueño corpóreo"},fuente:"Naruto · arco de Yakumo Kurama, episodios 203–206.",manual:"El DM describe una imagen y un estímulo sensorial concreto. Una salvación de SAB resiste la ilusión; no crea objetos ni altera el escenario real. El daño físico ilusorio corresponde a la técnica superior Ilusión de peso real, no a esta preparación.",limite:"Una víctima y una escena breve. No obliga a caminar hacia peligros, no impone suicidio y no sustituye la técnica de daño psíquico de grado alto."}),
  h("kg-sakon-punos-conectados","Puños conectados del par","Sakon and Ukon's Kekkei Genkai",3,"attack","Mientras ambos comparten un cuerpo, Ukon manifiesta brazos desde las extremidades de Sakon y refuerza un único golpe coordinado.",{alcance:1.5,dano:"bludgeoning",acceso:{herencia:"Gemelos de la misma carne"},fuente:"Naruto, capítulos 200–205; Tō no Sho, p. 246.",manual:"Resuelve un solo ataque y una sola tirada de daño. Las extremidades adicionales no conceden ataques adicionales, agarrones gratuitos ni una acción separada para el gemelo.",limite:"Requiere que ambos hermanos estén presentes y fusionados. No multiplica la economía de acciones."}),
  h("kg-sakon-invasion-celular","Invasión celular del par","Sakon and Ukon's Kekkei Genkai",8,"control","Te descompones a escala celular para introducirte en el cuerpo de un adversario y dificultar que controle sus propios movimientos.",{alcance:1.5,salv:"con",estados:["restrained"],duracion:6,acceso:{herencia:"Gemelos de la misma carne"},fuente:"Naruto, capítulos 203–205; Tō no Sho, p. 209.",manual:"El objetivo supera CON para impedir la entrada. Si falla, queda Apresado durante un asalto. El daño que sufra el huésped también amenaza al invasor; el DM permite una salida si el anfitrión se hiere voluntariamente. No se aplica desintegración celular letal en una sola activación.",limite:"No causa muerte automática ni permite robar el cuerpo permanentemente. Requiere contacto, un cuerpo vivo y una tirada enfrentada/defensiva."}),
  h("kg-shakuton-oleada","Gran explosión de calor seco","Scorch Release · Shakuton",8,"save","Reúnes las esferas de calor en una sola masa ardiente que estalla sobre el terreno y amplía la zona abrasada.",{alcance:36,area:9,salv:"dex",dano:"fire",mitad:true,anime:true,familiaUso:"shakuton-orbes",acceso:{herencia:"Calor seco"},fuente:"Naruto Shippūden, episodio 285; Naruto, capítulo 522.",manual:"Necesita que las esferas de calor estén creadas. El DM marca una zona de 9 m y resuelve el daño de fuego. El agua puede disipar o reducir el calor, como se muestra en la obra.",limite:"La explosión no evapora automáticamente el agua de todos los blancos ni mata por deshidratación instantánea. Comparte uso con la formación de esferas; no se encadena varias veces en el mismo descanso largo."}),

  m("kg-jogan-flujo","Lectura del flujo interior","Jōgan",3,"utility","Abres el Jōgan para percibir durante un minuto los flujos de Verbe y las alteraciones visibles en una criatura o barrera cercana.",{t:"AA",alcance:18,duracion:60,conc:true,anime:true,acceso:{ojo:{id:"jogan",etapa:1}},fuente:"Boruto: Naruto Next Generations · anime; escenas de percepción del Jōgan.",medio:"anime",manual:"El DM describe flujos y alteraciones que estén dentro de la percepción del personaje. No revela todos los puntos vitales, no concede visión a través de cualquier barrera y no identifica automáticamente técnicas, recuerdos o intenciones.",limite:"Percepción cercana y durante un minuto. No abre portales, no predice el futuro y no sustituye la observación del Senrigan."}),
  h("kg-deiton-muddy-wall","Muro de agua lodosa","Mud Release · Deiton",5,"control","Transformas el suelo húmedo en una ola de lodo que cae sobre un objetivo y se adhiere a su cuerpo mientras se endurece.",{alcance:18,salv:"dex",estados:["restrained"],salvacionRepetida:"str",duracion:6,conc:false,medio:"novela",fuente:"Akatsuki Hiden: Evil Flowers in Full Bloom · Deiton: Deisuiheki.",manual:"Requiere que ambas manos toquen suelo natural susceptible de convertirse en lodo. Una criatura realiza DES; si falla, queda Apresada hasta el final de su siguiente turno. El DM comprueba el material, la trayectoria de la ola y los espacios afectados. No llena pulmones ni causa ahogamiento automático.",limite:"Un objetivo y una descarga breve. El lodo se endurece y ralentiza; el objetivo puede liberarse con una prueba de Fuerza (CD de la técnica) o ayuda externa. No se forma sobre piedra sellada, metal ni suelo suspendido."}),
  h("kg-deiton-mud-doll","Muñeco de lodo","Mud Release · Deiton",7,"summon","Moldeas una figura humanoide de barro que recibe órdenes breves y puede sujetar a un adversario mientras compartes su control.",{t:"A",alcance:18,duracion:60,conc:true,cantidad:1,perfil:"apoyo",medio:"novela",fuente:"Akatsuki Hiden: Evil Flowers in Full Bloom · Deiton: Doro Ningyō.",manual:"El DM representa un solo muñeco de lodo con el perfil de apoyo genérico; no se crea un actor o token automático. Puedes dirigirlo con tu acción adicional y comparte una única acción ofensiva con el usuario. Puede intentar sujetar a una criatura adyacente; el ahogamiento descrito en la novela no se automatiza y requiere resolución manual con defensas y consecuencias propias.",limite:"Una sola manifestación activa. El muñeco puede recomponerse de daños ordinarios según criterio del DM, pero no es inmortal: una fuente de calor, sellado o daño suficiente puede destruirlo. No concede turnos ni acciones independientes."}),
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

export const HERENCIAS_CLAN_COMPLEMENTARIAS = Object.freeze([
  {id:"uzumaki",nombre:"Vitalidad de la Espiral",clan:"Clan Uzumaki",tipo:"herencia complementaria seleccionable; no está clasificada como Kekkei Genkai formal",medio:"manga/anime",
   facultades:"Fuerza vital extraordinaria, resistencia y longevidad. Desde nivel 7, si el DM confirma el despertar excepcional, puede aprenderse Cadenas de la Espiral; desde nivel 11 puede aprenderse Pulso de la Espiral (2d8 PG propios, una vez por Descanso Largo); y desde nivel 18, la Prisión de la Espiral Adamantina como dominio avanzado. Cada técnica exige su hito y enseñanza Hiden correspondiente; ninguna se concede gratis.",
   singularidades:"Las cadenas adamantinas son una manifestación excepcional, no común. Cadenas de la Espiral y Prisión Adamantina exigen hito individual cadenas-uzumaki-despertar y enseñanza Hiden. La mordida curativa es una capacidad particular de Karin y no se comparte.",
   separacion:"El linaje es mortal y complementario: Maethra actúa como patrona cultural, no antepasada divina. Las fórmulas de sellado son Hiden; Pulso no concede regeneración pasiva, curación a terceros ni PG máximos.",
   progresion:[
     {nivel:1,grado:0,nombre:"Fuerza vital heredada",tipo:"rasgo",via:"herencia",acceso:{herencia:"Vitalidad de la Espiral"},detalle:"Rasgo de ficción; no concede PG máximos, inmunidad ni curación automática."},
     {nivel:7,grado:4,nombre:"Cadenas de la Espiral",tecnica:"sello-clan-uzumaki-cadenas",via:"hiden",hito:"cadenas-uzumaki-despertar",acceso:{herencia:"Vitalidad de la Espiral",tradicion:"uzumaki-fuinjutsu",hitoAprendizaje:"cadenas-uzumaki-despertar"},detalle:"Manifestación excepcional: exige ascendencia, enseñanza de fūinjutsu y despertar individual concedido por el DM."},
     {nivel:11,grado:6,nombre:"Recuperación consciente",tecnica:"sangre-uzumaki-pulso-vital",via:"herencia",hito:"vitalidad-uzumaki-despertar",acceso:{herencia:"Vitalidad de la Espiral",hitoAprendizaje:"vitalidad-uzumaki-despertar"},detalle:"Autocuración propia; se aprende aparte, no se concede gratis por elegir el linaje."},
     {nivel:18,grado:9,nombre:"Prisión de la Espiral Adamantina",tecnica:"sello-clan-uzumaki-cadenas-sello",via:"hiden",hito:"cadenas-uzumaki-despertar",acceso:{herencia:"Vitalidad de la Espiral",tradicion:"uzumaki-fuinjutsu",hitoAprendizaje:"cadenas-uzumaki-despertar"},detalle:"Dominio avanzado de las Cadenas; conserva el hito de despertar y la tradición de sellado, sin ser una técnica automática."}
   ],
   estado:"herencia complementaria seleccionable por el DM; el Pulso y las Cadenas conservan hitos individuales"},
  {id:"fluyente",nombre:"Cuerpo fluyente",clan:"Clan Hōzuki",tipo:"herencia complementaria corporal y tradición Hiden; fuera del conteo formal de Genkai",medio:"manga/anime",
   facultades:"Licuefacción e hidratación corporal; permite alterar partes o todo el cuerpo y habilita el aprendizaje de las técnicas de la Senda del Cuerpo Fluyente.",
   singularidades:"Necesita agua o hidratación disponible. El Raiton es una vulnerabilidad explícita; licuarse no concede intangibilidad universal, inmunidad a estados ni resistencia general a todo daño.",
   despertar:"El DM confirma la ascendencia Hōzuki. La herencia abre el acceso a las facultades marcadas con Cuerpo fluyente; no entrega técnicas gratis. Las artes acuáticas secretas exigen además la tradición Hiden hozukis-agua.",
   progresion:[
     {nivel:1,grado:0,nombre:"Cuerpo fluyente latente",tipo:"rasgo",via:"herencia",acceso:{herencia:"Cuerpo fluyente"},detalle:"La ascendencia habilita el aprendizaje de facultades Hōzuki; no concede intangibilidad ni una técnica comprada automáticamente."},
     {nivel:5,grado:3,nombre:"Bala del dedo de agua",tecnica:"sangre-fluyente-bala",via:"herencia",acceso:{herencia:"Cuerpo fluyente"},detalle:"Proyectil de agua a presión; requiere agua disponible y se aprende como técnica."},
     {nivel:5,grado:3,nombre:"Manguera de Presión",tecnica:"forma-clan-hozuki-chorro",via:"hiden",acceso:{herencia:"Cuerpo fluyente",tradicion:"hozukis-agua"},detalle:"Chorro de agua a presión. Además de la herencia exige la enseñanza Hiden acuática y agua disponible."},
     {nivel:7,grado:4,nombre:"Cuerpo de la corriente viva",tecnica:"sangre-fluyente-agua",via:"herencia",acceso:{herencia:"Cuerpo fluyente"},detalle:"Licuación corporal: resistencia a contundente y nado de 18 m; el rayo sigue siendo una vulnerabilidad."},
     {nivel:11,grado:6,nombre:"Manto de Agua Viva",tecnica:"cuerpo-clan-hozuki-manto",via:"hiden",acceso:{herencia:"Cuerpo fluyente",tradicion:"hozukis-agua"},detalle:"Manto parcial y breve de licuación, con nado de 12 m. Es una forma controlada distinta, no intangibilidad ni inmunidad general."},
     {nivel:13,grado:7,nombre:"Doble del vapor aceitoso",tecnica:"sangre-fluyente-vapor",via:"herencia",acceso:{herencia:"Cuerpo fluyente"},detalle:"Clon de agua y aceite: una explosión por turno, 5d6 de fuego en 3 m, DES mitad; enfriarlo impide la explosión siguiente."}
   ],
   separacion:"La Técnica de Hidratación y las facultades corporales se conservan como herencia complementaria Hōzuki, no como nueva Genkai formal. Manguera de Presión y Manto de Agua Viva son Hiden de clan; no se aprenden por sangre sin tradición.",
   estado:"herencia complementaria seleccionable por el DM; cinco técnicas enlazadas por grado/nivel, con la tradición Hiden separada."}
]);

export const HIDEN_CLAN = Object.freeze([
  {id:"nara",nombre:"Artes de sombra",clan:"Nara",tradicion:"sombra",medio:"manga/anime",nota:"Técnicas secretas transmitidas y enseñadas por el clan; no son un rasgo genético."},
  {id:"yamanaka",nombre:"Artes de transferencia mental",clan:"Yamanaka",tradicion:"mente",medio:"manga/anime",nota:"Proyección, transferencia y perturbación mental mediante enseñanza del clan."},
  {id:"akimichi",nombre:"Técnicas de expansión corporal",clan:"Akimichi",tradicion:"expansion",medio:"manga/anime",nota:"Conversión de calorías y técnicas corporales secretas; no es una Kekkei Genkai."},
  {id:"aburame",nombre:"Simbiosis con insectos",clan:"Aburame",tradicion:"enjambre",medio:"manga/anime",nota:"El vínculo con los insectos se establece mediante prácticas del clan, no por una Genkai elemental."},
  {id:"inuzuka",nombre:"Cooperación hombre-bestia",clan:"Inuzuka",tradicion:"colmillo",medio:"manga/anime",nota:"Entrenamiento, vínculo con ninken y técnicas coordinadas."},
  {id:"hyuga",nombre:"Técnicas avanzadas del Puño Suave",clan:"Hyūga",tradicion:"puño-suave",medio:"manga/anime",nota:"El estilo usa el Byakugan; técnicas avanzadas como Rotación Celestial y Sesenta y Cuatro Palmas se transmiten como Hiden del clan. El Byakugan ya está en Genkai y no se duplica."},
  {id:"uzumaki-fuinjutsu",nombre:"Artes de sellado de la Espiral",clan:"Uzumaki",tradicion:"uzumaki-fuinjutsu",medio:"manga/anime",nota:"Conocimientos de fūinjutsu conservados por el clan; se aprenden y transmiten, no se conceden por llevar sangre Uzumaki."},
  {id:"uzumaki-chains",nombre:"Cadenas de Sellado Adamantinas",clan:"Uzumaki",tradicion:"uzumaki-fuinjutsu",medio:"manga/anime",nota:"Hiden de Fūinjutsu de rango A. Kushina las manifestó; Karin mostró una manifestación incompleta. No se conceden automáticamente a todo Uzumaki ni deben tratarse como poder universal del clan."},
  {id:"hozuki-hydrification",nombre:"Técnica de Hidratación (Suika no Jutsu)",clan:"Hōzuki",tradicion:"hozukis-agua",medio:"manga/anime",nota:"Hiden corporal que licua partes o todo el cuerpo. Es la facultad complementaria ya registrada como Cuerpo fluyente; no es una Genkai formal adicional. Exige hidratación y es vulnerable al Raiton."},
  {id:"hozuki-agua",nombre:"Técnicas acuáticas secretas",clan:"Hōzuki",tradicion:"hozukis-agua",medio:"manga/anime",nota:"Incluye Water Gun Technique y técnicas derivadas que emplean la Técnica de Hidratación; se aprenden, no se heredan como una Genkai adicional."}
]);

export const SHINJUTSU = Object.freeze([
  {id:"karma",nombre:"Kāma",usuarios:"Ōtsutsuki; recipientes como Boruto y Kawaki",medio:"manga/anime",nota:"Sello de respaldo de datos y transferencia a un recipiente; no es una herencia familiar ordinaria."},
  {id:"sukunahikona",nombre:"Sukunahikona",usuarios:"Isshiki Ōtsutsuki · Kawaki",medio:"manga/anime",nota:"Reduce al usuario y objetos no vivos dentro de su campo de visión; no reduce a otras criaturas vivas."},
  {id:"daikokuten",nombre:"Daikokuten",usuarios:"Isshiki Ōtsutsuki · Kawaki mediante Kāma",medio:"manga/anime",nota:"Almacena y recupera personas u objetos en una dimensión donde el tiempo no transcurre."},
  {id:"omnipotencia",nombre:"Omnipotencia",usuarios:"Ōtsutsuki que alcanzan la divinidad · manifestación de Eida",medio:"manga/anime",nota:"Poder de alterar la realidad de acuerdo con deseos; la fascinación de Eida es una manifestación, no una Genkai independiente."},
  {id:"prescience-ten-directions",nombre:"Prescience / Diez Direcciones",usuarios:"Koji Kashin · Shibai Ōtsutsuki",medio:"manga Boruto",nota:"Prescience es el nombre de VIZ y Diez Direcciones aparece en otras traducciones; son nombres de una misma facultad de contemplar futuros posibles, no dos Shinjutsu."},
  {id:"senrigan",nombre:"Senrigan",usuarios:"Shibai Ōtsutsuki · Eida (manifestado tras la transferencia de ADN)",medio:"manga/anime Boruto",nota:"Clasificación cruzada: se conserva como ojo/Genkai en el registro ocular y como Shinjutsu. No crea otro linaje; el caso de Eida surge tras intervención con ADN de Shibai, no por una segunda herencia familiar."},
  {id:"claw-marks",nombre:"Marcas de Garras",usuarios:"Code · Árboles Divinos humanos",medio:"manga/anime Boruto",nota:"Marcas vinculadas a chakra y sangre que permiten desplazarse entre puntos marcados."},
  {id:"reflection",nombre:"Reflexión",usuarios:"Daemon",medio:"manga Boruto",nota:"Facultad derivada de células de Shibai; devuelve ataques y puede responder a intención hostil."}
]);

export const EXCLUSIONES_SHINJUTSU = Object.freeze([
  {id:"momoshiki-future-glimpses",nombre:"Visión fragmentaria del futuro",usuarios:"Momoshiki Ōtsutsuki",medio:"manga Boruto: Two Blue Vortex",nota:"No se cuenta como Shinjutsu: el sitio oficial la distingue de Prescience y señala que solo comparte parte de sus funciones."}
]);

export const PSEUDO_KEKKEI_TOTA = Object.freeze([
  {id:"lava-steel",nombre:"Combinación de Lava y Acero",etiqueta:"Pseudo-Kekkei Tōta",
   componentes:["Lava Release · Yōton","Steel Release · Kōton"],fuente:"Gaara Hiden: A Sandstorm Mirage",formal:false,
   nota:"La novela describe combinar dos Kekkei Genkai en un mismo ataque y denominar el resultado pseudo-Tōta. No crea una segunda Tōta formal ni una nueva línea de sangre."}
]);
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
  const legacyIds=[...new Set(KEKKEI_GENKAI.flatMap(x=>x.links??[]))].filter(id=>ids.has(id));
  const countLow=new Set(TECNICAS_KEKKEI.map(t=>t.id).filter(id=>{
    const t=D.tecnicas.find(x=>x.id===id);
    return t&&!t.retirada&&Number(t.g)<=1;
  })).size;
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
      tecnicas:[...(x.links??[])]
    })),
    herenciasComplementarias:HERENCIAS_CLAN_COMPLEMENTARIAS.map(x=>({...x})),
    pseudoTota:PSEUDO_KEKKEI_TOTA.map(x=>({...x,componentes:[...x.componentes]})),
    hiden:HIDEN_CLAN.map(x=>({...x})),
    shinjutsu:SHINJUTSU.map(x=>({...x})),
    shinjutsuNoContado:EXCLUSIONES_SHINJUTSU.map(x=>({...x})),
    totalShinjutsu:SHINJUTSU.length,
    totalHiden:HIDEN_CLAN.length,
    relacionadas:[{
      id:"fluyente",
      nombre:"Cuerpo fluyente",
      etiqueta:"Cuerpo fluyente (clan Hōzuki · hidratación corporal)",
      tipo:"rasgo hereditario relacionado, fuera del conteo formal de 32",
      nota:"Se conserva como herencia del addon; no se fuerza una clasificación formal como Kekkei Genkai."
    }],
    exclusiones:[
      {nombre:"Kekkei Mōra",ejemplos:KEKKEI_MORA_RELACIONADA.map(x=>x.canon),nota:"Categoría superior y distinta; no se suma a Genkai ni Tōta."},
      {nombre:"Hiden",ejemplos:["Sombras Nara","Expansión Akimichi","Insectos Aburame","Técnicas mentales Yamanaka","Cooperación Inuzuka","Puño Suave Hyūga","Fūinjutsu Uzumaki","Artes acuáticas Hōzuki","Cadenas de Sellado Adamantinas","Técnica de Hidratación Hōzuki","Arcilla explosiva de Deidara"],nota:"Artes secretas de clan; no conceden sangre genética por defecto."},
      {nombre:"Etapas oculares",ejemplos:["Mangekyō Sharingan","Mangekyō Sharingan Eterno","Tenseigan"],nota:"Evoluciones de ojos preexistentes; no crean linajes duplicados."}
    ],
    mora:KEKKEI_MORA_RELACIONADA.map(x=>({...x})),
    tecnicas:TECNICAS_KEKKEI.length,
    tecnicasNuevas:TECNICAS_KEKKEI.length,
    tecnicasLegadas:legacyIds.length,
    tecnicasLegadasIds:legacyIds,
    tecnicasGradoBajo:countLow,
    totalGenkai:KEKKEI_GENKAI.length,
    totalLinajesGenkai:new Set(KEKKEI_GENKAI.filter(x=>!x.stageOnly).map(x=>x.lineageId).filter(Boolean)).size,
    totalEtapasOculares:KEKKEI_GENKAI.filter(x=>x.stageOnly).length,
    totalTota:KEKKEI_TOTA.length
  };
  return D.kekkeiNaruto;
}

export function registrarKekkeiNaruto(D) {
  registrarKekkeiGenkai(D);
  return sincronizarRegistroNaruto(D);
}


/**
 * Deriva los escalones de aprendizaje de cada Genkai no ocular desde sus técnicas enlazadas.
 * No concede técnicas ni hitos: solo publica niveles mínimos y requisitos ya existentes.
 * Las miradas y etapas oculares conservan su progresión especializada en D.miradas.
 */
export function registrarProgresionesGenkai(D) {
  if (!D || typeof D !== "object") throw new Error("Se necesita un catálogo para registrar progresiones Genkai.");
  D.linajes ??= [];
  D.herencias ??= [];
  D.kekkeiNaruto ??= {};
  const nivelPorGrado = new Map(RANGOS_KEKKEI_GRADOS.map(x => [Number(x.grado), Number(x.nivel)]));
  const entradas = KEKKEI_GENKAI.filter(x => x.lineageId && !x.eyeId && !x.stageOnly);
  const registros = [];

  for (const genkai of entradas) {
    const linaje = D.linajes.find(x => x.id === genkai.lineageId);
    if (!linaje) throw new Error(`La Genkai «${genkai.id}» no tiene linaje registrado: ${genkai.lineageId}.`);
    const ids = [...new Set(genkai.links ?? [])];
    if (!ids.length) throw new Error(`La Genkai «${genkai.id}» no tiene técnicas enlazadas para progresión.`);

    const pasos = ids.map((id, indice) => {
      const tecnica = D.tecnicas.find(x => x.id === id);
      if (!tecnica) throw new Error(`La Genkai «${genkai.id}» enlaza una técnica inexistente: ${id}.`);
      const meta = tecnica.item?.flags?.["ecos-frontera"]?.verbe;
      const grado = Number(tecnica.g ?? meta?.g);
      const nivelMinimo = nivelPorGrado.get(grado);
      if (!Number.isInteger(grado) || !Number.isInteger(nivelMinimo)) {
        throw new Error(`La técnica «${id}» tiene un grado sin nivel mínimo en la tabla Genkai: ${tecnica.g}.`);
      }
      const base = meta?.acceso ?? tecnica.acceso ?? {};
      const acceso = {
        ...base,
        ...(base.ojo ? { ojo: { ...base.ojo } } : {}),
        ...(Array.isArray(base.herencias) ? { herencias: [...base.herencias] } : {}),
        ...(Array.isArray(base.hitos) ? { hitos: [...base.hitos] } : {})
      };
      if (!acceso.herencia && !acceso.herencias?.length && genkai.herencia) acceso.herencia = genkai.herencia;
      return { orden: indice + 1, tecnica: id, nombre: tecnica.n, grado, nivelMinimo, acceso };
    }).sort((a, b) => a.nivelMinimo - b.nivelMinimo || a.grado - b.grado || a.orden - b.orden)
      .map((paso, indice) => ({ ...paso, orden: indice + 1 }));

    const progresion = {
      genkaiId: genkai.id, canon: genkai.canon, nombre: genkai.etiqueta,
      lineageId: genkai.lineageId, herencia: genkai.herencia ?? null,
      medio: genkai.medio, ...(genkai.obtencion ? { obtencion: { ...genkai.obtencion } } : {}),
      otorgaTecnicas: false,
      nota: "Cada escalón indica el nivel mínimo para aprender la técnica enlazada. No concede técnicas, hitos, implantes ni linaje automáticamente.",
      pasos
    };
    linaje.progresionGenkai = progresion;
    const herencia = D.herencias.find(x => x.sangre === genkai.lineageId || x.kekkeiGenkai === genkai.canon);
    if (herencia) herencia.progresionGenkai = progresion;
    const registro = D.kekkeiNaruto.genkai?.find(x => x.id === genkai.id);
    if (registro) registro.progresionGenkai = progresion;
    registros.push(progresion);
  }

  D.kekkeiNaruto.progresionLinajesGenkai = registros;
  D.kekkeiNaruto.totalProgresionesGenkai = registros.length;
  D.kekkeiNaruto.progresionesGenkaiOcularesExcluidas = KEKKEI_GENKAI.filter(x => x.eyeId || x.stageOnly).map(x => x.id);
  return registros;
}



export function vincularTecnicasKekkei(D) {
  const result = vincularKekkeiTecnicas(D);
  // Cada hito de uso o de aprendizaje queda registrado en el compendio del DM.
  // Registrar su definición no concede el hito al personaje: el DM sigue otorgándolo.
  D.hitosShinobi ??= [];
  const conocidos = new Set(D.hitosShinobi.map(x => x.id));
  for (const t of D.tecnicas ?? []) {
    const acceso = t.item?.flags?.["ecos-frontera"]?.verbe?.acceso ?? t.acceso ?? {};
    for (const id of [acceso.hito, acceso.hitoAprendizaje, ...(acceso.hitos ?? [])].filter(x => typeof x === "string" && x.trim())) {
      if (conocidos.has(id)) continue;
      D.hitosShinobi.push({id,nombre:id.replaceAll("-"," "),abreSangre:false,referenciadoPor:t.id});
      conocidos.add(id);
    }
  }
  sincronizarRegistroNaruto(D);
  return result;
}
