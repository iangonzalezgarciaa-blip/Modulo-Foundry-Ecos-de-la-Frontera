/** Auditoría editorial heurística de cada técnica. No altera las reglas ni afirma equivaler a una lectura humana. */
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readCatalog } from './catalog.mjs';
import { agregarReaccionesRango01, auditarTecnicasGrado01, textosAPies } from '../scripts/verbe-327.js';
import { textoClaro, resolucionTexto, queEsTexto, aspectoTexto, fichaLecturaHTML } from '../scripts/verbe-reading.js';

const AMBIGUAS = [
  ['referente-vago', /\b(?:lo anterior|lo mismo|dicho efecto|esa cosa|esto(?: último)?|aquello|como antes|igual que arriba)\b/i,
    'Referencia que puede depender de otro párrafo o de una ficha distinta. Nombra el objetivo o el efecto por su nombre.'],
  ['cantidad-imprecisa', /\b(?:varios|varias|algunos|algunas|muchos|muchas|pocos|pocas|cerca|lejos|un rato|un momento|durante un tiempo|suficiente|adecuado|adecuada)\b/i,
    'Cantidad, distancia o duración imprecisa. Comprueba si la ficha fija una cifra, unidad o condición verificable.'],
  ['expresion-abierta', /\b(?:etc\.?|y demás|lo que sea|cuando corresponda|según convenga|a discreción)\b/i,
    'Expresión abierta que puede dejar el alcance a interpretación. Especifica quién decide y qué límites tiene.'],
  ['marcador-pendiente', /\b(?:TODO|TBD|PENDIENTE|POR DEFINIR|A DEFINIR|PLACEHOLDER)\b/,
    'Hay un marcador de trabajo o una frase pendiente de definición.']
];
const limpiar = x => String(x ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ').trim();
const celda = x => String(x ?? '').replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const idTecnica = t => t.id ?? t.item?._id ?? '(sin-id)';

const CIERRE_FICHA = '</details></div>';

/** Prepara exactamente el texto y la ficha guiada que se evalúan en juego. */
export function prepararCatalogoRedaccion(D) {
  auditarTecnicasGrado01(D);
  agregarReaccionesRango01(D);
  textosAPies(D);
  for (const t of D.tecnicas ?? []) {
    const html = String(t.item?.system?.description?.value ?? '');
    if (!html.startsWith('<div class="ev-lectura">')) continue;
    const fin = html.indexOf(CIERRE_FICHA);
    if (fin < 0) continue;
    t.item.system.description.value = fichaLecturaHTML(t) + html.slice(fin + CIERRE_FICHA.length);
  }
  return D;
}

export function auditarRedaccionTecnica(t) {
  const issues = [];
  const raw = limpiar(textoClaro(t?.textoJ ?? t?.texto ?? t?.e ?? ''));
  const resolucion = resolucionTexto(t);
  const resolucionUtil = resolucion === 'La descripción explica qué ocurre con éxito o fallo.' ? '' : resolucion;
  const guia = limpiar([resolucionUtil, queEsTexto(t), aspectoTexto(t)].join(' '));
  const legible = `${raw} ${guia}`;
  const desc = limpiar(t?.item?.system?.description?.value ?? '');
  const sys = t?.item?.system ?? {};
  const acts = Object.values(sys.activities ?? {});
  const add = (codigo, mensaje, nivel = 'aviso') => issues.push({ codigo, mensaje, nivel });

  if (!raw) add('sin-texto-base', 'No hay una descripción narrativa base legible; redacta el propósito y el efecto antes de mostrar la técnica.', 'error');
  else if (raw.length < 35 && !/\b(?:\d+|uno|una|dos|tres|cuatro|cinco)\b/i.test(raw)) add('texto-muy-breve', 'La descripción base es muy breve. Comprueba que identifica objetivo, acción, resolución y resultado sin depender solo del nombre.');

  if (raw && !/[.!?…»”)]$/.test(raw)) add('cierre-de-frase', 'El texto no termina con puntuación clara. Revisa si la última instrucción o condición quedó incompleta.');

  for (const [codigo, regex, ayuda] of AMBIGUAS) {
    if (codigo !== 'cantidad-imprecisa') {
      if (regex.test(raw)) add(codigo, ayuda);
      continue;
    }
    const normalizado = raw.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const terminos = [...raw.matchAll(new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : regex.flags + 'g'))];
    const ambiguas = terminos.filter(m => {
      const antes = normalizado.slice(Math.max(0, m.index - 95), m.index);
      const despues = normalizado.slice(m.index + m[0].length, Math.min(normalizado.length, m.index + m[0].length + 125));
      const contexto = antes + m[0].toLowerCase() + despues;
      if (/pocos la aprenden|tecnica rara/.test(contexto)) return false;
      if (/no\s+(?:suma|mueve|crea|genera|multiplica|anade)[^.!?]{0,70}\b(?:varios|varias|muchos|muchas)\b/.test(contexto)) return false;
      if (/no\s+(?:cuenta|suma)[^.!?]{0,55}\bvarios\b/.test(contexto)) return false;
      if (/\d+(?:[.,]\d+)?\s*(?:m|metros|ft|pies)\s+mas\s+lejos/.test(contexto)) return false;
      if (/pide:\s*sentir (?:cerca|lejos)/.test(contexto)) return false;
      if (/cerca del vorrh/.test(contexto)) return false;
      if (/mas cerca/.test(contexto)) return false;
      if (/tres puntas[^.!?]{0,100}(?:uno o varios|varios blancos)/.test(contexto) && /3\s*[x×]/.test(normalizado)) return false;
      if (/tres brasas[^.!?]{0,110}un ataque por cada una/.test(contexto)) return false;
      if (/muchas esferas[^.!?]{0,90}un solo asalto/.test(contexto)) return false;
      if (/varios dias[^.!?]{0,75}en un mismo dia/.test(contexto)) return false;
      if (/varios ataques de clase/.test(contexto) && /una accion y un ataque/.test(normalizado)) return false;
      if (/varias presas/.test(contexto) && /sus propias tiradas/.test(normalizado)) return false;
      if (['lejos','cerca'].includes(m[0].toLowerCase()) && Number(sys.range?.value) > 0 && sys.range?.units) return false;
      if (/estes lejos[^.!?]{0,50}hasta\s+\d/.test(contexto)) return false;
      return true;
    });
    if (ambiguas.length) add(codigo, ayuda);
  }

  if (desc && !/Qué hace/i.test(desc)) add('falta-que-hace', 'La ficha generada no tiene el bloque «Qué hace».');
  if (desc && !/Cómo se usa/i.test(desc)) add('falta-como-se-usa', 'La ficha generada no tiene el bloque «Cómo se usa».');
  if (desc && !/Qué cuesta/i.test(desc)) add('falta-que-cuesta', 'La ficha generada no tiene el bloque «Qué cuesta».');

  const esReaccion = t?.t === 'R' || sys.activation?.type === 'reaction';
  const disparador = String(sys.activation?.condition ?? t?.disparador ?? t?.trigger ?? '').trim();
  if (esReaccion && !disparador && !/\b(cuando|siempre que|al recibir|al ser|antes de|en respuesta a|cuando alguien)\b/i.test(raw))
    add('reaccion-sin-disparador', 'La técnica se activa como reacción, pero el texto no declara claramente qué evento permite usarla.');
  if (esReaccion && disparador && !desc.includes(disparador))
    add('disparador-no-visible-en-ficha', 'La reacción tiene un disparador estructurado, pero la ficha guiada no lo muestra en «Cómo se usa».');

  if (acts.length > 1 && !/elige|escoge|selecciona|actividad/i.test(legible))
    add('varias-actividades-no-explicadas', 'La ficha tiene varias actividades y el texto no guía al jugador para elegir cuál resolver.');

  const resultadoSalvacionVisible = acts.some(a => a.type === 'save' && (a.damage?.parts?.length ?? 0) > 0)
    && /si tiene éxito|si supera/i.test(resolucion);
  if (acts.some(a => a.type === 'save') && !/\b(salvaci[oó]n|salva|CD|dificultad|supera|supere|falla|fallo)\b/i.test(raw) && !resultadoSalvacionVisible)
    add('salvacion-no-explicada', 'Hay una actividad de salvación, pero el texto visible no explica qué se tira y qué distingue el éxito del fallo.');

  if (acts.some(a => a.type === 'attack') && !/\b(ataque|impact|CA|armadura|acierta|acertar|golpea)\b/i.test(legible))
    add('ataque-no-explicado', 'Hay una actividad de ataque, pero la descripción base no explica cómo se determina si alcanza al objetivo.');

  if (acts.some(a => a.type === 'heal') && !/\b(cura|curaci[oó]n|recupera|puntos de vida|PG)\b/i.test(legible))
    add('curacion-no-explicada', 'Hay una actividad de curación, pero la descripción base no identifica qué recupera.');

  if (sys.target?.template?.type && !(Number(sys.target.template.size) > 0))
    add('area-sin-medida', 'La actividad tiene una plantilla de área sin tamaño numérico.');

  if (!sys.activation?.type) add('tiempo-no-estructurado', 'La actividad no declara un tipo de activación estructurado. Comprueba que su acción o tiempo se lea sin ambigüedad.');
  if (!sys.range?.units) add('alcance-no-estructurado', 'La actividad no declara unidades de alcance. Comprueba si debe ser personal, toque o una distancia explícita.');
  if (!sys.duration?.units) add('duracion-no-estructurada', 'La actividad no declara unidades de duración. Comprueba si debe ser instantánea, permanente o temporal.');

  if (t?.automatizacion && !String(t.automatizacion).trim()) add('automatizacion-vacia', 'Existe un campo de automatización vacío.');
  if (t?.manual && !String(t.manual).trim()) add('resolucion-manual-vacia', 'Existe un campo de resolución manual vacío.');

  return { id: idTecnica(t), nombre: t?.n ?? t?.item?.name ?? idTecnica(t), grado: Number(t?.g) || 0,
    rama: t?.rama ?? '(sin rama)', texto: raw, descripcionGuiada: limpiar(desc), issues };
}

