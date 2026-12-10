import test from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog } from '../tools/catalog.mjs';
import { textoClaro, efectoHTML, fichaLecturaHTML, funcionTecnica, queEsTexto, aspectoTexto, resolucionTexto } from '../scripts/verbe-reading.js';
import { auditarTecnicasGrado01 } from '../scripts/verbe-327.js';
import { tecnicaChocable } from '../scripts/verbe-clash.js';
import { buscarHerramienta, gastoDe, HERRAMIENTA_BUSCA } from '../scripts/herramientas-shinobi.js';
import { objetoVerbe } from '../scripts/reliquias-menores.js';

const D = readCatalog();
const activas = D.tecnicas.filter(t => !t.retirada);
const tid = id => D.tecnicas.find(t => t.id === id);

test('3.90 · las vías de escape que solo nombran una característica piden aclaración al DM', () => {
  const textoCristal = resolucionTexto(tid('sangre-cristal-prision'));
  assert.match(textoCristal, /no aclara si es una salvación o una prueba de característica/i);
  assert.match(textoCristal, /no precisa si se intenta al inicio o al final del turno/i);
  assert.match(textoCristal, /el DM debe confirmar el tipo de tirada y si consume una acción/i);

  const textoBurbuja = resolucionTexto(tid('forma-burbuja-trampa'));
  assert.match(textoBurbuja, /no aclara si es una salvación o una prueba de característica/i);
  assert.match(textoBurbuja, /el momento de la repetición está indicado en la descripción/i);

  const textoPacto = resolucionTexto(tid('pacto-serpientes-manos'));
  assert.match(textoPacto, /no precisa si se intenta al inicio o al final del turno/i);

  const textoPlural = resolucionTexto(tid('quietud-materia-despierta'));
  assert.match(textoPlural, /no aclara si es una salvación o una prueba de característica/i);

  const textoMomentoDel = resolucionTexto(tid('pacto-estomago-sapo'));
  assert.match(textoMomentoDel, /el momento de la repetición está indicado en la descripción/i);
  assert.match(textoMomentoDel, /no aclara si es una salvación o una prueba de característica/i);

  const textoSalvacion = resolucionTexto(tid('hilo-ata'));
  assert.doesNotMatch(textoSalvacion, /no aclara si es una salvación o una prueba de característica/i);
});

test('3.90 · las 37 repeticiones de característica sin tipo o momento avisan al DM', () => {
  const ids = ["forma-burbuja-trampa","ceniza-estallido","destello-lanza","hilo-hormiga","hilo-hilos-sombra","mirada-carmesi-sangre","mirada-aster-voluntad","pacto-abejas","pacto-jauria-tierra","pacto-estomago-sapo","quietud-puertas-dios","sangre-esporas","sello-cadenas-adamantinas","vasija-gyuki-tinta","vasija-shukaku-sello","velo-cuervos-sonados","velo-flauta-cautiva","forma-agua-adhesiva","forma-tierra-prision-absorbe","forma-tierra-rocas-cierre","hilo-totsuka","mirada-orbe-luna","sangre-varro-clematide","sangre-cristal-prision","sangre-magnetismo-oro","sello-madera-prision","sello-cinco-elementos","sello-madera-dragon","sello-madera-flores","sello-palabra-calabaza","sello-vasija-llamada","umbral-kamui-izquierdo","vasija-isobu-coral","vasija-arbol","pacto-serpientes-manos","pacto-insectos-esfera","quietud-materia-despierta"];
  assert.equal(ids.length, 37);
  for (const id of ids) {
    const t = tid(id);
    assert.ok(t, `existe ${id}`);
    assert.match(
      resolucionTexto(t),
      /no aclara si es una salvación o una prueba de característica/i,
      `${id}: la ficha señala la tirada de escape sin tipar`
    );
  }
  for (const id of ['pulso-nervios-desorden','divino-seyra-nudo','divino-nerys-canto','velo-coro-sabio']) {
    assert.doesNotMatch(
      resolucionTexto(tid(id)),
      /no aclara si es una salvación o una prueba de característica/i,
      `${id}: el propio texto ya identifica la repetición como salvación`
    );
  }
});

