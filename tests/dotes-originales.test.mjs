import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const catalog = JSON.parse(fs.readFileSync(new URL("../data/dotes-dnd5e-originales.json", import.meta.url), "utf8"));

test("el catálogo acumulado contiene al menos 109 feats D&D y documentos Foundry sincronizados", () => {
  assert.equal(catalog.sistema, "dnd5e");
  assert.ok(catalog.version >= 32);
  assert.ok(catalog.etapa >= 32);
  assert.ok(catalog.dotes.length >= 109);
  const ids = catalog.dotes.map(feat => feat.id);
  const foundryIds = catalog.dotes.map(feat => feat.item._id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(foundryIds).size, foundryIds.length);
  for (const feat of catalog.dotes) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.ok(Array.isArray(feat.req.pericias));
    assert.ok(["passive", "action", "bonusAction", "reaction"].includes(feat.accion.tipo));
  }
});

test("la etapa 2 conserva los 30 feats de habilidad elegidos y sus requisitos", () => {
  const esperados = [
    "descenso-amortiguado", "equilibrio-sereno", "contorsionista-metodico", "escalada-fluida",
    "salto-medido", "rescate-vertical", "rastreador-persistente", "huellas-ocultas",
    "recolector-eficiente", "pronostico-de-intemperie", "cartografo-de-rutas", "fogonero-de-campana",
    "naturalista-de-campo", "lectura-de-toxicidad", "amansador-paciente", "lector-de-fauna",
    "montura-serena", "triage-de-descanso", "diagnostico-metodico", "prevencion-de-campana",
    "archivista-de-campo", "investigador-de-indicios", "analista-de-mecanismos", "memoria-de-testimonio",
    "lectura-labial", "vigia-meticuloso", "interrogador-paciente", "negociador-sereno",
    "codigo-de-senales", "red-de-senales"
  ];
  assert.deepEqual(catalog.dotes.slice(4, 34).map(feat => feat.id), esperados);
  for (const feat of catalog.dotes.slice(4, 34)) {
    assert.equal(feat.categoria, "skill", feat.id);
    assert.ok([1, 4].includes(feat.nivel), feat.id);
  }
  const red = catalog.dotes.find(feat => feat.id === "red-de-senales");
  assert.deepEqual(red.prerrequisitosDotes, ["codigo-de-senales"]);
});

test("Desvío instintivo se declara antes de tirar y solo modifica ese ataque", () => {
  const feat = catalog.dotes.find(item => item.id === "desvio-instintivo");
  assert.equal(feat.accion.tipo, "reaction");
  assert.match(feat.accion.disparador, /te elige como objetivo.*antes de que tire/);
  assert.equal(feat.regla.bonusCA, 2);
  assert.equal(feat.regla.objetivo, "ataque-disparador");
  assert.match(feat.descripcion, /antes de que tire/);
  assert.match(feat.descripcion, /no alcanza tu nueva CA/);
  assert.doesNotMatch(feat.descripcion, /te impacta con una tirada de ataque/);
});

test("Primeros auxilios tácticos exige el kit al usarlo, no para aprender la dote", () => {
  const feat = catalog.dotes.find(item => item.id === "primeros-auxilios-tacticos");
  assert.equal(Object.hasOwn(feat.req, "objetos"), false);
  assert.match(feat.descripcion, /Consume una carga de un kit de sanador/i);
});

test("Primeros auxilios tácticos usa solo éxito/fallo, una CD fija y un Descanso Largo", () => {
  const feat = catalog.dotes.find(item => item.id === "primeros-auxilios-tacticos");
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.regla.cd, 12);
  assert.equal(feat.regla.recuperacion, "longRest");
  assert.doesNotMatch(feat.descripcion, /crítico|±10|grados de éxito/i);
});

