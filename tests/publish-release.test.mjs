import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { resolverRepo } = require('../tools/publish-release.cjs');

test('publicador: usa owner/repo del contexto de GitHub cuando existe', () => {
  assert.deepEqual(resolverRepo({ repo: { owner: 'propietario', repo: 'modulo' } }, 'otro/repo'), {
    owner: 'propietario',
    repo: 'modulo'
  });
});

test('publicador: recupera owner/repo desde GITHUB_REPOSITORY si falta context.repo', () => {
  assert.deepEqual(resolverRepo({}, 'iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera'), {
    owner: 'iangonzalezgarciaa-blip',
    repo: 'Modulo-Foundry-Ecos-de-la-Frontera'
  });
});

test('publicador: rechaza una variable de repositorio mal formada', () => {
  assert.throws(() => resolverRepo({}, 'repositorio-invalido'), /GITHUB_REPOSITORY/);
});
