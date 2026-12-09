import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { fichaLecturaHTML } from '../scripts/verbe-reading.js';
import { agregarReaccionesRango01 } from '../scripts/verbe-327.js';

const D = readCatalog();

const tecFrom = (datos, id) => {
  const found = datos.tecnicas.find(t => t.id === id);
  assert.ok(found, `existe la técnica ${id}`);
  return found;
};

const tec = id => {
  const found = D.tecnicas.find(t => t.id === id);
  assert.ok(found, `existe la técnica ${id}`);
  return found;
};

test('Patada que eleva explica la salvación de Fuerza sin cambiar su efecto posterior', () => {
  const t = tec('cuerpo-patada');
  assert.match(t.texto, /el blanco hace una salvación de Fuerza contra la dificultad de tu Verbe/i);
  assert.match(t.texto, /si tiene éxito, evita el lanzamiento/i);
  assert.match(t.texto, /si falla, sube 3 m y cae Derribado con 1d6 de daño/i);
  assert.match(t.texto, /golpe sin armas como reacción/i);
});

test('La tierra se abre identifica cada salvación, su CD y sus consecuencias', () => {
  const t = tec('tierra-quiebre');
  assert.match(t.texto, /salvación de Destreza contra la dificultad de tu Verbe cada turno/i);
  assert.match(t.texto, /salvación de Constitución contra esa dificultad; si falla, la pierde/i);
  assert.match(t.texto, /sobre una de ellas hace una salvación de Destreza contra la dificultad de tu Verbe; si falla, cae 6 m/i);
  const sistema = t.item.system;
  assert.equal(sistema.target.template.type, 'sphere');
  assert.equal(Number(sistema.target.template.size), 30);
  assert.equal(Number(sistema.range.value), 150);
});

test('Empujón de Verbe no inventa una distancia y conserva salvación y daño de la ficha', () => {
  const t = tec('forma-pura-empujon');
  assert.match(t.texto, /salvación de Fuerza contra la dificultad de tu Verbe/i);
  assert.match(t.texto, /si tiene éxito, evita el daño y el empuje/i);
  assert.match(t.texto, /la ficha no fija la distancia del empuje: el DM resuelve el desplazamiento/i);
  const actividad = Object.values(t.item.system.activities ?? {})[0];
  assert.equal(actividad.type, 'save');
  assert.deepEqual(actividad.save.ability, ['str']);
  assert.equal(Number(actividad.damage.parts[0].number), 1);
  assert.equal(Number(actividad.damage.parts[0].denomination), 10);
});

test('las fichas completas muestran el disparador estructurado de las reacciones', () => {
  const dintel = tec('divino-dhoren-dintel');
  assert.equal(dintel.item.system.activation.type, 'reaction');
  assert.equal(dintel.item.system.activation.condition, 'Antes de resolver un ataque que ves contra ti.');
  const htmlDintel = fichaLecturaHTML(dintel);
  assert.ok(htmlDintel.includes('<dt>Se activa cuando</dt>'));
  assert.ok(htmlDintel.includes(dintel.item.system.activation.condition));

  const reaccionesConDisparador = D.tecnicas.filter(t =>
    (t.t === 'R' || t.item?.system?.activation?.type === 'reaction') &&
    String(t.item?.system?.activation?.condition ?? '').trim()
  );
  assert.ok(reaccionesConDisparador.length >= 15);
  for (const t of reaccionesConDisparador) {
    assert.ok(fichaLecturaHTML(t).includes('<dt>Se activa cuando</dt>'), t.id);
    assert.ok(fichaLecturaHTML(t).includes(t.item.system.activation.condition), t.id);
  }
});

test('las cuatro reacciones dinámicas también reciben ficha completa y su disparador', () => {
  const datos = readCatalog();
  assert.equal(agregarReaccionesRango01(datos), 4);
  for (const id of ['sello-resguardo', 'pulso-amortiguador', 'umbral-paso-fugaz', 'vasija-manto-huesped']) {
    const t = tecFrom(datos, id);
    const condition = t.item.system.activation.condition;
    const html = t.item.system.description.value;
    assert.ok(condition, id);
    assert.ok(html.includes('<h3>Qué es</h3>'), id);
    assert.ok(html.includes('<h3>Cómo se usa</h3>'), id);
    assert.ok(html.includes('<dt>Se activa cuando</dt>'), id);
    assert.ok(html.includes(condition), id);
  }
});

test('las salvaciones secundarias no estructuradas se identifican como resolución manual del DM', () => {
  const ids = [
    'cuerpo-martillo','cuerpo-patada','forma-lanza','tierra-quiebre',
    'hilo-ata','hilo-hormiga','familia-colmillo-doble','pulso-amarga',
    'pulso-filo','quietud-respirar','quietud-dar','quietud-estado',
    'quietud-puno-mundo','quietud-uno','quietud-mundo-presta',
    'quietud-ser-valle','rastro-entero','sangre-voz'
  ];
  assert.equal(ids.length, 18);
  for (const id of ids) {
    const t = tec(id);
    const acts = Object.values(t.item.system.activities ?? {});
    assert.equal(acts.some(a => a.type === 'save'), false, id);
    assert.ok(
      fichaLecturaHTML(t).includes('el DM la solicita cuando se cumpla la condición indicada en «Qué hace»'),
      id
    );
  }
});
