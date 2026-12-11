import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RAMAS_OCULTAS, ramasOcultasHTML } from '../scripts/verbe-ayuda.js';
import { metrosAPies, aPiesTexto, piesAMetros, planEstudio, practicar, naturalezaPorDado, reservaPorCon, recuperacionLargaCon, diasParaLlenar,
  gastoVerbe, economiaVerbe, esFamilia, familiaVisible, agregarReaccionesRango01, auditarTecnicasGrado01, aplicarTextosClaros01 , aplicarTextosDotesVerbe, corregirTargetsUtilidadVerbe, corregirDanoPozoVerbe } from '../scripts/verbe-327.js';
import { golpeDeTexto } from '../scripts/verbe-327.js';
import { resetEnvironment } from './helpers/foundry.mjs';
import { readCatalog } from '../tools/catalog.mjs';

test('3.27 · todo en pies: 1,5 m = 5 ft, el texto cambia y lo que ya decía pies queda solo en pies', async () => {
  resetEnvironment(); const { escenaAPies } = await import('../scripts/ecos-327.js');
  assert.equal(metrosAPies(1.5), 5); assert.equal(metrosAPies('18'), 60); assert.equal(metrosAPies('4,5'), 15); assert.equal(metrosAPies(6), 20);
  assert.equal(aPiesTexto('Alcance 18 m, cono de 4,5 m.'), 'Alcance 60 ft, cono de 15 ft.');
  assert.equal(aPiesTexto('a 9 m (30 pies)'), 'a 30 ft');
  assert.equal(aPiesTexto('3 monedas y 2 manos'), '3 monedas y 2 manos', 'no toca palabras que empiezan con m');
  assert.equal(piesAMetros(5), 1.5);
  assert.deepEqual(escenaAPies({ units: 'm', distance: 1.5 }), { 'grid.units': 'ft', 'grid.distance': 5 });
  assert.equal(escenaAPies({ units: 'ft', distance: 5 }), null, 'una escena en pies no se toca');
});

test('3.89 · el aprendizaje se endurece con el grado: más días buenos y CD progresiva', () => {
  assert.deepEqual(planEstudio(0), { exitos: 3, cd: 13 });
  assert.deepEqual(planEstudio(1), { exitos: 5, cd: 14 });
  assert.deepEqual(planEstudio(3), { exitos: 9, cd: 16 });
  assert.deepEqual(planEstudio(8), { exitos: 19, cd: 20 });
  assert.deepEqual(planEstudio(11), { exitos: 25, cd: 20 }, 'la CD no supera 20');
  let e = { ...planEstudio(1), progreso: 0 };
  let r = practicar(e, { total: 14, natural: 9, dia: 1 }); assert.ok(r.exito); assert.equal(r.progreso, 1); e = r.estudio;
  assert.equal(practicar(e, { total: 20, natural: 15, dia: 1 }).ok, false, 'solo una práctica por técnica y día');
  r = practicar(e, { total: 13, natural: 9, dia: 2 }); assert.equal(r.exito, false); assert.equal(r.progreso, 1, 'fallar consume el día, pero no avanza'); e = r.estudio;
  r = practicar(e, { total: 3, natural: 1, dia: 3 }); assert.equal(r.progreso, 0, 'un 1 natural pierde un día de avance'); e = r.estudio;
  r = practicar(e, { total: 5, natural: 20, dia: 4 }); assert.equal(r.progreso, 2, 'un 20 natural cuenta doble'); assert.ok(!r.terminado, 'todavía faltan días buenos');
});

test('3.89 · auditoría de lectura reescribe efectos imprecisos sin tocar requisitos ni grado', () => {
  const datos = { tecnicas: [
    { id: 'agua-cortina', g: 1, rama: 'forma', req: null, texto: 'texto confuso', item: { system: { activation: { type: 'reaction', condition: '' } } } },
    { id: 'sello-marca-grieta', g: 1, rama: 'sello', texto: 'Trazas sello. Pega poco a propósito: lo que importa es la debilidad que deja.', item: { system: { activation: {} } } },
    { id: 'forma-mano', g: 1, rama: 'forma', texto: 'viejo', item: { system: { activation: {} } } },
    { id: 'tecnica-grado-2', g: 2, rama: 'forma', texto: 'no tocar', item: { system: { activation: {} } } }
  ] };
  const r = auditarTecnicasGrado01(datos);
  assert.equal(r.revisadas, 3);
  assert.match(datos.tecnicas[0].texto, /resistencia al daño de fuego/);
  assert.equal(datos.tecnicas[0].req, null, 'no inventa requisitos');
  assert.match(datos.tecnicas[1].texto, /El daño es secundario/);
  assert.match(datos.tecnicas[2].texto, /hasta 5 kg/);
  assert.equal(datos.tecnicas[3].texto, 'no tocar', 'no cambia grado 2+');
  assert.equal(datos.tecnicas[0].item.system.activation.condition, 'Cuando un ataque con tirada está a punto de impactarte o cuando recibes daño de fuego.');
  assert.equal(auditarTecnicasGrado01(datos).revisadas, 0, 'la auditoría es idempotente');
});

