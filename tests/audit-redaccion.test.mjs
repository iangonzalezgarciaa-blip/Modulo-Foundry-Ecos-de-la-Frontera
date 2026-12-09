import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { agregarReaccionesRango01 } from '../scripts/verbe-327.js';
import { auditarCatalogoRedaccion } from '../tools/audit-redaccion-tecnicas.mjs';

test('la auditoría editorial cubre las 953 técnicas reales, incluidas las cuatro reacciones dinámicas', () => {
  const D = readCatalog();
  const base = D.tecnicas.length;
  assert.equal(base, 949, 'el archivo base conserva 949 técnicas');
  assert.equal(agregarReaccionesRango01(D), 4, 'se agregan las cuatro reacciones del catálogo jugable');
  const ids = new Set(D.tecnicas.map(t => t.id));
  for (const id of ['sello-resguardo', 'pulso-amortiguador', 'umbral-paso-fugaz', 'vasija-manto-huesped']) {
    assert.ok(ids.has(id), `la auditoría incluye ${id}`);
  }
  const informe = auditarCatalogoRedaccion(D.tecnicas);
  assert.equal(informe.total, 953);
  const disparadoresNoVisibles = informe.filas
    .filter(f => f.issues.some(x => x.codigo === 'disparador-no-visible-en-ficha'))
    .map(f => f.id);
  assert.equal(informe.conAlertas, 0, `disparadores ausentes: ${disparadoresNoVisibles.join(', ')}`);
  assert.equal(informe.sinAlertas, 953);
});
