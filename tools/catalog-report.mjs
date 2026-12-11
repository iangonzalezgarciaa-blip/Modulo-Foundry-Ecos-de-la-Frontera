import fs from 'node:fs';
import { readCatalog } from './catalog.mjs';
import { agregarReaccionesRango01, auditarTecnicasGrado01 } from '../scripts/verbe-327.js';
const D = readCatalog();
const resultadoEditorial = auditarTecnicasGrado01(D);
agregarReaccionesRango01(D);
const rango01 = D.tecnicas.filter(t => Number(t.g) <= 1);
const reacciones01 = rango01.filter(t => t.t === 'R');
const esc = s => String(s ?? '—').replaceAll('|', '\\|').replaceAll('\n', ' ');
const camposDote = d => {
  const declarados = Object.keys(d.efecto ?? {}).filter(k => !['parcial', 'ae'].includes(k));
  if (d.efecto?.ae?.length) declarados.push('efecto pasivo');
  if (d.poder) declarados.push('actividad propia');
  else if (!declarados.length && !d.efecto?.ae?.length && String(d.automatizacion ?? '').startsWith('Automática:')) declarados.push('lógica propia');
  return declarados;
};
const legados = D.dotes.filter(d => d.legado);
const legadosParciales = legados.filter(d => String(d.automatizacion ?? '').startsWith('Automática parcial:'));
const legadosAutomaticos = legados.filter(d => String(d.automatizacion ?? '').startsWith('Automática:'));
const legadosActivos = legados.filter(d => !!d.poder);
const legadosMesa = legados.length - legadosAutomaticos.length - legadosParciales.length - legadosActivos.length;
const version=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const lines = [`# Cobertura declarada del catálogo ${version}`, '',
  'Generado con `npm run docs:catalog`. Inventario estático completo: no certifica que el texto de cada poder esté automatizado.', '',
  'Una actividad proporciona tiradas o una tarjeta; un efecto declarado aporta solo sus cambios y estados. La geometría, los objetivos válidos, las repeticiones de salvación, las decisiones narrativas y las reglas especiales requieren revisión en mesa salvo automatización explícita.', '',
  `El catálogo reúne **${D.tecnicas.length} técnicas y ${D.dotes.length} dotes**.`,
  `La revisión editorial de grados 0–1 procesa **${rango01.length} técnicas en ${resultadoEditorial.ramas} ramas** y ha reescrito **${resultadoEditorial.revisadas} descripciones** con efectos o disparadores imprecisos. Hay **${reacciones01.length} reacciones** de estos grados.`, '',
  '| Rama | Técnicas | Solo utilidad, sin efectos | Reacciones de grado 0–1 |', '|---|---:|---:|---:|'];
const utility = t => !t.item.effects?.length && Object.values(t.item.system.activities).every(a => a.type === 'utility');
for (const r of D.ramas) {
  const ts = D.tecnicas.filter(t => t.rama === r.id);
  const r01 = rango01.filter(t => t.rama === r.id && t.t === 'R').length;
  lines.push(`| ${r.nombre} | ${ts.length} | ${ts.filter(utility).length} | ${r01} |`);
}
lines.push('', '## Técnicas', '', '| ID | Nombre | Grado | Rama | Actividades nativas | Efectos declarados |', '|---|---|---:|---|---|---:|');
for (const t of D.tecnicas) lines.push(`| \`${t.id}\` | ${esc(t.n)} | ${t.g} | ${t.rama} | ${[...new Set(Object.values(t.item.system.activities).map(a => a.type))].join(', ')} | ${t.item.effects?.length ?? 0} |`);
lines.push('', '## Dotes', '',
  'Campos mecánicos registrados: se consumen por distintos adaptadores del módulo. «lógica propia» indica una comprobación específica del runtime; «actividad propia», un botón; «Texto/mesa», un beneficio que el DM resuelve sin ruta automática declarada.', '',
  '| ID | Nombre | Trazos | Requisitos | Campos de efecto |', '|---|---|---:|---|---|');
for (const d of D.dotes) lines.push(`| \`${d.id}\` | ${esc(d.nombre ?? d.n)} | ${d.trazos} | ${esc(d.req)} | ${esc(camposDote(d).join(', ') || 'Texto/mesa')} |`);
lines.push('', '## Automatización y alcance actual', '',
  '- Sendas de dotes y ascensiones: acceso escalonado, topes de dados/CD, precio mínimo por grado y presupuestos compartidos de técnicas altas. Recuperaciones y dotes con actividad propia: coste y uso diario.',
  `- Legados de sangre (${legados.length} dones): ${legadosMesa} Texto/mesa, ${legadosParciales.length} parcialmente automáticos, ${legadosAutomaticos.length} con lógica propia y ${legadosActivos.length} con actividad propia.`,
  '- Sangre divina: 24 técnicas nuevas, seis Primeros con potencial diferenciado y Maethra como la mayor; fuerza de sangre, nivel y permisos se verifican también al usar.',
  '- Choques: disparador por técnica dirigida, defensas primero, intercepción independiente de la reacción y sin ataque gratuito adicional. Ver Ayuda rápida.',
  '- Reliquias: catálogo separado de 78 perfiles con cargos nativos, nivel, sintonía, permisos rituales, usos compartidos y procedencia. Las utilidades narrativas se resuelven con el DM.',
  '- Reserva, deuda, reacciones, grados, compras y aprobaciones: adaptador del Verbe y reglas puras.',
  '- Cuerpo templado: CA y movimiento condicionados a la armadura.',
  '- Desequilibrado, Embarrado, Cargado y Helado: adaptadores de tiradas y estados. Metal requiere material declarado o marcador explícito y un único objetivo.',
  '- Agua/tierra apagan Ardiendo al aplicar sus estados; vencimiento temporal al inicio del turno.',
  '- Palma que cierra: tratamiento diario confirmado por el DM. Restaurar, Aliento para muchos, Rehacer y Mano que cierra todo: enlace con heridas. Mano que sostiene: estabilización.',
  '- Archivo del Verbe: 353 incorporaciones con nombres de Nimerios; tradiciones, herencias, ojos, modos, bestias y rituales con comprobaciones de acceso y consumo.',
  '- Clones físicos: reserva dividida y acción conjunta; Sello del centenar: depósito real; familias de usos, desgaste ocular y permisos rituales persistentes. Los modos propios aplican sus efectos y la regeneración marcada usa curación nativa por turno.',
  '- Invocaciones y títeres: perfiles y órdenes en mesa; no se crean actores ni tokens. Ilusiones, resurrección, cirugía, trasplantes, sacrificios, posiciones y beneficios condicionales conservan resolución del DM según su ficha.',
  '- Defensas con midi-qol: integración existente, pendiente de comprobar en Foundry con la versión instalada; críticos, áreas y posición de Sustitución requieren especial atención.', '');
fs.writeFileSync(new URL('../docs/COBERTURA_CATALOGO.md', import.meta.url), lines.join('\n'));
console.log(`Inventario generado: ${D.tecnicas.length} técnicas, ${D.dotes.length} dotes.`);