test('3.89 · las ramas Sello, Pulso, Umbral y Vasija reciben reacciones de grado 1', () => {
  const base = {
    id: 'pacto-guardian', n: 'Guardián del pacto', rama: 'pacto', sec: 'pacto', g: 1, t: 'R', alc: 'yo',
    item: { name: 'Guardián del pacto', effects: [{ name: 'Guardián del pacto', changes: [{ key: 'system.attributes.ac.bonus', value: '+2' }] }],
      system: { identifier: 'pacto-guardian', level: 1, school: 'vpa', activation: { type: 'reaction' },
        duration: { units: 'round', value: 1 }, range: { units: 'self' }, target: { affects: { type: 'self' }, template: {} },
        description: { value: '' }, activities: { a: { name: 'Guardián del pacto', type: 'utility', effects: [] } } },
      flags: { 'ecos-frontera': { verbe: { id: 'pacto-guardian', rama: 'pacto', sec: 'pacto', g: 1 } } } }
  };
  const datos = { tecnicas: [base] };
  assert.equal(agregarReaccionesRango01(datos), 4);
  assert.equal(agregarReaccionesRango01(datos), 0, 'no duplica las reacciones al preparar el catálogo dos veces');
  const nuevas = datos.tecnicas.filter(t => t.id !== 'pacto-guardian');
  assert.deepEqual(nuevas.map(t => t.rama).sort(), ['pulso', 'sello', 'umbral', 'vasija']);
  assert.ok(nuevas.every(t => t.g === 1 && t.t === 'R' && t.item.system.activation.type === 'reaction'));
  assert.equal(nuevas.find(t => t.rama === 'sello').req, 'Marca menor');
  assert.equal(nuevas.find(t => t.rama === 'vasija').acceso.vasija, true);
  assert.match(nuevas.find(t => t.rama === 'umbral').item.system.activation.condition, /va a impactarme|va a impactarte/i);
  assert.match(nuevas.find(t => t.rama === 'umbral').texto, /desventaja/);
  assert.equal(nuevas.find(t => t.rama === 'sello').item.effects.length, 0);
  assert.deepEqual(datos.defensas['sello-resguardo'], { tipo: 'ca', ca: 2, texto: 'Obtienes +2 a la CA contra el ataque que activa la reacción.', aviso: 'Debes llevar Marca menor en la pieza de equipo antes de que se declare el ataque.' });
  assert.ok(nuevas.filter(t => t.rama !== 'sello').every(t => t.item.effects.length === 0));
  assert.equal(new Set(nuevas.map(t => t.item._id)).size, 4, 'cada ficha tiene un ID propio');
  assert.equal(new Set(nuevas.map(t => Object.keys(t.item.system.activities)[0])).size, 4, 'cada actividad tiene un ID propio');
  assert.ok(nuevas.every(t => Object.keys(t.item.system.activities)[0] === Object.values(t.item.system.activities)[0]._id));
  assert.ok(nuevas.every(t => t.item.effects.length === 0), 'no copia efectos del Guardián del pacto');
});

