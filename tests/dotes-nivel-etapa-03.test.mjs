import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contextoDe, evaluarDote, metadataDoteOriginal } from "../scripts/dotes-nivel.js";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));
const idsEtapa3 = [
  "presa-de-coloso",
  "dominio-de-colosos",
  "protocolo-antitoxico",
  "resistencia-antitoxica",
  "interprete-acrobatico",
  "tacticas-de-emboscada",
  "disfraz-de-reserva",
  "comentario-agudo",
  "planificador-de-batallas",
  "ojo-biografico",
  "trepador-de-combate",
  "confabulador",
  "conexiones-criminales",
  "falsa-devocion",
  "indagacion-discreta",
  "interpretacion-distractora",
  "conocimiento-incierto",
  "palabras-de-aliento",
  "impresion-colectiva",
  "intimidacion-colectiva",
  "confraternizador",
  "herramienta-improvisada",
  "inoculacion-de-campana",
  "ojos-de-la-ciudad",
  "ojo-para-cantidades",
  "mirada-intimidante",
  "presencia-intimidante",
  "trepador-lider",
  "dado-fiable",
  "explorador-de-rutas"
];
const porId = id => catalog.dotes.find(feat => feat.id === id);

function actorBase(items = []) {
  const skills = Object.fromEntries(["acr","arc","ath","dec","itm","med","nat","prf","rel","ste","sur","prc","per","his","slt","ins","inv","ani"].map(id => [id, { value: 2 }]));
  const abilities = Object.fromEntries(["str","dex","con","int","wis","cha"].map(id => [id, { value: 18 }]));
  return {
    name: "Personaje de prueba",
    system: {
      details: { level: 20 },
      skills,
      abilities,
      attributes: { prof: 6 },
      traits: { size: "med" }
    },
    items,
    flags: {}
  };
}
const dote = id => ({
  type: "feat",
  name: porId(id)?.nombre ?? id,
  flags: { "ecos-frontera": { doteOriginal: { id } } }
});
const kit = () => ({
  type: "equipment", name: "Healer's Kit",
  system: { identifier: "healers-kit", uses: { max: 10, value: 5, spent: 5 }, quantity: 1 }
});

test("la etapa 27 conserva los treinta feats de la etapa 3 y suma 100 dotes originales D&D", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.ok(catalog.version >= 32);
  assert.ok(catalog.etapa >= 32);
  assert.ok(catalog.dotes.length >= 109);
  assert.equal(idsEtapa3.length, 30);
  assert.equal(new Set(catalog.dotes.map(feat => feat.id)).size, catalog.dotes.length);
  for (const id of idsEtapa3) {
    const feat = porId(id);
    assert.ok(feat, id);
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, id);
    if (id === "interprete-acrobatico") assert.equal(feat.item._id, "e03x000000000005");
    const versionEsperada = id === "interprete-acrobatico" ? 4 : 3;
    assert.ok(feat.item.flags["ecos-frontera"].doteOriginal.version >= versionEsperada, `${id}: la versión del documento no puede retroceder`);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.ok(["skill","general"].includes(feat.categoria), id);
    assert.doesNotMatch(feat.descripcion, /pathfinder|pf2e|éxito crítico|fallo crítico|grados? de éxito|ataques múltiples|puntos de foco|reposicionar/i, id);
  }
});

test("Presa de coloso y Dominio de colosos forman una cadena de reglas D&D", () => {
  const base = porId("presa-de-coloso");
  const avanzada = porId("dominio-de-colosos");
  assert.deepEqual(avanzada.prerrequisitosDotes, ["presa-de-coloso"]);
  assert.equal(base.req.pericias[0].skill, "ath");
  assert.equal(base.req.pericias[0].rango, 1);
  assert.equal(avanzada.req.pericias[0].rango, 2);
  assert.deepEqual(base.regla.maniobras, ["grapple","shove"]);
  assert.deepEqual(avanzada.regla.maniobras, ["grapple","shove"]);

  const sinBase = contextoDe(actorBase());
  assert.equal(evaluarDote(avanzada, { cat: "skill", nivel: 8 }, sinBase).ok, false);
  const conBase = contextoDe(actorBase([dote("presa-de-coloso")]));
  assert.equal(evaluarDote(avanzada, { cat: "skill", nivel: 8 }, conBase).ok, true);
  const metadata = metadataDoteOriginal(avanzada, new Map(catalog.dotes.map(x => [x.id,x.nombre])));
  assert.deepEqual(metadata.prerrequisitosDotes, ["presa-de-coloso"]);
  assert.deepEqual(metadata.nombresPrerrequisitos, ["Presa de coloso"]);
});

