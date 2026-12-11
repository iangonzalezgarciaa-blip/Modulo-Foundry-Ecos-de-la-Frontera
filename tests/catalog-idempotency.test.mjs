import assert from "node:assert/strict";
import test from "node:test";
import { readCatalog, deduplicarHerenciasExactas } from "../tools/catalog.mjs";

test("la normalización retira solo copias exactas y conserva variantes reales", () => {
  const primera = { nombre: "Tifón", sangre: "kg-taifuton", rangos: [{ nivel: 1, rango: "Rastro" }] };
  const mismaConOtroOrden = { rangos: [{ rango: "Rastro", nivel: 1 }], sangre: "kg-taifuton", nombre: "Tifón" };
  const variante = { ...primera, despertar: "Hito concedido por el DM" };
  const catalogo = { herencias: [primera, mismaConOtroOrden, variante] };

  assert.equal(deduplicarHerenciasExactas(catalogo), 1);
  assert.equal(catalogo.herencias.length, 2);
  assert.deepEqual(catalogo.herencias, [primera, variante]);
  assert.equal(deduplicarHerenciasExactas(catalogo), 0, "una segunda pasada no debe modificar el catálogo");
});

test("catalog:expand deja el catálogo persistido sin herencias idénticas duplicadas", () => {
  const D = readCatalog();
  const catalogo = { herencias: [...(D.herencias ?? [])] };
  const eliminadas = deduplicarHerenciasExactas(catalogo);
  assert.equal(eliminadas, 0, `persisten ${eliminadas} copias idénticas en data/verbe.txt`);
});
