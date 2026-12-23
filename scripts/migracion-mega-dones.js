/**
 * Reunifica elecciones antiguas en mega-dones D&D de nivel 1.
 * Solo actúa sobre Claudia y Odonata cuando identifica exactamente sus dos dotes
 * anteriores y no encuentra otra elección ajena ocupando los huecos 1 o 3.
 * Es idempotente: un mega-don ya creado nunca vuelve a migrarse.
 */
const MOD = "ecos-frontera";
const normalizar = value => String(value ?? "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function clonar(value) {
  if (globalThis.foundry?.utils?.deepClone) return foundry.utils.deepClone(value);
  return JSON.parse(JSON.stringify(value));
}
function listaItems(actor) {
  return Array.from(actor?.items?.contents ?? actor?.items ?? []);
}
function documentoPlano(item) {
  return clonar(typeof item?.toObject === "function" ? item.toObject() : item);
}

export const MIGRACIONES_MEGA_DOTE = Object.freeze([
  {
    actor: "claudia",
    megaDonId: "coloso-polimata",
    nombre: "Coloso Polímata",
    alias: ["coloso-polimata", "presa-de-coloso", "aptitud-polivalente"],
    legado: [
      {
        ids: ["KxaYlC50zzHysJj8"],
        nombres: ["Luchador titánico", "Titan Wrestler", "Presa de coloso"]
      },
      {
        ids: ["9jGaBxLUtevZYcZO"],
        nombres: ["Improvisación no entrenada", "Untrained Improvisation", "Aptitud polivalente"]
      }
    ],
    descripcion: "<h3>Coloso Polímata</h3><p><b>Aptitud versátil.</b> Añade la mitad de tu bonificador de competencia, redondeada hacia abajo, a las pruebas de característica basadas en habilidades en las que no tengas competencia. No se aplica a herramientas, ataques, salvaciones ni pruebas que ya reciban cualquier parte de tu bonificador de competencia.</p><p><b>Agarre de coloso.</b> Con competencia en Atletismo puedes apresar o empujar criaturas hasta dos categorías de tamaño mayores que tú; con Pericia en Atletismo, hasta tres. Esta ampliación solo afecta a apresar y empujar. Resuelve los intentos con las pruebas enfrentadas normales de D&D.</p><p><b>Palanca poderosa.</b> Cuentas como una categoría de tamaño mayor al calcular cuánto puedes cargar, empujar, arrastrar o levantar.</p>",
    requisito: "Nivel 1 · Reglas originales D&D 5e"
  },
  {
    actor: "odonata",
    megaDonId: "guardiana-del-brezal",
    nombre: "Guardiana del Brezal",
    alias: ["guardiana-del-brezal", "desvio-instintivo", "herbolaria-de-campana"],
    legado: [
      {
        ids: ["dNH8OHEvx3vI9NBQ"],
        nombres: ["Esquiva ágil", "Nimble Dodge", "Desvío instintivo"]
      },
      {
        ids: ["WC4xLBGmBsdOdHWu"],
        nombres: ["Medicina natural", "Natural Medicine", "Herbolaria de campaña"]
      }
    ],
    descripcion: "<h3>Guardiana del Brezal</h3><p><b>Paso del junco.</b> Cuando una criatura que puedas ver te ataque, puedes usar tu Reacción para obtener +2 a la CA contra ese ataque solamente. Debes poder moverte, ver al atacante y conservar tu Reacción; el beneficio termina al resolverse ese ataque.</p><p><b>Herbolaria de campaña.</b> Si tienes competencia en Naturaleza, puedes usar Sabiduría (Naturaleza) en lugar de Sabiduría (Medicina) para el tratamiento de heridas de campaña mediante el botón Curar. No sustituye Medicina para estabilizar, diagnosticar enfermedades ni tratar venenos.</p><p><b>Cataplasma experto.</b> Una vez por día, al tratar heridas con Naturaleza, puedes preparar un remedio y añadir +2 a esa prueba. La elección se confirma en Curar y queda registrada para impedir usos adicionales ese día. Si además tienes Pericia en Naturaleza, puedes incluir un segundo paciente en la misma tirada de tratamiento; cada paciente conserva su propia CD y su límite diario.</p>",
    requisito: "Nivel 1 · Reglas originales D&D 5e"
  }
]);