test('3.27 · naturaleza por dado, reserva con Constitución y la acción Verbe', () => {
  assert.equal(naturalezaPorDado(['Fuego', 'Agua', 'Tierra', 'Viento', 'Rayo'], 5), 'Rayo');
  assert.equal(naturalezaPorDado(['Fuego', 'Agua'], 9), 'Agua', 'una tirada fuera de rango no rompe');
  assert.equal(reservaPorCon(2, 5), 10); assert.equal(reservaPorCon(-1, 3), -3);
  assert.equal(recuperacionLargaCon(44, 2, 5), 12, '3.28: el ejemplo de la guía: CON +2 a nivel 5, 12 de 44');
  assert.equal(diasParaLlenar(44, 12), 4); assert.equal(diasParaLlenar(10, 0), Infinity);
  assert.ok(diasParaLlenar(34, recuperacionLargaCon(34, 0, 5)) >= 5, 'sin Constitución, varios días');
  assert.ok(diasParaLlenar(14, recuperacionLargaCon(14, 3, 2)) <= 3, 'con CON +3 se llena antes');
  assert.equal(recuperacionLargaCon(5, -1, 1), 1, 'nunca menos de 1');
  assert.equal(gastoVerbe('A'), 'accion'); assert.equal(gastoVerbe('bonus'), 'adicional'); assert.equal(gastoVerbe('R'), 'reaccion'); assert.equal(gastoVerbe('1 min'), null);
  const c = { id: 'c1', ronda: 2, turno: 1 };
  assert.deepEqual(economiaVerbe({ turnoVerbe: { combate: 'c1', ronda: 2, turno: 1, accion: true, reaccion: true } }, c), { accion: true, reaccion: true, enCombate: true });
  assert.deepEqual(economiaVerbe({ turnoVerbe: { combate: 'c1', ronda: 2, turno: 0, accion: true, reaccion: true } }, c), { accion: false, reaccion: true, enCombate: true }, 'la acción vuelve en otro turno; la reacción dura la ronda');
  assert.deepEqual(economiaVerbe({}, null), { accion: false, reaccion: false, enCombate: false });
});

test('3.27 · las artes de familia se ven solo con la familia de nacimiento', () => {
  assert.ok(esFamilia('sombra')); assert.ok(!esFamilia('fuego')); assert.ok(!esFamilia('toString'));
  const arte = { sec: 'familia', req: 'un maestro de Atadura de sombra' };
  assert.equal(familiaVisible(arte, []), false); assert.equal(familiaVisible(arte, ['sombra']), true);
  assert.equal(familiaVisible({ req: 'un maestro de Atadura de sombra' }, []), true, 'fuera de las Artes de familia no se esconde');
  assert.equal(familiaVisible({ acceso: { tradicion: 'tinta' } }, ['sombra']), false, 'la marca del catálogo manda');
});


test('la bienvenida explica cómo se abren las ramas ocultas y sus vías especiales', () => {
  assert.match(RAMAS_OCULTAS.normales, /2 Trazos/);
  assert.match(RAMAS_OCULTAS.normales, /2 días buenos/);
  assert.match(RAMAS_OCULTAS.normales, /CD 13/);
  assert.match(RAMAS_OCULTAS.normales, /Aprendiz permite 1 rama, Practicante 2, Iniciado 4/);
  const especiales = RAMAS_OCULTAS.especiales.map(([nombre]) => nombre);
  assert.deepEqual(especiales, ['Pulso', 'Mirada', 'Sangre', 'Pacto', 'Vasija']);
  const html = ramasOcultasHTML(s => s);
  assert.match(html, /Importante: existen ramas que todavía están ocultas/);
  for (const nombre of especiales) assert.match(html, new RegExp(nombre));
  const fuente = fs.readFileSync(new URL('../scripts/verbe.js', import.meta.url), 'utf8');
  assert.ok(fuente.includes('${ramasOcultasHTML(escH)}'), 'el primer menú reutiliza la explicación común');
});


