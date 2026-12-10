/**
 * Contador de PX en vivo del combate activo.
 * Solo toma combatientes de la iniciativa; no incorpora tokens que estén fuera.
 */
import { xpDe, bandoDeToken } from "./balance-encuentro.js";

const lista = value => Array.from(value?.contents ?? value ?? []);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);

function escenaDe(combat) {
  const id = combat?.scene?.id ?? combat?.sceneId ?? combat?.parent?.id;
  return globalThis.game?.scenes?.get?.(id)
    ?? lista(globalThis.game?.scenes).find(scene => scene.id === id)
    ?? globalThis.canvas?.scene
    ?? null;
}
function tokenDeCombatiente(combatant, combat) {
  const directo = combatant?.token?.document
    ?? combatant?.token
    ?? combatant?.object?.document
    ?? null;
  if (directo?.actor || directo?.actorId) return directo;
  const scene = escenaDe(combat);
  const id = combatant?.tokenId;
  return scene?.tokens?.get?.(id)
    ?? lista(scene?.tokens).find(token => token.id === id)
    ?? null;
}
function actorDeCombatiente(combatant, token) {
  return combatant?.actor
    ?? token?.actor
    ?? globalThis.game?.actors?.get?.(combatant?.actorId)
    ?? null;
}

export function calcularExperienciaCombate(combat) {
  if (!combat?.started) return {
    activo: false, ronda: 0, participantes: 0, hostiles: [],
    aliados: [], neutrales: [], xpTotal: 0, xpPorPersonaje: null, resto: 0
  };
  const participantes = new Set(), combatientes = [];
  for (const combatant of lista(combat.combatants)) {
    const token = tokenDeCombatiente(combatant, combat);
    const actor = actorDeCombatiente(combatant, token);
    if (!actor) continue;
    if (actor.type === "character" && actor.hasPlayerOwner) {
      participantes.add(actor.id ?? combatant.actorId ?? combatant.id);
      continue;
    }
    const referencia = token ?? {
      actor, disposition: combatant?.disposition ?? 0, flags: combatant?.flags
    };
    const bando = bandoDeToken(referencia);
    const vd = Number(actor.system?.details?.cr ?? 0) || 0;
    const xp = xpDe(vd);
    combatientes.push({
      id: combatant.id ?? token?.id ?? actor.id,
      nombre: token?.name ?? combatant.name ?? actor.name ?? "PNJ",
      bando, vd, xp, aporte: bando === "enemigo" ? xp : 0
    });
  }
  const hostiles = combatientes.filter(row => row.bando === "enemigo");
  const aliados = combatientes.filter(row => row.bando === "aliado");
  const neutrales = combatientes.filter(row => row.bando === "neutral");
  const xpTotal = hostiles.reduce((sum, row) => sum + row.aporte, 0);
  const n = participantes.size;
  return {
    activo: true, ronda: Number(combat.round) || 0, participantes: n,
    hostiles, aliados, neutrales, xpTotal,
    xpPorPersonaje: n ? Math.floor(xpTotal / n) : null,
    resto: n ? xpTotal % n : 0, totalCombatientes: combatientes.length
  };
}

export function htmlContadorExperiencia(combat) {
  const datos = calcularExperienciaCombate(combat);
  if (!datos.activo) return `<section class="ecos-pa-xp" aria-live="polite">
    <header><b><i class="fa-solid fa-star"></i> Experiencia del combate</b><span class="ecos-pa-xp-estado">Sin combate activo</span></header>
    <p class="ecos-pa-xp-nota">Inicia el combate y añade sus participantes a la iniciativa para calcular los PX.</p>
  </section>`;
  const filas = datos.hostiles.map(row => `<li><span><b>${esc(row.nombre)}</b><small>Hostil · VD ${esc(row.vd)}</small></span><strong>${row.xp.toLocaleString("es-CL")} PX</strong></li>`).join("")
    + datos.aliados.map(row => `<li class="excluido"><span><b>${esc(row.nombre)}</b><small>Aliado · excluido del PX enemigo</small></span><em>No cuenta</em></li>`).join("")
    + datos.neutrales.map(row => `<li class="excluido"><span><b>${esc(row.nombre)}</b><small>Neutral · excluido del PX enemigo</small></span><em>No cuenta</em></li>`).join("");
  const reparto = datos.participantes
    ? `<div class="ecos-pa-xp-reparto"><span>${datos.participantes} PJ en iniciativa</span><b>${datos.xpPorPersonaje.toLocaleString("es-CL")} PX por PJ</b>${datos.resto ? `<small>${datos.resto} PX restantes por repartir manualmente</small>` : ""}</div>`
    : `<div class="ecos-pa-xp-reparto aviso">Añade los PJ a la iniciativa para calcular el reparto individual.</div>`;
  return `<section class="ecos-pa-xp" aria-live="polite">
    <header><b><i class="fa-solid fa-star"></i> PX del combate</b><span class="ecos-pa-xp-estado">Ronda ${datos.ronda}</span></header>
    <div class="ecos-pa-xp-total"><strong>${datos.xpTotal.toLocaleString("es-CL")}</strong><span>PX hostiles</span></div>
    ${reparto}
    <details><summary>Desglose: ${datos.hostiles.length} hostiles · ${datos.aliados.length} aliados · ${datos.neutrales.length} neutrales</summary>
      ${filas ? `<ul>${filas}</ul>` : `<p class="ecos-pa-xp-nota">Todavía no hay criaturas en el combate.</p>`}
    </details>
    <p class="ecos-pa-xp-nota">Solo cuenta la iniciativa activa. Cambiar un PNJ a Aliado o Neutral retira sus PX al actualizarse el panel.</p>
  </section>`;
}
