import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { aplicarMejorasHereditarias } from '../scripts/verbe-herencias.js';

const snapshot = d => ({
  trazos: d.trazos,
  requisitos: JSON.stringify(d.requisitos),
  req: d.req,
  categoria: d.cat,
  escalon: d.escalon,
  automatizacion: d.automatizacion
});

test('el último escalón Cazador convierte el rastro en persecución sobrenatural acotada',()=>{
  const D=readCatalog();
  const d=D.dotes.find(x=>x.id==='legado-cazador-3-3');
  assert.ok(d,'existe Rostro devuelto');
  const original=snapshot(d);
  aplicarMejorasHereditarias(D);
  assert.match(d.texto,/una vez por Descanso Largo/);
  assert.match(d.texto,/dirección y la distancia aproximada/);
  assert.match(d.texto,/incluso si cambia de aspecto/);
  assert.match(d.texto,/mismo plano/);
  assert.match(d.texto,/no revela su posición exacta/);
  assert.match(d.texto,/protecciones que bloqueen expresamente/);
  assert.equal(d.texto.includes('[RASTRO DE CAZA]'),true);
  assert.deepEqual(snapshot(d),original,'no cambia precio, requisitos ni concesión del DM');
  const texto=d.texto;
  aplicarMejorasHereditarias(D);
  assert.equal(d.texto,texto,'la segunda aplicación no duplica la regla');
});

test('el último escalón Guardián protege también ante peligros fuera de combate sin automatizar la dote',()=>{
  const D=readCatalog();
  const d=D.dotes.find(x=>x.id==='legado-dhoren-3-3');
  assert.ok(d,'existe Dios de los guardianes');
  const original=snapshot(d);
  aplicarMejorasHereditarias(D);
  assert.match(d.texto,/una vez por Descanso Corto/);
  assert.match(d.texto,/reacción de D&D y pagar 2 Verbe/);
  assert.match(d.texto,/antes de conocer el daño o las consecuencias/);
  assert.match(d.texto,/trampas, derrumbes, venenos/);
  assert.match(d.texto,/No puede repetirse la misma salvación más de una vez/);
  assert.equal(d.texto.includes('[GUARDIÁN DEL UMBRAL]'),true);
  assert.deepEqual(snapshot(d),original,'mantiene costes, requisitos y confirmación manual');
  const texto=d.texto;
  aplicarMejorasHereditarias(D);
  assert.equal(d.texto,texto,'la segunda aplicación no duplica la regla');
});