test('primera tanda de Novato: las aclaraciones llegan al catálogo sin alterar sus mecánicas', () => {
  const D = readCatalog();
  const ids = ['forma-mano','forma-brillo','forma-sustitucion','forma-replica','forma-transformacion','forma-andar','forma-tres-puntas','fuego-brasa','fuego-soplo',
    'fuego-aliento','fuego-humo','agua-chorro','agua-mano','agua-ola','agua-cortina','viento-filo','viento-paso','viento-palmada','viento-pies',
    'tierra-guijarro','tierra-barro','tierra-escudo','tierra-pozo','rayo-chispazo','rayo-aguja','rayo-arco','rayo-carrera','velo-susurro','velo-punzada',
    'velo-romper','velo-miedo','velo-parpados','velo-imagen','velo-amigo','velo-paso-falso','cuerpo-golpe-hondo','cuerpo-impulso','cuerpo-postura','cuerpo-martillo'];
  // La expansión del catálogo puede haber ejecutado ya estas aclaraciones; fuerza una entrada antigua de texto sin tocar mecánicas.
  const idsConReemplazoCompleto = ids.filter(id => ![
    'velo-romper','velo-miedo','velo-parpados','velo-imagen','velo-amigo','velo-paso-falso',
    'cuerpo-golpe-hondo','cuerpo-impulso','cuerpo-postura','cuerpo-martillo'
  ].includes(id));
  for (const id of idsConReemplazoCompleto) {
    const t = D.tecnicas.find(x => x.id === id);
    t.texto = 'texto previo de prueba';
    if (Object.hasOwn(t, 'textoJ')) t.textoJ = 'texto previo de prueba';
    if (Object.hasOwn(t, 'e')) t.e = 'texto previo de prueba';
  }
  const originales = Object.fromEntries(ids.map(id => {
    const t = D.tecnicas.find(x => x.id === id);
    return [id, { g:t.g, trazos:t.trazos, costo:t.costo, item:structuredClone(t.item) }];
  }));
  const resultado = aplicarTextosClaros01(D);
  assert.ok(resultado.revisadas >= 8);
  for (const id of ids) {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, id + ' existe en el catálogo');
    assert.equal(t.g, originales[id].g, id + ' conserva el grado');
    assert.equal(t.trazos, originales[id].trazos, id + ' conserva el coste de aprendizaje');
    assert.equal(t.costo, originales[id].costo, id + ' conserva el coste de uso');
    assert.deepEqual(t.item, originales[id].item, id + ' conserva actividades, efectos, alcance y requisitos');
  }
  assert.match(D.tecnicas.find(x=>x.id==='forma-brillo').texto, /no ajusta automáticamente la iluminación/i);
  assert.match(D.tecnicas.find(x=>x.id==='forma-replica').texto, /Foundry no crea la copia/i);
  assert.match(D.tecnicas.find(x=>x.id==='forma-andar').texto, /no modifica la elevación/i);
  assert.match(D.tecnicas.find(x=>x.id==='forma-tres-puntas').texto, /no distribuye esos impactos por separado/i);
  assert.match(D.tecnicas.find(x=>x.id==='fuego-aliento').texto, /2d6 de fuego/i, 'la ficha no anuncia más daño que la actividad');
  assert.match(D.tecnicas.find(x=>x.id==='fuego-aliento').texto, /daño periódico.*DM/i);
  assert.match(D.tecnicas.find(x=>x.id==='fuego-humo').texto, /no crea humo.*por sí solo/i);
  assert.match(D.tecnicas.find(x=>x.id==='agua-chorro').texto, /Empapado durante 1 asalto/i);
  assert.match(D.tecnicas.find(x=>x.id==='agua-mano').texto, /no mueve el agua/i);
  assert.match(D.tecnicas.find(x=>x.id==='agua-ola').texto, /no desplaza el token/i);
  assert.match(D.tecnicas.find(x=>x.id==='agua-cortina').texto, /no aplica el \+3 a la CA.*automáticamente/i);
  assert.match(D.tecnicas.find(x=>x.id==='viento-filo').texto, /media cobertura.*manualmente/i);
  assert.match(D.tecnicas.find(x=>x.id==='viento-palmada').texto, /empujón.*mesa/i);
  assert.match(D.tecnicas.find(x=>x.id==='viento-pies').texto, /10 minutos/i);
  assert.doesNotMatch(D.tecnicas.find(x=>x.id==='viento-pies').texto, /hasta el final del turno/i);
  assert.match(D.tecnicas.find(x=>x.id==='tierra-guijarro').texto, /no aplica la reducción de velocidad/i);
  assert.match(D.tecnicas.find(x=>x.id==='tierra-barro').texto, /no excava ni modifica el mapa/i);
  assert.match(D.tecnicas.find(x=>x.id==='tierra-escudo').texto, /no aplica el \+5 CA.*automáticamente/i);
  assert.match(D.tecnicas.find(x=>x.id==='tierra-pozo').texto, /la actividad aplica ambos resultados/i);
  assert.match(D.tecnicas.find(x=>x.id==='rayo-chispazo').texto, /no concede ventaja contra armaduras metálicas/i);
  assert.match(D.tecnicas.find(x=>x.id==='rayo-aguja').texto, /no descuenta el bonificador de CA de un escudo/i);
  assert.match(D.tecnicas.find(x=>x.id==='rayo-arco').texto, /no ofrece una segunda actividad/i);
  assert.match(D.tecnicas.find(x=>x.id==='rayo-carrera').texto, /estado Desenganchado automáticamente/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-susurro').texto, /no crea el sonido o la imagen/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-punzada').texto, /no aplica el −1d4/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-romper').texto, /no detecta ni elimina el efecto del Velo automáticamente/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-miedo').texto, /huida de un animal o vigilante/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-parpados').texto, /segunda salvación.*ni convierte al objetivo en dormido/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-imagen').texto, /no crea la imagen.*no bloquea línea de visión/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-amigo').texto, /durante la hora completa/i);
  assert.match(D.tecnicas.find(x=>x.id==='velo-paso-falso').texto, /no impone desventaja al ataque/i);
  assert.match(D.tecnicas.find(x=>x.id==='cuerpo-golpe-hondo').texto, /siguiente ataque compatible/i);
  assert.match(D.tecnicas.find(x=>x.id==='cuerpo-impulso').texto, /no modifica automáticamente la distancia de salto/i);
  assert.match(D.tecnicas.find(x=>x.id==='cuerpo-postura').texto, /no se aplica un efecto global de ventaja/i);
  assert.match(D.tecnicas.find(x=>x.id==='cuerpo-martillo').texto, /salvación de Fuerza.*no se resuelven automáticamente/i);
  assert.equal(aplicarTextosClaros01(D).revisadas, 0, 'la aplicación repetida es idempotente');
});

