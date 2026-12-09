import test from 'node:test';
import assert from 'node:assert/strict';
import { auditarRedaccionTecnica, auditarCatalogoRedaccion } from '../tools/audit-redaccion-tecnicas.mjs';
import { readCatalog } from '../tools/catalog.mjs';

const ficha = {
  id: 'tecnica-prueba', n: 'Técnica de prueba', g: 1, rama: 'forma',
  texto: 'El usuario realiza un ataque contra un objetivo visible. Si acierta, causa 1d6 de daño.',
  item: { system: {
    description: { value: '<h3>Qué hace</h3><h3>Cómo se usa</h3><h3>Qué cuesta</h3>' },
    activation: { type: 'action' }, range: { units: 'ft', value: 30 }, duration: { units: 'inst' },
    activities: { ataque: { type: 'attack' } }
  } }
};

test('la auditoría no señala texto directo con actividad y campos completos', () => {
  const r = auditarRedaccionTecnica(ficha);
  assert.deepEqual(r.issues, []);
});

test('la auditoría detecta referencias imprecisas, reacción sin disparador y campos ausentes', () => {
  const tecnica = { ...ficha, t: 'R', texto: 'Esto produce varios efectos durante un rato',
    item: { system: { activation: { type: 'reaction' }, activities: { salva: { type: 'save' } } } } };
  const codigos = new Set(auditarRedaccionTecnica(tecnica).issues.map(x => x.codigo));
  assert.ok(codigos.has('referente-vago'));
  assert.ok(codigos.has('cantidad-imprecisa'));
  assert.ok(codigos.has('reaccion-sin-disparador'));
  assert.ok(codigos.has('salvacion-no-explicada'));
  assert.ok(codigos.has('alcance-no-estructurado'));
  assert.ok(codigos.has('duracion-no-estructurada'));
});

test('la auditoría omite expresiones acotadas por la misma frase y conserva las cantidades sin límite', () => {
  const acotadas = [
    'La secuencia cuenta como una acción y un ataque, no suma varios ataques de clase.',
    'Con el rollo de 15 m, llega 3 m más lejos.',
    'Pide: Sentir cerca.',
    'Tres brasas: un ataque por cada una, al mismo blanco o a varios.',
    'Pocos la aprenden por su rareza.'
  ];
  for (const texto of acotadas) {
    const r = auditarRedaccionTecnica({ ...ficha, texto });
    assert.ok(!r.issues.some(x => x.codigo === 'cantidad-imprecisa'), texto);
  }
  const abierta = auditarRedaccionTecnica({ ...ficha, texto: 'Varios participantes realizan el ritual con un recipiente adecuado.' });
  assert.ok(abierta.issues.some(x => x.codigo === 'cantidad-imprecisa'));
});

test('la auditoría reconoce «salvo que supere Carisma» como una regla explícita', () => {
  const r = auditarRedaccionTecnica({
    ...ficha, texto: 'Sabes cuándo miente una criatura dentro, salvo que supere Carisma.',
    item: { system: { ...ficha.item.system, activities: { save: { type: 'save' } } } }
  });
  assert.ok(!r.issues.some(x => x.codigo === 'salvacion-no-explicada'));
});

test('el inventario evalúa todas las técnicas y marca descripciones duplicadas', () => {
  const D = readCatalog();
  const informe = auditarCatalogoRedaccion(D.tecnicas);
  assert.equal(informe.total, D.tecnicas.length);
  assert.equal(informe.filas.length, D.tecnicas.length);
  assert.ok(informe.filas.every(x => Array.isArray(x.issues)));
  const duplicadas = auditarCatalogoRedaccion([
    { ...ficha, id: 'a' }, { ...ficha, id: 'b' }
  ]);
  assert.ok(duplicadas.filas.every(x => x.issues.some(i => i.codigo === 'texto-duplicado')));
});

test('el detector no confunde «todo el daño» ni «alcance normal» con marcadores o ambigüedades', () => {
  const texto = auditarRedaccionTecnica({ ...ficha, texto: 'El objetivo recibe todo el daño y queda a alcance normal hasta el final de tu turno.' });
  const codigos = new Set(texto.issues.map(x => x.codigo));
  assert.equal(codigos.has('marcador-pendiente'), false);
  assert.equal(codigos.has('cantidad-imprecisa'), false);
  const pendiente = auditarRedaccionTecnica({ ...ficha, texto: '[TODO] definir el alcance de la técnica.' });
  assert.ok(pendiente.issues.some(x => x.codigo === 'marcador-pendiente'));
});
