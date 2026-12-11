/**
 * Talento innato por rama y característica física de las técnicas de Cuerpo.
 * Reglas puras: se prueban sin Foundry.
 *
 * Cada rama recibe su propia tirada al Despertar, aunque siga cerrada. Un 1 natural
 * equivale a talento 0; el resto conserva el resultado del d20. Los personajes que
 * despertaron antes de esta regla se migran a 10 (neutral), nunca se vuelven a tirar.
 */
export const RAMAS_TALENTO = Object.freeze({
  forma: "Forma",
  velo: "Velo",
  cuerpo: "Cuerpo",
  sello: "Sello",
  hilo: "Hilo",
  quietud: "Quietud",
  rastro: "Rastro",
  umbral: "Umbral",
  mirada: "Mirada",
  pacto: "Pacto",
  pulso: "Pulso",
  sangre: "Sangre",
  vasija: "Vasija"
});
export const TALENTO_NEUTRO = 10;
export const TALENTO_MAXIMO = 20;
export const RAMAS_TALENTO_IDS = Object.freeze(Object.keys(RAMAS_TALENTO));

const valido = n => Number.isInteger(n) && n >= 0 && n <= TALENTO_MAXIMO;

/** Conserva los resultados válidos; completa ramas nuevas/antiguas con talento neutral. */
export function normalizarTalentos(actual = {}) {
  return Object.fromEntries(RAMAS_TALENTO_IDS.map(rama => {
    const valor = Number(actual?.[rama]);
    return [rama, valido(valor) ? valor : TALENTO_NEUTRO];
  }));
}

/** Un 1 natural es talento 0; los resultados 2–20 se conservan. */
export function talentoDesdeD20(resultado) {
  const n = Number(resultado);
  if (!Number.isInteger(n) || n < 1 || n > TALENTO_MAXIMO) {
    throw new RangeError("El talento innato necesita un resultado entre 1 y 20.");
  }
  return n === 1 ? 0 : n;
}

/** Empareja los resultados del dado en el orden canónico de las trece ramas. */
export function talentosDesdeResultados(resultados) {
  if (!Array.isArray(resultados) || resultados.length !== RAMAS_TALENTO_IDS.length) {
    throw new RangeError(`El Despertar necesita ${RAMAS_TALENTO_IDS.length} resultados de d20, uno por rama.`);
  }
  return Object.fromEntries(RAMAS_TALENTO_IDS.map((rama, i) => [rama, talentoDesdeD20(resultados[i])]));
}

/** Talento actual de una rama; las fichas antiguas se interpretan como neutrales. */
export const talentoDe = (talentos, rama) => normalizarTalentos(talentos)[rama] ?? TALENTO_NEUTRO;

/**
 * Ajusta un plan de aprendizaje según el talento de su rama:
 * 0 bloquea; 10 deja el plan base; 20 lo reduce al mínimo (un éxito, CD −4).
 * El resto reduce/aumenta días y CD de forma gradual, con límites razonables.
 */
export function ajustarPlanPorTalento(plan, talento) {
  const puntuacion = Number(talento);
  if (!valido(puntuacion)) throw new RangeError("El talento debe estar entre 0 y 20.");
  if (puntuacion === 0) {
    return { ...plan, bloqueada: true, genio: false, motivo: "Tu talento innato en esta rama es 0: no puedes progresarla ni aprender nuevas técnicas de ella." };
  }
  if (puntuacion === TALENTO_MAXIMO) {
    return { ...plan, exitos: 1, cd: Math.max(10, Number(plan.cd) - 4), bloqueada: false, genio: true };
  }
  const diferencia = TALENTO_NEUTRO - puntuacion;
  return {
    ...plan,
    exitos: Math.max(1, Number(plan.exitos) + diferencia),
    cd: Math.max(10, Math.min(20, Number(plan.cd) + Math.trunc(diferencia / 2))),
    bloqueada: false,
    genio: false
  };
}

export function textoTalentoInnato(rama, talento) {
  const nombre = RAMAS_TALENTO[rama] ?? rama;
  const n = Number(talento);
  if (n === 0) return `Talento ${nombre}: 0/20. Tu falta de aptitud innata impide progresar en esta rama o aprender nuevas técnicas de ella.`;
  if (n === 20) return `Talento ${nombre}: 20/20. Tienes un talento excepcional; tu entrenamiento en esta rama será mucho más rápido.`;
  if (n < 10) return `Talento ${nombre}: ${n}/20. Te costará más tiempo y esfuerzo entrenar esta rama.`;
  if (n > 10) return `Talento ${nombre}: ${n}/20. Tienes facilidad innata para entrenar esta rama.`;
  return `Talento ${nombre}: 10/20. Tu aptitud innata en esta rama es equilibrada.`;
}

const normalizar = s => String(s ?? "").normalize("NFD").replace(/[\\u0300-\\u036f]/g, "").toLowerCase();

/**
 * Elige el modificador que gobierna una técnica de Cuerpo según su ejecución.
 * - FUE: golpes, agarres, impactos y proezas de fuerza (opción por defecto).
 * - DES: velocidad, saltos, equilibrio, precisión, evasión y coordinación.
 * - CON: resistencia, aguante, endurecimiento y defensa sostenida.
 * «strDex» conserva técnicas cuya regla ya usa expresamente el mayor entre FUE y DES.
 */
export function caracteristicaTecnicaCuerpo(tec = {}) {
  const id = normalizar(tec.id);
  const texto = normalizar(`${tec.nombre ?? ""} ${tec.texto ?? ""} ${tec.req ?? ""}`);
  // Excepción ya definida por la regla de Aguantar el golpe: el mayor modificador de Fuerza o Destreza.
  if (id === "cuerpo-aguantar") return "strDex";
  // Aguante, resistencia, postura defensiva y técnicas que soportan daño o presión.
  if (/^cuerpo-(mariposa|magma-coraza|vapor-presion|tanque-carne|tanque-espinas|sin-techo)$/.test(id)) return "con";
  if (/(guardia|aguantar|postura|tanque|coraza|hierro|cuerpo-cerrado|resist|aguante|endurec|blind|sostener|soportar|presion|magma|vapor|recibir dano|absorber)/.test(`${id} ${texto}`)) return "con";
  // Velocidad, equilibrio, coordinación, precisión y maniobras acrobáticas.
  if (/^cuerpo-(salto|impulso|ligero|veloz|escape|sombra-danzante|nudos-libres|cuerpo-flexible|peso-ligero|ligereza-grupo|cien-pasos|rotacion-palmas|sesenta-cuatro|ciento-veintiocho|guardian-cauces|loto-frontal|loto-inverso|puno-ebrio|espiral)$/.test(id)) return "dex";
  if (/(impulso|ligero|veloz|salto|paso|sombra|danza|danzante|flexible|nudos|giro|rotacion|espiral|escape|acrob|cien pasos|esquiva|desplaz)/.test(`${id} ${texto}`)) return "dex";
  return "str";
}

export const NOMBRE_CARACTERISTICA_CUERPO = Object.freeze({
  str: "Fuerza",
  dex: "Destreza",
  con: "Constitución",
  strDex: "el mayor entre Fuerza y Destreza"
});