test('3.92.19 · el parser conserva los riders de un ataque con daño adicional', () => {
  const texto = 'Haces un ataque con un arma cuerpo a cuerpo o un golpe sin armas. Si impacta, suma 2d6 de fuerza. El objetivo debe superar una salvación de Fuerza contra tu CD o queda Derribado. Sube: +1d6 fuerza.';
  const resultado = golpeDeTexto(texto);
  assert.equal(resultado.modo, 'ataque');
  assert.deepEqual(resultado.dado, { n: 2, d: 6, tipo: 'force' });
  assert.match(resultado.nota, /salvación de Fuerza.*Derribado/i);
  assert.doesNotMatch(resultado.nota, /Sube:/i);
});

test('3.92.18 · Pozo aplica 1d6 contundente únicamente al fallar la salvación', () => {
  const datos = readCatalog();
  const t = datos.tecnicas.find(x => x.id === 'tierra-pozo');
  assert.ok(t);
  const actividad = Object.values(t.item.system.activities).find(a => a.type === 'save');
  assert.ok(actividad);
  actividad.damage ??= { onSave: 'none', parts: [] };
  actividad.damage.onSave = 'none';
  actividad.damage.parts = [];
  const grado = t.g, trazos = t.trazos, costo = t.costo;
  const antes = structuredClone(actividad);
  assert.deepEqual(corregirDanoPozoVerbe(datos), { revisadas: 1 });
  assert.deepEqual(actividad, {
    ...antes,
    damage: {
      ...antes.damage,
      onSave: 'none',
      parts: [{ number: 1, denomination: 6, bonus: '', types: ['bludgeoning'],
        custom: { enabled: false, formula: '' }, scaling: { mode: '', number: 0, formula: '' } }]
    }
  });
  assert.equal(t.g, grado); assert.equal(t.trazos, trazos); assert.equal(t.costo, costo);
  assert.ok(t.cambios.some(x => /3\.92\.18: Pozo incorpora 1d6 contundente/i.test(x)));
  assert.deepEqual(corregirDanoPozoVerbe(datos), { revisadas: 0 }, 'es idempotente');
});

test('3.92.18 · Pozo enlaza Brecha al fallo, sin aplicarla al superar la salvación', () => {
  const tecnica = readCatalog().tecnicas.find(x => x.id === 'tierra-pozo');
  assert.ok(tecnica);
  assert.equal(tecnica.rupturaAuto?.tipo, 'ecosBrecha');
  const efecto = tecnica.item.effects.find(e => e.flags?.['ecos-frontera']?.verbe?.rupturaAuto);
  assert.ok(efecto);
  assert.equal(efecto.name, 'Brecha');
  assert.deepEqual(efecto.changes, [{ key: 'system.attributes.ac.bonus', mode: 2, value: '-2' }]);
  assert.equal(efecto.duration.seconds, 60);
  const actividad = Object.values(tecnica.item.system.activities).find(a => a.type === 'save');
  assert.ok(actividad.effects.some(e => e._id === efecto._id && e.onSave === false));
  assert.equal(actividad.damage.onSave, 'none');
  assert.equal(actividad.damage.parts[0].number, 1);
  assert.equal(actividad.damage.parts[0].denomination, 6);
});

