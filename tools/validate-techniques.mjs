/** Informe del validador de técnicas (tarea 1.1). Uso: node tools/validate-techniques.mjs [--json]. Sale con código 1 si hay errores. */
import { readCatalog } from './catalog.mjs';
import { validarTecnicas } from '../scripts/verbe-validate.js';
import { agregarReaccionesRango01, auditarTecnicasGrado01 } from '../scripts/verbe-327.js';
const D = readCatalog();
auditarTecnicasGrado01(D);
agregarReaccionesRango01(D);
const r = validarTecnicas(D.tecnicas);
const rango01 = D.tecnicas.filter(t => Number(t.g) <= 1);
const ramas01 = [...new Set(rango01.map(t => t.rama))];
const sinReaccion = ramas01.filter(rama => !rango01.some(t => t.rama === rama && t.t === "R"));
const reaccionesSinDisparador = rango01.filter(t => t.t === "R" && !String(t.item?.system?.activation?.condition ?? "").trim());
for (const rama of sinReaccion) { console.error(`Rama sin reacción de grado 0–1: ${rama}`); }
for (const t of reaccionesSinDisparador) { console.error(`Reacción sin disparador claro: ${t.id}`); }
if (sinReaccion.length || reaccionesSinDisparador.length) process.exitCode = 1;
if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 2));
else {
  console.log(`Técnicas revisadas: ${r.total} · errores: ${r.errores} · avisos: ${r.avisos}`);\n  console.log(`Grados 0–1: ${rango01.length} · ramas: ${ramas01.length} · ramas sin reacción: ${sinReaccion.length} · reacciones sin disparador: ${reaccionesSinDisparador.length}`);
  const porCodigo = {};
  for (const p of r.problemas) (porCodigo[`${p.nivel} · ${p.codigo}`] ??= []).push(p.id);
  for (const [k, ids] of Object.entries(porCodigo)) console.log(`\n${k} (${ids.length}): ${ids.join(', ')}`);
}
if (r.errores) process.exitCode = 1;
