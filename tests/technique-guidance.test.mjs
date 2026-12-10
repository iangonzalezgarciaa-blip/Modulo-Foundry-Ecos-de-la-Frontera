import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { MockActor, MockItem, resetEnvironment } from './helpers/foundry.mjs';
import { readCatalog } from '../tools/catalog.mjs';
import { auditarRedaccionTecnica } from '../tools/audit-redaccion-tecnicas.mjs';
import * as V from '../scripts/verbe.js';
import { funcionTecnica, fichaLecturaHTML } from '../scripts/verbe-reading.js';
import { agregarReaccionesRango01 } from '../scripts/verbe-327.js';

const D = readCatalog();
const tec = id => D.tecnicas.find(t => t.id === id);
beforeEach(() => { resetEnvironment(); V.usarDatos(D, 'activo'); game.user = game.users.get('player'); });
const panel = a => new V.PanelVerbe(a);
const agregar = (a, id) => { const item = new MockItem(V.datosItem(a, tec(id)), a); a.items.push(item); return item; };

test('la ficha distingue ataque, reacción defensiva y refuerzo estacionario sin leer los límites como beneficios', () => {
  assert.equal(funcionTecnica(tec('pulso-gris')), 'ataque',
    '«no recupera puntos de vida» no convierte un ataque en curación');

  const dinamicas = readCatalog();
  agregarReaccionesRango01(dinamicas);
  assert.equal(funcionTecnica(dinamicas.tecnicas.find(t => t.id === 'pulso-amortiguador')), 'defensa',
    'una reacción que reduce daño y dice «no cura» sigue siendo una defensa');
  assert.equal(funcionTecnica(dinamicas.tecnicas.find(t => t.id === 'umbral-paso-fugaz')), 'defensa',
    'una reacción que fuerza repetir el ataque con desventaja se clasifica como defensa');
  assert.equal(funcionTecnica(tec('quietud-quieto')), 'refuerzo',
    '«termina cuando te mueves» no convierte un beneficio mientras permaneces quieto en movimiento');
  const lumbre = fichaLecturaHTML(tec('divino-gracefeel-lumbre'));
  assert.match(lumbre, /<dt>Curación<\/dt><dd>2d6<\/dd>/,
    'una actividad nativa heal no debe mostrarse como daño');
  assert.doesNotMatch(lumbre, /<dt>Daño<\/dt><dd>2d6<\/dd>/);
});

test('las fichas con requisitos narrativos o dependientes del DM explican quién determina el requisito', () => {
  assert.match(tec('sello-cosecha-espiritus').texto, /el DM establece el número de participantes/);
  assert.match(tec('sello-cuatro-simbolos').texto, /el DM determina si el recipiente sirve/);
  assert.match(tec('pacto-perro-divisible').texto, /el DM considere capaz/);
  assert.match(tec('mirada-aster-indra').texto, /requisito de historia con el DM/);
});

test('la técnica de clones masivos declara los topes habilitados por sus dotes', () => {
  const texto = tec('forma-clones-masivos').texto;
  assert.match(texto, /hasta dos copias/);
  assert.match(texto, /hasta tres/);
});

test('el diagnóstico enumera todos los bloqueos detectables y cómo obtener cada requisito', () => {
  const a = new MockActor(5, { rangos: { forma: 1 }, nats: [] });
  const t = D.tecnicas.find(x => !x.retirada && x.rama === 'forma' && Number(x.g) >= 6);
  assert.ok(t, 'Debe existir una técnica alta de Forma en el catálogo.');
  const plan = V.diagnosticoRequisitosTecnica(a, t);
  assert.ok(plan.faltan.length > 0);
  assert.ok(plan.faltan.every(x => x.motivo && x.como), 'Cada bloqueo debe explicar requisito y vía para obtenerlo.');
  assert.ok(plan.dotes.length > 0, 'Los grados altos deben identificar las dotes de senda o ascensión que faltan.');
});

