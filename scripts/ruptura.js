import { mismosCambios } from "./compat.js";
/**
 * 3.80.2 · La ruptura (pedido del autor). En la campaña, las criaturas de VD ½ o más tienen una defensa altísima de un tipo:
 *  - Coraza: CA muy alta. La baja la Brecha (−2 CA cada una, hasta 3).
 *  - Fortaleza: salvaciones muy altas. La baja la Grieta (−2 a sus salvaciones cada una, hasta 3).
 *  - Cuerpo sordo: resistencia a los golpes de armas (contundente, cortante y perforante). La anula Quebrado.
 * D&D es el cañón de golpe; el Verbe (y algunas acciones de cualquiera) ablandan: ponen Brecha, Grieta o Quebrado.
 * Quebrado (hasta el final del turno siguiente): la defensa de la criatura no cuenta y sus resistencias se ignoran.
 *
 * Técnicas pesadas: atraviesan cualquier defensa (su ataque no cuenta la Coraza; su salvación pedida no cuenta la
 * Fortaleza; su daño ignora resistencias), pero abren la guardia de quien las suelta: cada enemigo a 5 ft puede hacerle
 * un ataque de oportunidad, salvo que lleve un ojo abierto. Una Sustitución mejorada las esquiva igual.
 *
 * Lo puro (tablas, sugerencias, datos de efectos) se prueba sin Foundry; los ganchos corren en Foundry.
 */
import { sistema } from "./sistema/index.js";

const MOD = "ecos-frontera";
let fuenteDotesActivas = null;

/** Recibe desde la capa Verbe la lista filtrada por sangre, fuerza y prerrequisitos. */
export function configurarProveedorDotesActivas(proveedor) {
  fuenteDotesActivas = typeof proveedor === "function" ? proveedor : null;
}

/** Si Verbe ya está inicializado, jamás usa dotes hereditarias obsoletas del estado bruto. */
export function dotesDe(actor) {
  if (fuenteDotesActivas) {
    try {
      const activas = fuenteDotesActivas(actor);
      return Array.isArray(activas) ? activas : [];
    } catch (error) {
      console.error(`${MOD} | no se pudieron validar las dotes activas`, error);
      return [];
    }
  }
  return actor?.getFlag?.(MOD, "verbe")?.dotes ?? actor?.flags?.[MOD]?.verbe?.dotes ?? [];
}
export const BRECHA = "ecosBrecha", GRIETA = "ecosGrieta", QUEBRADO = "ecosQuebrado";
export const TOPE_RUPTURA = 3;
const S = "systems/dnd5e/icons/svg/";

/** Los estados de ruptura (se registran con los del Verbe y las técnicas los pueden imponer). */
export const ESTADOS_RUPTURA = {
  [BRECHA]: { name: "Brecha", img: `${S}statuses/bleeding.svg`,
    changes: [{ key: "system.attributes.ac.bonus", mode: 2, value: "-2" }],
    texto: "Su guardia cedió: −2 a la CA por cada Brecha, hasta 3 (−6). La Brecha básica se consume al recibir el siguiente daño; las dotes que la prolongan expresamente pueden mantenerla abierta." },
  [GRIETA]: { name: "Grieta", img: `${S}statuses/cursed.svg`, dura: 60,
    changes: [{ key: "system.bonuses.abilities.save", mode: 2, value: "-2" }],
    texto: "Le encontraron la grieta: −2 a todas sus salvaciones por cada Grieta, hasta 3 (−6). Dura 1 minuto. Si gasta su acción en recomponerse, se quita una." },
  [QUEBRADO]: { name: "Quebrado", img: `${S}statuses/exhaustion.svg`, dura: 6,
    texto: "Su defensa se rompió hasta el final de su próximo turno: no cuenta su Coraza ni su Fortaleza, y el daño que recibe ignora sus resistencias." }
};

/** Las defensas de la campaña. `n` sale de la tabla por VD. */
export const DEFENSAS = {
  coraza: { nombre: "Coraza", img: `${S}statuses/marked.svg`, quiebra: "Brecha",
    texto: "CA altísima: quitina, escamas, placas o una guardia de hierro. La Brecha (−2 CA cada una) la ablanda; Quebrado la anula un turno." },
  fortaleza: { nombre: "Fortaleza", img: "icons/svg/holy-shield.svg", quiebra: "Grieta",
    texto: "Salvaciones altísimas: un cuerpo o una voluntad que no ceden. La Grieta (−2 a sus salvaciones cada una) la ablanda; Quebrado la anula un turno." },
  piel: { nombre: "Cuerpo sordo", img: `${S}statuses/petrified.svg`, quiebra: "Quebrado",
    texto: "Resistencia a los golpes de armas (contundente, cortante y perforante). El Verbe con elemento entra entero; Quebrado le quita las resistencias un turno." }
};
export const TIPOS_DEFENSA = ["coraza", "fortaleza", "piel", "ninguna"];

/** Bono de Coraza y Fortaleza por tramo de VD: ½–4, 5–10, 11–16, 17 o más. Bajo ½ no hay defensa. */
export const TABLA_DEFENSA = [4, 5, 6, 7];
export function tramoVD(vd) {
  const v = Number(vd);
  if (!Number.isFinite(v) || v < 0.5) return -1;
  return v <= 4 ? 0 : v <= 10 ? 1 : v <= 16 ? 2 : 3;
}
export const bonoDefensa = (vd, tabla = TABLA_DEFENSA) => { const i = tramoVD(vd); return i < 0 ? 0 : Number(tabla[i]) || 0; };

/**
 * La defensa que le toca a una criatura si el DM no eligió otra. Pura.
 * @param {{tipo:string, vd:number, ca:number, calculo:string, armadura:string, deJugador:boolean}} c
 *   `calculo`: el cálculo de CA de dnd5e (natural, flat, default…); `armadura`: tipo de la armadura equipada (heavy, medium…).
 */
