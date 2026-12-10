import test from "node:test";
import assert from "node:assert/strict";
import versionTools from "../tools/prepare-release-version.cjs";

const { parseVersion, compareVersions, formatVersion, incrementPatch } = versionTools;

test("analiza y formatea versiones semánticas de tres componentes", () => {
  assert.deepEqual(parseVersion("3.90.2"), { major: 3, minor: 90, patch: 2 });
  assert.equal(formatVersion({ major: 3, minor: 90, patch: 2 }), "3.90.2");
});

test("compara versiones numéricamente, no como texto", () => {
  assert.equal(compareVersions("3.10.0", "3.9.99"), 1);
  assert.equal(compareVersions("3.90.2", "3.90.2"), 0);
  assert.equal(compareVersions("3.90.1", "3.90.2"), -1);
});

test("incrementa únicamente el parche para crear una publicación nueva", () => {
  assert.equal(incrementPatch("3.90.2"), "3.90.3");
  assert.equal(incrementPatch("3.9.99"), "3.9.100");
});

test("rechaza formatos de versión que no son semver de tres componentes", () => {
  for (const invalid of ["3.90", "v3.90.2", "3.90.2-beta", ""]) {
    assert.throws(() => parseVersion(invalid));
  }
});
