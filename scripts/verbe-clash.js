/** ¿Está activa la regla «Sello no choca»? Por defecto sí; el DM la apaga en los ajustes. */
export function sinChoqueActivo(){try{return globalThis.game?.settings?.get?.('ecos-frontera','selloSinChoque')!==false;}catch{return true;}}
import { metaConReglaIrrefutable } from "./verbe-irrefutable.js";
/** Condiciones hostiles que convierten una salvación sin daño en una manifestación ofensiva de control. */
const ESTADOS_CONTROL_HOSTIL = new Set([
  'blinded','charmed','deafened','frightened','grappled','incapacitated',
  'paralyzed','petrified','poisoned','prone','restrained','stunned','unconscious'
]);
const CONTROL_HOSTIL_MANUAL = new Set(['velo-cuervos-sonados']);
function valoresEstado(efecto) {
  const raw = efecto?.statuses;
  if (raw instanceof Set) return [...raw];
  if (Array.isArray(raw)) return raw;
  return raw ? [raw] : [];
}
export function actividadControlHostil(item, actividad) {
  if (actividad?.type !== 'save') return false;
  const metaItem = item?.getFlag?.('ecos-frontera','verbe') ?? item?.flags?.['ecos-frontera']?.verbe;
  const partes = actividad.damage?.parts ?? [];
  const danoOfensivo = partes.some(p => !Array.from(p.types ?? []).includes('healing'));
  if (partes.length && !danoOfensivo) return false;
  if (metaItem?.aplicarUsuario) return false;
  if (metaItem?.controlHostil === true || CONTROL_HOSTIL_MANUAL.has(metaItem?.id)) return true;
  const refs = actividad.effects?.values ? [...actividad.effects.values()]
    : Array.isArray(actividad.effects) ? actividad.effects : Object.values(actividad.effects ?? {});
  if (!refs.length) return false;
  const efectos = item?.effects?.values ? [...item.effects.values()]
    : Array.isArray(item?.effects) ? item.effects : Object.values(item?.effects ?? {});
  return refs.some(ref => {
    const id = typeof ref === 'string' ? ref : (ref?._id ?? ref?.id);
    if (!id) return false;
    const efecto = efectos.find(e => (e?._id ?? e?.id) === id);
    if (!efecto) return false;
    const meta = efecto.getFlag?.('ecos-frontera','verbe') ?? efecto.flags?.['ecos-frontera']?.verbe;
    if (meta?.aplicarUsuario) return false;
    return valoresEstado(efecto).some(st => ESTADOS_CONTROL_HOSTIL.has(String(st)));
  });
}
/** Una técnica enfrentada necesita una manifestación ofensiva, no basta marcar un token. */
export function tecnicaChocable(item, actividad = null, modo = 'ambos') {
  const m = metaConReglaIrrefutable(item?.getFlag?.('ecos-frontera','verbe') ?? item?.flags?.['ecos-frontera']?.verbe ?? {});
  if(!m?.id || m.ritual || m.dividirVerbe || m.irrefutable) return false;
  // 3.67: Sello no choca. 3.92.61: el modo distingue el ataque que puede recibir choque
  // de la técnica que puede elegirse como contratécnica; las ramas pueden declarar una sola dirección.
  if(m.sinChoque && sinChoqueActivo()) return false;
  if(['contratécnica','contratecnica'].includes(modo) && m.noPuedeContratar) return false;
  if(['entrante','serChocada'].includes(modo) && m.noPuedeSerChocada) return false;
  if(!['action','bonus'].includes(item.system?.activation?.type))return false;
  const itemEffects = item.effects?.values ? [...item.effects.values()]
    : Array.isArray(item.effects) ? item.effects : Object.values(item.effects ?? {});
  if(itemEffects.some(e=>(e.getFlag?.('ecos-frontera','verbe')??e.flags?.['ecos-frontera']?.verbe)?.aplicarUsuario))return false;
  const acts=actividad?[actividad]:item.system?.activities?.values?[...item.system.activities.values()]:Object.values(item.system?.activities??{});
  return acts.some(a =>
    (['attack','save','damage'].includes(a.type) && a.damage?.parts?.some(p=>!Array.from(p.types??[]).includes('healing')))
    || actividadControlHostil(item,a)
  );
}
export const AYUDA_CHOQUE = 'No todas las técnicas ofensivas participan en un choque. Para que una amenaza abra esta ventana debe poder ser chocada; para elegir una contratécnica, esa técnica debe poder usarse para contrarrestar. La ficha distingue ambas posibilidades. Solo se consideran técnicas con coste de Verbe y con una actividad ofensiva o un control hostil válido. Las curaciones, utilidades, rituales y reacciones no son proyectiles. Las técnicas de Sello no chocan: ni interceptan ni se las intercepta. Algunas técnicas espaciales nacen directamente en el flanco, en la guardia o en el destino: pueden no tener trayectoria con la que encontrarse y por eso se excluyen de una o de ambas direcciones. Primero se ofrecen Sustitución y las defensas normales; si la amenaza sigue y puede ser chocada, se abre la ventana al defensor. Elige una contratécnica aprendida y su grado: paga su Verbe y conserva los límites de nivel, sangre, hitos y usos diarios. El choque gasta la reacción Verbe, no la reacción de D&D ni la acción normal, y no concede otro ataque: solo intercepta ese lanzamiento contra ti. El elemento favorable suma 2 grados; sin ventaja elemental deciden Control del Verbe más el grado. Un empate anula ambas. Si gana tu contratécnica, te protege de ese lanzamiento; si gana la atacante, resuelve su ataque o salvación normal. En un área cada defensor protege solo a sí mismo. Puedes recibir la técnica sin enfrentarla. Si una técnica no está habilitada en la dirección necesaria, el módulo no la ofrece ni inventa un contraataque. Con midi-qol se retiran los objetivos protegidos antes del daño; sin midi se detiene la continuación automática si todos están protegidos y la tarjeta informa los objetivos restantes para la resolución nativa.';
export const PASOS_CHOQUE=[
 ['Se dirige una técnica contra ti','Otro personaje con el Verbe despierto marca tu token y usa una técnica ofensiva de cualquier rama. Basta una marca en una dirección; no hace falta que ambos se marquen.'],
 ['Primero puedes defenderte','Se ofrecen Sustitución y las defensas disponibles. Conservan su coste, su reacción y sus condiciones. Si la defensa evita el ataque, ya no necesitas un choque contra él.'],
 ['Después eliges si enfrentas la técnica','Si la amenaza puede ser chocada y sigue activa, aparece la ventana de choque, aunque ya hayas gastado tu reacción de D&D. Solo se ofrecen técnicas marcadas como válidas para usarse como contratécnica, con coste de Verbe y grado permitido. Las técnicas de Sello, las Imparables y las que no tengan una trayectoria o manifestación que pueda encontrarse no se ofrecen. Puedes elegir «Recibir la técnica».'],
 ['Se paga y se compara la potencia','Tu contratécnica paga Verbe y sus usos limitados. El choque no gasta tu reacción ni tu acción normal. Si una naturaleza vence a la otra, la favorable suma 2 grados de potencia y gana el grado mayor (si empatan, Control del Verbe). Sin ventaja elemental (una patada contra un rayo, dos técnicas sin elemento), deciden los dados: cada uno tira Control del Verbe y suma el grado de su técnica. El DM puede haber elegido la regla clásica del ciclo elemental.'],
 ['Se resuelve ese lanzamiento','Una técnica Imparable no abre esta ventana: las defensas previas siguen funcionando, pero no puede detenerse con choque. Si gana tu contratécnica, te protege de ese lanzamiento. Si empatan también en Control, ambas se anulan contra ti. Si gana la atacante, sigue su ataque o salvación normal. En un área proteges solo a tu personaje. Ganar el choque no te da otro ataque.'],
 ['Lo que deja el choque (3.29)','Si los grados suman 3 o más, estalla en el punto del choque: 5 ft de radio por cada 3 grados (hasta 30 ft), daño del elemento que gana, mitad con salvación de DES. El lugar queda como «Terreno vivo» (brasas, charco, escombros, polvo o chispas) para «Aprovechar el terreno». Quien pierde por 3 o más se lleva el contragolpe (daño de fuerza y Desequilibrado); por 5 o más, la mano le revienta (Mano rota: sin Gestos hasta un Descanso Largo). Dos técnicas enormes empatadas rebotan en las dos manos.']
];
/**
 * 3.7 (tarea 3.1c): una reacción del catálogo sirve de defensa si su disparador es recibir un ataque, un golpe,
 * daño o una técnica contra ti. La lista de defensas se arma con esta etiqueta, no con una lista fija.
 */
