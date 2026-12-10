import test from "node:test";
import assert from "node:assert/strict";
import { readCatalog } from "../tools/catalog.mjs";
import { aplicarDobleUso, IDS_DOBLE_USO, IDS_DOBLE_USO_OFENSIVAS } from "../scripts/verbe-doble-uso.js";
import { clasificarTecnica } from "../tools/scene-use-rules.mjs";

test("la auditoría distingue ataques, utilidades y técnicas con doble uso", () => {
  const ataque = clasificarTecnica({
    texto: "Ataque: 1d10 de fuego.",
    item: { system: { activities: { a: { type: "attack", damage: { parts: [{ number: 1, denomination: 10 }] } } } } }
  });
  assert.equal(ataque.combate, true);
  assert.equal(ataque.fuera, false);

  const utilidadTactica = clasificarTecnica({
    texto: "Una mano de Verbe empuja al guardia y abre el cerrojo.",
    item: { system: { activities: { a: { type: "utility" } } } }
  });
  assert.equal(utilidadTactica.combate, true);
  assert.equal(utilidadTactica.fuera, true);

  const explicita = clasificarTecnica({
    texto: "En combate: cubres a un aliado. Fuera de combate: escondes al grupo."
  });
  assert.equal(explicita.combate, true);
  assert.equal(explicita.fuera, true);
  assert.equal(explicita.explicitoCombate, true);
  assert.equal(explicita.explicitoFuera, true);
});

test("una palabra temática aislada no convierte un ataque en utilidad", () => {
  const resultado = clasificarTecnica({
    texto: "Ataque: 2d6 de fuego contra una criatura.",
    item: { system: { activities: { a: { type: "attack" } } } }
  });
  assert.equal(resultado.combate, true);
  assert.equal(resultado.fuera, false);
});

test("reconoce reacciones y usos explícitos sin depender del tipo de actividad", () => {
  const reaccion = clasificarTecnica({ t: "R", texto: "Cuando recibes daño, lo reduces." });
  assert.equal(reaccion.combate, true);
  const social = clasificarTecnica({ texto: "Disfrazarse para infiltrarse y convencer a un guardia." });
  assert.equal(social.combate, false);
  assert.equal(social.fuera, true);
});

test("el catálogo tiene técnicas activas de grado 0–1 en las trece ramas", () => {
  const D = readCatalog();
  const activas = D.tecnicas.filter(t => !t.retirada && Number(t.g) <= 1);
  const ramas = new Set(activas.map(t => t.rama));
  assert.equal(ramas.size, 13);
  assert.equal(activas.length, 212);
  const mano = activas.find(t => t.id === "forma-mano");
  assert.ok(mano, "Mano de Verbe debe estar presente");
  const clasificacion = clasificarTecnica(mano);
  assert.equal(clasificacion.combate, true);
  assert.equal(clasificacion.fuera, true);
});

test("reconoce verbos concretos de trabajo con tierra, fuego y correas fuera de combate", () => {
  for (const texto of [
    "Cavas tierra suelta para abrir una zanja.",
    "Apaga los fuegos abiertos de un campamento.",
    "Corta correas y costuras de un bulto."
  ]) {
    const resultado = clasificarTecnica({ texto });
    assert.equal(resultado.fuera, true, texto);
  }
});
test("la auditoría reconoce la segunda lectura táctica aplicada al catálogo efectivo",()=>{
  const D=readCatalog();
  aplicarDobleUso(D);
  const ids=new Set([...IDS_DOBLE_USO,...IDS_DOBLE_USO_OFENSIVAS]);
  const revisables=D.tecnicas.filter(x=>!x.retirada&&(Number(x.g)===0||Number(x.g)===1)&&ids.has(x.id));
  assert.ok(revisables.length>0);
  for(const tecnica of revisables){
    const c=clasificarTecnica(tecnica);
    assert.equal(c.aplicacionTactica,true,tecnica.id);
    assert.equal(c.fuera,true,tecnica.id);
  }
});

test("3.90 · usos tácticos de percepción, rastreo, escape y coordinación quedan visibles sin ampliar reglas", () => {
  const D = readCatalog();
  aplicarDobleUso(D);
  const ids = [
    "hilo-hilo","pacto-sentidos","pacto-sentir","pacto-mensajero",
    "forma-andar","fuego-humo","tierra-parapeto","forma-escape","viento-pies",
    "rastro-firma","rastro-marcar","umbral-formula","vasija-voz",
    "quietud-escuchar","quietud-sin-peso","quietud-escape","sangre-escape",
    "sangre-cendra-brasa","sangre-verde-brote","divino-seyra-lazo",
    "sangre-eco","sangre-vhaeros-endurecer","quietud-raiz","quietud-golpe"
  ];
  for (const id of ids) {
    const t = D.tecnicas.find(x => x.id === id);
    assert.ok(t, `existe ${id}`);
    assert.ok(t.texto.includes("[APLICACIÓN TÁCTICA]"), `${id}: la segunda lectura queda en el texto del catálogo`);
    assert.match(t.item.system.description.value, /APLICACIÓN TÁCTICA/, `${id}: la segunda lectura llega a la ficha visible`);
    const r = clasificarTecnica(t);
    assert.equal(r.combate, true, `${id}: tiene aplicación táctica`);
    assert.equal(r.fuera, true, `${id}: conserva o declara aplicación fuera del combate`);
  }
});
