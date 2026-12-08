import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MockActor, MockItem, resetEnvironment } from './helpers/foundry.mjs';
import { readCatalog } from '../tools/catalog.mjs';
import * as V from '../scripts/verbe.js';

const D = readCatalog();
const tec = id => D.tecnicas.find(t => t.id === id);
beforeEach(() => { resetEnvironment(); V.usarDatos(D, 'activo'); game.user = game.users.get('player'); });
const panel = a => new V.PanelVerbe(a);
const agregar = (a, id) => { const item = new MockItem(V.datosItem(a, tec(id)), a); a.items.push(item); return item; };

test('el diagnóstico enumera todos los bloqueos detectables y cómo obtener cada requisito', () => {
  const a = new MockActor(5, { rangos: { forma: 1 }, nats: [] });
  const t = D.tecnicas.find(x => !x.retirada && x.rama === 'forma' && Number(x.g) >= 6);
  assert.ok(t, 'Debe existir una técnica alta de Forma en el catálogo.');
  const plan = V.diagnosticoRequisitosTecnica(a, t);
  assert.ok(plan.faltan.length > 0);
  assert.ok(plan.faltan.every(x => x.motivo && x.como), 'Cada bloqueo debe explicar requisito y vía para obtenerlo.');
  assert.ok(plan.dotes.length > 0, 'Los grados altos deben identificar las dotes de senda o ascensión que faltan.');
});

test('la tienda explica por qué no se accede y ofrece navegación de mejora por técnica', async () => {
  const a = new MockActor(5, { rangos: { forma: 1 }, nats: [] });
  const p = panel(a); p.pestana = 'tienda';
  p.filtro = { rama: '', grado: '', nat: '', texto: '', solo: false, agrupar: 'rama' };
  const html = await p._renderHTML();
  assert.match(html, /Por qué no puedes acceder todavía y cómo conseguirlo/);
  assert.match(html, /Mejorar Forma/);
  assert.match(html, /Ver las dotes necesarias/);
});

test('cada técnica aprendida ofrece un acceso directo a cultivar o mejorar su personaje', async () => {
  const a = new MockActor(5); agregar(a, 'fuego-aliento');
  const p = panel(a); p.pestana = 'jugar';
  const html = await p._renderHTML();
  assert.match(html, /Mejorar esta técnica/);
  assert.match(html, /data-action="irCultivoTec" data-id="fuego-aliento"/);
  assert.match(html, /data-action="irRamasTecnica"/);
});

test('la descripción guiada de Foundry se prepara para cada técnica del catálogo, no solo grado 0–1', () => {
  assert.equal(D.tecnicas.filter(t => t.item?.system).length, D.tecnicas.length,
    'Cada entrada del catálogo debe tener una ficha de item.');
  for (const t of D.tecnicas) {
    const html = t.item.system.description.value;
    assert.match(html, /Qué es/);
    assert.match(html, /Aspecto/);
    assert.match(html, /Qué hace/);
    assert.match(html, /Cómo se usa/);
    assert.match(html, /Qué cuesta/);
  }
});

test('el botón de rama lleva a la especialidad concreta y permite volver a todas', async () => {
  const a = new MockActor(5);
  const p = panel(a); p.pestana = 'ramas'; p.ramaFoco = 'forma';
  const concreta = await p._renderHTML();
  assert.equal((concreta.match(/class="ecos-verbe-rama /g) ?? []).length, 1);
  assert.match(concreta, /Estás viendo la especialidad vinculada/);
  assert.match(concreta, /data-action="verTodasRamasTecnica"/);
  p.ramaFoco = '';
  const todas = await p._renderHTML();
  assert.ok((todas.match(/class="ecos-verbe-rama /g) ?? []).length > 1);
});