test('3.67 · las abreviaturas sueltas dicen quién tira y qué', () => {
  assert.equal(textoClaro('SAB. Si falla, queda Asustada.'), 'El objetivo hace una salvación de Sabiduría. Si falla, queda Asustada.');
  assert.equal(textoClaro('CON: un sello por contacto.'), 'El objetivo hace una salvación de Constitución: un sello por contacto.');
  assert.match(textoClaro('SAB, si falla: 1d6 psíquico.'), /^El objetivo hace una salvación de Sabiduría; si falla:/);
  assert.match(textoClaro('Después tú haces SAB CD 12: si fallas'), /haces una salvación de Sabiduría contra dificultad 12/);
  assert.match(textoClaro('Quien pasa hace DES o queda Derribado.'), /hace una salvación de Destreza o queda/);
  assert.match(textoClaro('Ataque: 4d10 fuerza.'), /^Tirada de ataque:/);
  assert.match(efectoHTML('Algo. En combate: x. Fuera de combate: y. Herramienta: z.'), /<b>En combate:<\/b> x\.<\/p><p><b>Fuera de combate:<\/b> y\.<\/p><p><b>Herramienta:<\/b> z\./);
});

test('3.67 · cada ficha dice Qué es, Aspecto, Qué hace y Cómo se usa, en ese orden, sin relleno', () => {
  for (const t of activas) {
    const h = t.item.system.description.value;
    if (!h.startsWith('<div class="ev-lectura">')) continue;
    const pos = ['Qué es', 'Aspecto', 'Qué hace', 'Cómo se usa', 'Qué cuesta'].map(x => h.indexOf(`<h3>${x}</h3>`));
    assert.ok(pos.every((p, i) => p >= 0 && (i === 0 || p > pos[i - 1])), t.id);
    assert.doesNotMatch(t.texto, /Afecta solo al objetivo o área indicados|Lo de D&D es el golpe|Una ventaja del mismo tipo no se acumula/, t.id);
  }
  const g = tid('quietud-golpe-sapo');
  assert.match(fichaLecturaHTML(g), /<dt>Tirada<\/dt><dd>Ataque<\/dd><\/div><div><dt>Daño<\/dt><dd>6d10 fuerza<\/dd>/, 'el daño sin tipo toma el de la actividad');
  assert.match(fichaLecturaHTML(tid('pulso-cerrar')), /<dt>Curación<\/dt><dd>2d8 \+ modificador<\/dd>/);
  assert.match(queEsTexto(tid('velo-miedo')), /^Técnica de Velo de grado 1: un control/);
  assert.match(aspectoTexto(tid('fuego-aliento')), /Llamas anaranjadas/);
  assert.equal(funcionTecnica(tid('sello-lanza')), 'ataque', 'un sello no es contratécnica');
});