export function defensaSugerida({ tipo, vd, ca = 10, calculo = "", armadura = "", deJugador = false } = {}) {
  if (deJugador || tramoVD(vd) < 0) return null;
  const t = String(tipo ?? "").toLowerCase();
  if (["undead", "construct", "ooze"].includes(t)) return "piel";
  if (["beast", "monstrosity", "dragon"].includes(t)) return (["natural", "flat"].includes(calculo) && Number(ca) >= 13) || Number(ca) >= 15 ? "coraza" : "fortaleza";
  if (t === "humanoid") return ["heavy", "medium", "shield"].includes(armadura) || Number(ca) >= 15 ? "coraza" : "fortaleza";
  return "fortaleza";
}

/** El efecto activo de una defensa. Puro. */
export function efectoDefensa(tipo, n) {
  const d = DEFENSAS[tipo];
  if (!d) return null;
  const changes = tipo === "coraza" ? [{ key: "system.attributes.ac.bonus", mode: 2, value: `+${n}` }]
    : tipo === "fortaleza" ? [{ key: "system.bonuses.abilities.save", mode: 2, value: `+${n}` }]
    : ["bludgeoning", "piercing", "slashing"].map(v => ({ key: "system.traits.dr.value", mode: 2, value: v }));
  const nombre = tipo === "piel" ? d.nombre : `${d.nombre} +${n}`;
  return { name: nombre, img: d.img, transfer: false, disabled: true, changes, duration: {},
    description: `<p>${d.texto}</p><p>Activa o desactiva este efecto desde la pestaña Efectos. Su interruptor controla la mecánica real.</p>`,
    flags: { [MOD]: { defensa: { tipo, n, interruptorInicializado: true } } } };
}

/** Los tres Active Effects independientes que puede activar el DM en cada ficha PNJ. */
export const TIPOS_DEFENSA_AUTOMATICA = Object.keys(DEFENSAS);
export function efectosDefensaNPC(n) {
  return TIPOS_DEFENSA_AUTOMATICA.map(tipo => efectoDefensa(tipo, n)).filter(Boolean);
}

/** Cuántas de cada ruptura tiene y si una nueva cabe. Puro. */
export const cabeRuptura = (actuales, tope = TOPE_RUPTURA) => Number(actuales) < tope;

/** La página de reglas para todos: qué es ablandar y cómo se hace. Pura. */
export function guiaRupturaHTML() {
  return `<h1>Ablandar a las criaturas</h1>
<p>El daño y las maniobras de <b>D&amp;D</b> siguen siendo la base; el Verbe se suma, no reemplaza las reglas de clase. Todas las fichas de <b>PJ y PNJ</b> tienen tres defensas opcionales en la pestaña <b>Efectos</b>: <b>Coraza</b> (+4 a +7 CA), <b>Fortaleza</b> (+4 a +7 a las salvaciones) y <b>Cuerpo sordo</b> (resistencia a daño contundente, perforante y cortante). Los tres interruptores aparecen apagados y no conceden beneficios hasta que alguien con permiso de edición los active; ninguna ficha de jugador recibe una defensa activa automáticamente. Además, todas las fichas reciben el interruptor apagado «Brecha · imponer» para que el DM pueda imponer manualmente ese estado cuando el rol lo justifique.</p>
<h2>Las tres defensas</h2>
<ul><li><b>Coraza.</b> CA altísima: quitina, escamas, placas, una guardia de hierro. Cuesta acertarle.</li>
<li><b>Fortaleza.</b> Salvaciones altísimas: un cuerpo o una voluntad que no ceden. Resiste lo que pide salvación.</li>
<li><b>Cuerpo sordo.</b> Resiste los golpes de armas (contundente, cortante, perforante). El Verbe con elemento entra entero.</li></ul>
<p>No sabes de antemano cuál tiene ni cuánto: lo vas viendo (o lo descubres con <b>Evaluar al enemigo</b> y <b>Buscar la grieta</b>).</p>
<h2>Cómo se ablanda</h2>
<ul><li><b>Brecha</b>: −2 a su CA por cada Brecha, hasta 3 (−6). La versión básica dura <b>un solo impacto</b>: se elimina automáticamente cuando el actor recibe daño, incluso si el atacante tiene Ataque Extra. El primer impacto la consume antes del siguiente ataque. Solo una dote que diga expresamente que prolonga la Brecha (como <b>Huella abierta</b>) mantiene abierta la abertura; las demás dotes pueden modificar su penalización o añadir acumulaciones, pero no alargan su duración.</li>
<li><b>Grieta</b>: −2 a todas sus salvaciones. Hasta 3 (−6). Dura 1 minuto.</li>
<li><b>Quebrado</b>: hasta el final de su próximo turno, su defensa no cuenta y el daño ignora sus resistencias.</li></ul>
<p>La Brecha no pertenece en exclusiva al Verbe: puede surgir de una maniobra física de Fuerza, una apertura creada al romper una puerta, una guardia o una coraza, una técnica o una imposición manual del DM. La acción universal <b>Romper la guardia</b> (Fuerza, Atletismo) la aplica; <b>Buscar la grieta</b> (Inteligencia) aplica Grieta. Si la criatura gasta su acción en recomponerse, el DM puede retirar una acumulación; la Brecha básica, de todos modos, se consume al primer daño recibido.</p>
<h2>Sinergias: un estado más un golpe</h2>
<p>Lo que deja una técnica lo remata otra, o un arma. Sale solo al aplicar el daño:</p>
<ul>${SINERGIAS.map(x => `<li><b>${NOMBRE_ESTADO[x.si] ?? x.si}</b> + daño de ${x.con.map(c => TIPOS_ES[c] ?? c).join(" o ")}: ${x.texto}</li>`).join("")}</ul>
<h2>Técnicas pesadas</h2>
<p>Las grandes de un solo golpe (las esferas, la palma de las mil aves, el corte del relámpago, las cargadas que dañan…) <b>atraviesan cualquier defensa</b>. Pero al soltarlas abres tu guardia: cada enemigo a 5 ft puede hacerte un ataque de oportunidad, salvo que lleves un ojo abierto. Una Sustitución mejorada las esquiva igual.</p>
<h2>Cuando te toca defenderte</h2>
<p>Si alguien usa contra ti algo que pide salvación (una Presa, un Empujón, una técnica), te sale una ventana para elegir con qué te defiendes. Tiras y el módulo aplica lo que toque.</p>`;
}

