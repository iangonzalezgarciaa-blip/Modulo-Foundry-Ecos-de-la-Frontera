import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { LEGADOS } from '../tools/nimerios/legados.mjs';
import { requisitoDote } from '../scripts/verbe-progression.js';
import { FAMILIAS, familiaDeSangre } from '../scripts/verbe-327.js';
import { explicarOpcion, familiaSugerida, etapaJugadorHTML, AYUDA_CAMPO, AYUDA_SECCION, ETAPAS_JUGADOR } from '../scripts/verbe-ayuda.js';
const D = readCatalog();

test('3.31 · cada dios del catálogo tiene su legado: Marca, tres ramas de tres escalones y Destino', () => {
  const ids = D.linajes.filter(l => l.legado).map(l => l.id);
  assert.equal(ids.length, D.legados.legados);
  for (const id of ids) {
    const propias = D.dotes.filter(d => d.cat === `legado-${id}`);
    assert.ok(propias.find(d => d.id === `legado-${id}-marca`), `${id}: sin Marca`);
    assert.ok(propias.find(d => d.id === `legado-${id}-destino`), `${id}: sin Destino`);
    assert.equal(propias.length, 11, `${id}: ${propias.length} dotes`);
    for (const d of propias) {
      assert.ok(d.legado && d.requisitos?.dm, `${d.id}: lo concede el DM`);
      assert.ok(d.requisitos.linajes?.includes(id), `${d.id}: pide la sangre`);
      assert.ok(d.requisitos.fuerzaMin, `${d.id}: pide una fuerza`);
    }
  }
});
test('3.31 · las dotes de legado no repiten ids y las de enseñar existen', () => {
  const vistos = new Set();
  for (const d of D.dotes) { assert.ok(!vistos.has(d.id), d.id); vistos.add(d.id); }
  assert.ok(D.dotes.find(d => d.id === 'despertador'));
  assert.ok(D.dotes.find(d => d.id === 'maestro-del-verbe')?.requisitos.dotes.includes('despertador'));
});
test('3.31 · requisitoDote: sangre del legado y fuerza mínima', () => {
  const req = { nivel: 1, linajes: ['ikkra'], fuerzaMin: 'media' };
  assert.equal(requisitoDote(req, { nivel: 5, estado: { linaje: 'ikkra', fuerza: 'plena' } }).ok, true);
  assert.equal(requisitoDote(req, { nivel: 5, estado: { linaje: 'ikkra', fuerza: 'debil' } }).ok, false);
  const otra = requisitoDote(req, { nivel: 5, estado: { linaje: 'maethra', fuerza: 'plena' } });
  assert.equal(otra.ok, false);
  assert.doesNotMatch(otra.motivo, /ikkra/i, 'no dice de qué dios es');
});
test('3.31 · la familia viene con la sangre de su dios (cualquier fuerza menos «sin sangre»)', () => {
  for (const [id, f] of Object.entries(FAMILIAS)) {
    assert.equal(familiaDeSangre(D.linajes, f.dios, 'rastro'), id);
    assert.equal(familiaDeSangre(D.linajes, f.dios, 'ninguna'), null);
    assert.equal(familiaSugerida(FAMILIAS, D.linajes, f.dios), id);
  }
  assert.equal(familiaDeSangre(D.linajes, 'maethra', 'plena'), null);
  assert.equal(familiaSugerida(FAMILIAS, D.linajes, 'ninguno'), 'ninguna');
});
test('3.31 · cada etapa explica qué puede y qué no puede el jugador', () => {
  for (const n of [1, 2, 3, 4]) {
    const h = etapaJugadorHTML(n);
    assert.match(h, /Puede:/); assert.match(h, /Todavía no puede:/); assert.match(h, /En la mesa:/);
  }
  assert.equal(Object.keys(ETAPAS_JUGADOR).length, 4);
});
test('3.31 · los desplegables nuevos se explican y avisan si la familia no es de su sangre', () => {
  for (const [tipo, v] of [['car', 'wis'], ['natModo', 'dado'], ['segundaModo', 'fija'], ['reservaModo', 'dados'], ['principal', ''], ['etapa', 2]])
    assert.ok(explicarOpcion(tipo, v, { ramas: D.ramas }).length > 20, `${tipo}`);
  const ctx = { familias: FAMILIAS, linajes: D.linajes, linaje: 'maethra' };
  assert.match(explicarOpcion('familia', 'sombra', ctx), /Ojo:/);
  assert.doesNotMatch(explicarOpcion('familia', 'sombra', { ...ctx, linaje: 'nocta' }), /Ojo:/);
  for (const k of ['car', 'etapa', 'linaje', 'familia', 'fuerza', 'principal', 'reservaModo']) assert.ok(AYUDA_CAMPO[k]);
  assert.ok(Object.keys(AYUDA_SECCION).length >= 12);
});