test("la salida jugable no incluye IDs ni Rule Elements fuente", () => {
  for (const feat of catalog.dotes) {
    assert.equal("pf2eId" in feat, false);
    assert.equal("reglasFuente" in feat, false);
    assert.equal("documentoFuenteCompleto" in feat, false);
    assert.equal("pf2e" in feat.item.flags["ecos-frontera"], false);
  }
});


test("Tratamiento coordinado exige Pericia en Medicina y conserva el límite de dos pacientes", () => {
  const feat = catalog.dotes.find(item => item.id === "tratamiento-coordinado");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "med", rango: 2 }]);
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.maxPacientes, 2);
  assert.equal(feat.regla.unaTiradaCompartida, true);
  assert.equal(feat.regla.comparaCDIndividual, true);
  assert.equal(feat.regla.progresoIndividual, true);
  assert.deepEqual(feat.regla.excluye, ["naturaleza", "primeros-auxilios-tacticos"]);
  assert.match(feat.descripcion, /Pericia en Medicina/);
  assert.match(feat.descripcion, /una sola prueba de Medicina/);
  assert.match(feat.descripcion, /CD de cada paciente/);
});

test("Impresión colectiva D&D mantiene conversación de 10 minutos, PB + Carisma y Descanso Largo", () => {
  const feat = catalog.dotes.find(item => item.id === "impresion-colectiva");
  assert.equal(feat.accion.duracion, "10 minutos");
  assert.match(feat.regla.objetivos, /bonificador de competencia \+ modificador de Carisma/);
  assert.match(feat.regla.frecuencia, /Descanso Largo/);
  assert.match(feat.descripcion, /10 minutos/);
  assert.match(feat.descripcion, /compara el resultado por separado con la CD de cada criatura/);
});


test("Empatía vegetal se ofrece como dote de clase de Druida, no de habilidad ni ascendencia", () => {
  const feat = catalog.dotes.find(item => item.id === "susurros-de-la-hojarasca");
  assert.ok(feat);
  assert.equal(feat.categoria, "class");
  assert.deepEqual(feat.clase, ["druid"]);
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.ascendencia, []);
  assert.match(feat.requisitosTexto, /competencia en Naturaleza/i);
});

test("etapa 6 contiene diseños originales D&D con límites y prerrequisitos estructurados", () => {
  const salto = catalog.dotes.find(item => item.id === "salto-de-potencia");
  assert.ok(salto);
  assert.equal(salto.categoria, "skill");
  assert.equal(salto.nivel, 7);
  assert.deepEqual(salto.prerrequisitosDotes, ["salto-medido"]);
  assert.deepEqual(salto.req.pericias, [{ skill: "ath", rango: 2 }]);
  assert.deepEqual(salto.req.car, { str: 15 });
  assert.equal(salto.regla.bonoHorizontalPies, 10);
  assert.equal(salto.regla.bonoVerticalPies, 5);
  assert.match(salto.descripcion, /movimiento disponible en el turno/i);
  assert.match(salto.descripcion, /no concede movimiento adicional/i);
  assert.equal(salto.item.flags["ecos-frontera"].doteOriginal.id, "salto-de-potencia");
  assert.equal(salto.item.system.description.value, salto.descripcion);
});