const NOMBRE_ESTADO = { empapado: "Empapado", helado: "Helado", ardiendo: "Ardiendo", embarrado: "Embarrado", cargado: "Cargado", desequilibrado: "Desequilibrado" };
const TIPOS_ES = { lightning: "relámpago", bludgeoning: "contundente (un mazo, un puño)", thunder: "trueno", force: "fuerza", cold: "frío", fire: "fuego" };

/* ---------------- Foundry ---------------- */
const tieneEstado = (actor, id) => !!actor?.statuses?.has?.(id);
const esNPC = a => a?.type === "npc";
/** PJ y PNJ tienen los tres interruptores disponibles; todos nacen apagados. */
export const fichaPuedeTenerDefensas = actor => ["character", "npc"].includes(actor?.type);
/** Compatibilidad: indica si el actor es PNJ, sin incluir fichas de personaje. */
export const npcPuedeTenerDefensas = actor => esNPC(actor);
const vdDe = a => Number(a?.system?.details?.cr ?? NaN);
/** Los buffs se pueden activar en cualquier PNJ; el tramo mínimo conserva el valor base +4. */
export const bonoDefensaNPC = vd => Math.max(4, bonoDefensa(vd));
const datosCriatura = a => ({
  tipo: a.system?.details?.type?.value, vd: vdDe(a), ca: Number(a.system?.attributes?.ac?.value) || 10,
  calculo: a.system?.attributes?.ac?.calc ?? "", deJugador: !!a.hasPlayerOwner,
  armadura: a.items?.find?.(i => i.type === "equipment" && i.system?.equipped && ["heavy", "medium", "shield"].includes(i.system?.type?.value))?.system?.type?.value ?? ""
});
/** Los Active Effects de la hoja son la fuente de verdad: cada uno tiene su propio interruptor. */
export function defensasActivasDe(actor) {
  if (!actor || tieneEstado(actor, QUEBRADO)) return [];
  return [...(actor.effects ?? [])].map(ef => {
    const f = ef.getFlag?.(MOD, "defensa");
    return f && DEFENSAS[f.tipo] && !ef.disabled ? { tipo: f.tipo, n: Number(f.n) || 0 } : null;
  }).filter(Boolean);
}
/** Compatibilidad con consumidores antiguos que esperan una sola defensa. */
export function defensaDe(actor) { return defensasActivasDe(actor)[0] ?? null; }

/** Incluye actores enlazados y actores sintéticos de tokens no enlazados en escenas. */
function actoresDelMundo() {
  const actores = new Set(game.actors ?? []);
  for (const escena of game.scenes ?? []) for (const td of escena.tokens ?? []) {
    try { if (td.actor) actores.add(td.actor); } catch { /* token temporal o sin actor */ }
  }
  for (const token of canvas?.tokens?.placeables ?? []) if (token.actor) actores.add(token.actor);
  return [...actores];
}
async function quitarDefensasDeFicha(actor) {
  const ids = [...(actor.effects ?? [])].filter(e => e.getFlag?.(MOD, "defensa")).map(e => e.id);
  if (ids.length) await actor.deleteEmbeddedDocuments("ActiveEffect", ids);
  if (actor.getFlag?.(MOD, "defensa")) await actor.unsetFlag(MOD, "defensa");
}

/** Cola por ficha: evita duplicados al crear y migrar al mismo tiempo. */
const COLA_DEFENSA = new Map();
/** Se conserva para compatibilidad con sistemas externos. */
export const esAliado = a => !!a?.getFlag?.(MOD, "equipoVerbe") || (a?.prototypeToken?.disposition ?? -1) === (globalThis.CONST?.TOKEN_DISPOSITIONS?.FRIENDLY ?? 1);
export function sincronizarDefensa(actor) {
  if (!game.user.isGM || !actor) return Promise.resolve(false);
  const p = (COLA_DEFENSA.get(actor.uuid) ?? Promise.resolve()).catch(() => false).then(() => sincronizarDefensasInterno(actor));
  COLA_DEFENSA.set(actor.uuid, p);
  return p;
}
async function sincronizarDefensasInterno(actor) {
  if (!fichaPuedeTenerDefensas(actor)) { await quitarDefensasDeFicha(actor); return false; }
  let cambio = false;
  const porTipo = new Map(), duplicados = [];
  for (const ef of actor.effects ?? []) {
    const f = ef.getFlag?.(MOD, "defensa");
    if (!f || !DEFENSAS[f.tipo]) continue;
    if (porTipo.has(f.tipo)) duplicados.push(ef.id);
    else porTipo.set(f.tipo, ef);
  }
  if (duplicados.length) { await actor.deleteEmbeddedDocuments("ActiveEffect", duplicados); cambio = true; }
  const n = bonoDefensaNPC(vdDe(actor)), quebrado = tieneEstado(actor, QUEBRADO), nuevos = [];
  for (const tipo of TIPOS_DEFENSA_AUTOMATICA) {
    const ef = porTipo.get(tipo), actual = ef?.getFlag?.(MOD, "defensa");
    const datos = efectoDefensa(tipo, n);
    datos.disabled = ef ? (actual?.interruptorInicializado === true ? !!ef.disabled : true) : true;
    if (quebrado) datos.changes = [];
    if (!ef) { nuevos.push(datos); continue; }
    const igual = ef.name === datos.name && ef.img === datos.img && !!ef.disabled === datos.disabled
      && mismosCambios(ef.changes, datos.changes)
      && actual?.interruptorInicializado === true;
    if (!igual) {
      await ef.update({ name: datos.name, img: datos.img, changes: datos.changes, disabled: datos.disabled, description: datos.description, flags: datos.flags });
      cambio = true;
    }
  }
  if (nuevos.length) { await actor.createEmbeddedDocuments("ActiveEffect", nuevos); cambio = true; }
  return cambio;
}