function identityMatches(item, legacy) {
  if (item?.type !== "feat") return false;
  const flags = item.flags?.[MOD] ?? {};
  const sourceIds = [
    flags.pf2e?.id,
    flags.doteOriginal?.id,
    flags.doteDnd5e?.id,
    flags.pf2e?.sourceId,
    item.flags?.core?.sourceId
  ].filter(Boolean).map(String);
  if (legacy.ids.some(id => sourceIds.some(source => source === id || source.includes(".Item." + id)))) return true;
  const names = [
    item.name,
    item.system?.identifier,
    item.system?.slug,
    item.flags?.babele?.originalName,
    item.flags?.babele?.originalName?.name
  ].filter(Boolean).map(normalizar);
  const expected = new Set(legacy.nombres.map(normalizar));
  return names.some(name => expected.has(name));
}

function mismoDocumento(actual, snapshot) {
  const id = String(snapshot?._id ?? snapshot?.id ?? "");
  if (id && String(actual?.id ?? actual?._id ?? "") === id) return true;
  const a = actual?.flags?.[MOD] ?? {};
  const b = snapshot?.flags?.[MOD] ?? {};
  const idsA = [a.pf2e?.id, a.doteOriginal?.id, a.doteDnd5e?.id, actual?.flags?.core?.sourceId].filter(Boolean).map(String);
  const idsB = [b.pf2e?.id, b.doteOriginal?.id, b.doteDnd5e?.id, snapshot?.flags?.core?.sourceId].filter(Boolean).map(String);
  if (idsA.some(value => idsB.includes(value))) return true;
  return Boolean(snapshot?.name && normalizar(actual?.name) === normalizar(snapshot.name));
}

/** Devuelve solo los documentos guardados que todavía faltan en la hoja. */
export function documentosLegadoPendientes(actor, megaDonItem) {
  const snapshots = megaDonItem?.flags?.[MOD]?.megaDon?.legadoSnapshot;
  if (!Array.isArray(snapshots)) return [];
  const actuales = listaItems(actor);
  return snapshots.filter(snapshot => !actuales.some(actual => mismoDocumento(actual, snapshot))).map(clonar);
}

/** Restaura las dotes consolidadas, preservando sus identificadores, banderas y efectos. */
export async function restaurarMegaDonHeredado(actor, megaDonItem, { marcar = false } = {}) {
  if (!actor?.createEmbeddedDocuments) return [];
  // Auditoría 23-dic: si el DM o el jugador lo quitan, la migración del arranque no vuelve a fusionarlo.
  const idMega = megaDonItem?.flags?.[MOD]?.megaDon?.id ?? megaDonItem?.flags?.[MOD]?.doteOriginal?.id;
  if (marcar && idMega && actor.setFlag) await actor.setFlag(MOD, `megaDonRevertido.${idMega}`, true).catch(() => null);
  const pendientes = documentosLegadoPendientes(actor, megaDonItem);
  if (!pendientes.length) return [];
  return actor.createEmbeddedDocuments("Item", pendientes, { keepId: true });
}

export function planificarMegaDote(actor, perfil) {
  if (!actor || actor.type !== "character" || normalizar(actor.name) !== perfil.actor) {
    return { ok: false, reason: "actor-no-coincide" };
  }
  if (actor.flags?.[MOD]?.megaDonRevertido?.[perfil.megaDonId]) return { ok: false, reason: "revertido-a-mano" };
  const items = Array.from(actor.items?.contents ?? actor.items ?? []);
  if (items.some(item => item.type === "feat"
    && (item.flags?.[MOD]?.megaDon?.id === perfil.megaDonId
      || item.flags?.[MOD]?.doteOriginal?.id === perfil.megaDonId))) {
    return { ok: false, reason: "ya-migrado" };
  }
  const legacyItems = [];
  for (const legacy of perfil.legado) {
    const coincidencias = items.filter(item => identityMatches(item, legacy));
    if (coincidencias.length !== 1) {
      return { ok: false, reason: coincidencias.length ? "duplicado-heredado" : "falta-beneficio-heredado" };
    }
    legacyItems.push(coincidencias[0]);
  }
  const legacySnapshot = legacyItems.map(documentoPlano);
  const legacyIds = new Set(legacyItems.map(item => item.id ?? item._id));
  const conflictos = items.filter(item => {
    if (item.type !== "feat" || legacyIds.has(item.id ?? item._id)) return false;
    const slot = item.flags?.[MOD]?.huecoDote;
    return slot === "1" || slot === "3";
  });
  if (conflictos.length) return { ok: false, reason: "hueco-ocupado", conflictos: conflictos.map(x => x.name) };

  const itemData = {
    _id: perfil.megaDonId === "coloso-polimata" ? "clauMegaColoso01" : "odonMegaBrezal01",
    name: perfil.nombre,
    type: "feat",
    img: "icons/svg/sword.svg",
    effects: perfil.megaDonId === "coloso-polimata" ? [{
      _id: "colosoPalanca001",
      name: "Palanca poderosa",
      img: "icons/svg/up.svg",
      disabled: false,
      transfer: true,
      changes: [{
        key: "system.attributes.encumbrance.multipliers.overall",
        mode: 1,
        value: "2",
        priority: 20
      }]
    }] : [],
    system: {
      description: { value: perfil.descripcion },
      requirements: perfil.requisito,
      type: { value: "feat", subtype: "" },
      source: { custom: "Ecos de la Frontera · Diseño original D&D 5e" }
    },
    flags: {
      [MOD]: {
        huecoDote: "1",
        doteOriginal: { id: perfil.megaDonId, aliases: [...perfil.alias], version: 2 },
        megaDon: {
          id: perfil.megaDonId, categoria: "combate", nivel: 1, tipo: "solitaria",
          legadoConservado: true, legadoSnapshot: legacySnapshot
        },
        migracionMegaDote: { version: 1, sello: perfil.megaDonId }
      }
    }
  };
  return {
    ok: true,
    actorId: actor.id,
    megaDonId: perfil.megaDonId,
    nombre: perfil.nombre,
    itemData,
    eliminar: legacyItems.map(item => item.id ?? item._id)
  };
}

