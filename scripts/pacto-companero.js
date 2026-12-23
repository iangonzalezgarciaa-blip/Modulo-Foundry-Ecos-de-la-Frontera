/**
 * Constructor puro de la ficha PNJ del compañero de Pacto.
 * El Actor es propiedad del mundo/DM; no copia equipo, recursos ni técnicas del invocador.
 */
export const ID_ACTIVIDAD_ATAQUE_PACTO = "f0b3ca7a2e4d1c89";
export const ID_TECNICA_ATAQUE_PACTO = "pacto-companero-ataque";

const VUELO = new Set(["cuervo","halcon","buho","abeja","mariposa","grulla","murcielago","libelula"]);
const NADAR = new Set(["almeja","tiburon","pulpo","carpa","cocodrilo","nutria","garza","tortuga","salamandra","castor"]);
const TREPAR = new Set(["serpiente","mono","arana","pantera","cabra","oso","leon","tigre"]);
const GRANDES = new Set(["oso","leon","tigre","pantera","tiburon","cocodrilo","rinoceronte","elefante","caballo"]);
const PEQUENOS = new Set(["comadreja","salamandra","arana","abeja","mariposa","murcielago","escorpion","hormiga","libelula"]);
const CORTANTES = new Set(["lobo","zorro","cuervo","halcon","buho","mantis","leon","tigre","pantera","oso","gato","arana"]);
const CONTUNDENTES = new Set(["mono","tortuga","castor","topo","rinoceronte","elefante","cabra","caballo","hormiga"]);
export function tipoDanoNatural(animalId) {
  const id=String(animalId??"");
  if(CORTANTES.has(id))return "slashing";
  if(CONTUNDENTES.has(id))return "bludgeoning";
  return "piercing";
}

export function movimientoCompanero(animalId) {
  const id=String(animalId??"");
  const movimiento={walk:30,units:"ft"};
  if(VUELO.has(id)){movimiento.walk=10;movimiento.fly=50;}
  else if(NADAR.has(id)){movimiento.walk=20;movimiento.swim=40;}
  else if(TREPAR.has(id))movimiento.climb=30;
  if(id==="tortuga"||id==="cocodrilo")movimiento.swim=30;
  return movimiento;
}
export function tamanoCompanero(animalId) {
  const id=String(animalId??"");
  if(GRANDES.has(id))return "lg";
  if(PEQUENOS.has(id))return "sm";
  return "med";
}
export function extensionTokenCompanero(animalId) {
  return tamanoCompanero(animalId)==="lg"?2:1;
}
export function conservarHeridasCompanero(pgActual, pgMaxAnterior, pgMaxNuevo) {
  const max=Math.max(1,Math.trunc(Number(pgMaxNuevo)||1));
  if(pgActual==null||!Number.isFinite(Number(pgActual)))return max;
  const actual=Math.max(0,Math.trunc(Number(pgActual)||0));
  if(actual===0)return 0;
  const viejo=Math.max(1,Math.trunc(Number(pgMaxAnterior)||max));
  const heridas=Math.max(0,viejo-actual);
  return Math.max(0,Math.min(max,max-heridas));
}
export function huellaFichaCompanero(animalId, perfil) {
  return JSON.stringify({
    animal:String(animalId??""),
    nivel:Number(perfil?.nivel)||1,
    pg:Number(perfil?.pg)||1,
    ca:Number(perfil?.ca)||10,
    ataque:Number(perfil?.ataque)||0,
    dano:String(perfil?.dano??""),
    competencia:Number(perfil?.competencia)||2,
    cd:Number(perfil?.cd)||10,
    salvaciones:Number(perfil?.salvaciones)||0,
    entrenamiento:perfil?.entrenamiento??{}
  });
}
const escapar = value => String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const FIN_BIOGRAFIA = "editar sus estadísticas.</p>";
const NOMBRE_PROPIO_DEL_MODULO = /^(Ninken Inuzuka|Compañero de Pacto) · /;

/** Al resincronizar la ficha no se pisa lo que el DM puso a mano: un nombre propio, el bando del token y las notas
 *  escritas debajo de la biografía generada. */