test("etapa 7 contiene Guardado discreto y Lector de contratos con documentos D&D propios", () => {
  const ocultacion = catalog.dotes.find(item => item.id === "guardado-discreto");
  assert.ok(ocultacion);
  assert.equal(ocultacion.categoria, "skill");
  assert.deepEqual(ocultacion.req.pericias, [{ skill: "slt", rango: 1 }]);
  assert.deepEqual(ocultacion.req.car, { dex: 13 });
  assert.equal(ocultacion.accion.tipo, "passive");
  assert.equal(ocultacion.regla.tamanoMaximo, "tiny");
  assert.equal(ocultacion.regla.resultadoMinimoDado, 10);
  assert.equal(ocultacion.regla.resultadoMinimoDadoConPericia, 15);
  assert.match(ocultacion.descripcion, /resultado del d20 inferior a 10 como un 10/i);
  assert.match(ocultacion.descripcion, /Pericia en Juego de manos/i);
  assert.match(ocultacion.descripcion, /te registra activamente/i);
  assert.match(ocultacion.descripcion, /no vuelve invisible/i);

  const contratos = catalog.dotes.find(item => item.id === "lector-de-contratos");
  assert.ok(contratos);
  assert.equal(contratos.categoria, "skill");
  assert.deepEqual(contratos.req.pericias, [{ skill: "inv", rango: 1 }]);
  assert.deepEqual(contratos.req.car, { int: 13 });
  assert.equal(contratos.accion.duracion, "10 minutos");
  assert.equal(contratos.regla.cd, 15);
  assert.equal(contratos.regla.frecuencia, "una vez por documento sin modificar");
  assert.match(contratos.descripcion, /no mágico/i);
  assert.match(contratos.descripcion, /no determina si el acuerdo es legalmente exigible/i);

  for (const feat of [ocultacion, contratos]) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  }
});


test("etapa 8 contiene Examen forense con alcance físico limitado y requisitos D&D", () => {
  const feat = catalog.dotes.find(item => item.id === "examen-forense");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "med", rango: 1 }]);
  assert.deepEqual(feat.req.car, { wis: 13 });
  assert.equal(feat.accion.duracion, "5 minutos");
  assert.equal(feat.accion.frecuencia, "una vez por cadáver");
  assert.equal(feat.regla.cd, 15);
  assert.match(feat.descripcion, /una pista física relevante/i);
  assert.match(feat.descripcion, /inmediatamente después, puedes realizar una prueba de seguimiento/i);
  assert.match(feat.descripcion, /bonificador de \+2/i);
  assert.equal(feat.regla.bonificadorSeguimiento, 2);
  assert.match(feat.descripcion, /una vez por cadáver/i);
  assert.match(feat.descripcion, /no revela automáticamente/i);
  assert.match(feat.descripcion, /causas mágicas/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Paso de incógnito tiene una identidad D&D propia y límites claros", () => {
  const feat = catalog.dotes.find(item => item.id === "paso-de-incognito");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "dec", rango: 2 }]);
  assert.deepEqual(feat.req.car, { cha: 13 });
  assert.deepEqual(feat.prerrequisitosDotes, ["disfraz-de-reserva"]);
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.habilidad, "dec");
  assert.equal(feat.regla.sustituye, "dex-ste");
  assert.ok(feat.regla.exclusiones.includes("observador que inspecciona directamente"));
  assert.match(feat.descripcion, /disfraz de reserva/i);
  assert.match(feat.descripcion, /no te vuelve invisible/i);
  assert.match(feat.descripcion, /guardia, patrulla u observador alerta/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
});


test("Voz serena apoya salvaciones para terminar miedo sin eliminar Asustado", () => {
  const feat = catalog.dotes.find(item => item.id === "voz-serena");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "per", rango: 1 }]);
  assert.deepEqual(feat.req.car, { cha: 13 });
  assert.equal(feat.accion.tipo, "action");
  assert.equal(feat.accion.frecuencia, "una vez por Descanso Largo");
  assert.equal(feat.regla.alcancePies, 10);
  assert.equal(feat.regla.objetivos, "hasta tu bonificador de competencia");
  assert.match(feat.descripcion, /ventaja en la siguiente tirada de salvación/i);
  assert.match(feat.descripcion, /no elimina Asustado/i);
  assert.match(feat.descripcion, /no concede una salvación inmediata/i);
  assert.match(feat.descripcion, /siempre que ese efecto permita repetir la salvación/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Ojo del embustero limita la sustitución de Perspicacia a mentiras directas", () => {
  const feat = catalog.dotes.find(item => item.id === "ojo-del-embustero");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "dec", rango: 1 }]);
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.habilidad, "dec");
  assert.equal(feat.regla.sustituye, "wis-ins");
  assert.ok(feat.regla.limites.includes("no analiza textos ni mensajes de terceros"));
  assert.match(feat.descripcion, /conversación bilateral/i);
  assert.match(feat.descripcion, /revela cuál es la verdad/i);
  assert.match(feat.descripcion, /detecta engaños involuntarios/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
});


