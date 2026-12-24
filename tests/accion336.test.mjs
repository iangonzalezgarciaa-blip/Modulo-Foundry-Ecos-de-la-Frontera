import test from 'node:test';
import assert from 'node:assert/strict';
import { agruparPorTiempo, dadosCaida, DANOS_INDIRECTOS, ACCIONES_BASICAS, usarActividadMenu } from '../scripts/accion-estandar.js';
import { bonosDeClase, planAcciones } from '../scripts/acciones-comunes.js';
import './helpers/foundry.mjs';
const { volumenEfectivo } = await import('../scripts/mesa-musica.js');

test('3.36 · la Acción estándar separa Acción, Adicional y Reacción', () => {
  const g = agruparPorTiempo([{ nombre: 'Espada', tipo: 'action' }, { nombre: 'Segunda arma', tipo: 'bonus' }, { nombre: 'Escudo', tipo: 'reaction' }, { nombre: 'Arco', tipo: 'action' }]);
  assert.deepEqual(g.action.map(x => x.nombre), ['Arco', 'Espada']); assert.equal(g.bonus.length, 1); assert.equal(g.reaction.length, 1);
  assert.ok(ACCIONES_BASICAS.find(a => a.id === 'correr').auto && ACCIONES_BASICAS.find(a => a.id === 'oportunidad').tipo === 'reaction');
});
test('3.36 · caída: 1d6 cada 10 ft hasta 20d6; los indirectos tienen texto', () => {
  assert.equal(dadosCaida(5), 0); assert.equal(dadosCaida(30), 3); assert.equal(dadosCaida(500), 20);
  for (const d of Object.values(DANOS_INDIRECTOS)) assert.ok(d.n && d.texto);
});
test('3.36 · las clases no pierden: lo que ya hacen les da +2 a la CD y se rehace al cambiar', () => {
  const b = bonosDeClase([{ type: 'feat', name: 'Maestro del escudo' }, { type: 'feat', name: 'Acción astuta' }]);
  assert.equal(b.derribar.cd, 2); assert.equal(b.apartar.cd, 2); assert.equal(b.birlar.cd, 2); assert.equal(b.presa, undefined);
  const items = [{ type: 'feat', name: 'Maestro del escudo' }];
  const { crear } = planAcciones(items, {});
  const fue = crear.find(i => i.flags?.['ecos-frontera']?.accionComun?.id === 'str');
  const der = Object.values(fue.system.activities).find(a => a.name === 'Empujón: derribar');
  assert.match(der.save.dc.formula, /\+ 2$/); assert.match(der.description.chatFlavor, /Tu clase ya lo hace/);
  const ya = crear.map(c => ({ ...c, _id: 'x' + c.flags['ecos-frontera'].accionComun.id }));
  assert.equal(planAcciones([...items, ...ya], {}).actualizar.length, 0, 'sin cambios no se rehace');
  assert.ok(planAcciones([{ type: 'feat', name: 'Luchador' }, ...ya], {}).actualizar.length >= 1, 'un rasgo nuevo lo rehace');
});
test('3.36 · el volumen del DM vale para todos: mesa × el tuyo', () => {
  assert.equal(volumenEfectivo(100, 50), 50); assert.equal(volumenEfectivo(50, 50), 25); assert.equal(volumenEfectivo(0, 80), 0);
});

test('3.81 · el menú usa la actividad nativa y su consumo de munición, sin descontar por duplicado', async () => {
  const llamadas = [];
  const activity = { canUse: true, use: async (...args) => { llamadas.push(args); return "ok"; } };
  const actor = { items: new Map([["arma", { system: { activities: new Map([["disparo", activity]]) } }]]) };
  assert.equal(await usarActividadMenu(actor, "arma", "disparo"), "ok");
  assert.equal(llamadas.length, 1);
  assert.deepEqual(llamadas[0], [{}, { configure: true }]);
  assert.equal(await usarActividadMenu(actor, "arma", "ausente"), undefined);
});

