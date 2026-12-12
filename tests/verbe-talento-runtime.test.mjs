import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import { MockActor, resetEnvironment } from "./helpers/foundry.mjs";
import { readCatalog } from "../tools/catalog.mjs";
import * as V from "../scripts/verbe.js";
import { normalizarTalentos, caracteristicaTecnicaCuerpo, ATRIBUTO_CUERPO_POR_ID } from "../scripts/verbe-talento.js";

const D = readCatalog();
const tec = id => D.tecnicas.find(x => x.id === id);
beforeEach(() => { resetEnvironment(); V.usarDatos(D, "activo"); });

test("el talento cero bloquea técnicas y rangos, también en ramas hereditarias", async () => {
  const talentos = normalizarTalentos({ forma: 10, cuerpo: 0, sangre: 0, pulso: 0 });
  const a = new MockActor(20, {
    etapa: 4, principal: "forma", ordenRamas: ["forma", "cuerpo"],
    rangos: { forma: 5, cuerpo: 1, sangre: 1, pulso: 1 }, talentos
  });

  const cuerpo = V.requisitos(a, tec("cuerpo-codazo"));
  assert.equal(cuerpo.ok, false);
  assert.match(cuerpo.motivo, /Cuerpo es 0\/20/);

  const sangre = V.requisitos(a, tec("sangre-eco"));
  assert.equal(sangre.ok, false);
  assert.match(sangre.motivo, /Sangre es 0\/20/);

  assert.equal(await V.subirRango(a, "cuerpo"), false);
  assert.equal(await V.ajustar(a, "rango", 2, "cuerpo"), false,
    "ni siquiera la corrección manual del DM puede aumentar un rango bloqueado por talento 0");
  assert.equal(V.rangoDe(a, "cuerpo"), 1, "el rango no avanza");
});

test("las fichas existentes se adaptan a Fuerza, Destreza o Constitución según la técnica", () => {
  const a = new MockActor(20, { etapa: 4, principal: "cuerpo", ordenRamas: ["cuerpo"], rangos: { cuerpo: 5 } });

  const golpe = V.datosItem(a, tec("cuerpo-codazo"));
  const ataque = Object.values(golpe.system.activities).find(x => x.type === "attack");
  assert.ok(ataque, "Codazo tiene actividad de ataque");
  assert.equal(golpe.system.ability, "str");
  assert.equal(ataque.attack.ability, "str");

  const salto = V.datosItem(a, tec("cuerpo-salto"));
  assert.equal(salto.system.ability, "dex");

  const tanque = V.datosItem(a, tec("cuerpo-tanque-carne"));
  const salvacion = Object.values(tanque.system.activities).find(x => x.type === "save");
  assert.ok(salvacion, "Rueda del coloso tiene salvación");
  assert.equal(tanque.system.ability, "con");
  assert.match(salvacion.save.dc.formula, /@abilities\.con\.mod/);

  const aguantar = V.datosItem(a, tec("cuerpo-aguantar"));
  assert.equal(aguantar.flags["ecos-frontera"].verbe.atributoCuerpo, "strDex",
    "conserva la regla preexistente del mayor modificador entre Fuerza y Destreza");
  assert.match(aguantar.system.description.value, /mayor entre Fuerza y Destreza/);
});

test("la clasificación de atributos cubre movimiento, precisión y aguante", () => {
  assert.equal(caracteristicaTecnicaCuerpo(tec("cuerpo-escape")), "dex");
  assert.equal(caracteristicaTecnicaCuerpo(tec("cuerpo-nudos-libres")), "dex");
  assert.equal(caracteristicaTecnicaCuerpo(tec("cuerpo-tanque-espinas")), "con");
  assert.equal(caracteristicaTecnicaCuerpo(tec("cuerpo-palma-rompe")), "str");
});


test("la página inicial de la ficha muestra las trece aptitudes y el recordatorio", async () => {
  const talentos = normalizarTalentos({ forma: 10, cuerpo: 0, sangre: 0, vasija: 20 });
  const a = new MockActor(1, { nats: ["fuego"], principal: null, talentos });
  const html = await new V.PanelVerbe(a)._renderHTML();
  for (const nombre of ["Forma", "Velo", "Cuerpo", "Sello", "Hilo", "Quietud", "Rastro", "Umbral", "Mirada", "Pacto", "Pulso", "Sangre", "Vasija"]) {
    assert.ok(html.includes(nombre), `la pantalla inicial omite ${nombre}`);
  }
  assert.match(html, /Lo que tu maestro te enseñó/);
  assert.match(html, /Ningyo/);
  assert.match(html, /Control del Verbe/);
  assert.doesNotMatch(html, /data-valor="cuerpo"/, "no permite elegir como principal una rama con talento 0");
});



