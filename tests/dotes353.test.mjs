import test from 'node:test';
import assert from 'node:assert/strict';
import './helpers/foundry.mjs';
import { MockActor } from './helpers/foundry.mjs';
const D = await import('../scripts/dotes-nivel.js');

test('24-dic · huecos de mega-don en 1, 2, 3, 5, 8, 11, 14, 17 y 20, abiertos según el nivel', () => {
  assert.deepEqual(D.HUECOS_DOTE.map(h => h.nivel), [1, 2, 3, 5, 8, 11, 14, 17, 20]);
  for (const n of [4, 6, 7, 9, 10, 12, 13, 15, 16, 18, 19]) assert.ok(!D.HUECOS_DOTE.some(h => h.nivel === n), `nivel ${n} sin hueco`);
  const h8 = D.huecosDe({ nivel: 8 });
  assert.equal(h8.filter(h => h.abierto).length, 5); // 1, 2, 3, 5 y 8
  assert.equal(D.huecosDe({ nivel: 7 }).filter(h => h.abierto).length, 4);
  assert.equal(D.huecosDe({ nivel: 1, herencia: true })[0].clave, 'herencia');
  assert.deepEqual(D.huecosNuevos(5, 8).map(h => h.nivel), [8]);
  assert.deepEqual(D.huecosNuevos(5, 7), []);
  assert.deepEqual(D.huecosNuevos(3, 4), []);
});

test('24-dic · los mega-dones ya elegidos en huecos antiguos se conservan', () => {
  const llenos = new Map([['1', {}], ['6', {}], ['7', {}]]);
  const h = D.huecosDe({ nivel: 7, herencia: true, llenos });
  assert.deepEqual(h.map(x => x.clave), ['herencia', '1', '2', '3', '5', '6', '7', '8', '11', '14', '17', '20']);
  assert.ok(h.filter(x => x.antiguo).every(x => x.abierto && ['6', '7'].includes(x.clave)));
  assert.equal(h.filter(x => x.antiguo).length, 2);
  assert.ok(!D.huecosDe({ nivel: 7 }).some(x => x.clave === '6'));
});

test('3.53 · especies de D&D y de PF2e → ascendencias de PF2e', () => {
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'elf', name: 'Elf' } }), ['elf']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'high-elf', name: 'Elfo alto' } }), ['elf']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: '', name: 'Enano de las colinas' } }), ['dwarf']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'tiefling', name: 'Tiflin' } }), ['nephilim']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'half-elf', name: 'Semielfo' } }), ['human', 'elf', 'aiuvarin']);
  assert.deepEqual(D.slugsAscendencia({ raza: { pf2e: 'kobold', name: 'Kóbold' }, herencias: [{ versatil: true, nombre: 'Changeling' }] }), ['kobold', 'changeling']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'xyz', name: 'Especie propia' }, manual: 'goblin' }), ['goblin']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'xyz', name: 'Especie propia' } }), []);
});

test('3.93 · correspondencias de especie D&D estrictas, sin inferir por fragmentos de identificador', () => {
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'high-elf', name: 'High Elf' } }), ['elf']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'drow', name: 'Drow' } }), ['elf']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: '', name: 'Genasi' } }), []);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'fire-genasi', name: 'Fire Genasi' } }), ['naari']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'air-genasi', name: 'Air Genasi' } }), ['sylph']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'my-custom-elf', name: 'Elfo de la Corte' } }), []);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'changeling', name: 'Changeling' } }), []);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'warforged', name: 'Warforged' } }), ['automaton']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'aasimar', name: 'Aasimar' } }), ['nephilim']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: 'dragonborn', name: 'Dragonborn' } }), ['dragonblood']);
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: '', name: 'Elfo de los bosques' } }), ['elf']);
});

test('3.93 · Thri-Kreen es una especie propia, sin dotes ajenas desbloqueadas por nivel', () => {
  const raza = { identifier: 'thri-kreen', name: 'Thri-Kreen' };
  for (const nivel of [1, 4, 5, 9, 13, 17, 20]) {
    assert.deepEqual(D.slugsAscendencia({ raza, nivel }), ['thri-kreen']);
  }
  assert.deepEqual(D.slugsAscendencia({ raza: { identifier: '', name: 'Thri-Kreen' }, nivel: 5 }), ['thri-kreen']);
});

