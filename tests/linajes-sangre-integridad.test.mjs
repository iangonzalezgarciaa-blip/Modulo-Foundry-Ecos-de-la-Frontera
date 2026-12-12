import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { LEGADOS } from '../tools/nimerios/legados.mjs';
import { FAMILIAS, familiaDeSangre } from '../scripts/verbe-327.js';
import { rotuloLinaje } from '../scripts/linaje-diario.js';

const D = readCatalog();
const legado = D.dotes.filter(d => d.legado);
const idsAuto = [
  'legado-orun-3-1',
  'legado-thalos-1-1',
  'legado-thalos-1-3',
  'legado-thalos-2-2',
  'legado-varro-1-1',
  'legado-ashka-3-3',
  'legado-vhaeros-1-1'
].sort();
const idsUsoActivo = ['legado-thalos-1-2'];

test('integridad de los 21 árboles y sus 231 beneficios de sangre', () => {
  const linajes = D.linajes.filter(l => l.legado);
  assert.equal(D.legados?.legados, 21);
  assert.equal(linajes.length, 21);
  assert.equal(legado.length, 231);

  const idsLinaje = new Set(linajes.map(l => l.id));
  assert.equal(idsLinaje.size, 21);

  for (const l of linajes) {
    const propias = legado.filter(d => d.legado === l.id);
    assert.equal(propias.length, 11, `${l.id}: debe tener Marca, nueve escalones y Destino`);
    assert.ok(propias.some(d => d.id === `legado-${l.id}-marca`), `${l.id}: falta Marca`);
    assert.ok(propias.some(d => d.id === `legado-${l.id}-destino`), `${l.id}: falta Destino`);

    for (let rama = 1; rama <= 3; rama++) {
      for (let escalon = 1; escalon <= 3; escalon++) {
        const d = propias.find(x => x.id === `legado-${l.id}-${rama}-${escalon}`);
        assert.ok(d, `${l.id}: falta rama ${rama}, escalón ${escalon}`);
        assert.equal(d.trazos, [2, 3, 4][escalon - 1], d.id);
        assert.equal(d.requisitos?.nivel, [3, 7, 13][escalon - 1], d.id);
        assert.equal(d.requisitos?.fuerzaMin, ['debil', 'media', 'plena'][escalon - 1], d.id);
        assert.equal(d.requisitos?.dm, true, d.id);
        assert.ok(d.requisitos?.linajes?.includes(l.id), d.id);
        assert.deepEqual(d.requisitos?.dotes, [
          escalon === 1 ? `legado-${l.id}-marca` : `legado-${l.id}-${rama}-${escalon - 1}`
        ], `${d.id}: el escalón debe depender del anterior de su propia rama`);
      }
    }

    const marca = propias.find(d => d.id === `legado-${l.id}-marca`);
    const destino = propias.find(d => d.id === `legado-${l.id}-destino`);
    assert.equal(marca.trazos, 1);
    assert.equal(marca.requisitos?.nivel, 1);
    assert.equal(marca.requisitos?.fuerzaMin, 'rastro');
    assert.equal(destino.trazos, 6);
    assert.equal(destino.requisitos?.nivel, 17);
    assert.equal(destino.requisitos?.fuerzaMin, 'plena');
    assert.equal(destino.requisitos?.dm, true);
  }
});

test('la automatización declarada distingue seis excepciones automáticas, tres parciales y una activa', () => {
  const automaticas = legado.filter(d => d.automatizacion?.startsWith('Automática:')).map(d => d.id).sort();
  const activas = legado.filter(d => d.automatizacion?.startsWith('Uso activo:')).map(d => d.id).sort();

  assert.deepEqual(automaticas, idsAuto);
  assert.deepEqual(activas, idsUsoActivo);
  assert.equal(legado.filter(d => d.automatizacion?.startsWith('En la mesa:')).length, 220);
  const parciales = legado.filter(d => d.automatizacion?.startsWith('Automática parcial:')).map(d => d.id).sort();
  assert.deepEqual(parciales, ['legado-ashka-1-1', 'legado-nerys-marca', 'legado-thalos-marca']);

  for (const d of legado) assert.ok(d.automatizacion, `${d.id}: no declara cómo se aplica`);
});