test("todas las técnicas de Cuerpo del catálogo tienen atributo explícito o excepción dual", () => {
  const cuerpo = D.tecnicas.filter(t => t.rama === "cuerpo");
  const faltantes = cuerpo.filter(t => t.id !== "cuerpo-aguantar" && !ATRIBUTO_CUERPO_POR_ID[t.id]);
  assert.deepEqual(faltantes.map(t => t.id), [], "añade una decisión explícita al mapa al incorporar una técnica nueva");
  for (const t of cuerpo) {
    assert.ok(["str", "dex", "con", "strDex"].includes(caracteristicaTecnicaCuerpo(t)), t.id);
  }
});

test("el talento cero cierra una rama previamente abierta y detiene estudios que ya estaban pagados", async () => {
  const talentos = normalizarTalentos({ forma: 10, cuerpo: 0 });
  const estudio = {
    id: "cuerpo-codazo", g: 1, unidad: "dias", exitos: 3, cd: 13,
    progreso: 1, dias: 1, trazos: 1
  };
  const a = new MockActor(20, {
    etapa: 4, principal: "forma", ordenRamas: ["forma", "cuerpo"],
    abiertas: ["cuerpo"], rangos: { forma: 5, cuerpo: 1 },
    talentos, estudios: { "cuerpo-codazo": estudio }
  });

  assert.equal(V.ramaAbierta(a, "cuerpo"), false,
    "un acceso anterior no puede anular el talento 0");
  assert.equal(V.requisitos(a, tec("cuerpo-codazo")).ok, false,
    "no puede seguir aprendiendo una técnica de la rama");
  assert.equal(await V.practicarEstudio(a, "cuerpo-codazo"), false,
    "no puede avanzar en un estudio que quedó bloqueado");
  assert.equal(await V.aprenderYa(a, "cuerpo-codazo"), false,
    "el botón de finalización del DM tampoco debe saltarse el talento 0");
  assert.deepEqual(a.getFlag("ecos-frontera", "verbe").estudios["cuerpo-codazo"], estudio,
    "el estudio pagado no se borra ni se modifica automáticamente");
});


test("el panel de ramas enseña las trece puntuaciones y deja claro el bloqueo", async () => {
  const talentos = normalizarTalentos({ forma: 10, cuerpo: 0, sangre: 0, vasija: 20 });
  const a = new MockActor(20, {
    etapa: 4, principal: "forma", ordenRamas: ["forma"],
    rangos: { forma: 5, cuerpo: 1 }, abiertas: ["cuerpo"], talentos
  });
  const panel = new V.PanelVerbe(a);
  panel.pestana = "ramas";
  const html = await panel._renderHTML();
  for (const nombre of ["Forma", "Velo", "Cuerpo", "Sello", "Hilo", "Quietud", "Rastro", "Umbral", "Mirada", "Pacto", "Pulso", "Sangre", "Vasija"]) {
    assert.ok(html.includes(nombre), `el panel de ramas omite ${nombre}`);
  }
  assert.match(html, /Talento <b>0\/20<\/b>/);
  assert.match(html, /Bloqueada por talento 0/);
  assert.match(html, /No puedes abrirla, aprender técnicas nuevas ni progresar/i);
  assert.doesNotMatch(html, /data-action="rango" data-rama="cuerpo"/);
});



test("la tienda oculta el botón de práctica si una rama cae a talento 0", async () => {
  const talentos = normalizarTalentos({ forma: 10, cuerpo: 0 });
  const estudio = {
    id: "cuerpo-codazo", g: 1, unidad: "dias", exitos: 3, cd: 13,
    progreso: 1, dias: 1, trazos: 1
  };
  const a = new MockActor(20, {
    etapa: 4, principal: "forma", ordenRamas: ["forma", "cuerpo"],
    abiertas: ["cuerpo"], rangos: { forma: 5, cuerpo: 1 },
    talentos, estudios: { "cuerpo-codazo": estudio }
  });
  const panel = new V.PanelVerbe(a);
  panel.pestana = "tienda";
  panel.filtro = { ...panel.filtro, rama: "cuerpo", solo: false };
  const html = await panel._renderHTML();

  assert.match(html, /Talento 0 · rama bloqueada/,
    "el listado identifica la rama bloqueada en vez de mostrar un estudio activo");
  assert.doesNotMatch(html, /data-action="practicar" data-id="cuerpo-codazo"/,
    "no debe ofrecer practicar un estudio que el talento 0 bloquea");
  assert.doesNotMatch(html, /data-action="aprenderYa" data-id="cuerpo-codazo"/,
    "el botón de finalización inmediata del DM tampoco debe mostrarse");
  assert.deepEqual(a.getFlag("ecos-frontera", "verbe").estudios["cuerpo-codazo"], estudio,
    "no borra ni altera automáticamente los Trazos ya pagados");
});