test("Protocolo antitóxico y Resistencia antitóxica exigen kit, Medicina y la dote base", () => {
  const base = porId("protocolo-antitoxico");
  const avanzada = porId("resistencia-antitoxica");
  assert.deepEqual(avanzada.prerrequisitosDotes, ["protocolo-antitoxico"]);
  assert.deepEqual(base.req.objetos, [{id:"healers-kit",cargas:1,etiqueta:"un kit de sanador con al menos una carga"}]);
  assert.equal(base.req.pericias[0].skill, "med");
  assert.equal(avanzada.req.pericias[0].rango, 2);
  assert.equal(base.regla.objetivo, "siguiente salvación de Constitución contra el veneno tratado");
  const sinBase = contextoDe(actorBase([kit()]));
  assert.equal(evaluarDote(avanzada, { cat: "skill", nivel: 8 }, sinBase).ok, false);
  const conBase = contextoDe(actorBase([kit(),dote("protocolo-antitoxico")]));
  assert.equal(evaluarDote(avanzada, { cat: "skill", nivel: 8 }, conBase).ok, true);
});

test("el adaptador de selección conserva los prerrequisitos de ambas cadenas", () => {
  const nombres = new Map(catalog.dotes.map(feat => [feat.id, feat.nombre]));
  for (const [avanzada,base] of [["dominio-de-colosos","presa-de-coloso"],["resistencia-antitoxica","protocolo-antitoxico"]]) {
    const meta = metadataDoteOriginal(porId(avanzada), nombres);
    assert.deepEqual(meta.prerrequisitosDotes, [base]);
    assert.equal(meta.nombresPrerrequisitos[0], porId(base).nombre);
  }
});


test("las diez dotes generales originales siguen presentes y las nuevas dotes de guardián usan el mismo hueco", () => {
  const generales = catalog.dotes.filter(feat => feat.categoria === "general");
  const ids = generales.map(feat => feat.id);
  for (const id of [
    "conexiones-criminales","palabras-de-aliento","herramienta-improvisada","dado-fiable","aptitud-polivalente",
    "planificacion-previsora","bloqueo-reactivo","vanguardia-alerta","hogar-en-cada-puerto","remiendo-provisional"
  ]) assert.ok(ids.includes(id), "conserva la dote general original " + id);
  for (const id of ["vigia-de-la-vanguardia","muro-de-la-compania","bastion-de-ultima-hora"]) {
    assert.ok(ids.includes(id), "la dote de guardián debe estar disponible en la familia general: " + id);
  }
  const contexto = contextoDe(actorBase());
  for (const feat of generales) {
    const evaluacion = evaluarDote(feat, { cat: "general", nivel: 13 }, contexto);
    assert.equal(evaluacion.fuera, false, feat.id);
  }
  assert.equal(evaluarDote(porId("presa-de-coloso"), { cat: "general", nivel: 11 }, contexto).fuera, true,
    "Presa de coloso es un feat de habilidad y debe permanecer fuera del hueco General");
  const deClase = { id:"feat-clase-prueba", categoria:"class", clase:["fighter"], nivel:1, req:{} };
  assert.equal(evaluarDote(deClase, { cat:"general", nivel:11 }, contexto).fuera, true);
});


