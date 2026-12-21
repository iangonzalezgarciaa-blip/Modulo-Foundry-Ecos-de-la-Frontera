import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import { readCatalog, validateCatalog } from '../tools/catalog.mjs';
import { aplicarDeidadesKekkei, asegurarDiarioKekkei, DEIDADES_KEKKEI_INFO } from '../scripts/linajes-divinos-kekkei.js';
import { collection, resetEnvironment } from './helpers/foundry.mjs';

beforeEach(() => {
  resetEnvironment();
  game.journal = collection();
  delete globalThis.JournalEntry;
});

test('28 linajes independientes reciben una deidad propia sin alterar los seis Primeros', () => {
  const D = structuredClone(readCatalog());
  const objetosTecnica = new Map(D.tecnicas.map(t => [t.id, JSON.stringify(t.item)]));
  const result = aplicarDeidadesKekkei(D);

  assert.equal(result.linajes, 28);
  assert.equal(result.deidades, 29);
  assert.equal(DEIDADES_KEKKEI_INFO.length, 28);
  assert.equal(new Set(DEIDADES_KEKKEI_INFO.map(x => x.nombre)).size, 28);
  assert.equal(new Set(DEIDADES_KEKKEI_INFO.map(x => x.linaje)).size, 28);

  const primeros = D.panteon.filter(x => x.jerarquia === 'primordial').map(x => x.id).sort();
  assert.deepEqual(primeros, ['ashka','ignis','maethra','nerys','orun','thalos']);
  for (const entry of DEIDADES_KEKKEI_INFO) {
    const l = D.linajes.find(x => x.id === entry.linaje);
    assert.ok(l, 'existe el linaje '+entry.linaje);
    assert.equal(l.deidad, entry.id);
    assert.equal(l.deidadNombre, entry.nombre);
    assert.equal(l.deidadJerarquia, 'menor');
    assert.equal(l.deidadKekkeiPropia, true);
    assert.ok(l.loreDivino.includes(entry.nombre));
    assert.ok(D.panteon.some(x => x.id === entry.id && x.jerarquia === 'menor'));
  }

  const aster = D.linajes.find(x => x.id === 'aster');
  const ikkra = D.linajes.find(x => x.id === 'ikkra');
  assert.equal(aster.deidad, 'aster');
  assert.equal(ikkra.deidad, 'ikkra');
  assert.equal(D.kekkeiNaruto.genkai.find(x => x.id === 'mangekyo').lineageId, 'aster');
  assert.equal(D.kekkeiNaruto.genkai.find(x => x.id === 'tensigan').lineageId, 'ikkra');

  const senju = D.linajes.find(x => x.id === 'senju');
  assert.equal(senju.deidad, 'druvahn');
  assert.equal(senju.vinculoDivino.tipo, 'patronazgo mortal');
  assert.match(senju.loreDivino, /herencia mortal de Agua y Tierra/i);

  for (const id of ['kg-meiton','kg-koton','kg-swift']) {
    assert.equal(D.linajes.find(x => x.id === id).obtencionKekkei.tipo, 'implante-quimera');
  }

  assert.equal(D.kekkeiNaruto.touta.find(x => x.id === 'jinton').deidad, 'aethrion');
  assert.equal(D.kekkeiNaruto.genkai.find(x => x.id === 'swift').lineageId, 'kg-swift');
  assert.ok(D.panteon.some(x => x.id === 'aethrion' && x.jerarquia === 'menor'));

  for (const [id, item] of objetosTecnica) {
    assert.equal(JSON.stringify(D.tecnicas.find(t => t.id === id).item), item, 'no altera la mecánica de '+id);
  }
  assert.deepEqual(validateCatalog(D), []);
});

test('Mundo 11 crea páginas privadas para cada deidad y conserva ediciones del DM', async () => {
  const D = structuredClone(readCatalog());
  aplicarDeidadesKekkei(D);
  let journalCreates = 0;
  globalThis.JournalEntry = {
    create: async data => {
      journalCreates++;
      const journal = {
        ...structuredClone(data),
        pages: collection(),
        getFlag(m,k) { return this.flags?.[m]?.[k]; },
        async createEmbeddedDocuments(type, docs) {
          assert.equal(type, 'JournalEntryPage');
          const created = docs.map(doc => ({
            ...structuredClone(doc),
            parent: this,
            getFlag(m,k) { return this.flags?.[m]?.[k]; }
          }));
          this.pages.push(...created);
          return created;
        }
      };
      game.journal.push(journal);
      return journal;
    }
  };

  const first = await asegurarDiarioKekkei(D);
  assert.equal(journalCreates, 1);
  assert.equal(first.creadas, 30);
  assert.equal(first.diario.name, 'Mundo 11 · Las sangres de los dioses');
  assert.equal(first.diario.ownership.default, 0);
  assert.equal(first.diario.pages.length, 30);

  for (const entry of DEIDADES_KEKKEI_INFO) {
    const page = first.diario.pages.find(p => p.getFlag('ecos-frontera','linaje') === entry.linaje);
    assert.ok(page, 'página de '+entry.nombre);
    assert.match(page.text.content, new RegExp(entry.nombre));
    assert.match(page.text.content, /Relato divino/);
    assert.match(page.text.content, /Técnicas registradas/);
  }
  const custom = first.diario.pages.find(p => p.getFlag('ecos-frontera','linaje') === 'kg-futton');
  custom.text.content += '<p>Nota privada del DM.</p>';

  const second = await asegurarDiarioKekkei(D);
  assert.equal(journalCreates, 1);
  assert.equal(second.creadas, 0);
  assert.equal(second.diario.pages.length, 30);
  assert.ok(custom.text.content.endsWith('<p>Nota privada del DM.</p>'));
  assert.equal(second.diario.ownership.default, 0);
  assert.equal(second.diario.ownership.player, undefined);
});

test('la creación de diarios se omite en un cliente que no es GM', async () => {
  const D = structuredClone(readCatalog());
  resetEnvironment();
  game.journal = collection();
  game.user = game.users.get('player');
  assert.equal(await asegurarDiarioKekkei(D), null);
});