export function auditarCatalogoRedaccion(tecnicas = []) {
  const filas = (tecnicas ?? []).map(auditarRedaccionTecnica);
  const porTexto = new Map();
  for (const f of filas) {
    const clave = f.texto.toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    if (!clave) continue;
    if (!porTexto.has(clave)) porTexto.set(clave, []);
    porTexto.get(clave).push(f.id);
  }
  for (const ids of porTexto.values()) if (ids.length > 1) {
    const repetidas = new Set(ids);
    for (const f of filas) if (repetidas.has(f.id))
      f.issues.push({ codigo: 'texto-duplicado', nivel: 'aviso', mensaje: 'La descripción base coincide con otra técnica. Confirma que no sea una copia accidental y que sus diferencias mecánicas estén expresadas.' });
  }
  const total = filas.length;
  const conAlertas = filas.filter(f => f.issues.length);
  const errores = filas.reduce((n, f) => n + f.issues.filter(x => x.nivel === 'error').length, 0);
  const alertas = filas.reduce((n, f) => n + f.issues.filter(x => x.nivel === 'aviso').length, 0);
  return { total, conAlertas: conAlertas.length, sinAlertas: total - conAlertas.length, errores, alertas, filas };
}

export function generarInformeRedaccion(D, version) {
  const r = auditarCatalogoRedaccion(D.tecnicas ?? []);
  const porRama = [...new Set(r.filas.map(f => f.rama))].sort((a,b)=>a.localeCompare(b,'es'));
  const lineas = [
    '# Auditoría exhaustiva de redacción de técnicas',
    '',
    '## Alcance y lectura correcta del resultado',
    '',
    `- Técnicas procesadas individualmente: **${r.total}** (versión ${version}).`,
    `- Con al menos una alerta heurística: **${r.conAlertas}**.`,
    `- Sin alertas heurísticas detectadas: **${r.sinAlertas}**.`,
    `- Errores estructurales detectados por este informe: **${r.errores}**; avisos para lectura editorial: **${r.alertas}**.`,
    '',
    `Este informe revisa las ${r.total} técnicas del catálogo con las mismas reglas automáticas: texto base, cierres de frase, referencias imprecisas, expresiones abiertas, reacción y disparador, lenguaje de ataque/salvación/curación, varias actividades y coherencia de los datos de alcance, activación, duración y área. La lectura de ataque y salvación tiene en cuenta también la explicación que se muestra al jugador. No altera reglas ni valores mecánicos.`,
    '',
    '**Límite importante:** «Sin alertas heurísticas» no significa «aprobada por una persona». Una auditoría semántica final debe comprobar que cada descripción identifica sujeto, objetivo, disparador, acción, tirada, resultado, duración y límites en el contexto de campaña. Este informe deja una fila por técnica para que esa lectura se pueda realizar sin omitir entradas.',
    '',
    '## Cobertura por rama',
    '',
    '| Rama | Técnicas | Sin alertas | Con alertas |',
    '|---|---:|---:|---:|'
  ];
  for (const rama of porRama) {
    const fs = r.filas.filter(f => f.rama === rama);
    lineas.push(`| ${celda(rama)} | ${fs.length} | ${fs.filter(f=>!f.issues.length).length} | ${fs.filter(f=>f.issues.length).length} |`);
  }
  lineas.push('', '## Revisión individual de todas las técnicas', '',
    '| ID | Técnica | Grado | Rama | Resultado automático | Alertas / motivos | Texto original completo | Ficha guiada completa que ve el jugador |',
    '|---|---|---:|---|---|---|---|---|');
  for (const f of r.filas.sort((a,b)=>a.rama.localeCompare(b.rama,'es')||a.grado-b.grado||a.nombre.localeCompare(b.nombre,'es'))) {
    const estado = f.issues.length ? 'Revisar' : 'Sin alerta heurística';
    const issues = f.issues.length ? f.issues.map(x=>`${x.codigo}: ${x.mensaje}`).join(' / ') : 'No disparó reglas automáticas; requiere lectura humana para certificar claridad.';
    lineas.push(`| \`${celda(f.id)}\` | ${celda(f.nombre)} | ${f.grado} | ${celda(f.rama)} | ${estado} | ${celda(issues)} | ${celda(f.texto)} | ${celda(f.descripcionGuiada)} |`);
  }
  lineas.push('', '## Cómo cerrar cada observación', '',
    '- Si el jugador no puede identificar quién ejecuta la acción, nombra explícitamente al usuario de la técnica y al objetivo.',
    '- Si aparecen «varios», «cerca», «durante un tiempo» u otra expresión imprecisa, fija cantidad, distancia, unidad o condición que corresponda a la regla ya existente; no inventes un número para solucionar el texto.',
    '- En ataques, salvaciones y curaciones, indica quién tira, contra qué valor o característica y qué sucede con éxito y fallo.',
    '- En reacciones, declara el evento que las dispara y el momento exacto en que se elige.',
    '- En áreas, rangos y duraciones, comprueba que el texto y la ficha de Foundry describen el mismo tamaño, unidades, exclusiones y final.',
    '- Si el efecto depende de una concesión, linaje, hito o decisión del DM, indícalo expresamente; no lo conviertas en una mejora comprable.',
    '',
    '## Pendientes de validación humana y de mesa',
    '',
    '1. Leer los textos señalados como «Revisar» y corregir solo ambigüedades confirmadas sin alterar coste, daño, alcance, duración, requisitos ni equilibrio sin una decisión de diseño.',
    '2. Leer también los textos «Sin alerta heurística»: un analizador no detecta contradicciones de lore, interpretación táctica ni instrucciones que solo entiende quien conoce el sistema.',
    '3. Probar en Foundry las técnicas con reacción, área, cambio de objetivo, concentración, clones y efectos persistentes.',
    '',
    'La revisión automatizada es completa en cobertura de catálogo; la certificación semántica y la validación manual dentro de Foundry no se dan por realizadas por este informe.',
    '');
  return { ...r, markdown: lineas.join('\n') };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const D = readCatalog();
  // El catálogo de juego añade cuatro reacciones en memoria; deben entrar también en la auditoría.
  agregarReaccionesRango01(D);
  // La ficha del informe debe representar la que recibe el jugador tras la normalización de unidades del módulo.
  textosAPies(D);
  const version = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const r = generarInformeRedaccion(D, version);
  fs.writeFileSync(new URL('../docs/AUDITORIA_REDACCION_TECNICAS.md', import.meta.url), r.markdown);
  console.log(`Auditoría editorial: ${r.total} técnicas; ${r.conAlertas} con alertas heurísticas; ${r.sinAlertas} sin alertas. No modifica datos.`);
  if (r.errores) process.exitCode = 1;
}