/**
 * Clasifica el disparador de una reacción, no las palabras que aparecen en sus límites.
 * Se usa activation.condition cuando existe; si falta, solo se examina la primera oración
 * de la técnica para no confundir "no protege contra áreas" con una respuesta a un área.
 */
export function clasificarReaccionVerbe(t) {
  const sys = t?.item?.system;
  const m = t?.item?.flags?.['ecos-frontera']?.verbe ?? {};
  if (!sys || sys.activation?.type !== 'reaction' || m.ritual) {
    return { ataque: false, dano: false, area: false, tecnica: false, postSave: false, postEffect: false, observador: false, aliado: false, disparador: '' };
  }
  const declarados = [
    sys.activation?.condition, m.disparador, m.trigger, m.condicion, t.disparador
  ].filter(x => typeof x === 'string' && x.trim());
  const cuerpo = String(t.texto ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const primeraOracion = (cuerpo.split(/(?<=[.!?])\s+/)[0] ?? cuerpo).trim();
  const disparador = (declarados.join(' | ') || primeraOracion).slice(0, 700);
  const partes = disparador.split(/\s+(?:o|or)\s+(?=(?:cuando|antes|si|al|when|before|if)\b)/i);
  const ataque = partes.some(x => /(?:cuando|antes de|si|al|when|before|if).{0,120}(?:ataque|golpe|impacto|proyectil|te va a impactar|te va a alcanzar|te alcance|te golpee|te ataca|te tenga como objetivo|descarga visible te alcance|criatura que ves te ataca)/i.test(x));
  const disparadorDaño = x => /(?:cuando|antes de|si|al|when|before|if).{0,120}(?:recibes daño|sufres daño|recibir daño|una criatura que ves recibe daño|una criatura visible recibe daño|daño elemental visible.{0,60}(?:alcanzar|llegar|impactar)|daño de fuego)/i.test(x);
  const dano = partes.some(disparadorDaño);
  // Un daño que ocurre por "un ataque que te impacta" se resuelve en la ventana individual;
  // solo los disparadores de daño independientes de un ataque directo responden a una zona.
  const danoArea = partes.some(x => disparadorDaño(x) && !/(?:ataque|golpe|impacto|proyectil|te impacta|te alcanza con un ataque)/i.test(x));
  const area = partes.some(x => /(?:cuando|antes de|si|al|when|before|if).{0,120}(?:área|area|zona|plantilla|radio|explosión|explosion|onda)/i.test(x));
  const tecnica = partes.some(x => /(?:cuando|antes de|si|al|when|before|if).{0,140}(?:técnica.{0,80}(?:te alcanza|dirigida contra ti|vaya a impactarte|vaya a alcanzarte)|conjuro.{0,80}(?:te alcanza|dirigido contra ti|vaya a impactarte|vaya a alcanzarte)|te alcanza una técnica|una descarga visible te alcance)/i.test(x));
  const postSave = /(?:cuando|si|al|when|if).{0,120}(?:superas|superar|tienes éxito|tienes exito|pasas|succeed|succeeding|pass|passed).{0,90}salvaci[oó]n/i.test(disparador);
  const postEffect = /(?:cuando un efecto del velo te afecta|cuando el velo te afecta|al empezar tu turno si ya estás bajo uno)/i.test(disparador);
  const observador = /(?:cuando|antes de|si|al|when|before|if).{0,140}(?:ves a alguien|ves usar|alguien que sientes|una criatura que puedes ver|una criatura que ves|una criatura que sientes|un efecto que ves).{0,140}(?:usar|usa|utiliza|utilizar|tire|tira|roll|d20|técnica|conjuro)/i.test(disparador)
    || /antes de que una criatura que ves tire un d20/i.test(disparador);
  const aliado = /(?:aliado|criatura que ves|alguien a quien quieres|persona que quieres).{0,130}(?:caer a 0|caer a cero|morir|recibe daño|está a punto de morir|va a caer)|(?:caer a 0|caer a cero).{0,100}aliado/i.test(disparador)
    || /cuando el aliado marcado coopere/i.test(disparador);
  const danoRequerido = /daño de fuego/i.test(disparador) ? ['fire']
    : /contundente|cortante|perforante/i.test(disparador) ? ['bludgeoning','slashing','piercing']
    : /daño elemental/i.test(disparador) ? ['acid','cold','fire','lightning','thunder'] : [];
  return { ataque, dano, danoArea, area, tecnica, postSave, postEffect, observador, aliado, danoRequerido, disparador };
}

/**
 * Determina si una reacción es pertinente para la fase que se está resolviendo.
 * - individual: ataques dirigidos y daño entrante;
 * - area: daño/área, no guardias que explícitamente solo responden a ataques;
 * - postSave/postEffect/observador: fases separadas, nunca se muestran antes del ataque.
 */
export function reaccionDefensiva(t, { area = false, tecnica = false, fase = 'pre', tiposDano = [] } = {}) {
  const c = clasificarReaccionVerbe(t);
  if (fase === 'postSave') return tecnica && c.postSave && !(area && /a ti solo|solo a ti|objetivo único|objetivo unico/i.test(c.disparador));
  if (fase === 'postEffect') return tecnica && c.postEffect;
  if (fase === 'observador') return tecnica && c.observador;
  if (fase === 'aliado') return c.aliado;
  const tipos = new Set((tiposDano ?? []).map(x => String(x).toLowerCase()));
  const danoCompatible = !c.danoRequerido?.length
    || (tipos.size > 0 && c.danoRequerido.some(x => tipos.has(x)));
  // Reacciones cuyo sujeto es otra criatura (un aliado o alguien visible) no pertenecen al defensor.
  if (c.aliado) return false;
  if (area) return c.area || (c.danoArea && danoCompatible);
  return c.ataque || (c.dano && danoCompatible) || (tecnica && c.tecnica);
}

/**
 * Magia estándar en el choque (tareas 4.1b y 4.1c): un conjuro de D&D (no una técnica) choca con potencia igual al
 * nivel del espacio y con la naturaleza que le da su tipo de daño (o su escuela, si el daño no dice nada).
 */
export const DANO_A_NATURALEZA = { fire: 'fuego', cold: 'agua', lightning: 'rayo', thunder: 'viento', acid: 'tierra', bludgeoning: 'tierra', piercing: 'viento', slashing: 'viento' };
export const ESCUELA_A_NATURALEZA = { evo: 'fuego', con: 'tierra', trs: 'agua', abj: 'tierra', ill: null, enc: null, div: null, nec: null };
export function conjuroChocable(item, actividad = null) {
  if (!item || item.type !== 'spell' || item.flags?.['ecos-frontera']?.verbe?.id) return false;
  if (!['action', 'bonus'].includes(item.system?.activation?.type)) return false;
  const acts = actividad ? [actividad] : item.system?.activities?.values ? [...item.system.activities.values()] : Object.values(item.system?.activities ?? {});
  return acts.some(a => ['attack', 'save', 'damage'].includes(a.type) && a.damage?.parts?.some(p => !Array.from(p.types ?? []).includes('healing')));
}
export function naturalezaConjuro(item) {
  const acts = item?.system?.activities?.values ? [...item.system.activities.values()] : Object.values(item?.system?.activities ?? {});
  for (const a of acts) for (const p of a.damage?.parts ?? []) for (const t of Array.from(p.types ?? [])) if (DANO_A_NATURALEZA[t]) return DANO_A_NATURALEZA[t];
  return ESCUELA_A_NATURALEZA[item?.system?.school] ?? null;
}