test('3.92.69 · las hojas minimizadas ocultan controles de Ecos y dejan visibles los controles nativos', async () => {
  const { readFile } = await import('node:fs/promises');
  const css = await readFile(new URL('../styles/ecos.css', import.meta.url), 'utf8');
  assert.match(css, /\.window-app\.minimized \.window-header :is\(button, a, \[role="button"\]\)\[class\*="ecos-"\]/);
  assert.match(css, /\.application\.minimized \.window-header/);
  assert.match(css, /\.minimized \.window-header :is\(button, a, \[role="button"\]\)\[class\*="ecos-"\]/);
  assert.match(css, /display:\s*none\s*!important/);
  assert.doesNotMatch(css, /\.minimized \.window-header\s*\{[^}]*display:\s*none/i,
    'no oculta la cabecera completa: el doble clic de Foundry sigue disponible');
  assert.match(css, /\.dnd5e2\.sheet\.actor\.ecos-hoja \.window-header \{[^}]*z-index:\s*60/s);
  assert.match(css, /\.dnd5e2\.sheet\.actor\.ecos-hoja \.window-header::before/);
  for (const theme of ['shinobi', 'carmesi', 'chakra', 'arena', 'niebla', 'flor']) {
    assert.match(css, new RegExp('ecos-hoja-' + theme));
    assert.match(css, new RegExp('ecos-muestra-' + theme));
  }
  assert.match(css, /ef-gato-cara-temerosa/);
  assert.match(css, /ef-burla-caja/);
  assert.match(css, /ef-burla-acierto/);
  assert.match(css, /ef-burla-fallo/);
  assert.match(css, /@keyframes ef-kunai-acierto/);
  assert.match(css, /@keyframes ef-kunai-fallo/);
  assert.match(css, /#ecos-festejo \.ef-burla-caja\.ef-burla-acierto \.ef-kunai/);
  assert.match(css, /#ecos-festejo \.ef-burla-caja\.ef-burla-fallo \.ef-kunai/);
});

test('3.81 · la munición solo se repara si el descuento nativo no ocurrió', async () => {
  const { ajusteFaltanteMunicion } = await import('../scripts/accion-estandar.js');
  assert.deepEqual(ajusteFaltanteMunicion({ antes: 5, actual: 5, esperada: 4 }), { cantidad: 4 });
  assert.equal(ajusteFaltanteMunicion({ antes: 5, actual: 4, esperada: 4 }), null, 'D&D ya descontó');
  assert.equal(ajusteFaltanteMunicion({ antes: 5, actual: 3, esperada: 4 }), null, 'no pisa cambios concurrentes');
  assert.deepEqual(ajusteFaltanteMunicion({ antes: 1, actual: 1, destruir: true }), { eliminar: true });
  assert.equal(ajusteFaltanteMunicion({ antes: 1, actual: undefined, destruir: true }), null, 'ya se eliminó');
});


test('3.93 · el menú del DM conserva todos los controles nativos y los clasifica por función', async () => {
  const { readFile } = await import('node:fs/promises');
  const main = await readFile(new URL('../scripts/main.js', import.meta.url), 'utf8');

  assert.match(main, /function capturarControlesNativos\(controls = \{\}\)/,
    'se conserva una copia independiente del registro nativo de controles');
  assert.match(main, /function ocultarBarra\(controls\) \{\s*capturarControlesNativos\(controls\)/,
    'el registro se captura antes de compactar u ocultar grupos');
  assert.match(main, /function controlesParaMenu\(\)[\s\S]*?CONTROLES_NATIVOS[\s\S]*?ui\.controls\?\.controls/,
    'el menú tiene como fuente el registro completo y usa ui.controls como respaldo');
  assert.match(main, /function htmlBarra\(soloSeccion = null\) \{\s*const controles = controlesParaMenu\(\)/,
    'las tarjetas leen el registro completo, no solo las capas visibles');
  assert.match(main, /async function usarHerramienta\(g, h\) \{[\s\S]*?const ctrl = controlesParaMenu\(\)\[g\]/,
    'se pueden activar herramientas aunque la barra compacta las haya ocultado');

  for (const [grupo, seccion] of [
    ['walls', 'paredes'], ['lighting', 'luces'], ['tiles', 'mapa'],
    ['drawings', 'mapa'], ['notes', 'mapa'], ['sounds', 'ambiente'],
    ['regions', 'areas'], ['templates', 'areas'], ['tokens', 'jugar']
  ]) {
    assert.match(main, new RegExp(`\\b${grupo}: \\{ s: "${seccion}"`),
      `el grupo nativo ${grupo} se clasifica en ${seccion}`);
  }

  for (const tab of ['tiempo', 'grupo', 'mundo', 'escenas', 'mesa', 'contenido',
    'combate', 'hojas', 'jugar', 'areas', 'paredes', 'luces', 'mapa', 'ambiente', 'modulos', 'ajustes']) {
    assert.match(main, new RegExp(`\\["${tab}",`), `existe la pestaña ${tab}`);
  }

  const opsStart = main.indexOf('const OPS_PANEL = [');
  const mapStart = main.indexOf('const OPS_POR_PESTANA = {', opsStart);
  const opsEnd = main.indexOf("\n];", opsStart);
  const mapEnd = main.indexOf("\n};", mapStart);
  const opsBlock = main.slice(opsStart, opsEnd);
  const mapBlock = main.slice(mapStart, mapEnd);
  assert.ok(opsBlock && mapBlock, 'están definidas las funciones y su clasificación');
  const ops = [...opsBlock.matchAll(/^\\s+\\["([^"]+)",/gm)]
    .map(match => match[1])
    .filter(id => !['Tiempo', 'Grupo', 'Mundo', 'Mesa'].includes(id));
  assert.equal(ops.length, 39, 'se conservan las 39 acciones previas del DM');
  for (const op of ops) {
    assert.match(mapBlock, new RegExp(`["']${op}["']`), `la acción ${op} sigue asignada a una pestaña`);
  }

  assert.match(main, /await ui\.controls\.activate\(\{ control: g, \.\.\.\(h \? \{ tool: h \} : \{\}\) \}\)/,
    'el botón activa la capa y herramienta nativas, sin recrearlas');
  assert.match(main, /if \(usado && this\.id === "ecos-panel-dm"\) return this\.close\(\)/,
    'al seleccionar una herramienta se libera el espacio del lienzo');
});
