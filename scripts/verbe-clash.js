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
const DISPARA_DEFENSA = /(ataque|impact|golpe|te alcanc|alcance|recibes daño|recibir un golpe|descarga|contra ti|te va a)/i;
const DISPARA_AREA_DEFENSA = /(área|area|salvaci[oó]n|efecto de zona|zona|plantilla|radio|explosi[oó]n|onda|daño de área|daño en área|efecto que te alcanza|varios objetivos|cuando recibes daño|cuando sufres daño|al recibir daño|antes de recibir daño|daño que recibes)/i;
/**
 * Detecta reacciones del catálogo por su disparador, no por el nombre de la técnica.
 * En una zona solo se ofrecen las que describen una respuesta a salvación/área/daño de efecto;
 * una reacción diseñada para esquivar un ataque individual no aparece como defensa universal.
 */
export function reaccionDefensiva(t, { area = false } = {}) {
  const sys = t?.item?.system;
  if (!sys || sys.activation?.type !== 'reaction') return false;
  const m = t.item.flags?.['ecos-frontera']?.verbe ?? {};
  if (m.ritual) return false;
  const texto = [
    sys.activation?.condition, m.disparador, m.trigger, m.condicion,
    t.disparador, t.texto, t.automatizacion, sys.description?.value
  ].filter(Boolean).join(' ').slice(0, 1600);
  return area ? DISPARA_AREA_DEFENSA.test(texto) : DISPARA_DEFENSA.test(texto);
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
