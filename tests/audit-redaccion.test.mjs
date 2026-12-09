import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { agregarReaccionesRango01, textosAPies } from '../scripts/verbe-327.js';
import { auditarCatalogoRedaccion } from '../tools/audit-redaccion-tecnicas.mjs';

test('la auditoría editorial cubre las 953 técnicas reales, incluidas las cuatro reacciones dinámicas', () => {
  const D = readCatalog();
  const base = D.tecnicas.length;
  assert.equal(base, 949, 'el archivo base conserva 949 técnicas');
  assert.equal(agregarReaccionesRango01(D), 4, 'se agregan las cuatro reacciones del catálogo jugable');
  textosAPies(D);
  const ids = new Set(D.tecnicas.map(t => t.id));
  for (const id of ['sello-resguardo', 'pulso-amortiguador', 'umbral-paso-fugaz', 'vasija-manto-huesped']) {
    assert.ok(ids.has(id), `la auditoría incluye ${id}`);
  }
  const informe = auditarCatalogoRedaccion(D.tecnicas);
  assert.equal(informe.total, 953);
  const quiebre = D.tecnicas.find(t => t.id === 'tierra-quiebre');
  assert.match(quiebre.texto, /cae 20 ft/i, 'el texto original de la técnica se muestra en pies');
  assert.match(quiebre.item.system.description.value, /20 ft/i, 'la ficha guiada exportada refleja la unidad del cliente');
  const disparadoresNoVisibles = informe.filas
    .filter(f => f.issues.some(x => x.codigo === 'disparador-no-visible-en-ficha'))
    .map(f => f.id);
  const detalleAlertas = informe.filas.filter(f => f.issues.length).map(f => ({ id: f.id, issues: f.issues.map(x => x.codigo) }));
  assert.equal(informe.conAlertas, 0, `disparadores ausentes: ${disparadoresNoVisibles.join(', ')}; alertas: ${JSON.stringify(detalleAlertas)}`);
  assert.equal(informe.sinAlertas, 953);
});