test("Montaje veloz reduce el coste de movimiento sin cambiar las reglas de control de monturas", () => {
  const feat = catalog.dotes.find(item => item.id === "montaje-veloz");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "ani", rango: 1 }]);
  assert.deepEqual(feat.req.car, { dex: 13 });
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.costeMovimientoPies, 5);
  assert.equal(feat.regla.frecuencia, "una vez por turno, al montar o desmontar");
  assert.ok(feat.regla.noModifica.includes("montura controlada o independiente"));
  assert.match(feat.descripcion, /5 pies de movimiento/i);
  assert.match(feat.descripcion, /una vez por turno/i);
  assert.match(feat.descripcion, /no cambia las reglas/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Estilo de combate acuático elimina solo la desventaja subacuática de armas contundentes o cortantes", () => {
  const feat = catalog.dotes.find(item => item.id === "estilo-de-combate-acuatico");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "ath", rango: 1 }]);
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.condicion, "estar bajo el agua y carecer de velocidad de nado");
  assert.ok(feat.regla.eliminaDesventaja.includes("contundentes-o-cortantes"));
  assert.ok(feat.regla.noAfecta.includes("ataques a distancia"));
  assert.ok(feat.regla.noAfecta.includes("movimiento"));
  assert.match(feat.descripcion, /no sufres desventaja/i);
  assert.match(feat.descripcion, /no concede velocidad de nado/i);
  assert.match(feat.descripcion, /ataques a distancia/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Rastros del entorno es una dote D&D original, acotada y sin revelar posición o especie", () => {
  const feat = catalog.dotes.find(item => item.id === "rastros-del-entorno");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "sur", rango: 1 }]);
  assert.deepEqual(feat.req.car, { wis: 13 });
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.duracion, "10 minutos");
  assert.equal(feat.regla.alcancePies, 300);
  assert.equal(feat.regla.cd, 13);
  assert.equal(feat.regla.frecuencia, "una vez por área cada 24 horas");
  assert.ok(feat.regla.noRevela.includes("posición actual"));
  assert.ok(feat.regla.noRevela.includes("número de criaturas"));
  assert.match(feat.descripcion, /no revela automáticamente el número/i);
  assert.match(feat.descripcion, /no confirma que sigan en la zona/i);
  assert.match(feat.descripcion, /una vez la misma área durante 24 horas/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Mimetismo del terreno amplía la acción Esconderse sin eludir la línea de visión", () => {
  const feat = catalog.dotes.find(item => item.id === "mimetismo-del-terreno");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "ste", rango: 1 }]);
  assert.deepEqual(feat.req.car, { dex: 13 });
  assert.equal(feat.accion.tipo, "passive");
  assert.deepEqual(feat.regla.eleccionAlObtener, ["escombros sueltos", "matorral denso", "nieve acumulada"]);
  assert.equal(feat.regla.cd, 15);
  assert.ok(feat.regla.condicionAlternativa.includes("media cobertura proporcionada por el terreno elegido"));
  assert.ok(feat.regla.mantieneRequisitos.includes("fuera de la línea de visión de los enemigos"));
  assert.ok(feat.regla.noConcede.includes("ocultación automática"));
  assert.ok(feat.regla.noConcede.includes("invisibilidad mágica"));
  assert.match(feat.descripcion, /fuera de la línea de visión de todos los enemigos/i);
  assert.match(feat.descripcion, /CD 15/i);
  assert.match(feat.descripcion, /no te permite esconderte de una criatura que te ve claramente/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Mentira cautivadora usa Engaño en Influir y deja la mejora de actitud a criterio del DM", () => {
  const feat = catalog.dotes.find(item => item.id === "mentira-cautivadora");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "dec", rango: 1 }]);
  assert.deepEqual(feat.req.car, { cha: 13 });
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.accion, "Influir");
  assert.equal(feat.regla.habilidad, "dec");
  assert.equal(feat.regla.frecuencia, "una vez por criatura hasta completar un Descanso Largo");
  assert.match(feat.descripcion, /el DM puede mejorar un paso la actitud/i);
  assert.match(feat.descripcion, /una vez hasta que completes un Descanso Largo/i);
  assert.match(feat.descripcion, /no convierte un fracaso en éxito/i);
  assert.match(feat.descripcion, /no se aplica a pruebas normales de Engaño fuera de la acción Influir/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
});