test('el bloqueo de Pulso dirige a la dote exacta que abre la rama', () => {
  const a = new MockActor(5, { rangos: {}, nats: [] });
  const t = D.tecnicas.find(x => !x.retirada && x.rama === 'pulso');
  const plan = V.diagnosticoRequisitosTecnica(a, t);
  const bloqueo = plan.faltan.find(x => x.clave === 'rama');
  assert.ok(bloqueo);
  assert.match(bloqueo.motivo, /Control fino del Verbe/);
  assert.match(bloqueo.como, /Mejorar → Dotes/);
  assert.match(bloqueo.como, /Control fino del Verbe/);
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
  assert.match(html, /data-action="irMejorasPersonalesTec"/);
  assert.match(html, /Explorar dotes y mejoras personales/);
});

test('el diagnóstico conserva un bloqueo adicional aunque ya haya detectado otros requisitos', () => {
  const a = new MockActor(5, { rangos: { forma: 1 }, nats: [] });
  const t = D.tecnicas.find(x => !x.retirada && x.rama === 'forma' && Number(x.g) >= 6);
  const plan = V.diagnosticoRequisitosTecnica(a, t, {
    ok: false, estudio: true, motivo: 'La está estudiando: practica un día más desde Aprender.'
  });
  assert.ok(plan.faltan.some(x => x.clave === 'estudio'));
  const estudio = plan.faltan.find(x => x.clave === 'estudio');
  assert.match(estudio.como, /práctica diaria válida/);
});

test('las recomendaciones por técnica incluyen las dotes que realmente mejoran su rama y su función', () => {
  const actor = new MockActor(5);
  const curativa = {
    id: 'prueba-pulso-curativa', rama: 'pulso', sec: 'pulso', g: 1,
    item: { flags: { 'ecos-frontera': { verbe: { sec: 'pulso', rama: 'pulso' } } },
      system: { activities: { curar: { type: 'heal' } }, duration: { units: 'inst', value: 0 }, range: { units: 'touch', value: 0 } } }
  };
  const dano = {
    ...curativa, id: 'prueba-pulso-dano',
    item: { ...curativa.item, system: { ...curativa.item.system, activities: { golpear: { type: 'damage' } } } }
  };
  const sugeridas = V.dotesRelacionadasTecnica(curativa, actor);
  const senda = sugeridas.find(d => d.id === 'senda-pulso-2');
  assert.ok(senda, 'La mejora que aumenta la curación de Pulso debe sugerirse en técnicas curativas.');
  assert.match(senda.recomendacion, /Aumenta la curación/);
  assert.ok(!V.dotesRelacionadasTecnica(dano, actor).some(d => d.id === 'senda-pulso-2'),
    'La mejora de curación no debe recomendarse para una técnica que solo hace daño.');
});

test('el texto corregido se refleja en la ficha visible del jugador y en la auditoría', () => {
  assert.match(tec('pulso-pudrir').texto, /sus puntos de vida máximos no pueden bajar de 1/i);
  assert.match(tec('viento-filo-creciente').texto, /línea recta hasta 120 ft/i);
  assert.match(tec('rastro-entero').texto, /entorno del Vorrh/i);
  assert.match(tec('pulso-pudrir').item.system.description.value, /sus puntos de vida máximos no pueden bajar de 1/i);
});

test('la guía de dotes está disponible aunque una técnica no tenga una dote exclusiva enlazada', async () => {
  const a = new MockActor(5); agregar(a, 'fuego-aliento');
  const p = panel(a); p.pestana = 'jugar';
  const html = await p._renderHTML();
  assert.match(html, /Explorar dotes y mejoras personales/);
  assert.match(html, /data-action="irMejorasPersonalesTec"/);
});

test('la auditoría reconoce la explicación de salvación generada para el jugador', () => {
  const t = {
    id: 'prueba-salvacion-guiada', n: 'Prueba', g: 1, rama: 'forma',
    texto: 'Una descarga alcanza al objetivo.',
    item: { system: {
      activation: { type: 'action' }, range: { units: 'm', value: 9 }, duration: { units: 'inst' },
      activities: { test: { type: 'save', save: { ability: 'dex' }, damage: { parts: [{ number: 1, denomination: 6 }] } } },
      description: { value: '<p>Qué hace</p><p>Cómo se usa</p><p>Qué cuesta</p>' }
    } }
  };
  const r = auditarRedaccionTecnica(t);
  assert.ok(!r.issues.some(x => x.codigo === 'salvacion-no-explicada'));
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