test('3.89 · la función visible distingue los ataques manuales, las curaciones y las reacciones no defensivas', () => {
  for (const id of ['cuerpo-golpe-hondo','cuerpo-lluvia','cuerpo-remolino','hilo-vuelve','hilo-tres','hilo-suspendida']) {
    assert.equal(funcionTecnica(tid(id)), 'ataque', id);
    assert.match(queEsTexto(tid(id)), /un ataque:/, id);
    assert.match(resolucionTexto(tid(id)), /usa el ataque del arma o golpe indicado/, id);
  }
  assert.equal(funcionTecnica(tid('forma-mano')), 'utilidad', 'la mano de Verbe no ataca');
  assert.equal(funcionTecnica(tid('cuerpo-patada')), 'refuerzo', 'la patada prepara el próximo golpe');
  assert.equal(funcionTecnica(tid('pulso-regeneracion-prevista')), 'curación');
  const catalogoNormalizado = readCatalog();
  auditarTecnicasGrado01(catalogoNormalizado);
  const tresPuntas = catalogoNormalizado.tecnicas.find(t => t.id === 'forma-tres-puntas');
  assert.equal(funcionTecnica(tresPuntas), 'daño automático', 'la actividad causa daño sin ataque ni salvación');
  assert.match(queEsTexto(tresPuntas), /daño automático: no requiere tirada de ataque/);
  assert.match(textoClaro(tresPuntas.texto), /de uno a tres objetivos/i);
  assert.match(textoClaro(tresPuntas.texto), /dos a uno y una a otro/i);
  assert.match(textoClaro(tresPuntas.texto), /DM resuelve por separado los dados de daño/i);
  const marcaRegreso = catalogoNormalizado.tecnicas.find(t => t.id === 'sello-regreso');
  assert.ok(marcaRegreso, 'Marca del Regreso existe en el catálogo');
  assert.match(textoClaro(marcaRegreso.texto), /actividad nativa muestra un alcance de 5000 ft/i);
  assert.match(textoClaro(marcaRegreso.texto), /no amplía su rango al elegir ese grado/i);
  assert.match(textoClaro(marcaRegreso.texto), /resolver el traslado manualmente/i);
  assert.match(textoClaro(marcaRegreso.texto), /No permite viajar entre continentes ni planos/i);

  assert.equal(funcionTecnica(tid('mirada-aster-copiar')), 'reacción', 'copiar una técnica no es protegerse');
  assert.equal(funcionTecnica(tid('rastro-leer')), 'reacción', 'leer una técnica no es una defensa');
  assert.equal(funcionTecnica(tid('tierra-escudo')), 'defensa');
  assert.equal(funcionTecnica(tid('forma-sustitucion')), 'defensa');
  for (const id of [
    'agua-mar','agua-niebla','raiz-bosque','tierra-puas','tierra-quiebre',
    'madera-muro','tierra-muralla','velo-ciudad'
  ]) {
    assert.equal(funcionTecnica(tid(id)), 'zona', id);
    assert.match(queEsTexto(tid(id)), /una alteración del entorno/, id);
    assert.match(aspectoTexto(tid(id)), /El entorno cambia/, id);
  }
  assert.equal(funcionTecnica(tid('forma-pura-coraza')), 'refuerzo', 'una coraza sobre el cuerpo sí es un refuerzo');
  assert.equal(funcionTecnica(tid('forma-pura-guardia')), 'refuerzo', 'la defensa personal sí es un refuerzo');
});
test('3.67 · Sello no choca y lo que no hace daño se sostiene solo', () => {
  const sellos = activas.filter(t => t.rama === 'sello');
  assert.ok(sellos.length > 50 && sellos.every(t => t.sinChoque && t.item.flags['ecos-frontera'].verbe.sinChoque));
  const lanza = tid('sello-lanza');
  const item = { flags: lanza.item.flags, system: lanza.item.system, getFlag: (m, k) => lanza.item.flags?.[m]?.[k] };
  assert.equal(tecnicaChocable(item), false);
  assert.doesNotMatch(lanza.texto, /choque/);
  for (const id of ['sello-silencio', 'sello-barrera-menor', 'sello-barrera', 'sello-cauce'])
    assert.ok(!tid(id).item.system.properties.includes('concentration'), id);
  assert.equal(tid('sello-cierre').item.system.duration.units, 'day'); assert.equal(tid('sello-cierre').item.system.duration.value, 7);
  assert.match(tid('sello-alarma').texto, /8 h: sabes en qué dirección/);
  assert.equal(tid('sello-alarma').item.system.duration.value, 8);
  assert.match(tid('sello-guardar').texto, /25 kg/);
  assert.ok(tid('sello-lanza').cambios.some(c => c.startsWith('3.67')));
  // Fuera del Sello, todo sigue chocando como antes.
  const c = tid('cuerpo-golpe') ?? activas.find(t => t.rama === 'cuerpo' && t.contra && t.item.system.activation?.type === 'action');
  if (c) assert.equal(tecnicaChocable({ flags: c.item.flags, system: c.item.system, getFlag: (m, k) => c.item.flags?.[m]?.[k] }), Object.values(c.item.system.activities).some(a => ['attack', 'save', 'damage'].includes(a.type) && a.damage?.parts?.length));
});