test("Planificación previsora permite preparar un objeto mundano pagado y disponible en el último mercado", () => {
  const feat = catalog.dotes.find(item => item.id === "planificacion-previsora");
  assert.ok(feat);
  assert.equal(feat.categoria, "general");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "inv", rango: 1 }]);
  assert.deepEqual(feat.req.car, { int: 13 });
  assert.equal(feat.regla.costeMaximoPo, 10);
  assert.match(feat.descripcion, /debes pagar su precio de lista/i);
  assert.match(feat.descripcion, /último mercado o asentamiento/i);
  assert.match(feat.descripcion, /no lo restablece/i);
  for (const excluido of ["armas","armaduras","objetos mágicos","objetos alquímicos","tesoros","servicios","criaturas","vehículos"]) {
    assert.ok(feat.regla.excluye.includes(excluido), excluido);
  }
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Aclimatación de campaña solo concede ventaja contextual y no evita los peligros extremos", () => {
  const feat = catalog.dotes.find(item => item.id === "aclimatacion-de-campana");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 8);
  assert.deepEqual(feat.req.pericias, [{ skill: "sur", rango: 2 }]);
  assert.deepEqual(feat.req.car, { con: 13 });
  assert.equal(feat.regla.duracionPreparacion, "1 hora continua");
  assert.equal(feat.regla.duracion, "8 horas");
  assert.equal(feat.regla.frecuencia, "una vez por Descanso Largo");
  assert.equal(feat.regla.alcancePies, 30);
  assert.ok(feat.regla.noModifica.includes("resistencia o inmunidad a daño"));
  assert.ok(feat.regla.noModifica.includes("acceso a agua potable"));
  assert.ok(feat.regla.noModifica.includes("efectos mágicos y otros peligros ambientales"));
  assert.match(feat.descripcion, /no elimina la exposición ni concede resistencia o inmunidad/i);
  assert.match(feat.descripcion, /no protege contra daño de fuego o frío/i);
  assert.match(feat.descripcion, /no obtiene un beneficio adicional/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});