/** Compatibilidad: cada ficha PJ/PNJ tiene los tres interruptores; solo se activa lo que se elija. */
export async function ponerDefensa(actor, tipo, n = null) {
  if (!game.user.isGM || !fichaPuedeTenerDefensas(actor) || !TIPOS_DEFENSA.includes(tipo)) return false;
  await sincronizarDefensa(actor);
  const efectos = [...(actor.effects ?? [])].filter(e => e.getFlag?.(MOD, "defensa"));
  const elegido = tipo === "ninguna" ? null : efectos.find(e => e.getFlag(MOD, "defensa")?.tipo === tipo);
  if (tipo !== "ninguna" && !elegido) return false;
  for (const ef of efectos) await ef.update({ disabled: tipo === "ninguna" || ef !== elegido });
  await actor.setFlag(MOD, "defensa", { tipo, n: tipo === "ninguna" ? 0 : (Number(n) || bonoDefensaNPC(vdDe(actor))), elegida: true });
  return true;
}

/** Migra todos los PJ y PNJ del mundo, incluidos actores sintéticos; los tres interruptores quedan apagados. */
export async function defensasAutomaticas() {
  if (!game.user.isGM) return 0;
  let n = 0;
  for (const actor of actoresDelMundo()) {
    if (!fichaPuedeTenerDefensas(actor)) {
      await quitarDefensasDeFicha(actor);
      continue;
    }
    if (await sincronizarDefensa(actor)) n++;
  }
  return n;
}

const ojoAbierto = actor => !!actor?.effects?.some?.(e => !e.disabled && e.getFlag?.(MOD, "verbe")?.ojo);
export const esPesada = item => !!(item?.getFlag?.(MOD, "verbe")?.pesada ?? item?.flags?.[MOD]?.verbe?.pesada);

/** Una técnica pesada no cuenta la Coraza del blanco: suma a su ataque lo que la Coraza le suma a la CA. */
function pesadaAtraviesaCoraza(config) {
  const act = config?.subject;
  if (!esPesada(act?.item)) return;
  const blancos = [...(game.user?.targets ?? [])];
  if (blancos.length !== 1) return;
  const d = defensasActivasDe(blancos[0].actor).find(x => x.tipo === "coraza");
  if (!d) return;
  for (const r of config.rolls ?? []) { r.parts ??= []; if (!r.parts.includes("@ecosPesada")) { r.parts.push("@ecosPesada"); r.data ??= {}; r.data.ecosPesada = d.n; } }
}

/** Dotes del atacante al tirar el ataque: ventaja con 2 Brechas, y con un ojo abierto no cuenta la Coraza. */
function dotesAlAtacar(config) {
  const act = config?.subject, atacante = act?.actor, blancos = [...(game.user?.targets ?? [])];
  if (!atacante || blancos.length !== 1) return;
  const d = new Set(dotesDe(atacante)), b = blancos[0].actor;
  if (d.has("paso-por-la-herida") && (b?.effects?.filter?.(e => e.statuses?.has?.(BRECHA)).length ?? 0) >= 2) {
    config.advantage = true;
    for (const r of config.rolls ?? []) (r.options ??= {}).advantage = true;
  }
  const cor = defensasActivasDe(b).find(x => x.tipo === "coraza");
  if (d.has("ver-la-grieta") && ojoAbierto(atacante) && cor && !esPesada(act.item) && !tieneEstado(b, QUEBRADO))
    for (const r of config.rolls ?? []) { r.parts ??= []; if (!r.parts.includes("@ecosVerGrieta")) { r.parts.push("@ecosVerGrieta"); r.data ??= {}; r.data.ecosVerGrieta = cor.n; } }
}
/** Daño extra de las dotes: Golpe al quiebre (contra Brecha, cuerpo a cuerpo) y Golpe en el vacío (contra Quebrado). Puro. */
export function danoExtraDotes({ dotes, estadosBlanco, cuerpoACuerpo, nivel }) {
  const d = new Set(dotes ?? []), e = new Set(estadosBlanco ?? []), n = Number(nivel) >= 11 ? 2 : 1, extra = [];
  if (d.has("golpe-al-quiebre") && cuerpoACuerpo && e.has(BRECHA)) extra.push({ formula: `${n}d6`, tipo: "bludgeoning" });
  if (d.has("golpe-en-el-vacio") && e.has(QUEBRADO)) extra.push({ formula: `${n}d8`, tipo: "force" });
  return extra;
}
function dotesAlDanar(config) {
  const act = config?.subject, atacante = act?.actor, blancos = [...(game.user?.targets ?? [])];
  if (!atacante || blancos.length !== 1 || act?.type !== "attack") return;
  const extra = danoExtraDotes({ dotes: dotesDe(atacante), estadosBlanco: [...(blancos[0].actor?.statuses ?? [])],
    cuerpoACuerpo: act.attack?.type?.value === "melee", nivel: atacante.system?.details?.level ?? atacante.system?.details?.cr ?? 1 });
  for (const x of extra) (config.rolls ??= []).push({ parts: [x.formula], data: {}, options: { type: x.tipo, types: [x.tipo] } });
}