test('3.67 · Velo: cada técnica sirve dentro y fuera de combate', () => {
  const velo = activas.filter(t => t.rama === 'velo');
  assert.ok(velo.length >= 50);
  for (const t of velo) assert.match(t.texto, /(En combate|Fuera de combate): /, t.id);
  assert.deepEqual(D.ajustes367.sinDoble, []);
});

test('3.67 · Quietud reforzada', () => {
  assert.equal(tid('quietud-mundo-cura').item.system.activation.type, 'action');
  assert.ok(!tid('quietud-raiz').item.system.properties.includes('concentration'));
  assert.match(tid('quietud-raiz').texto, /ataques de oportunidad tienen ventaja/);
  assert.match(tid('quietud-tierra').texto, /2d6 PG/);
  assert.match(tid('quietud-calma').texto, /o a una tirada de salvación/);
  assert.equal((tid('quietud-golpe').texto.match(/Si es Grande o menor/g) ?? []).length, 1, 'idempotente');
});

test('3.67 · Hilo ligado a sus herramientas', () => {
  const hilo = activas.filter(t => t.rama === 'hilo');
  for (const t of hilo) { assert.ok(t.herramienta && HERRAMIENTA_BUSCA[t.herramienta] !== undefined, t.id); assert.equal((t.texto.match(/Herramienta: /g) ?? []).length, 1, t.id); }
  const items = [{ name: 'Agujas (20)', type: 'consumable', system: { quantity: 20 } }, { name: 'Kunai (5)', type: 'weapon', system: { quantity: 5, properties: ['fin', 'lgt', 'thr'] } }];
  assert.equal(buscarHerramienta(items, 'agujas').name, 'Agujas (20)');
  assert.equal(buscarHerramienta(items, 'arrojadiza').name, 'Kunai (5)');
  assert.equal(buscarHerramienta(items, 'marioneta'), null);
  assert.equal(buscarHerramienta([], 'reliquia'), true);
  // 3.69 (prueba en el mundo): la técnica «Lluvia de agujas» no cuenta como agujas.
  assert.equal(buscarHerramienta([{ name: 'Lluvia de agujas', type: 'spell', system: {} }], 'agujas'), null);
  assert.equal(buscarHerramienta([{ name: 'Lluvia de agujas', type: 'spell', system: {} }, items[0]], 'agujas').name, 'Agujas (20)');
  assert.deepEqual(gastoDe(items[0], 'agujas'), { ruta: 'system.quantity', antes: 20, despues: 10, devuelve: 5 });
  assert.deepEqual(gastoDe({ system: { uses: { max: 10, spent: 9 } } }, 'tinta'), { ruta: 'system.uses.spent', antes: 9, despues: 10 });
  assert.equal(gastoDe(items[1], 'arrojadiza'), null, 'el kunai no se gasta');
  const k = D.equipo.find(e => /^Kunai/.test(e.objeto)); assert.ok(k);
  const o = objetoVerbe(k); assert.equal(o.type, 'weapon'); assert.equal(o.system.type.value, 'simpleM'); assert.deepEqual(o.system.damage.base.types, ['piercing']);
});

test('3.67 · cada rama declara su estilo de combate y su utilidad', () => {
  for (const r of D.ramas) { assert.ok(r.estilo?.combate && r.estilo?.utilidad, r.id); if (r.id !== 'sangre') assert.match(r.jugador, /En combate: .*Fuera de combate: /, r.id); }
  assert.match(D.ramas.find(r => r.id === 'sello').jugador, /no chocan/);
});