test("Ojo crítico del comprador usa indicios reales para una negociación acotada", () => {
  const feat = catalog.dotes.find(item => item.id === "ojo-critico-del-comprador");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [
    { skill: "inv", rango: 1 },
    { skill: "itm", rango: 1 }
  ]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.inspeccion, "1 minuto");
  assert.equal(feat.regla.prueba, "Inteligencia (Investigación)");
  assert.equal(feat.regla.cd, 15);
  assert.equal(feat.regla.frecuencia, "una vez por Descanso Largo");
  assert.equal(feat.regla.ventanaNegociacion, "10 minutos");
  assert.match(feat.regla.beneficio, /ventaja en una prueba de Carisma \(Intimidación\)/);
  assert.ok(feat.regla.condiciones.includes("defecto o discrepancia real y relevante"));
  assert.ok(feat.regla.limites.includes("no garantiza una rebaja ni una venta"));
  assert.ok(feat.regla.limites.includes("no inventa defectos"));
  assert.ok(feat.regla.limites.includes("no fuerza al vendedor"));
  assert.match(feat.descripcion, /el DM te indica si encuentras un defecto real/i);
  assert.match(feat.descripcion, /no obliga a nadie a venderte el objeto/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("Artista virtuoso elige una especialidad y limita la ventaja a Interpretación", () => {
  const feat = catalog.dotes.find(item => item.id === "artista-virtuoso");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 1);
  assert.deepEqual(feat.req.pericias, [{ skill: "prf", rango: 1 }]);
  assert.deepEqual(feat.req.car, {});
  assert.equal(feat.accion.tipo, "passive");
  assert.equal(feat.regla.frecuencia, "una vez por Descanso Largo");
  assert.equal(feat.regla.prueba, "Carisma (Interpretación)");
  assert.ok(feat.regla.eleccionAlObtener.includes("actuación"));
  assert.ok(feat.regla.eleccionAlObtener.includes("instrumentos de cuerda"));
  assert.match(feat.regla.beneficio, /ventaja/);
  assert.match(feat.descripcion, /elige y anota una especialidad/i);
  assert.match(feat.descripcion, /una vez por Descanso Largo/i);
  assert.match(feat.descripcion, /no afecta a pruebas de Persuasión, Engaño/i);
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
});

test("etapa 25 añade cinco adaptaciones PF2e como dotes D&D niveladas y sin texto fuente", () => {
  const cifrado = catalog.dotes.find(item => item.id === "discurso-cifrado");
  assert.ok(cifrado);
  assert.equal(cifrado.nivel, 1);
  assert.equal(cifrado.categoria, "skill");
  assert.deepEqual(cifrado.req.pericias, [{ skill: "dec", rango: 1 }]);
  assert.equal(cifrado.repetible, true);
  assert.match(cifrado.descripcion, /código discreto/i);
  assert.match(cifrado.descripcion, /CD de Engaño/i);

  const animal = catalog.dotes.find(item => item.id === "adiestramiento-de-campo");
  assert.ok(animal);
  assert.equal(animal.nivel, 2);
  assert.deepEqual(animal.req.pericias, [{ skill: "ani", rango: 1 }]);
  assert.deepEqual(animal.req.car, { wis: 13 });
  assert.match(animal.descripcion, /siete días/i);
  assert.match(animal.descripcion, /no convierte al animal en compañero/i);

  const saliente = catalog.dotes.find(item => item.id === "saliente-rapido");
  assert.ok(saliente);
  assert.equal(saliente.nivel, 4);
  assert.deepEqual(saliente.req.pericias, [{ skill: "ath", rango: 2 }]);
  assert.deepEqual(saliente.req.car, { str: 13 });
  assert.match(saliente.descripcion, /5 pies adicionales de movimiento/i);

  const radiestesia = catalog.dotes.find(item => item.id === "radiestesia-de-campo");
  assert.ok(radiestesia);
  assert.equal(radiestesia.nivel, 4);
  assert.deepEqual(radiestesia.req.pericias, [{ skill: "sur", rango: 1 }]);
  assert.deepEqual(radiestesia.req.car, { wis: 13 });
  assert.equal(radiestesia.regla.cd, 15);
  assert.equal(radiestesia.regla.alcancePies, 300);

  const bloqueo = catalog.dotes.find(item => item.id === "bloqueo-reactivo");
  assert.ok(bloqueo);
  assert.equal(bloqueo.nivel, 4);
  assert.deepEqual(bloqueo.req.car, { con: 13 });
  assert.deepEqual(bloqueo.req.items, ["shield-proficiency"]);
  assert.equal(bloqueo.accion.tipo, "reaction");
  assert.equal(bloqueo.regla.usos, "bonificador de competencia por Descanso Largo");
  assert.match(bloqueo.descripcion, /no recibe daño/i);

  for (const feat of [cifrado, animal, saliente, radiestesia, bloqueo]) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal("pf2eId" in feat, false);
    assert.equal(feat.item.flags["ecos-frontera"].pf2e, undefined);
  }
});