test('3.53 · requisitos: competencia, pericia, nivel, característica y dotes previas', () => {
  const ctx = { nivel: 6, pericias: { ath: 1, ste: 2 }, car: { str: 14 }, arte: 1,
    conocidas: new Map([['lesser enhance venom', 'Veneno mejorado menor']]), dotesTomadas: new Set() };
  assert.deepEqual(D.revisarRequisitos({ pericias: [{ skill: 'ath', rango: 1 }] }, ctx).faltan, []);
  assert.match(D.revisarRequisitos({ pericias: [{ skill: 'ath', rango: 2 }] }, ctx).faltan[0], /pericia en Atletismo/);
  const maestro = D.revisarRequisitos({ pericias: [{ skill: 'ste', rango: 3 }] }, ctx);
  assert.deepEqual(maestro.faltan, []); // Maestro PF2e no inventa un requisito de nivel 7 en D&D.
  assert.match(maestro.dudas[0], /maestro/); // La equivalencia con Pericia se confirma con el DM.
  assert.deepEqual(D.revisarRequisitos({ pericias: [{ skill: 'crafting', rango: 1 }] }, ctx).faltan, []);
  assert.match(D.revisarRequisitos({ car: { str: 16 } }, ctx).faltan[0], /Fuerza 16/);
  assert.match(D.revisarRequisitos({ otros: ['Lesser Enhance Venom'] }, ctx).faltan[0], /Veneno mejorado menor/);
  ctx.dotesTomadas.add('lesser enhance venom');
  assert.deepEqual(D.revisarRequisitos({ otros: ['Lesser Enhance Venom'] }, ctx).faltan, []);
  assert.deepEqual(D.revisarRequisitos({ otros: ['spirit instinct'] }, ctx).dudas, ['spirit instinct']);
});

test('3.93 · un requisito no reconocido requiere confirmación del DM y no permite tomar la dote', () => {
  const ctx = { nivel: 8, clases: { fighter: 8 }, ascendencias: ['elf'], tomadas: new Set(), pericias: {}, car: {},
    conocidas: new Map(), dotesTomadas: new Set() };
  const dudosa = D.evaluarDote({
    id: 'dudosa', categoria: 'general', nivel: 1, req: { otros: ['spirit instinct'] }
  }, { cat: 'general', nivel: 3 }, ctx);
  const valida = D.evaluarDote({
    id: 'limpia', categoria: 'general', nivel: 1, req: {}
  }, { cat: 'general', nivel: 3 }, ctx);
  assert.equal(dudosa.ok, true);
  assert.deepEqual(dudosa.dudas, ['spirit instinct']);
  assert.equal(D.puedeTomarDoteComoJugador(dudosa), false);
  assert.equal(D.puedeTomarDoteComoJugador(valida), true);
  assert.equal(D.puedeTomarDoteComoJugador({ ...valida, motivos: ['te falta competencia'] }), false);
  assert.equal(D.puedeTomarDoteComoJugador({ ...valida, fuera: true }), false);
});