test("los feats de etapa 7 se ofrecen como habilidades solo si cumplen sus requisitos D&D", () => {
  const ocultacion = porId("guardado-discreto");
  const contratos = porId("lector-de-contratos");
  assert.equal(evaluarDote(ocultacion, { cat: "skill", nivel: 1 }, contextoDe(actorBase())).ok, true);
  assert.equal(evaluarDote(contratos, { cat: "skill", nivel: 1 }, contextoDe(actorBase())).ok, true);
  assert.equal(evaluarDote(ocultacion, { cat: "general", nivel: 1 }, contextoDe(actorBase())).fuera, true);
});


test("Examen forense requiere Medicina entrenada y ocupa el hueco de habilidad de nivel 4", () => {
  const feat = porId("examen-forense");
  const competente = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, competente).ok, true);

  const sinMedicina = contextoDe(actorBase());
  sinMedicina.pericias.med = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinMedicina).ok, false);

  const sinSabiduria = contextoDe(actorBase());
  sinSabiduria.car.wis = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinSabiduria).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, competente).fuera, true);
});


test("Paso de incógnito exige Disfraz de reserva, Pericia en Engaño y el contexto adecuado", () => {
  const feat = porId("paso-de-incognito");
  const sinBase = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinBase).ok, false,
    "no se puede elegir sin Disfraz de reserva");

  const conBase = contextoDe(actorBase([dote("disfraz-de-reserva")]));
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, conBase).ok, true);

  const sinPericia = contextoDe(actorBase([dote("disfraz-de-reserva")]));
  sinPericia.pericias.dec = 1;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinPericia).ok, false,
    "la sustitución requiere Pericia en Engaño");
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, conBase).fuera, true);
});


test("Voz serena se ofrece en el hueco de habilidad de nivel 1 y exige Persuasión", () => {
  const feat = porId("voz-serena");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, true);

  const sinPersuasion = contextoDe(actorBase());
  sinPersuasion.pericias.per = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinPersuasion).ok, false);

  const sinCarisma = contextoDe(actorBase());
  sinCarisma.car.cha = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinCarisma).ok, false);

  assert.equal(evaluarDote(feat, { cat: "general", nivel: 1 }, contexto).fuera, true);
});


test("Ojo del embustero se ofrece en el hueco de habilidad de nivel 1 solo con Engaño competente", () => {
  const feat = porId("ojo-del-embustero");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, true);

  const sinEngano = contextoDe(actorBase());
  sinEngano.pericias.dec = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinEngano).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 1 }, contexto).fuera, true);
});


test("Montaje veloz se ofrece en hueco de habilidad nivel 4 con Trato con animales y Destreza 13", () => {
  const feat = porId("montaje-veloz");
  const contexto = contextoDe(actorBase());
  contexto.pericias.ani = 1;
  contexto.car.dex = 13;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contexto).ok, true);

  const sinAnimalHandling = contextoDe(actorBase());
  sinAnimalHandling.car.dex = 13;
  sinAnimalHandling.pericias.ani = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinAnimalHandling).ok, false);

  const sinDestreza = contextoDe(actorBase());
  sinDestreza.pericias.ani = 1;
  sinDestreza.car.dex = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinDestreza).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, contexto).fuera, true);
});


test("Estilo de combate acuático se ofrece con competencia en Atletismo en el hueco de habilidad de nivel 1", () => {
  const feat = porId("estilo-de-combate-acuatico");
  const contexto = contextoDe(actorBase());
  contexto.pericias.ath = 1;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, true);

  const sinAtletismo = contextoDe(actorBase());
  sinAtletismo.pericias.ath = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinAtletismo).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 1 }, contexto).fuera, true);
});


test("Rastros del entorno aparece en el hueco de habilidad con competencia y Sabiduría 13", () => {
  const feat = porId("rastros-del-entorno");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, true);

  const sinSupervivencia = contextoDe(actorBase());
  sinSupervivencia.pericias.sur = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinSupervivencia).ok, false);

  const sinSabiduria = contextoDe(actorBase());
  sinSabiduria.car.wis = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinSabiduria).ok, false);

  assert.equal(evaluarDote(feat, { cat: "general", nivel: 1 }, contexto).fuera, true);
});


