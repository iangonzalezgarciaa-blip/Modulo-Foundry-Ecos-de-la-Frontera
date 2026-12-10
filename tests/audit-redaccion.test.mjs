import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { agregarReaccionesRango01, auditarTecnicasGrado01, textosAPies } from '../scripts/verbe-327.js';
import { auditarCatalogoRedaccion, auditarRedaccionTecnica, prepararCatalogoRedaccion } from '../tools/audit-redaccion-tecnicas.mjs';
import { aPiesTexto } from '../scripts/verbe-327.js';

test('la auditoría editorial cubre las 953 técnicas reales, incluidas las cuatro reacciones dinámicas', () => {
  const D = readCatalog();
  const base = D.tecnicas.length;
  assert.equal(base, 949, 'el archivo base conserva 949 técnicas');
  prepararCatalogoRedaccion(D);
  assert.match(D.tecnicas.find(t => t.id === 'cuerpo-lluvia').texto, /cada golpe se resuelve con su propia tirada de ataque y daño/i);
  assert.equal(D.tecnicas.filter(t => ['sello-resguardo','pulso-amortiguador','umbral-paso-fugaz','vasija-manto-huesped'].includes(t.id)).length, 4, 'se incorporan las cuatro reacciones del catálogo jugable');
  const ids = new Set(D.tecnicas.map(t => t.id));
  for (const id of ['sello-resguardo', 'pulso-amortiguador', 'umbral-paso-fugaz', 'vasija-manto-huesped']) {
    assert.ok(ids.has(id), `la auditoría incluye ${id}`);
  }
  const informe = auditarCatalogoRedaccion(D.tecnicas);
  assert.equal(informe.total, 953, 'la pasada normalizada sigue evaluando las 953 fichas reales');
  assert.equal(informe.conAlertas, 0, `la nueva ficha guiada no introduce alertas editoriales: ${JSON.stringify(informe.filas.filter(f => f.issues.length).map(f => ({id:f.id,issues:f.issues.map(x=>x.codigo)})))}`);
  const quiebre = D.tecnicas.find(t => t.id === 'tierra-quiebre');
  assert.match(quiebre.texto, /cae 20 ft/i, 'el texto original de la técnica se muestra en pies');
  assert.match(quiebre.item.system.description.value, /20 ft/i, 'la ficha guiada exportada refleja la unidad del cliente');
  assert.match(D.tecnicas.find(t => t.id === 'pacto-mensajero').texto, /166667 ft/);
  assert.match(D.tecnicas.find(t => t.id === 'rastro-hilo-vida').texto, /100000 ft/);
  assert.match(D.tecnicas.find(t => t.id === 'tierra-muro-barro').texto, /1 ft de grosor/);
  assert.match(D.tecnicas.find(t => t.id === 'tierra-muralla').texto, /0.5 ft/);
  assert.match(D.tecnicas.find(t => t.id === 'vida-rastro-lectura-polvo').texto, /11.1 ft²/);
  const disparadoresNoVisibles = informe.filas
    .filter(f => f.issues.some(x => x.codigo === 'disparador-no-visible-en-ficha'))
    .map(f => f.id);
  const reaccionesSinDisparador = informe.filas
    .filter(f => f.issues.some(x => x.codigo === 'reaccion-sin-disparador'))
    .map(f => f.id);
  const detalleAlertas = informe.filas.filter(f => f.issues.length).map(f => ({ id: f.id, issues: f.issues.map(x => x.codigo) }));
  assert.deepEqual(disparadoresNoVisibles, [], `disparadores estructurados ausentes de la ficha: ${disparadoresNoVisibles.join(', ')}`);
  assert.deepEqual(reaccionesSinDisparador, [], `reacciones sin disparador: ${reaccionesSinDisparador.join(', ')}`);
  assert.equal(informe.sinAlertas + informe.conAlertas, 953, 'todas las técnicas tienen una fila de auditoría');
});

test('3.89 · los límites de blancos de cuatro técnicas coinciden con lo que prometen sus textos', () => {
  const D = readCatalog();
  const casos = [
    ['pacto-lechuzas', 3, /tú y hasta tres criaturas/i],
    ['familia-voz-mente', 4, /hasta cuatro criaturas/i],
    ['sangre-cendra-horno', 6, /hasta seis criaturas/i],
    ['hilo-ultimo-titiritero', 3, /hasta tres criaturas/i]
  ];
  for (const [id, cantidad, texto] of casos) {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, `existe la técnica ${id}`);
    assert.equal(t.item.system.target.affects.count, String(cantidad), `${id}: límite nativo de blancos`);
    assert.equal(t.blancos, cantidad, `${id}: límite declarado en el catálogo`);
    assert.match(t.texto, texto, `${id}: el texto explica el mismo máximo`);
  }
});