test('el índice de obtención refleja requisitos y automatización reales de los 231 dones de sangre', () => {
  const guia = JSON.parse(readFileSync(new URL('../docs/DOTES_Y_OBTENCION.json', import.meta.url), 'utf8'));
  const porId = new Map((guia.dotesDetalle ?? []).map(d => [d.id, d]));
  const legados = D.dotes.filter(d => d.legado);
  assert.equal(legados.length, D.legados.legados * 11);
  for (const d of legados) {
    const detalle = porId.get(d.id);
    assert.ok(detalle, `${d.id}: falta en el índice de obtención`);
    assert.equal(detalle.nombre, d.nombre, `${d.id}: nombre desincronizado`);
    assert.equal(detalle.trazos, d.trazos, `${d.id}: coste desincronizado`);
    assert.deepEqual(detalle.requisitos, d.requisitos, `${d.id}: requisitos desincronizados`);
    assert.equal(detalle.automatizacion, d.automatizacion, `${d.id}: clasificación de uso desincronizada`);
  }
  assert.equal(legados.filter(d => d.requisitos?.dm === true).length, legados.length);
  assert.equal(legados.filter(d => (d.requisitos?.linajes ?? []).length > 0 && d.requisitos?.fuerzaMin).length, legados.length);
});
test('las excepciones de legado distinguen lógica de runtime, botón y beneficios de mesa', () => {
  const legados = D.dotes.filter(d => d.legado);
  const logica = legados.filter(d => String(d.automatizacion ?? '').startsWith('Automática:')).map(d => d.id).sort();
  const activos = legados.filter(d => !!d.poder);
  const mesa = legados.filter(d => String(d.automatizacion ?? '').startsWith('En la mesa:'));
  const parciales = legados.filter(d => String(d.automatizacion ?? '').startsWith('Automática parcial:')).map(d => d.id).sort();
  assert.deepEqual(logica, ['legado-ashka-3-3', 'legado-orun-3-1', 'legado-thalos-1-1', 'legado-thalos-1-3', 'legado-thalos-2-2', 'legado-varro-1-1', 'legado-vhaeros-1-1']);
  assert.deepEqual(activos.map(d => d.id), ['legado-thalos-1-2']);
  assert.deepEqual(parciales, ['legado-ashka-1-1', 'legado-nerys-marca', 'legado-thalos-marca']);
  assert.equal(mesa.length, 220, 'Paso del vendaval, Frío que canta y Pulmón de marea son parciales; Manos de aprendiz, Alas y Piel escamosa son automáticas');
});

test('Piel escamosa de Vhaeros aplica solo +1 a CA sin sustituir armadura ni escudo', () => {
  const piel = D.dotes.find(d => d.id === 'legado-vhaeros-1-1');
  assert.ok(piel, 'Piel escamosa debe estar en el catálogo generado');
  assert.deepEqual(piel.efecto?.ae, [['system.attributes.ac.bonus', 2, 1]],
    'el bono debe ser aditivo y aplicado mediante Active Effect de D&D 5e');
  assert.ok(piel.requisitos?.linajes?.includes('vhaeros'));
  assert.equal(piel.requisitos?.fuerzaMin, 'debil');
});

test('Shikotsumyaku comparte técnicas óseas, pero no hereda el legado divino de Varro', () => {
  const dones = D.dotes.filter(d => d.legado === 'varro');
  const ids = dones.map(d => d.id);
  assert.equal(dones.length, 11, 'Varro conserva su árbol completo');

  for (const d of dones) {
    assert.deepEqual(d.requisitos.linajes, ['varro', 'magnetica'], d.id + ': solo Varro y Magnetismo heredan este legado');

    const magnetismo = requisitoDote(d.requisitos, {
      nivel: 20,
      estado: { linaje: 'magnetica', fuerza: 'plena', dotes: ids }
    });
    assert.equal(magnetismo.ok, true, d.id + ': Magnetismo es el sublinaje admitido');
    assert.equal(magnetismo.pideDM, true, d.id + ': sigue requiriendo concesión del DM');

    const shikotsumyaku = requisitoDote(d.requisitos, {
      nivel: 20,
      estado: { linaje: 'kg-kaguya', fuerza: 'plena', dotes: ids }
    });
    assert.equal(shikotsumyaku.ok, false, d.id + ': Shikotsumyaku no concede el legado de Varro');
  }
});

test('cada legado reconoce sus sublinajes declarados al adquirir las 11 dotes del árbol', () => {
  for (const [id, alias, familia, sublinajes] of LEGADOS) {
    const dotes = D.dotes.filter(d => d.legado === id);
    const ids = dotes.map(d => d.id);
    assert.equal(dotes.length, 11, `${id}: árbol incompleto`);
    for (const linaje of [id, ...(sublinajes ?? [])]) {
      for (const d of dotes) {
        const resultado = requisitoDote(d.requisitos, {
          nivel: 20,
          estado: { linaje, fuerza: 'plena', dotes: ids }
        });
        assert.equal(resultado.ok, true, `${id}/${linaje}/${d.id}: ${resultado.motivo ?? 'no reconoce el linaje'}`);
        assert.equal(resultado.pideDM, true, `${d.id}: el DM debe conceder el legado`);
      }
    }
  }
});
test('Presión limita Desequilibrado al primer daño de Agua durante el turno de combate', () => {
  const presion = D.dotes.find(d => d.id === 'legado-thalos-2-2');
  assert.match(presion.texto, /Durante tu turno de combate/);
  assert.match(presion.texto, /la primera criatura/);
  assert.match(presion.texto, /Solo afecta a una criatura por turno/);
  assert.match(presion.texto, /no se activa fuera de combate ni si el uso no causa daño/);
  assert.match(presion.automatizacion, /^Automática:/);
});