test("Mimetismo del terreno se ofrece con Sigilo competente y Destreza 13", () => {
  const feat = porId("mimetismo-del-terreno");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contexto).ok, true);

  const sinSigilo = contextoDe(actorBase());
  sinSigilo.pericias.ste = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinSigilo).ok, false);

  const sinDestreza = contextoDe(actorBase());
  sinDestreza.car.dex = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinDestreza).ok, false);

  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, false, "una dote de nivel 4 no se ofrece en un hueco de nivel 1");
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, contexto).fuera, true);
});


test("Mentira cautivadora se ofrece en habilidad nivel 1 con Carisma y Engaño", () => {
  const feat = porId("mentira-cautivadora");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, true);

  const sinEngano = contextoDe(actorBase());
  sinEngano.pericias.dec = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinEngano).ok, false);

  const sinCarisma = contextoDe(actorBase());
  sinCarisma.car.cha = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, sinCarisma).ok, false);

  assert.equal(evaluarDote(feat, { cat: "general", nivel: 1 }, contexto).fuera, true);
});


test("Planificación previsora aparece en hueco general de nivel 4 y respeta Inteligencia e Investigación", () => {
  const feat = porId("planificacion-previsora");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, contexto).ok, true);

  const sinInvestigacion = contextoDe(actorBase());
  sinInvestigacion.pericias.inv = 0;
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, sinInvestigacion).ok, false);

  const sinInteligencia = contextoDe(actorBase());
  sinInteligencia.car.int = 12;
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, sinInteligencia).ok, false);

  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contexto).fuera, true);
});

test("Aclimatación de campaña aparece en hueco de habilidad nivel 8 solo con Pericia en Supervivencia y Constitución 13", () => {
  const feat = porId("aclimatacion-de-campana");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 8 }, contexto).ok, true);

  const sinPericia = contextoDe(actorBase());
  sinPericia.pericias.sur = 1;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 8 }, sinPericia).ok, false);

  const sinConstitucion = contextoDe(actorBase());
  sinConstitucion.car.con = 12;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 8 }, sinConstitucion).ok, false);

  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contexto).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 8 }, contexto).fuera, true);
});


test("Ojo crítico del comprador aparece solo en habilidad nivel 4 con Investigación e Intimidación competentes", () => {
  const feat = porId("ojo-critico-del-comprador");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, contexto).ok, true);

  const sinInvestigacion = contextoDe(actorBase());
  sinInvestigacion.pericias.inv = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinInvestigacion).ok, false);

  const sinIntimidacion = contextoDe(actorBase());
  sinIntimidacion.pericias.itm = 0;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 4 }, sinIntimidacion).ok, false);

  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 1 }, contexto).ok, false);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 4 }, contexto).fuera, true);
});


test("Un hogar en cada puerto exige Carisma 16 y no aparece antes del hito 13", () => {
  const feat = porId("hogar-en-cada-puerto");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 13 }, contexto).ok, true);
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 11 }, contexto).ok, false);
  const sinCarisma = contextoDe(actorBase());
  sinCarisma.car.cha = 15;
  assert.equal(evaluarDote(feat, { cat: "general", nivel: 13 }, sinCarisma).ok, false);
});

test("Guía divina exige Pericia en Religión, Sabiduría 15 y hito de nivel 17", () => {
  const feat = porId("guia-divina");
  const contexto = contextoDe(actorBase());
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 17 }, contexto).ok, true);
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 15 }, contexto).ok, false);
  const sinReligionExperta = contextoDe(actorBase());
  sinReligionExperta.pericias.rel = 1;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 17 }, sinReligionExperta).ok, false);
  const sinSabiduria = contextoDe(actorBase());
  sinSabiduria.car.wis = 14;
  assert.equal(evaluarDote(feat, { cat: "skill", nivel: 17 }, sinSabiduria).ok, false);
});