async function avisoPesada(activity) {
  const actor = activity?.actor;
  if (!actor || !esPesada(activity.item)) return;
  const ojo = ojoAbierto(actor);
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), flags: { [MOD]: { pesada: true } },
    content: `<section class="ecos-pesada"><h3>Técnica pesada · ${foundry.utils.escapeHTML?.(activity.item.name) ?? activity.item.name}</h3>
      <p>Atraviesa cualquier defensa: no cuenta la Coraza ni la Fortaleza del blanco y su daño ignora resistencias.</p>
      <p>${ojo ? "<b>Lleva un ojo abierto:</b> ve venir el contragolpe y no abre su guardia." : "<b>Abre su guardia:</b> cada enemigo a 5 ft puede hacerle ahora un ataque de oportunidad (con su reacción)."} Una Sustitución mejorada puede esquivarla igual.</p></section>` });
}

/** Quebrado: la defensa no cuenta (su efecto queda apagado) y el daño ignora resistencias. */
function ignorarResistencias(actor, damages, options) {
  let ignorar = tieneEstado(actor, QUEBRADO);
  if (!ignorar) {
    const item = options?.originatingMessage?.getAssociatedItem?.();
    ignorar = esPesada(item);
  }
  if (!ignorar || options.ignore === true) return;
  options.ignore = { ...(options.ignore ?? {}), resistance: true };
}

/**
 * Sinergias (lógica de elementos): un estado que ya tiene el blanco más un daño que le cae encima lo ablanda. Así un
 * golpe de D&D (un mazazo) remata lo que preparó el Verbe (el hielo), y una técnica remata otra. Puro.
 * `si`: estado del blanco; `con`: tipos de daño de dnd5e; `pone`: ruptura; `ignora`: ese golpe ya ignora resistencias;
 * `gasta`: el estado de antes se consume.
 */
export const SINERGIAS = [
  { si: "empapado", con: ["lightning"], pone: QUEBRADO, ignora: true, gasta: true, texto: "La descarga corre por el agua y lo atraviesa entero: queda Quebrado." },
  { si: "helado", con: ["bludgeoning", "thunder", "force"], pone: QUEBRADO, ignora: true, gasta: true, texto: "El golpe parte el hielo y la coraza con él: queda Quebrado." },
  { si: "ardiendo", con: ["cold"], pone: BRECHA, gasta: true, texto: "Choque de calor y frío: la coraza se agrieta (Brecha) y se apaga el fuego." },
  { si: "embarrado", con: ["fire"], pone: BRECHA, gasta: true, texto: "El barro se cuece sobre su cuerpo y se resquebraja con él (Brecha)." },
  { si: "cargado", con: ["thunder"], pone: GRIETA, texto: "El trueno sacude un cuerpo ya tenso por el rayo (Grieta)." },
  { si: "desequilibrado", con: ["bludgeoning", "force"], pone: BRECHA, texto: "Lo golpean justo cuando pierde el pie: la guardia se abre (Brecha)." }
];
export function sinergiasDe(estados, tipos) {
  const e = new Set(estados ?? []), t = new Set(tipos ?? []);
  return SINERGIAS.filter(s => e.has(s.si) && s.con.some(c => t.has(c)));
}
/** El efecto activo de una ruptura (Brecha, Grieta o Quebrado). Puro. */
export function efectoRuptura(id, origen = null) {
  const c = ESTADOS_RUPTURA[id];
  if (!c) return null;
  const brecha = id === BRECHA;
  return { name: c.name, img: c.img, statuses: [id], changes: (c.changes ?? []).map(x => ({ ...x })), transfer: false, disabled: false,
    duration: brecha ? {} : { seconds: c.dura, rounds: Math.max(1, Math.round(c.dura / 6)) },
    description: `<p>${c.texto}</p>`, origin: origen ?? undefined,
    flags: { [MOD]: { verbe: { estado: id }, ...(brecha ? { brecha: { consumirEnImpacto: true, prolongada: false } } : {}) } } };
}

export function efectoBrechaManual() {
  return { name: "Brecha · imponer (1 impacto)", img: `${S}statuses/bleeding.svg`, statuses: [], changes: [], transfer: false, disabled: true, duration: {},
    description: "<p>Interruptor del DM. Al activarlo impone una Brecha básica (−2 CA) al actor; se desactiva de nuevo automáticamente. La Brecha se consume al recibir el siguiente daño, salvo que una dote la prolongue.</p>",
    flags: { [MOD]: { brechaPlantilla: true } } };
}

export function brechaSeProlonga(dotes = []) {
  return new Set(dotes ?? []).has("huella-abierta");
}

/**
 * Lo que suman las dotes de quien hace el daño (3.28). Puro.
 * @returns {{ids:string[], textos:string[]}} rupturas extra y por qué.
 */
export function extrasPorDotes({ dotes, estadosBlanco, sinergias, pesada, hayDano, naturaleza = null }) {
  const d = new Set(dotes ?? []), e = new Set(estadosBlanco ?? []), ids = [], textos = [];
  if (!hayDano) return { ids, textos };
  if (d.has("miedo-que-agrieta") && (e.has("frightened") || e.has("charmed"))) { ids.push(GRIETA); textos.push("Miedo que agrieta: el miedo abre una Grieta."); }
  if (d.has("sangre-que-hiende") && (sinergias ?? []).some(s => s.pone === QUEBRADO)) { ids.push(BRECHA, GRIETA); textos.push("Sangre que hiende: además, una Brecha y una Grieta."); }
  if (d.has("peso-del-huesped") && pesada) { ids.push(BRECHA, BRECHA); textos.push("Peso del huésped: la técnica pesada deja dos Brechas."); }
  // Marea que sube: exige que Empapado existiera antes del daño y que el ataque venga de una técnica de Agua.
  if (d.has("legado-thalos-1-1") && naturaleza === "agua" && e.has("empapado")) {
    ids.push(GRIETA);
    textos.push("Marea que sube: la técnica de Agua alcanza a un blanco ya Empapado y abre una Grieta.");
  }
  return { ids, textos };
}
/**
 * Clave del turno propio de un actor. «Una vez por turno» no se activa fuera de
 * combate ni durante el turno de otra criatura.
 */