test('3.90 · la ficha aclara los blancos, el control sostenido y los estados Quebrado', () => {
  const D = readCatalog();
  prepararCatalogoRedaccion(D);
  const tec = id => {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, `existe ${id}`);
    return t;
  };

  const cien = tec('cuerpo-cien-pasos');
  assert.equal(cien.item.system.target.affects.count, '5');
  assert.match(cien.texto, /hasta cinco criaturas distintas/i);
  assert.match(cien.texto, /cada una hace su propia salvación de Destreza/i);
  assert.match(cien.texto, /tú no eres un objetivo/i);
  assert.match(cien.texto, /si la supera, recibe la mitad/i);
  assert.match(cien.texto, /si falla, recibe el daño completo/i);

  const indra = tec('mirada-aster-indra');
  assert.match(indra.texto, /línea de 500 ft/i);
  assert.match(indra.texto, /toda criatura que esté en la franja hace su propia salvación de Destreza/i);
  assert.match(indra.texto, /mitad de 13d6 de relámpago/i);
  assert.match(indra.texto, /afecta también a tus aliados/i);
  assert.match(indra.texto, /la línea es instantánea/i);
  assert.equal(indra.item.system.target.template.type, 'line');
  assert.equal(indra.item.system.target.template.size, 150);
  assert.equal(indra.item.system.target.template.units, 'm');
  assert.equal(indra.item.system.duration.units, 'inst');

  const tierra = tec('tierra-quiebre');
  assert.match(tierra.texto, /los edificios dentro del área reciben 50 de daño por turno/i);

  const presa = tec('cuerpo-presa');
  assert.match(presa.texto, /salvación de Fuerza/i);
  assert.match(presa.texto, /2d6 contundente/i);
  assert.match(presa.texto, /al inicio de cada uno de sus turnos mientras siga atrapado/i);
  assert.match(presa.texto, /Concentración \(hasta 1 minuto\)/i);

  const red = tec('rayo-red');
  assert.match(red.texto, /cubo de 10 ft/i);
  assert.match(red.texto, /salvación de Destreza/i);
  assert.match(red.texto, /2d6 de relámpago/i);
  assert.match(red.texto, /al inicio de cada uno de sus turnos mientras siga atrapada/i);
  assert.match(red.texto, /Concentración \(hasta 1 minuto\)/i);

  for (const [id, caracteristica, dano] of [
    ['pulso-latido-roto', 'Constitución', '3d6 de daño necrótico'],
    ['quietud-respiracion-ajena', 'Constitución', '3d6 de daño de fuerza'],
    ['sello-destempla', 'Constitución', '3d6 de daño de fuerza']
  ]) {
    const t = tec(id);
    assert.ok(t.ruptura?.includes('ecosQuebrado'), `${id}: aplica la ruptura Quebrado`);
    assert.match(t.texto, new RegExp(`salvación de ${caracteristica}`, 'i'));
    assert.ok(t.texto.includes(dano), `${id}: cifra y tipo de daño declarados`);
    assert.match(t.texto, /queda Quebrado hasta el final de su próximo turno/i);
    assert.match(t.texto, /si supera la salvación, evita el daño y Quebrado/i);
  }
});

test('una distancia explícita en pies sigue siendo precisa tras convertir 3 m a 10 ft', () => {
  const texto = aPiesTexto('Con el rollo, llega 3 m más lejos y la dificultad para soltarse sube 1.');
  assert.equal(texto, 'Con el rollo, llega 10 ft más lejos y la dificultad para soltarse sube 1.');
  const resultado = auditarRedaccionTecnica({
    id: 'distancia-pies-prueba',
    n: 'Prueba de alcance',
    texto,
    textoJ: texto,
    t: 'A',
    item: { system: {
      activation: { type: 'action' },
      range: { units: 'ft', value: 10 },
      duration: { units: 'inst', value: null },
      target: { template: {} },
      activities: { test: { type: 'utility' } },
      description: { value: '<h3>Qué hace</h3><p>Con el rollo, llega 10 ft más lejos.</p><h3>Cómo se usa</h3><h3>Qué cuesta</h3>' }
    } }
  });
  assert.equal(resultado.issues.some(x => x.codigo === 'cantidad-imprecisa'), false);
});

test('3.90 · los usos cotidianos de Cuerpo aparecen en el catálogo y en la ficha visible', () => {
  const D = readCatalog();
  const ids = [
    'cuerpo-golpe-hondo', 'cuerpo-guardia', 'cuerpo-impulso',
    'cuerpo-nudos-libres', 'cuerpo-postura', 'cuerpo-aguantar',
    'cuerpo-codazo', 'cuerpo-martillo', 'cuerpo-lluvia',
    'familia-mano-gigante', 'cuerpo-palma-desvia', 'cuerpo-juntura',
    'cuerpo-escape', 'cuerpo-salto', 'cuerpo-sombra-danzante'
  ];
  assert.equal(ids.length, 15);
  for (const id of ids) {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, `existe ${id}`);
    assert.equal((t.texto.match(/Fuera de combate:/g) ?? []).length, 1, `${id}: una sección cotidiana, sin duplicarla al regenerar`);
    assert.match(t.texto, /\\n\\nFuera de combate:/, `${id}: el texto queda separado por saltos reales`);
    assert.match(t.item.system.description.value, /Fuera de combate:/, `${id}: la ficha visible incluye la sección`);
    assert.doesNotMatch(t.texto, /\\\\n\\\\nFuera de combate:/, `${id}: no muestra los caracteres literales \\\\n`);
  }

  assert.match(D.tecnicas.find(x => x.id === 'cuerpo-impulso').texto, /caída segura solo cubre 20 ft/i);
  assert.match(D.tecnicas.find(x => x.id === 'cuerpo-postura').texto, /haces esa tirada con ventaja/i);
  assert.match(D.tecnicas.find(x => x.id === 'cuerpo-postura').texto, /sin una tirada de resistencia/i);
  for (const id of ['familia-mano-gigante','cuerpo-escape','cuerpo-sombra-danzante']) {
    assert.match(D.tecnicas.find(x => x.id === id).texto, /10 ft/i, `${id}: el uso adicional mantiene la unidad de la ficha`);
  }
  assert.match(D.tecnicas.find(x => x.id === 'cuerpo-aguantar').texto, /antes de restarla de tus PG/i);
});