test('Presión describe el mismo objetivo y ventana temporal que su implementación', () => {
  const presion = legado.find(d => d.id === 'legado-thalos-2-2');
  assert.ok(presion);
  assert.match(presion.texto, /Durante tu turno de combate/);
  assert.match(presion.texto, /primera criatura/);
  assert.match(presion.texto, /Solo afecta a una criatura por turno/);
  assert.match(presion.texto, /no se activa fuera de combate/);
});
 
test('las familias hereditarias se transmiten a los sublinajes declarados y no a linajes ajenos', () => {
  for (const [id, , familia, sublinajes] of LEGADOS) {
    const familiaEsperada = familia ? familia : null;
    const diosEsperado = familia ? FAMILIAS[familia]?.dios : null;
    assert.equal(diosEsperado, familia ? id : null, `${id}: la familia del árbol debe pertenecer a su dios`);
    for (const linaje of [id, ...(sublinajes ?? [])]) {
      const encontrada = familiaDeSangre(D.linajes, linaje, 'rastro');
      assert.equal(encontrada, familiaEsperada, `${linaje}: familia derivada de ${id}`);
      assert.equal(familiaDeSangre(D.linajes, linaje, 'ninguna'), null, `${linaje}: sin sangre no hereda familia`);
    }
  }
  assert.equal(familiaDeSangre(D.linajes, 'maethra', 'plena'), null);
});


test('todas las sangres y ramas hereditarias conservan vínculo divino y lore de campaña', () => {
  const linajes = D.linajes.filter(l => l.legado || l.shinobi || l.kekkeiGenkai || l.herencia);
  assert.ok(linajes.length >= 50, 'debe cubrir dioses, sublinajes y herencias vinculadas');
  assert.equal(linajes.length, D.linajes.filter(l => l.vinculoDivino).length,
    'ningún linaje o rama hereditaria del catálogo puede quedar sin lore divino');
  for (const l of linajes) {
    assert.ok(l.deidad, l.id + ': falta deidad');
    assert.ok(l.deidadNombre, l.id + ': falta nombre divino');
    assert.ok(l.loreDivino?.length >= 80, l.id + ': falta lore divino desarrollado');
    assert.ok(l.vinculoDivino?.tipo, l.id + ': falta clase de vínculo');
    assert.ok(l.alias && !/Sharingan|Byakugan|Rinnegan|Mangekyō|Shikotsumyaku|Futton|Hyōton/i.test(l.alias),
      l.id + ': la referencia externa no debe formar parte del nombre visible');
  }
  for (const d of legado) {
    assert.ok(d.vinculoDivino?.deidad, d.id + ': la rama de legado debe vincularse a su dios');
    assert.ok(d.deidad, d.id + ': falta identificador divino');
  }
  for (const h of D.herencias ?? []) {
    assert.ok(h.nombreCampana, h.nombre + ': familia sin nombre de campaña');
    assert.ok(h.vinculoDivino?.deidad, h.nombre + ': familia sin deidad');
    assert.ok(h.loreDivino?.length >= 80, h.nombre + ': familia sin relato');
  }
  for (const e of D.kekkeiNaruto?.genkai ?? []) {
    assert.ok(e.nombreCampana, e.id + ': Kekkei sin nombre de campaña');
    assert.ok(e.vinculoDivino?.deidad, e.id + ': Kekkei sin deidad vinculada');
  }
});



test('la etiqueta parentética de equivalencia se reserva al DM; el jugador recibe el nombre de Nimerios', () => {
  const aster = D.linajes.find(l => l.id === 'aster');
  assert.equal(rotuloLinaje(aster, { dm:false }), aster.alias);
  assert.equal(rotuloLinaje(aster, { dm:true }), aster.alias + ' (' + aster.referenciaDM + ')');
  assert.ok(!rotuloLinaje(aster, { dm:false }).includes(aster.referenciaDM));
});
