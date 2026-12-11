import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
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


test('Varro: sus 11 dones respetan sangre, fuerza, niveles, cadena de rama y concesión del DM', () => {
  const dones = D.dotes.filter(d => d.cat === 'legado-varro').sort((a,b) => a.id.localeCompare(b.id));
  assert.equal(dones.length, 11, 'Marca + nueve escalones + Destino');
  const porId = id => dones.find(d => d.id === id);
  const marca = porId('legado-varro-marca');
  assert.equal(marca.trazos, 1);
  assert.equal(marca.requisitos.nivel, 1);
  assert.equal(marca.requisitos.fuerzaMin, 'rastro');
  assert.deepEqual(marca.requisitos.linajes, ['varro','magnetica']);
  assert.equal(requisitoDote(marca.requisitos, {nivel:1,estado:{linaje:'varro',fuerza:'rastro',dotes:[]}}).ok, true);
  assert.equal(requisitoDote(marca.requisitos, {nivel:1,estado:{linaje:'magnetica',fuerza:'rastro',dotes:[]}}).ok, true,
    'Magnetismo pertenece al legado de Varro como sublinaje reconocido');
  assert.equal(requisitoDote(marca.requisitos, {nivel:1,estado:{linaje:'kg-kaguya',fuerza:'plena',dotes:[]}}).ok, false,
    'Shikotsumyaku se relaciona con Varro, pero no recibe automáticamente el legado divino de Varro');

  for (const rama of [1,2,3]) {
    const anteriores = ['legado-varro-marca'];
    for (const [escalon,nivel,fuerza,trazos] of [[1,3,'debil',2],[2,7,'media',3],[3,13,'plena',4]]) {
      const id = `legado-varro-${rama}-${escalon}`;
      const d = porId(id);
      assert.ok(d, id + ': dote presente');
      assert.equal(d.trazos, trazos, id + ': coste en Trazos');
      assert.equal(d.requisitos.nivel, nivel, id + ': nivel');
      assert.equal(d.requisitos.fuerzaMin, fuerza, id + ': fuerza mínima');
      assert.deepEqual(d.requisitos.linajes, ['varro','magnetica'], id + ': linajes del legado Varro');
      assert.deepEqual(d.requisitos.dotes, [anteriores.at(-1)], id + ': prerequisito de la misma rama');
      const contexto = {nivel,estado:{linaje:'varro',fuerza,dotes:[...anteriores]}};
      const acceso = requisitoDote(d.requisitos,contexto);
      assert.equal(acceso.ok,true,id + ': se puede obtener al cumplir todos los requisitos');
      assert.equal(acceso.pideDM,true,id + ': requiere concesión del DM');
      assert.equal(requisitoDote(d.requisitos,{...contexto,estado:{...contexto.estado,linaje:'kg-kaguya'}}).ok,false,
        id + ': no se desbloquea solo por Shikotsumyaku');
      if (fuerza !== 'debil') {
        const fuerzaInsuficiente = fuerza === 'media' ? 'debil' : 'media';
        assert.equal(requisitoDote(d.requisitos,{...contexto,estado:{...contexto.estado,fuerza:fuerzaInsuficiente}}).ok,false,
          id + ': bloquea una fuerza inferior');
      }
      assert.equal(requisitoDote(d.requisitos,{...contexto,estado:{...contexto.estado,dotes:anteriores.slice(0,-1)}}).ok,false,
        id + ': bloquea saltarse el escalón anterior');
      assert.match(d.automatizacion,/Beneficio de mesa/i,id + ': no se presenta falsamente como automatización');
      assert.match(d.automatizacion,/DM/i,id + ': la concesión manual queda explícita');
      anteriores.push(id);
    }
  }

  const destino = porId('legado-varro-destino');
  assert.equal(destino.trazos,6);
  assert.equal(destino.requisitos.nivel,17);
  assert.equal(destino.requisitos.fuerzaMin,'plena');
  assert.deepEqual(destino.requisitos.algunaDote,['legado-varro-1-3','legado-varro-2-3','legado-varro-3-3']);
  const completa = {nivel:17,estado:{linaje:'varro',fuerza:'plena',dotes:['legado-varro-marca','legado-varro-2-1','legado-varro-2-2','legado-varro-2-3']}};
  assert.equal(requisitoDote(destino.requisitos,completa).ok,true,'un último escalón de cualquiera de las tres ramas abre el Destino');
  assert.equal(requisitoDote(destino.requisitos,{...completa,estado:{...completa.estado,dotes:['legado-varro-marca']}}).ok,false,'sin un final de rama no abre el Destino');
  assert.equal(requisitoDote(destino.requisitos,{...completa,nivel:16}).ok,false,'antes de nivel 17 no abre el Destino');
  assert.equal(requisitoDote(destino.requisitos,{...completa,estado:{...completa.estado,fuerza:'media'}}).ok,false,'requiere sangre Plena');
  assert.equal(requisitoDote(destino.requisitos,completa).pideDM,true,'el DM concede el Destino');
  assert.match(destino.automatizacion,/Beneficio de mesa/i);
});