test('cada hito universal admite todas las familias y mantiene requisitos de clase, especie, nivel y rareza', () => {
  const ctx = { nivel: 6, clases: { fighter: 6 }, ascendencias: ['elf'], tomadas: new Set(['ya']), pericias: {}, car: {} };
  const universal = { cat: 'all', nivel: 6 };
  const clase = { id: 'a', categoria: 'class', clase: ['fighter'], nivel: 4, req: {} };
  assert.equal(D.evaluarDote(clase, universal, ctx).ok, true);
  assert.match(D.evaluarDote({ ...clase, nivel: 8 }, universal, ctx).motivos[0], /nivel 8/);
  assert.equal(D.evaluarDote({ ...clase, clase: ['wizard'] }, universal, ctx).fuera, true);
  const ancestryElf = { id: 'b', categoria: 'ancestry', ascendencia: ['elf'], nivel: 5, req: {} };
  const ancestryDwarf = { id: 'c', categoria: 'ancestry', ascendencia: ['dwarf'], nivel: 1, req: {} };
  assert.equal(D.evaluarDote(ancestryElf, { cat: 'all', nivel: 5 }, ctx).ok, true);
  assert.equal(D.evaluarDote(ancestryDwarf, { cat: 'all', nivel: 5 }, ctx).fuera, true);
  assert.equal(D.evaluarDote({ id: 'd', categoria: 'skill', nivel: 1, req: {} }, { cat: 'all', nivel: 3 }, ctx).ok, true);
  assert.equal(D.evaluarDote({ id: 'ya', categoria: 'skill', nivel: 1, req: {} }, universal, ctx).fuera, true);
  assert.match(D.evaluarDote({ id: 'e', categoria: 'skill', nivel: 1, rareza: 'rare', req: {} }, universal, ctx).motivos[0], /rara/);
  assert.equal(D.evaluarDote({ id: 'e', categoria: 'skill', nivel: 1, rareza: 'rare', req: {} }, universal, { ...ctx, raras: true }).ok, true);
  assert.equal(D.evaluarDote({ id: 'f', categoria: 'general', nivel: 1, req: {} }, { cat: 'class', nivel: 2 }, { ...ctx, sinClase: true }).ok, true);
  assert.equal(D.evaluarDote({ id: 'g', categoria: 'skill', nivel: 1, req: {} }, { cat: 'ancestry', nivel: 5 }, { ...ctx, sinAscendencia: true }).ok, true);
  assert.equal(D.evaluarHerencia({ id: 'h', nombre: 'Changeling', versatil: true }, ctx).ok, false);
  assert.equal(D.evaluarHerencia({ id: 'h', nombre: 'Changeling', versatil: true }, { ...ctx, ascendencias: ['elf', 'changeling'] }).ok, true);
  assert.equal(D.evaluarHerencia({ id: 'i', ascendencia: 'elf' }, ctx).ok, true);
  assert.equal(D.evaluarHerencia({ id: 'j', ascendencia: 'kobold' }, ctx).fuera, true);
  const nephilim = D.slugsAscendencia({ raza: { identifier: 'tiefling', name: 'Tiefling' } });
  assert.equal(D.evaluarHerencia({ id: 'n', nombre: 'Nephilim', versatil: true }, { ...ctx, ascendencias: nephilim }).ok, true);
});

test('los requisitos oficiales de características se comprueban contra los rasgos de la hoja', () => {
  const sin = D.revisarRequisitos({ items: ['fighting-style'] }, { requisitosItems: new Set() });
  assert.match(sin.faltan[0], /fighting style/);
  const con = D.revisarRequisitos({ items: ['fighting-style'] }, { requisitosItems: new Set(['fighting-style']) });
  assert.deepEqual(con.faltan, []);
  const alternativa = D.revisarRequisitos(
    { itemsAlternativas: [['spellcasting', 'pact-magic']] },
    { requisitosItems: new Set(['pact-magic']) }
  );
  assert.deepEqual(alternativa.faltan, []);
});