test("etapa 26 aporta cinco adaptaciones avanzadas para los hitos 9, 13 y 17", () => {
  const paladar = catalog.dotes.find(item => item.id === "paladar-experto");
  assert.ok(paladar);
  assert.equal(paladar.nivel, 8);
  assert.deepEqual(paladar.req.pericias, [{ skill: "prc", rango: 2 }]);
  assert.deepEqual(paladar.req.car, { wis: 15 });
  assert.match(paladar.descripcion, /antes de ingerirla por completo/i);
  assert.match(paladar.descripcion, /no concede resistencia ni inmunidad/i);

  const escalada = catalog.dotes.find(item => item.id === "escalada-magistral");
  assert.ok(escalada);
  assert.equal(escalada.nivel, 8);
  assert.deepEqual(escalada.prerrequisitosDotes, ["escalada-fluida"]);
  assert.deepEqual(escalada.req.pericias, [{ skill: "ath", rango: 2 }]);
  assert.deepEqual(escalada.req.car, { str: 15 });
  assert.match(escalada.descripcion, /velocidad de trepar pasa a ser igual a tu velocidad caminando/i);

  const vanguardia = catalog.dotes.find(item => item.id === "vanguardia-alerta");
  assert.ok(vanguardia);
  assert.equal(vanguardia.nivel, 12);
  assert.deepEqual(vanguardia.prerrequisitosDotes, ["vigia-meticuloso"]);
  assert.deepEqual(vanguardia.req.pericias, [{ skill: "prc", rango: 2 }]);
  assert.deepEqual(vanguardia.req.car, { wis: 15 });
  assert.equal(vanguardia.regla.bonoIniciativa, 2);
  assert.equal(vanguardia.regla.frecuencia, "una vez por Descanso Largo");

  const lengua = catalog.dotes.find(item => item.id === "lengua-franca");
  assert.ok(lengua);
  assert.equal(lengua.nivel, 16);
  assert.deepEqual(lengua.req.pericias, [{ skill: "his", rango: 2 }]);
  assert.deepEqual(lengua.req.car, { int: 15 });
  assert.equal(lengua.req.idiomas, 5);
  assert.match(lengua.descripcion, /no permite leer o escribir textos/i);

  const guia = catalog.dotes.find(item => item.id === "guia-del-horizonte");
  assert.ok(guia);
  assert.equal(guia.nivel, 16);
  assert.deepEqual(guia.prerrequisitosDotes, ["cartografo-de-rutas"]);
  assert.deepEqual(guia.req.pericias, [{ skill: "sur", rango: 2 }]);
  assert.deepEqual(guia.req.car, { wis: 15 });
  assert.equal(guia.regla.duracion, "una jornada de viaje de hasta 8 horas");
  assert.match(guia.descripcion, /no se aplica durante encuentros/i);

  for (const feat of [paladar, escalada, vanguardia, lengua, guia]) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal("pf2eId" in feat, false);
    assert.equal(feat.item.flags["ecos-frontera"].pf2e, undefined);
  }
});


