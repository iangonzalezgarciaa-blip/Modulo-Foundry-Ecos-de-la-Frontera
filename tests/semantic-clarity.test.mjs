import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { fichaLecturaHTML, aspectoTexto, resolucionTexto } from '../scripts/verbe-reading.js';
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

test('la regeneración marcada se anuncia como automática en el inicio del turno', () => {
  const casos = [
    ['pulso-creacion-renovacion', '1d8'],
    ['pulso-renovacion-centenar', '2d8'],
    ['vasija-regeneracion', '1d8']
  ];
  for (const [id, dados] of casos) {
    const t = tec(id);
    const efectos = Array.from(t.item.effects?.contents ?? t.item.effects ?? []);
    assert.ok(
      efectos.some(e => e.flags?.['ecos-frontera']?.verbe?.regenera === dados),
      `${id}: esperado regenera=${dados}; item.effects=${JSON.stringify(efectos)}; meta=${JSON.stringify(t.item.flags?.['ecos-frontera']?.verbe)}; activities=${JSON.stringify(t.item.system.activities)}`
    );
    const html = fichaLecturaHTML(t);
    assert.ok(html.includes(`La curación periódica de ${dados} se aplica automáticamente al comienzo de tu turno`), id);
    assert.ok(!html.includes('La ficha no ejecuta automáticamente curación recurrente'), id);
  }
});

test('los ataques encadenados avisan que los saltos secundarios son una segunda resolución', () => {
  for (const id of ['rayo-salta', 'rayo-cadena', 'rayo-lanza-trueno']) {
    const html = fichaLecturaHTML(tec(id));
    assert.ok(html.includes('saltos a objetivos secundarios'), id);
    assert.ok(html.includes('La actividad resuelve el objetivo inicial'), id);
  }
});

test('la curación periódica sin efecto regenera se marca para resolución manual', () => {
  const manual = {
    texto: 'Al comienzo de cada turno recuperas 1d8 PG mientras mantengas el ritual.',
    item: { system: { activities: { a: { type: 'utility' } } }, effects: [] }
  };
  const lectura = resolucionTexto(manual);
  assert.ok(lectura.includes('curación recurrente'));
  assert.ok(lectura.includes('el DM solicita o aplica cada paso'));
  assert.ok(!lectura.includes('se aplica automáticamente'));
});

test('las salvaciones repetidas por minuto se detectan aunque la regla no use «repite»', () => {
  for (const id of ['quietud-estado', 'quietud-uno', 'quietud-mundo-presta']) {
    const lectura = fichaLecturaHTML(tec(id));
    assert.ok(lectura.includes('salvaciones repetidas'), id);
    assert.ok(lectura.includes('La ficha no ejecuta automáticamente'), id);
  }
});