test("el DM repite el talento de una sola rama a cambio de una Moneda Antigua", async () => {
  const a = new MockActor(8, {
    talentos: normalizarTalentos({ forma: 10, cuerpo: 7, sangre: 11 })
  });
  a.system.currency.soul = 1;
  const RollOriginal = globalThis.Roll;
  let mensajeTirada = null;
  globalThis.Roll = class {
    constructor(formula) { this.formula = formula; this.total = 1; this.dice = [{ results: [{ result: 1, active: true }] }]; }
    async evaluate() { return this; }
    async toMessage(data) { mensajeTirada = { formula: this.formula, data }; }
  };
  try {
    const resultado = await V.rerollearTalentoRama(a, "cuerpo");
    assert.equal(resultado.dado, 1);
    assert.equal(resultado.talento, 0, "un 1 natural se convierte en talento 0");
    assert.equal(resultado.monedasRestantes, 0);
    assert.equal(a.system.currency.soul, 0, "se descuenta exactamente una moneda");
    assert.equal(V.estado(a).talentos.cuerpo, 0);
    assert.equal(V.estado(a).talentos.forma, 10, "no altera las otras ramas");
    assert.equal(V.estado(a).talentos.sangre, 11, "no altera las otras ramas");
    assert.match(mensajeTirada.data.flavor, /Cuerpo/);
    assert.deepEqual(mensajeTirada.data.whisper, ["gm", "player"]);
  } finally {
    globalThis.Roll = RollOriginal;
  }
});

test("un reroll sin moneda o con fallo al guardar no consume recursos", async () => {
  const sinMonedas = new MockActor(8, { talentos: normalizarTalentos({ forma: 10 }) });
  sinMonedas.system.currency.soul = 0;
  assert.equal(await V.rerollearTalentoRama(sinMonedas, "forma"), false);
  assert.equal(V.estado(sinMonedas).talentos.forma, 10);

  const falla = new MockActor(8, { talentos: normalizarTalentos({ forma: 10 }) });
  falla.system.currency.soul = 1;
  falla.failNextUpdate = true;
  await assert.rejects(() => V.rerollearTalentoRama(falla, "forma"), /actualización rechazada/);
  assert.equal(falla.system.currency.soul, 1, "la moneda permanece si no se guardó el resultado");
  assert.equal(V.estado(falla).talentos.forma, 10, "el resultado anterior permanece");
});

test("el editor del DM permite fijar 0–20 sin cobrar y rechaza valores inválidos", async () => {
  const a = new MockActor(8, { talentos: normalizarTalentos({ forma: 10, cuerpo: 6 }) });
  a.system.currency.soul = 2;
  const editado = await V.editarTalentoRama(a, "cuerpo", "0");
  assert.equal(editado.talento, 0);
  assert.equal(V.estado(a).talentos.cuerpo, 0);
  assert.equal(a.system.currency.soul, 2, "el editor no consume Monedas Antiguas");
  assert.equal(await V.editarTalentoRama(a, "cuerpo", "20"),  false === true ? null : (await V.editarTalentoRama(a, "cuerpo", "20")).talento);
  assert.equal(V.estado(a).talentos.cuerpo, 20);
  assert.equal(await V.editarTalentoRama(a, "cuerpo", "21"), false);
  assert.equal(await V.editarTalentoRama(a, "cuerpo", "4.5"), false);
  assert.equal(a.system.currency.soul, 2);
});

test("un jugador no puede usar el editor ni el reroll de talento", async () => {
  const a = new MockActor(8, { talentos: normalizarTalentos({ forma: 10 }) });
  a.system.currency.soul = 1;
  const usuario = game.user;
  game.user = game.users.get("player");
  try {
    assert.equal(await V.rerollearTalentoRama(a, "forma"), false);
    assert.equal(await V.editarTalentoRama(a, "forma", 20), false);
    assert.equal(V.estado(a).talentos.forma, 10);
    assert.equal(a.system.currency.soul, 1);
  } finally {
    game.user = usuario;
  }
});

test("la pestaña DM muestra un reroll y un editor independiente para cada rama", async () => {
  const a = new MockActor(8, { talentos: normalizarTalentos({ forma: 10, sangre: 0 }) });
  a.system.currency.soul = 1;
  const panel = new V.PanelVerbe(a);
  panel.pestana = "dm";
  const html = await panel._renderHTML();
  for (const rama of ["forma", "velo", "cuerpo", "sello", "hilo", "quietud", "rastro", "umbral", "mirada", "pacto", "pulso", "sangre", "vasija"]) {
    assert.match(html, new RegExp('data-action="rerollearTalento" data-rama="' + rama + '"'));
    assert.match(html, new RegExp('data-action="editarTalento" data-rama="' + rama + '"'));
    assert.match(html, new RegExp('name="talento-' + rama + '"'));
  }
  assert.match(html, /Monedas Antiguas disponibles en la ficha/);
});
