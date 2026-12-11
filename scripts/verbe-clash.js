/** ¿Está activa la regla «Sello no choca»? Por defecto sí; el DM la apaga en los ajustes. */
export function sinChoqueActivo(){try{return globalThis.game?.settings?.get?.('ecos-frontera','selloSinChoque')!==false;}catch{return true;}}
import { metaConReglaIrrefutable } from "./verbe-irrefutable.js";

/**
 * Taijutsu / técnicas de Cuerpo solo se enfrentan entre sí.
 * La contratécnica de Cuerpo debe alcanzar al menos el grado usado por el ataque.
 * Las demás ramas (incluidos Ninjutsu y Genjutsu) conservan el choque ordinario.
 */
export function choqueCompatible(amenaza = {}, defensa = {}, gradoAmenaza = amenaza?.g, gradoDefensa = defensa?.g) {
  const ramaAtaque = amenaza?.rama ?? amenaza?.meta?.rama ?? null;
  const ramaDefensa = defensa?.rama ?? defensa?.meta?.rama ?? null;
  if (ramaAtaque === "cuerpo" || ramaDefensa === "cuerpo") {
    return ramaAtaque === "cuerpo" && ramaDefensa === "cuerpo"
      && Number.isFinite(Number(gradoAmenaza)) && Number.isFinite(Number(gradoDefensa))
      && Number(gradoDefensa) >= Number(gradoAmenaza);
  }
  return true;
}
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
export function tecnicaChocable(item, actividad = null) {
  const m = metaConReglaIrrefutable(item?.getFlag?.('ecos-frontera','verbe') ?? item?.flags?.['ecos-frontera']?.verbe ?? {});
  if(!m?.id || m.ritual || m.dividirVerbe || m.irrefutable) return false;
  // 3.67 (pedido del autor): los sellos no chocan, ni para interceptar ni para ser interceptados. Ajuste «selloSinChoque».
  if(m.sinChoque && sinChoqueActivo()) return false;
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
export const AYUDA_CHOQUE = 'Marca como objetivo el token de otra hoja con el Verbe despierto y usa una técnica ofensiva de cualquier rama. Solo chocan las técnicas que cuestan Verbe: una de coste 0 es demasiado débil para chocar y tampoco se puede chocar contra ella. Las técnicas de Sello no chocan: ni interceptan ni se las intercepta. Las técnicas de Cuerpo (Taijutsu) solo se enfrentan a otras de Cuerpo y la defensora debe usar un grado igual o superior; no pueden cruzarse con Ninjutsu ni Genjutsu. Basta una marca en una dirección; no hace falta que ambos se marquen. Primero se ofrecen Sustitución y las defensas de reacción disponibles. Si el ataque sigue, se abre automáticamente la ventana de choque al defensor, aunque ya haya gastado su reacción. Elige una técnica ofensiva aprendida y su grado: paga su Verbe y conserva los límites de nivel, sangre, hitos y usos diarios. El choque no gasta reacción ni tu acción normal y no concede otro ataque: intercepta ese lanzamiento contra ti. El elemento favorable suma 2 grados; vence la potencia mayor y, si empatan, se tira Control contra Control. En empate se anulan ambas. Si gana tu contratécnica, te protege de ese lanzamiento; si gana la atacante, resuelve su ataque o salvación normal. En un área cada defensor protege solo a sí mismo. Puedes recibir la técnica sin enfrentarla; sin una técnica válida no se inventa un contraataque. Las defensas mantienen sus requisitos y costes. Con midi-qol se retiran los objetivos protegidos antes del daño; sin midi se detiene la continuación automática si todos están protegidos y la tarjeta informa los objetivos restantes para la resolución nativa.';
export const PASOS_CHOQUE=[
 ['Se dirige una técnica contra ti','Otro personaje con el Verbe despierto marca tu token y usa una técnica ofensiva de cualquier rama. Basta una marca en una dirección; no hace falta que ambos se marquen.'],
 ['Primero puedes defenderte','Se ofrecen Sustitución y las defensas disponibles. Conservan su coste, su reacción y sus condiciones. Si la defensa evita el ataque, ya no necesitas un choque contra él.'],
 ['Después eliges si enfrentas la técnica','Si la amenaza sigue, aparece la ventana de choque, aunque ya haya gastado su reacción el defensor. Elige una técnica ofensiva que conozcas y el grado permitido, siempre que cueste Verbe: las de coste 0 no chocan, las de Sello tampoco, y las Imparables no pueden usarse como contratécnicas. Puedes elegir «Recibir la técnica». Sin una técnica válida no se inventa un contraataque.'],
 ['Se paga y se compara la potencia','Tu contratécnica paga Verbe y sus usos limitados. El choque no gasta tu reacción ni tu acción normal. Si una naturaleza vence a la otra, la favorable suma 2 grados de potencia y gana el grado mayor (si empatan, Control del Verbe). Sin ventaja elemental (una patada contra un rayo, dos técnicas sin elemento), deciden los dados: cada uno tira Control del Verbe y suma el grado de su técnica. El DM puede haber elegido la regla clásica del ciclo elemental.'],
 ['Se resuelve ese lanzamiento','Una técnica Imparable no abre esta ventana: las defensas previas siguen funcionando, pero no puede detenerse con choque. Si gana tu contratécnica, te protege de ese lanzamiento. Si empatan también en Control, ambas se anulan contra ti. Si gana la atacante, sigue su ataque o salvación normal. En un área proteges solo a tu personaje. Ganar el choque no te da otro ataque.'],
 ['Lo que deja el choque (3.29)','Si los grados suman 3 o más, estalla en el punto del choque: 5 ft de radio por cada 3 grados (hasta 30 ft), daño del elemento que gana, mitad con salvación de DES. El lugar queda como «Terreno vivo» (brasas, charco, escombros, polvo o chispas) para «Aprovechar el terreno». Quien pierde por 3 o más se lleva el contragolpe (daño de fuerza y Desequilibrado); por 5 o más, la mano le revienta (Mano rota: sin Gestos hasta un Descanso Largo). Dos técnicas enormes empatadas rebotan en las dos manos.']
];
/**
 * 3.7 (tarea 3.1c): una reacción del catálogo sirve de defensa si su disparador es recibir un ataque, un golpe,
 * daño o una técnica contra ti. La lista de defensas se arma con esta etiqueta, no con una lista fija.
 */
const DISPARA_DEFENSA = /(ataque|impact|golpe|te alcanc|alcance|recibes daño|recibir un golpe|descarga|contra ti|te va a)/i;
export function reaccionDefensiva(t) {
  const sys = t?.item?.system;
  if (!sys || sys.activation?.type !== 'reaction') return false;
  const m = t.item.flags?.['ecos-frontera']?.verbe ?? {};
  if (m.ritual) return false;
  return DISPARA_DEFENSA.test(`${sys.activation?.condition ?? ''} ${t.texto ?? ''}`.slice(0, 400));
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