test('3.92.18 · Aliento del Verbe III aclara que un modificador cero o negativo no resta curación', () => {
  const original = structuredClone(readCatalog().dotes.find(d => d.id === 'innato-aliento-3'));
  const dote = structuredClone(original);
  dote.texto = 'texto previo de prueba';
  if (Object.hasOwn(dote, 'textoJ')) dote.textoJ = 'texto previo de prueba';
  if (Object.hasOwn(dote, 'e')) dote.e = 'texto previo de prueba';
  const datos = { dotes: [dote] };
  assert.deepEqual(aplicarTextosDotesVerbe(datos), { revisadas: 1 });
  assert.match(dote.texto, /solo si es positivo/i);
  assert.match(dote.texto, /si el modificador es 0 o negativo, añades 0/i);
  const limpiar = d => { delete d.texto; delete d.textoJ; delete d.e; return d; };
  assert.deepEqual(limpiar(structuredClone(dote)), limpiar(structuredClone(original)), 'solo cambia el texto visible');
  assert.deepEqual(aplicarTextosDotesVerbe(datos), { revisadas: 0 }, 'es idempotente');
});

test('3.92.19 · los Corazones y Paso II declaran su automatización real, sin prometer funciones ausentes', () => {
  const ids = ['innato-paso-2','afinidad-natural','corazon-agua','corazon-fuego','corazon-rayo'];
  const datos = { dotes: readCatalog().dotes.filter(d => ids.includes(d.id) || d.id === 'innato-aliento-3').map(d => structuredClone(d)) };
  for (const id of ids) datos.dotes.find(d => d.id === id).automatizacion = 'texto desactualizado';
  const aliento = datos.dotes.find(d => d.id === 'innato-aliento-3');
  aliento.texto = 'texto previo de prueba';
  assert.deepEqual(aplicarTextosDotesVerbe(datos), { revisadas: 6 });
  const auto = id => datos.dotes.find(d => d.id === id).automatizacion;
  assert.match(auto('innato-paso-2'), /Active Effect añade \+3 m/i);
  assert.match(auto('afinidad-natural'), /sin maestro/i);
  assert.match(auto('corazon-agua'), /duplica la duración.*Empapado/i);
  assert.match(auto('corazon-agua'), /Respirar bajo el agua no se automatiza/i);
  assert.match(auto('corazon-fuego'), /Manual/i);
  assert.match(auto('corazon-rayo'), /\+2 a iniciativa/i);
  assert.match(auto('corazon-rayo'), /Ignorar media cobertura.*manual/i);
  assert.deepEqual(aplicarTextosDotesVerbe(datos), { revisadas: 0 }, 'es idempotente');
});

test('3.92.18 · Mano de agua no presenta una criatura como objetivo de su manipulación', () => {
  const datos = readCatalog();
  const t = datos.tecnicas.find(x => x.id === 'agua-mano');
  assert.ok(t);
  assert.equal(t.item.system.target.affects.type, '', 'el catálogo regenerado ya no pide una criatura');
  assert.equal(t.item.system.target.affects.count, '');
  t.item.system.target.affects.type = 'creature';
  t.item.system.target.affects.count = '1';
  const antes = structuredClone(t.item.system.target);
  assert.deepEqual(corregirTargetsUtilidadVerbe(datos), { revisadas: 1 });
  assert.deepEqual(t.item.system.target.affects, { ...antes.affects, count: '', type: '', special: '' });
  assert.ok(t.cambios.some(x => /3\.92\.18: se elimina el objetivo de criatura/i.test(x)), 'deja trazabilidad de la corrección estructural');
  assert.equal(t.item.system.activities[Object.keys(t.item.system.activities)[0]].target.override, false);
  assert.deepEqual(corregirTargetsUtilidadVerbe(datos), { revisadas: 0 }, 'es idempotente');
});