export function conservarEdicionesDM(datos, companion) {
  if (!companion || !datos) return datos;
  const nombre = String(companion.name ?? "");
  if (nombre && !NOMBRE_PROPIO_DEL_MODULO.test(nombre)) {
    datos.name = nombre;
    if (datos.prototypeToken) datos.prototypeToken.name = companion.prototypeToken?.name || nombre;
  }
  const bando = companion.prototypeToken?.disposition;
  if (datos.prototypeToken && Number.isFinite(bando)) datos.prototypeToken.disposition = bando;
  const bio = datos.system?.details?.biography;
  for (const campo of ["value", "public"]) {
    const antes = String(companion.system?.details?.biography?.[campo] ?? "");
    const corte = antes.indexOf(FIN_BIOGRAFIA);
    const notas = corte < 0 ? "" : antes.slice(corte + FIN_BIOGRAFIA.length).trim();
    if (bio && notas) bio[campo] = `${bio[campo]}\n${notas}`;
  }
  return datos;
}

export function datosFichaCompanero({
  animal, perfil, invocadorUuid, invocadorNombre, folderId=null,
  propietarios=[], img="icons/svg/mystery-man.svg", modulo="ecos-frontera",
  pgActual=null, pgMaxAnterior=null, tipoVinculo="pacto", vinculoId=null
}) {
  if(!animal?.id||!perfil||!invocadorUuid)throw new TypeError("Faltan el animal, el perfil o el Actor invocador.");
  const esNinken=tipoVinculo==="ninken";
  const nombre=esNinken?`Ninken Inuzuka · ${animal.nombre}`:`Compañero de Pacto · ${animal.nombre}`;
  const idVinculo=String(vinculoId??animal.id);
  const huella=huellaFichaCompanero(animal.id,perfil);
  const pgActualizado=conservarHeridasCompanero(pgActual,pgMaxAnterior,perfil.pg);
  const tamano=tamanoCompanero(animal.id),dimension=extensionTokenCompanero(animal.id);
  const especie=escapar(animal.nombre);
  const invocador=escapar(invocadorNombre);
  const bio=`<h2>${especie} · ${esNinken?"Ninken Inuzuka":"Compañero de Pacto"}</h2>
<p><b>${esNinken?"Compañero de clan":"Invocador vinculado"}:</b> ${invocador}</p>
<p><b>Etapa del vínculo:</b> ${escapar(perfil.nombre)} · nivel ${perfil.nivel}/20.</p>
<p><b>Perfil:</b> ${perfil.pg} PG · CA ${perfil.ca} · ataque +${perfil.ataque} · daño ${escapar(perfil.dano)} · salvaciones +${perfil.salvaciones} · CD ${perfil.cd}.</p>
<p><b>Movimiento:</b> ${escapar(animal.habitat??"adaptado a su especie")}.</p>
<p><b>Regla de combate:</b> comparte la iniciativa del invocador y dispone de una sola acción por ronda. No recibe turno, acción adicional, reacción ni multiataque independiente. No otorga experiencia ni botín por sí mismo.</p>
<p><b>Gestión:</b> la ficha y el token pertenecen al DM. El invocador puede consultar el compañero, pero no editar sus estadísticas.</p>`;
  const attackActivity={
    _id:ID_ACTIVIDAD_ATAQUE_PACTO,
    type:"attack",name:"Ataque natural",sort:0,
    activation:{override:true,type:"action",value:1,condition:"Una sola acción de compañero por ronda, en la iniciativa del invocador."},
    duration:{override:false},
    range:{override:true,units:"ft",value:5},
    target:{override:true,prompt:true,affects:{type:"creature",count:"1"},template:{}},
    effects:[],
    uses:{spent:0,recovery:[]},
    description:{chatFlavor:"Ataque natural del compañero de Pacto."},
    consumption:{targets:[],scaling:{allowed:false,max:""},spellSlot:false},
    attack:{ability:"str",bonus:String(perfil.ataque),critical:{threshold:20},flat:true,type:{value:"melee",classification:"unarmed"}},
    damage:{critical:{bonus:""},includeBase:false,parts:[{
      number:null,denomination:null,bonus:"",types:[tipoDanoNatural(animal.id)],
      custom:{enabled:true,formula:String(perfil.dano)},
      scaling:{mode:"",number:0,formula:""}
    }]}
  };
  const item={
    name:"Ataque natural",type:"feat",img:"icons/skills/melee/strike-sword-blood-red.webp",
    system:{
      description:{value:"<p>El compañero ejecuta una mordida, zarpazo, picotazo o golpe acorde a su especie.</p><p>Este ataque consume su única acción de compañero de la ronda.</p>",chat:""},
      identifier:ID_TECNICA_ATAQUE_PACTO,
      source:{custom:"Ecos de la frontera · Pacto animal"},
      activities:{[ID_ACTIVIDAD_ATAQUE_PACTO]:attackActivity},
      uses:{max:"",spent:0,recovery:[]}
    },
    flags:{[modulo]:{pactoAtaqueNatural:true}}
  };
  const ownership={default:0};
  for(const id of propietarios)if(id)ownership[String(id)]=2; // Observer: puede consultar, nunca editar.
  const movement=movimientoCompanero(animal.id);
  return {
    name:nombre,type:"npc",img,folder:folderId,
    ownership,
    prototypeToken:{
      name:nombre,actorLink:true,disposition:1,width:dimension,height:dimension,
      texture:{src:img},bar1:{attribute:"attributes.hp"},
      flags:{[modulo]:{pactoCompanero:{invocadorUuid,animalId:animal.id,vinculoId:idVinculo,tipoVinculo}}}
    },
    system:{
      abilities:Object.fromEntries(["str","dex","con","int","wis","cha"].map(key=>[key,{value:10,proficient:0,bonuses:{check:"",save:String(perfil.salvaciones)}}])),
      attributes:{
        ac:{calc:"flat",flat:perfil.ca,formula:""},
        hp:{value:pgActualizado,max:perfil.pg,temp:0,tempmax:0,dt:0,formula:String(perfil.pg)},
        movement,
        init:{ability:"",bonus:""},
        exhaustion:0,
        spellcasting:"",
        attunement:{max:0},
        concentration:{ability:"",bonuses:{save:""},limit:1}
      },
      bonuses:{abilities:{check:"",save:"",skill:""}},
      details:{
        type:{value:"beast",subtype:animal.nombre,swarm:"",custom:""},
        cr:0,alignment:"neutral",
        biography:{value:bio,public:bio},
        ideal:"Proteger el vínculo natural.",
        bond:`Vínculo de nacimiento con ${animal.nombre} y ${invocadorNombre}.`,
        flaw:"Su instinto y personalidad siguen siendo los de su especie.",
        habitat:{value:[],custom:String(animal.habitat??"")}
      },
      traits:{
        size:tamano,
        di:{value:[],custom:"",bypasses:[]},
        dr:{value:[],custom:"",bypasses:[]},
        dv:{value:[],custom:"",bypasses:[]},
        ci:{value:[],custom:""},
        languages:{value:[],custom:""}
      }
    },
    items:[item],effects:[],
    flags:{
      [modulo]:{
        equipoVerbe:true,
        noXP:true,
        pactoCompanero:{
          version:1,invocadorUuid,animalId:animal.id,vinculoId:idVinculo,tipoVinculo,
          nivel:perfil.nivel,huella,
          gestion:"dm",accionCompartida:true
        }
      }
    }
  };
}

/** Estado puro del presupuesto: una sola acción del compañero por combate/ronda. */
export function estadoAccionPacto(actual,{combate=null,ronda=0}={}) {
  if(!combate)return {combate:null,ronda:null,usada:false,registro:[]};
  if(actual?.combate===combate&&Number(actual.ronda)===Number(ronda))
    return {combate,ronda:Number(ronda)||0,usada:!!actual.usada,registro:[...(actual.registro??[])]};
  return {combate,ronda:Number(ronda)||0,usada:false,registro:[]};
}
export function consumirAccionPacto(actual,{combate,ronda,actorNombre=""}={}) {
  const e=estadoAccionPacto(actual,{combate,ronda});
  if(!combate||e.usada)return {ok:false,estado:e};
  return {ok:true,estado:{combate:e.combate,ronda:e.ronda,usada:true,registro:[...e.registro,String(actorNombre||"compañero").slice(0,100)].slice(-8)}};
}