test('una acción que puede usarse una vez por asalto aparece como paso posterior', () => {
  for (const id of ['familia-voz-mente', 'velo-enlace-grupo']) {
    const lectura = fichaLecturaHTML(tec(id));
    assert.ok(lectura.includes('acciones de turnos posteriores'), id);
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

test('las distancias secundarias distinguen alcance de activación, radio de percepción y viaje', () => {
  const mensajero = tec('pacto-mensajero');
  assert.match(mensajero.texto, /aparece a una distancia de hasta 9 m de ti/i);
  assert.match(mensajero.texto, /destino esté a 50 km o menos/i);
  assert.match(aspectoTexto(mensajero), /Puedes usarla a una distancia de hasta 9 m de ti/i);

  const marcar = tec('rastro-marcar');
  assert.match(marcar.texto, /criatura que esté a 18 m o menos/i);
  assert.match(marcar.texto, /permanece a 1,5 km o menos/i);

  const hallar = tec('rastro-hallar');
  assert.match(hallar.texto, /dentro de un radio de 1,5 km/i);
  assert.match(hallar.texto, /agua corriente y las Barreras/i);

  const ver = tec('rastro-ver-todo');
  assert.match(ver.texto, /dentro de un radio de 1,5 km a tu alrededor/i);

  const marca = tec('sello-marca');
  assert.match(marca.texto, /Tocas un objeto o una superficie/i);
  assert.match(marca.texto, /mientras permanezca dentro de 15 km/i);

  const alarma = tec('sello-alarma');
  assert.match(alarma.texto, /cubo de 6 m de lado/i);
  assert.match(alarma.texto, /punto de origen esté a 9 m o menos/i);
  assert.match(alarma.texto, /señal si estás a 1,5 km o menos del sello/i);
  assert.match(alarma.texto, /el sello se pega al intruso durante 8 h/i);

  const vuelta = tec('sello-vuelta');
  assert.match(vuelta.texto, /Tocas un lugar para dejar allí una marca/i);
  assert.match(vuelta.texto, /volver a ese lugar si estás a 1,5 km o menos/i);

  const amanecer = tec('sangre-vhaeros-amanecer');
  assert.match(amanecer.texto, /esfera de 18 m/i);
  assert.match(amanecer.texto, /cielo clarea visualmente hasta un radio de 1,5 km/i);
  assert.match(amanecer.texto, /esa claridad no amplía la esfera/i);

  const caminos = tec('divino-madre-caminos');
  assert.match(caminos.texto, /punto de origen esté a 18 m o menos/i);
  assert.match(caminos.texto, /recorrer hasta 1 km/i);
  assert.match(caminos.texto, /El kilómetro es la distancia del viaje desde el umbral, no el alcance para prepararlo/i);
});

test('las repeticiones de salvación, el daño recurrente y las acciones posteriores se distinguen', () => {
  const casos = [
    ['agua-prision', 'salvaciones repetidas'],
    ['sello-pulso-detenido', 'salvaciones repetidas'],
    ['rayo-red', 'daño recurrente'],
    ['familia-sombra-aprieta', 'daño recurrente'],
    ['rayo-cielo', 'acciones de turnos posteriores'],
    ['tormenta-gran', 'acciones de turnos posteriores'],
    ['fuego-fragua-mundo', 'daño recurrente'],
    ['velo-miedo', 'salvaciones repetidas'],
    ['ceniza-estallido', 'salvaciones repetidas'],
    ['velo-mano', 'salvaciones repetidas'],
    ['velo-sueno-sin-fin', 'salvaciones repetidas'],
    ['velo-habitacion', 'salvaciones repetidas'],
    ['hilo-en-el-otro', 'salvaciones repetidas'],
    ['hilo-ata', 'salvaciones repetidas']
  ];
  for (const [id, tipo] of casos) {
    const html = fichaLecturaHTML(tec(id));
    assert.ok(html.includes('La ficha no ejecuta automáticamente'), id);
    assert.ok(html.includes(tipo), id);
  }
});

test('las técnicas multiobjetivo estructuran todos los blancos que declaran', () => {
  const casos = [
    ['pacto-lechuzas', 3],
    ['familia-voz-mente', 4],
    ['sangre-cendra-horno', 6],
    ['hilo-ultimo-titiritero', 3]
  ];
  for (const [id, cantidad] of casos) {
    const t = tec(id);
    assert.equal(Number(t.item.system.target.affects.count), cantidad, id);
    assert.equal(Number(t.blancos), cantidad, id);
  }
  const titiritero = tec('hilo-ultimo-titiritero');
  assert.match(titiritero.texto, /cada una de hasta tres criaturas/i);
  assert.match(titiritero.texto, /cada criatura afectada repite la salvación al final de cada uno de sus turnos/i);
  assert.deepEqual(
    Object.values(titiritero.item.system.activities)[0].save.ability,
    ['str']
  );
});

test('auditoría diagnóstica de cantidades explícitas de blancos frente a la ficha estructurada', () => {
  const datos = readCatalog();
  agregarReaccionesRango01(datos);
  const palabras = {
    un:1, una:1, uno:1, dos:2, tres:3, cuatro:4, cinco:5,
    seis:6, siete:7, ocho:8, nueve:9, diez:10, once:11, doce:12
  };
  const re = /\bhasta\s+(\d+|un|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\s+(criaturas?|objetivos?|blancos?|aliados?|enemigos?|personas?|seres?|objetos?)\b/gi;
  const casos = [];
  for (const t of datos.tecnicas) {
    const texto = String(t.textoJ ?? t.texto ?? t.e ?? '');
    for (const m of texto.matchAll(re)) {
      const declarado = Number(m[1]) || palabras[m[1].toLowerCase()];
      const sys = t.item?.system ?? {};
      const estructurado = Number(sys.target?.affects?.count ?? t.blancos ?? 0) || null;
      const actividad = Object.values(sys.activities ?? {}).map(a => Number(a.target?.affects?.count ?? 0) || null).filter(Boolean);
      casos.push({
        id: t.id,
        nombre: t.n,
        declarado,
        estructurado,
        tipoObjetivo: sys.target?.affects?.type ?? null,
        rango: sys.range ?? null,
        actividad,
        actividadesDetalle: Object.entries(sys.activities ?? {}).map(([id, a]) => ({
          id, tipo: a.type ?? null, objetivo: a.target?.affects ?? null,
          alcance: a.range ?? null, salvacion: a.save?.ability ?? null
        })),
        tienePlantilla: !!sys.target?.template?.type,
        tipoPlantilla: sys.target?.template?.type ?? null,
        plantilla: sys.target?.template ?? null,
        fragmento: m[0]
      });
    }
  }
  console.log('AUDITORIA_CANTIDADES_BLANCOS', JSON.stringify({
    totalTecnicas: datos.tecnicas.length,
    menciones: casos.length,
    sinCantidadEstructurada: casos.filter(x => !x.estructurado && !x.actividad.length && !x.tienePlantilla),
    discordancias: casos.filter(x => x.estructurado && x.estructurado !== x.declarado && !x.tienePlantilla),
    detallesPendientes: casos.filter(x => ['rayo-salta','rayo-cadena','pacto-lechuzas','familia-voz-mente','sangre-cendra-horno','rayo-lanza-trueno','hilo-ultimo-titiritero','divino-madre-sendero','vida-quietud-pausa-del-acuerdo','rastro-red'].includes(x.id)),
    casos
  }));
});