test("etapa 27 incorpora dos dotes narrativas sencillas con reglas D&D y requisitos verificables", () => {
  const hogar = catalog.dotes.find(item => item.id === "hogar-en-cada-puerto");
  assert.ok(hogar);
  assert.equal(hogar.categoria, "general");
  assert.equal(hogar.nivel, 12);
  assert.deepEqual(hogar.req.car, { cha: 16 });
  assert.deepEqual(hogar.req.pericias, []);
  assert.equal(hogar.regla.tiempo, "8 horas");
  assert.equal(hogar.regla.duracion, "24 horas");
  assert.equal(hogar.regla.frecuencia, "una vez por asentamiento cada 7 días");
  assert.match(hogar.descripcion, /bonificador de competencia/i);
  assert.match(hogar.descripcion, /no obtienes acceso a lugares restringidos/i);

  const guia = catalog.dotes.find(item => item.id === "guia-divina");
  assert.ok(guia);
  assert.equal(guia.categoria, "skill");
  assert.equal(guia.nivel, 16);
  assert.deepEqual(guia.req.pericias, [{ skill: "rel", rango: 2 }]);
  assert.deepEqual(guia.req.car, { wis: 15 });
  assert.equal(guia.regla.cd, 15);
  assert.equal(guia.regla.frecuencia, "una vez por Descanso Largo");
  assert.match(guia.descripcion, /no resolverlo automáticamente/i);
  assert.match(guia.descripcion, /se consume tanto si tienes éxito como si fallas/i);

  for (const feat of [hogar, guia]) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal("pf2eId" in feat, false);
    assert.equal(feat.item.flags["ecos-frontera"].pf2e, undefined);
  }
});


test("etapa 28 añade Entrenamiento fonético como utilidad lingüística sin conceder comprensión", () => {
  const feat = catalog.dotes.find(item => item.id === "entrenamiento-fonetico");
  assert.ok(feat);
  assert.equal(feat.categoria, "skill");
  assert.equal(feat.nivel, 4);
  assert.deepEqual(feat.req.pericias, [{ skill: "his", rango: 1 }]);
  assert.deepEqual(feat.req.car, { int: 13 });
  assert.equal(feat.accion.tipo, "passive");
  assert.match(feat.descripcion, /transcripción fonética/i);
  assert.match(feat.descripcion, /no te permite entender, traducir, leer ni conversar/i);
  assert.match(feat.descripcion, /memoria sigue teniendo sus límites habituales/i);
  assert.equal(feat.item.type, "feat");
  assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
  assert.equal(feat.item.system.description.value, feat.descripcion);
  assert.equal(feat.item.system.requirements, feat.requisitosTexto);
  assert.equal("pf2eId" in feat, false);
  assert.equal(feat.item.flags["ecos-frontera"].pf2e, undefined);
});


test("etapa 29 añade Lengua de señas y Desactivación cautelosa con límites D&D", () => {
  const senas = catalog.dotes.find(item => item.id === "lengua-de-senas");
  assert.ok(senas);
  assert.equal(senas.nivel, 1);
  assert.equal(senas.categoria, "skill");
  assert.deepEqual(senas.req.pericias, [{ skill: "ins", rango: 1 }]);
  assert.equal(senas.req.idiomas, 1);
  assert.match(senas.descripcion, /conversaciones completas/i);
  assert.match(senas.descripcion, /no son un código secreto/i);
  assert.match(senas.descripcion, /durante un combate no puedes mantener una conversación completa/i);

  const cautelosa = catalog.dotes.find(item => item.id === "desactivacion-cautelosa");
  assert.ok(cautelosa);
  assert.equal(cautelosa.nivel, 8);
  assert.equal(cautelosa.categoria, "skill");
  assert.deepEqual(cautelosa.req.pericias, [{ skill: "slt", rango: 2 }]);
  assert.deepEqual(cautelosa.req.car, { dex: 15 });
  assert.equal(cautelosa.regla.accion, "Reacción");
  assert.match(cautelosa.descripcion, /bonificador igual a tu bonificador de competencia/i);
  assert.match(cautelosa.descripcion, /no evita que la trampa se active/i);

  for (const feat of [senas, cautelosa]) {
    assert.equal(feat.item.type, "feat");
    assert.equal(feat.item.flags["ecos-frontera"].doteOriginal.id, feat.id);
    assert.equal(feat.item.system.description.value, feat.descripcion);
    assert.equal(feat.item.system.requirements, feat.requisitosTexto);
    assert.equal("pf2eId" in feat, false);
    assert.equal(feat.item.flags["ecos-frontera"].pf2e, undefined);
  }
});