export function claveTurnoPresion(combate, actorId) {
  const c = combate?.combatant;
  const idActor = c?.actor?.id ?? c?.actorId ?? null;
  if (!combate?.started || !c?.id || !actorId || idActor !== actorId) return null;
  if (!Number.isInteger(Number(combate.round)) || Number(combate.round) < 1) return null;
  return `${combate.id ?? "combate"}:${Number(combate.round)}:${c.id}`;
}

/** Requisitos estrictos de Presión; la misma clave no puede volver a gastarse. */
export function puedePresionThalos({ dotes = [], naturaleza = null, hayDano = false, turno = null, ultimoTurno = null } = {}) {
  return new Set(dotes ?? []).has("legado-thalos-2-2")
    && naturaleza === "agua"
    && !!hayDano
    && !!turno
    && turno !== ultimoTurno;
}

export async function aplicarPresionThalos(actor) {
  if (!actor?.isOwner) return false;
  await actor.toggleStatusEffect?.("desequilibrado", { active: true });
  return true;
}

const PRESION_TURNOS = new Map();

/** Reserva la activación para el primer impacto de Agua del actor en su turno. */
export function reservarPresionThalos({ actor, dotes = [], naturaleza = null, hayDano = false, turno = null } = {}) {
  const claveActor = actor?.uuid ?? actor?.id;
  if (!claveActor) return false;
  const ultimoPersistido = actor.getFlag?.(MOD, "presionThalosTurno")
    ?? actor.flags?.[MOD]?.presionThalosTurno
    ?? null;
  const ultimoLocal = PRESION_TURNOS.get(claveActor) ?? null;
  const yaUsada = ultimoPersistido === turno || ultimoLocal === turno;
  if (!puedePresionThalos({
    dotes,
    naturaleza,
    hayDano,
    turno,
    ultimoTurno: yaUsada ? turno : null
  })) return false;

  // Reserva sincrónica antes de solicitar la escritura a Foundry: evita dos objetivos en AoE.
  PRESION_TURNOS.set(claveActor, turno);
  if (actor.isOwner && typeof actor.setFlag === "function") {
    Promise.resolve(actor.setFlag(MOD, "presionThalosTurno", turno))
      .catch(err => console.warn(`${MOD} | no se pudo persistir el uso de Presión`, err));
  }
  return true;
}


const autorDe = options => { const m = options?.originatingMessage; return m?.getAssociatedActor?.() ?? (m?.speaker?.actor ? game.actors?.get(m.speaker.actor) : null); };

function prepararSinergias(actor, damages, options) {
  const tipos = (damages ?? []).filter(d => Number(d.value) > 0).map(d => d.type);
  const hay = sinergiasDe([...(actor?.statuses ?? [])], tipos);
  const autor = autorDe(options);
  const item = options?.originatingMessage?.getAssociatedItem?.();
  const meta = item?.getFlag?.(MOD, "verbe") ?? item?.flags?.[MOD]?.verbe ?? null;
  const naturaleza = meta?.id && meta.nat === "agua" ? "agua" : null;
  const dotes = autor ? dotesDe(autor) : [];
  const extra = autor ? extrasPorDotes({
    dotes,
    estadosBlanco: [...(actor?.statuses ?? [])],
    sinergias: hay,
    pesada: esPesada(item),
    hayDano: tipos.length > 0,
    naturaleza
  }) : { ids: [], textos: [] };

  let presion = false;
  if (autor && naturaleza === "agua" && tipos.length > 0) {
    const turno = claveTurnoPresion(game.combat, autor.id);
    presion = reservarPresionThalos({ actor: autor, dotes, naturaleza, hayDano: true, turno });
    if (presion) extra.textos.push("Presión: la técnica de Agua que impacta deja al objetivo Desequilibrado (una vez por turno).");
  }

  if (!hay.length && !extra.ids.length && !presion) return;
  options.ecosSinergias = hay.map(s => SINERGIAS.indexOf(s));
  options.ecosExtras = extra;
  if (presion) options.ecosThalosPresion = true;
  if (hay.some(s => s.ignora) && options.ignore !== true) options.ignore = { ...(options.ignore ?? {}), resistance: true };
}
async function aplicarSinergias(actor, options) {
  const idx = options?.ecosSinergias ?? [], extra = options?.ecosExtras ?? { ids: [], textos: [] };
  const presion = options?.ecosThalosPresion === true;
  if ((!idx.length && !extra.ids?.length && !presion) || !actor?.isOwner) return;
  const hay = idx.map(i => SINERGIAS[i]).filter(Boolean);
  const datos = [...hay.map(s => s.pone), ...(extra.ids ?? [])].map(id => efectoRuptura(id)).filter(Boolean);
  if (datos.length) await actor.createEmbeddedDocuments("ActiveEffect", datos);
  if (presion) await aplicarPresionThalos(actor);
  const gastar = actor.effects.filter(e => hay.some(s => s.gasta && e.statuses?.has?.(s.si))).map(e => e.id);
  if (gastar.length) await actor.deleteEmbeddedDocuments("ActiveEffect", gastar);
  const textos = [...hay.map(s => s.texto), ...(extra.textos ?? [])];
  await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), flags: { [MOD]: { sinergia: true } },
    content: `<section class="ecos-sinergia"><h3>${foundry.utils.escapeHTML?.(actor.name) ?? actor.name}</h3>${textos.map(t => `<p>${t}</p>`).join("")}</section>` });
}

/** Estados de naturaleza que, con «Elemento que muerde», ablandan: cuál ruptura dejan. */
export const MUERDE = { ardiendo: BRECHA, helado: BRECHA, embarrado: BRECHA, desequilibrado: BRECHA, empapado: GRIETA, cargado: GRIETA };
/**
 * Lo que cambia un efecto recién puesto según las dotes de quien lo puso (3.28). Puro.
 * @returns {{cambio:object|null, nuevos:string[]}} `cambio`: actualización del efecto; `nuevos`: rupturas que se suman.
 */