export async function migrarMegaDotesHeredados({ actors = globalThis.game?.actors, user = globalThis.game?.user } = {}) {
  if (!user?.isGM || !actors) return { migrados: [], omitidos: [{ reason: "requiere-dm" }] };
  const migrados = [], omitidos = [];
  for (const perfil of MIGRACIONES_MEGA_DOTE) {
    const candidatas = Array.from(actors).filter(actor => actor.type === "character" && normalizar(actor.name) === perfil.actor);
    if (candidatas.length !== 1) {
      omitidos.push({ actor: perfil.actor, reason: candidatas.length ? "nombre-duplicado" : "actor-no-encontrado" });
      continue;
    }
    const actor = candidatas[0];
    const plan = planificarMegaDote(actor, perfil);
    if (!plan.ok) {
      omitidos.push({ actor: perfil.actor, reason: plan.reason, conflictos: plan.conflictos ?? [] });
      continue;
    }
    let creados = [];
    try {
      creados = await actor.createEmbeddedDocuments("Item", [plan.itemData]);
      if (creados.length !== 1) throw new Error("No se pudo crear el mega-don.");
      await actor.deleteEmbeddedDocuments("Item", plan.eliminar);
      migrados.push({ actor: actor.name, megaDon: plan.nombre });
    } catch (error) {
      // Si la eliminación falló a mitad de camino, repone cualquier documento ausente.
      // Si la restauración también falla, conserva el mega-don nuevo para no perder beneficios.
      if (creados[0]) {
        try {
          await restaurarMegaDonHeredado(actor, creados[0]);
          await actor.deleteEmbeddedDocuments("Item", [creados[0].id]);
        } catch (rollbackError) {
          console.error(MOD + " | restauración incompleta de " + actor.name + "; se conserva " + creados[0].name, rollbackError);
        }
      }
      console.error(MOD + " | migración de mega-dones para " + actor.name, error);
      omitidos.push({ actor: actor.name, reason: "fallo-de-migracion" });
    }
  }
  if (migrados.length) {
    ui.notifications.info(`Mega-dones actualizados: ${migrados.map(x => x.actor + " · " + x.megaDon).join("; ")}. Sus elecciones anteriores quedaron reunidas en nivel 1 y el hueco de nivel 3 queda libre.`);
  }
  if (omitidos.length) console.info(`${MOD} | migraciones de mega-dones omitidas sin alterar fichas:`, omitidos);
  return { migrados, omitidos };
}

if (globalThis.Hooks) {
  Hooks.once("ready", () => {
    // Auditoría 23-dic: con dos DM (o un asistente) solo migra el DM activo; si no, se duplicaban los mega-dones.
    if (!game.user?.isGM || (game.users?.activeGM && !game.users.activeGM.isSelf)) return;
    migrarMegaDotesHeredados().catch(error => console.error(`${MOD} | migración de mega-dones`, error));
  });
}