test('3.53 · el contexto sale de la hoja y los huecos llenos de sus objetos', () => {
  const a = new MockActor(7);
  a.system.skills = { ath: { value: 1 }, ste: { value: 2 } };
  a.system.abilities.str.value = 15;
  a.system.tools = { smith: { value: 1 }, dice: { value: 1 } };
  a.items.push({ id: 'c1', type: 'class', name: 'Guerrero', system: { identifier: 'fighter', levels: 5 } },
    { id: 'c2', type: 'class', name: 'Pícaro', system: { identifier: 'rogue', levels: 2 } },
    { id: 'r', type: 'race', name: 'Kóbold', system: { identifier: 'kobold' }, flags: { 'ecos-frontera': { pf2e: { tipo: 'raza', slug: 'kobold' } } } },
    { id: 'd1', type: 'feat', name: 'Paso ágil', flags: { 'ecos-frontera': { huecoDote: '2', pf2e: { id: 'p1', nombre: 'Nimble Step' } } } },
    { id: 'd2', type: 'feat', name: 'Estilo de combate', system: { identifier: 'fighting-style' } },
    { id: 'd3', type: 'feat', name: 'Lanzamiento de conjuros', system: { identifier: 'spellcasting' } },
    { id: 'd4', type: 'feat', name: 'Magia del pacto', system: { identifier: 'pact-magic' } });
  const ctx = D.contextoDe(a);
  assert.equal(ctx.nivel, 7);
  assert.deepEqual(ctx.clases, { fighter: 5, rogue: 2 });
  assert.equal(ctx.arte, 1);
  assert.equal(ctx.car.str, 15);
  assert.deepEqual(ctx.ascendencias, ['kobold']);
  assert.ok(ctx.tomadas.has('p1') && ctx.dotesTomadas.has('nimble step'));
  assert.ok(ctx.requisitosItems.has('fighting-style'));
  assert.ok(ctx.requisitosItems.has('spellcasting'));
  assert.ok(ctx.requisitosItems.has('pact-magic'));
  const sinRasgoMagia = D.contextoDe({ ...a, items: a.items.filter(item => !['spellcasting', 'pact-magic'].includes(item.system?.identifier)) });
  assert.equal(sinRasgoMagia.requisitosItems.has('spellcasting'), false, 'una clase no concede lanzamiento de conjuros antes de obtener el rasgo');
  assert.equal(ctx.sinClase, false);
  assert.equal(D.tieneHuecoHerencia(a), true);
  assert.equal(D.itemsPorHueco(a).get('2').id, 'd1');
  a.flags['ecos-frontera'].dotesClase = 'wizard';
  assert.equal(D.contextoDe(a).clases.wizard, 7);
});

test('3.53 · la guía nombra los huecos y cómo revertir', () => {
  const g = D.guiaDotesHTML();
  for (const t of ['Dotes', 'Linaje', 'Deshacer', 'Pericia', 'Lo confirma el DM']) assert.ok(g.includes(t), t);
  assert.ok(!/naruto|abyss|pathfinder society/i.test(g));
});

test('Bloqueo reactivo exige competencia real con escudos en la hoja D&D', () => {
  const conEscudo = new MockActor(5);
  conEscudo.system.traits = { armorProf: { value: ['lgt', 'med', 'shl'] } };
  const contextoConEscudo = D.contextoDe(conEscudo);
  assert.ok(contextoConEscudo.requisitosItems.has('shield-proficiency'));
  assert.deepEqual(
    D.revisarRequisitos({ items: ['shield-proficiency'] }, contextoConEscudo).faltan,
    []
  );

  const sinEscudo = new MockActor(5);
  sinEscudo.system.traits = { armorProf: { value: ['lgt', 'med'] } };
  const contextoSinEscudo = D.contextoDe(sinEscudo);
  assert.equal(contextoSinEscudo.requisitosItems.has('shield-proficiency'), false);
  assert.match(
    D.revisarRequisitos({ items: ['shield-proficiency'] }, contextoSinEscudo).faltan[0],
    /shield proficiency/
  );
});

test('Lengua franca comprueba los idiomas registrados en la ficha del personaje', () => {
  const multilingue = new MockActor(17);
  multilingue.system.traits = {
    languages: { value: ['common', 'elvish', 'dwarvish', 'draconic'], custom: 'Sylvan' }
  };
  const contexto = D.contextoDe(multilingue);
  assert.equal(contexto.idiomas.size, 5);
  assert.deepEqual(D.revisarRequisitos({ idiomas: 5 }, contexto).faltan, []);

  const limitado = new MockActor(17);
  limitado.system.traits = { languages: { value: ['common', 'elvish'], custom: '' } };
  const contextoLimitado = D.contextoDe(limitado);
  assert.equal(contextoLimitado.idiomas.size, 2);
  assert.match(D.revisarRequisitos({ idiomas: 5 }, contextoLimitado).faltan[0], /al menos 5 idiomas/);
});