export function ajustePorDotes(statuses, dotes) {
  const s = new Set(statuses ?? []), d = new Set(dotes ?? []), nuevos = [];
  let cambio = null;
  if (s.has(BRECHA) && d.has("filo-que-abre")) cambio = { ...(cambio ?? {}), changes: [{ key: "system.attributes.ac.bonus", mode: 2, value: "-3" }] };
  if (s.has(GRIETA) && d.has("sello-de-la-grieta")) cambio = { ...(cambio ?? {}), changes: [{ key: "system.bonuses.abilities.save", mode: 2, value: "-3" }] };
  if ((s.has(BRECHA) || s.has(GRIETA)) && d.has("huella-abierta")) cambio = { ...(cambio ?? {}), duration: { seconds: 600, rounds: 100 } };
  if (s.has(BRECHA) && d.has("huella-abierta")) cambio = { ...(cambio ?? {}), "flags.ecos-frontera.brecha.prolongada": true, "flags.ecos-frontera.brecha.consumirEnImpacto": false };
  if (s.has(QUEBRADO) && d.has("latido-que-rompe")) cambio = { ...(cambio ?? {}), duration: { seconds: 12, rounds: 2 } };
  if (d.has("muerde-elemento")) for (const [st, r] of Object.entries(MUERDE)) if (s.has(st)) nuevos.push(r);
  if (d.has("mordida-que-rompe") && (s.has("prone") || s.has("grappled"))) nuevos.push(BRECHA);
  return { cambio, nuevos };
}
const autorEfecto = efecto => {
  try { const o = efecto?.origin ? fromUuidSync(efecto.origin) : null; return o instanceof Actor ? o : (o?.actor ?? o?.parent ?? null); } catch { return null; }
};

/** No más de 3 Brechas ni 3 Grietas: la cuarta no entra (se renueva la más vieja). Y las dotes de quien lo puso. */
/** Las dotes de «Ablandar y sinergias» (categoría ruptura del catálogo). */
export const DOTES_RUPTURA = new Set(["muerde-elemento", "golpe-al-quiebre", "filo-que-abre", "sello-de-la-grieta", "miedo-que-agrieta", "latido-que-rompe", "paso-por-la-herida",
  "huella-abierta", "mordida-que-rompe", "golpe-en-el-vacio", "sangre-que-hiende", "peso-del-huesped", "cadena-de-ruptura", "rompeguardias", "ver-la-grieta"]);
async function topeAlCrear(efecto) {
  if (!game.user.isGM || game.users.activeGM?.isSelf === false) return;
  const actor = efecto.parent;
  if (!(actor instanceof Actor)) return;
  const autor = autorEfecto(efecto), dotes = autor && autor !== actor ? dotesDe(autor) : [];
  // Solo «Huella abierta» prolonga la Brecha básica; las demás dotes conservan su propio efecto.
  if (efecto.statuses?.has?.(BRECHA) && brechaSeProlonga(dotes))
    await efecto.update({ duration: { seconds: 600, rounds: 100 }, "flags.ecos-frontera.brecha.prolongada": true, "flags.ecos-frontera.brecha.consumirEnImpacto": false });
  if (dotes.length) {
    const { cambio, nuevos } = ajustePorDotes([...(efecto.statuses ?? [])], dotes);
    if (cambio) await efecto.update(cambio);
    if (nuevos.length) await actor.createEmbeddedDocuments("ActiveEffect", nuevos.map(id => efectoRuptura(id, efecto.origin)));
  }
  for (const id of [BRECHA, GRIETA]) {
    if (!efecto.statuses?.has?.(id)) continue;
    const todas = actor.effects.filter(e => e.statuses?.has?.(id)).sort((a, b) => (a._stats?.createdTime ?? 0) - (b._stats?.createdTime ?? 0));
    if (todas.length > TOPE_RUPTURA) {
      const sobra = todas.slice(0, todas.length - TOPE_RUPTURA);
      await actor.deleteEmbeddedDocuments("ActiveEffect", sobra.map(e => e.id));
    }
  }
  if (dotes.includes("cadena-de-ruptura") && [BRECHA, GRIETA].some(id => efecto.statuses?.has?.(id) && actor.effects.filter(e => e.statuses?.has?.(id)).length === TOPE_RUPTURA) && !tieneEstado(actor, QUEBRADO))
    await actor.createEmbeddedDocuments("ActiveEffect", [efectoRuptura(QUEBRADO, efecto.origin)]);
  if (efecto.statuses?.has?.(QUEBRADO)) await sincronizarDefensa(actor);
}

