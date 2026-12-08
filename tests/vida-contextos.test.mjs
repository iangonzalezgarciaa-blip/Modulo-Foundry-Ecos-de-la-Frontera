import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extraerContextosVida } from '../tools/vida-contextos.mjs';

const auditoria = readFileSync(new URL('../docs/AUDITORIA_DOBLE_USO_TECNICAS.md', import.meta.url), 'utf8');
const contextos = extraerContextosVida(auditoria);

test('las 82 técnicas de vida tienen uso táctico y uso cotidiano enlazados', () => {
  assert.equal(contextos.size, 82);
  assert.match(contextos.get('Bolsillo mensajero')?.tactico ?? '', /llave|carta|componente/i);
  assert.match(contextos.get('Bolsillo mensajero')?.cotidiano ?? '', /1 kg/);
  assert.ok([...contextos.values()].every(x => x.tactico.length > 20 && x.cotidiano.length > 20));
});