if (globalThis.Hooks) {
  Hooks.once("ready", async () => {
    if (!game.user.isGM || game.users.activeGM?.isSelf === false) return;
    import("./acciones-comunes.js").then(m => m.paginaReglas("guiaRuptura", "16 · Ablandar: Coraza, Fortaleza, Brecha y Grieta", guiaRupturaHTML())).catch(err => console.error(`${MOD} | guía de ruptura`, err));
    try {
      // 3.81.0: la plantilla de Brecha manual queda disponible apagada en todos los PJ y PNJ existentes.
      const actores = new Set([...(game.actors ?? []), ...[...(game.scenes ?? [])].flatMap(sc => [...(sc.tokens ?? [])].map(t => t.actor).filter(Boolean))]);
      await Promise.all([...actores].filter(a => ["character", "npc"].includes(a.type)).map(asegurarPlantillaBrecha));
      const n = await defensasAutomaticas();
      if (n) ChatMessage.create({ whisper: game.users.filter(u => u.isGM).map(u => u.id), speaker: { alias: "Ecos" },
        content: `<p><b>Defensas de la campaña:</b> se añadieron o actualizaron los tres interruptores en ${n} ficha${n === 1 ? "" : "s"} PJ/PNJ. Están desactivados; activa solo los que correspondan desde Efectos.</p>` });
    } catch (err) { console.error(`${MOD} | defensas / Brecha`, err); }
  });
  async function asegurarPlantillaBrecha(actor) {
    if (!actor || !["character", "npc"].includes(actor.type)) return false;
    if ([...(actor.effects ?? [])].some(e => e.getFlag?.(MOD, "brechaPlantilla"))) return false;
    await actor.createEmbeddedDocuments("ActiveEffect", [efectoBrechaManual()]);
    return true;
  }
  const prepararActor = actor => {
    if (!game.user.isGM || game.users.activeGM?.isSelf === false || !actor) return;
    asegurarPlantillaBrecha(actor).catch(err => console.error(`${MOD} | plantilla Brecha`, err));
    const p = fichaPuedeTenerDefensas(actor) ? sincronizarDefensa(actor) : quitarDefensasDeFicha(actor);
    p.catch(err => console.error(`${MOD} | defensas`, err));
  };
  Hooks.on("createActor", prepararActor);
  // Los tokens no enlazados crean actores sintéticos y no siempre pasan por createActor.
  Hooks.on("createToken", tokenDoc => prepararActor(tokenDoc.actor));
  Hooks.on("updateToken", (tokenDoc, cambios) => {
    if (foundry.utils.hasProperty(cambios, "actorId") || foundry.utils.hasProperty(cambios, "actorLink")) prepararActor(tokenDoc.actor);
  });
  Hooks.on("updateActor", (actor, cambios) => {
    if (!game.user.isGM || game.users.activeGM?.isSelf === false) return;
    const propietario = foundry.utils.hasProperty(cambios, "ownership");
    const vd = foundry.utils.hasProperty(cambios, "system.details.cr");
    const tipo = foundry.utils.hasProperty(cambios, "type");
    const defensa = foundry.utils.hasProperty(cambios, `flags.${MOD}.defensa`) || foundry.utils.hasProperty(cambios, `flags.${MOD}.-=defensa`);
    if (propietario || vd || tipo || defensa) prepararActor(actor);
  });
  const PLANTILLAS_BRECHA_EN_CURSO = new Set();
  Hooks.on("preUpdateActiveEffect", (ef, cambios) => {
    if (ef.getFlag?.(MOD, "brechaPlantilla") && cambios.disabled === false && !game.user.isGM) {
      ui.notifications.warn("Solo el DM puede imponer Brecha con este interruptor.");
      return false;
    }
  });
  Hooks.on("updateActiveEffect", async (ef, cambios) => {
    if (!ef.getFlag?.(MOD, "brechaPlantilla") || cambios.disabled !== false || !game.user.isGM || !ef.parent) return;
    if (PLANTILLAS_BRECHA_EN_CURSO.has(ef.id)) return;
    PLANTILLAS_BRECHA_EN_CURSO.add(ef.id);
    try {
      await ef.parent.createEmbeddedDocuments("ActiveEffect", [efectoRuptura(BRECHA)]);
      await ef.update({ disabled: true });
    } catch (err) { console.error(`${MOD} | imponer Brecha`, err); }
    finally { PLANTILLAS_BRECHA_EN_CURSO.delete(ef.id); }
  });
  const BRECHAS_PENDIENTES_DANO = new Map();
  Hooks.on("dnd5e.preApplyDamage", (actor, amount) => {
    if (!(Number(amount) > 0) || !actor) return;
    const ids = [...(actor.effects ?? [])].filter(e => e.statuses?.has?.(BRECHA) && !e.getFlag?.(MOD, "brecha")?.prolongada).map(e => e.id);
    if (ids.length) {
      const cola = BRECHAS_PENDIENTES_DANO.get(actor.uuid) ?? [];
      cola.push(ids); BRECHAS_PENDIENTES_DANO.set(actor.uuid, cola);
    }
  });
  Hooks.on("dnd5e.applyDamage", (actor, amount) => {
    const cola = BRECHAS_PENDIENTES_DANO.get(actor?.uuid);
    if (!cola?.length) return;
    const ids = cola.shift();
    if (!cola.length) BRECHAS_PENDIENTES_DANO.delete(actor.uuid);
    if (Number(amount) > 0 && ids?.length) {
      const vigentes = ids.map(id => actor.effects?.get?.(id)).filter(Boolean);
      // Desactiva el modificador inmediatamente al cerrar el primer daño; el borrado persistente sigue en async.
      for (const efecto of vigentes) efecto.updateSource({ disabled: true });
      if (vigentes.length) actor.deleteEmbeddedDocuments("ActiveEffect", vigentes.map(e => e.id)).catch(err => console.error(`${MOD} | consumir Brecha`, err));
    }
  });
  Hooks.on("createActiveEffect", ef => { topeAlCrear(ef).catch(err => console.error(`${MOD} | ruptura`, err)); });
  Hooks.on("deleteActiveEffect", ef => {
    if (ef.statuses?.has?.(QUEBRADO) && ef.parent instanceof Actor && game.user.isGM && game.users.activeGM?.isSelf !== false) sincronizarDefensa(ef.parent).catch(() => {});
  });
  Hooks.on("dnd5e.preCalculateDamage", (actor, damages, options) => { try { prepararSinergias(actor, damages, options); ignorarResistencias(actor, damages, options); } catch (err) { console.error(`${MOD} | ruptura`, err); } });
  Hooks.on("dnd5e.preApplyDamage", (actor, amount, updates, options) => { aplicarSinergias(actor, options).catch(err => console.error(`${MOD} | sinergias`, err)); });
  sistema.gancho("antesDeAtacar", config => { try { pesadaAtraviesaCoraza(config); dotesAlAtacar(config); } catch (err) { console.error(`${MOD} | pesada`, err); } });
  sistema.gancho("antesDelDano", config => { try { dotesAlDanar(config); } catch (err) { console.error(`${MOD} | dotes de ruptura`, err); } });
  sistema.gancho("alUsar", activity => { avisoPesada(activity).catch(err => console.error(`${MOD} | pesada`, err)); });
}
