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

const normalizar = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Revisión explícita de las técnicas corporales del catálogo:
 * - Fuerza: impacto, golpes, agarres, presión ejercida y ataques de potencia.
 * - Destreza: salto, equilibrio, velocidad, coordinación, precisión y evasión.
 * - Constitución: aguante, resistencia, endurecimiento y sostener una postura defensiva.
 * Los IDs explícitos evitan que una palabra aislada (p. ej. «postura» o «paso») cambie por error la característica.
 */
export const ATRIBUTO_CUERPO_POR_ID = Object.freeze({
  // Fuerza
  "cuerpo-golpe-hondo": "str",
  "cuerpo-martillo": "str",
  "cuerpo-codazo": "str",
  "cuerpo-lluvia": "str",
  "cuerpo-patada": "str",
  "cuerpo-remolino": "str",
  "cuerpo-pleno": "str",
  "cuerpo-terremoto": "str",
  "cuerpo-ultimo": "str",
  "cuerpo-presa": "str",
  "cuerpo-golpe-lejano": "str",
  "cuerpo-parte-montanas": "str",
  "cuerpo-combo-leon": "str",
  "cuerpo-loto-frontal": "str",
  "cuerpo-loto-inverso": "str",
  "cuerpo-tigre-mediodia": "str",
  "cuerpo-elefante-ocaso": "str",
  "cuerpo-noche-ultima": "str",
  "cuerpo-arhat": "str",
  "cuerpo-lariat-rayo": "str",
  "cuerpo-leones-gemelos": "str",
  "cuerpo-palma-rompe": "str",
  "cuerpo-expansion-parcial": "str",
  "cuerpo-peso-extremo": "str",
  "cuerpo-dos-esferas": "str",
  "cuerpo-patada-quiebre": "str",
  "cuerpo-rodilla-aliento": "str",
  "vida-cuerpo-palma-estibador": "str",
  "familia-crecer": "str",
  "familia-gigante": "str",
  "familia-mano-gigante": "str",
  "cuerpo-clan-akimichi-palma": "str",
  "cuerpo-clan-akimichi-montana": "str",
  "cuerpo-clan-akimichi-pildora-verde": "str",
  "cuerpo-clan-akimichi-pildora-amarilla": "str",
  "cuerpo-clan-akimichi-pildora-roja": "str",
  "cuerpo-clan-inuzuka-gatsuga": "str",
  "cuerpo-clan-inuzuka-colmillo-lobo": "str",
  "cuerpo-clan-funato-garra": "str",
  "cuerpo-clan-tenro-mordida": "str",

  // Destreza
  "cuerpo-impulso": "dex",
  "cuerpo-postura": "dex",
  "cuerpo-ligero": "dex",
  "cuerpo-veloz": "dex",
  "cuerpo-salto": "dex",
  "cuerpo-instinto": "dex",
  "cuerpo-cien-pasos": "dex",
  "cuerpo-espiral": "dex",
  "cuerpo-sombra-danzante": "dex",
  "cuerpo-combo-replicas": "dex",
  "cuerpo-puno-ebrio": "dex",
  "cuerpo-palma-vacio": "dex",
  "cuerpo-sesenta-cuatro": "dex",
  "cuerpo-ciento-veintiocho": "dex",
  "cuerpo-rotacion-palmas": "dex",
  "cuerpo-guardian-cauces": "dex",
  "cuerpo-bombardeo-mariposa": "dex",
  "cuerpo-chidori": "dex",
  "cuerpo-raikiri": "dex",
  "cuerpo-nudos-libres": "dex",
  "cuerpo-cuerpo-flexible": "dex",
  "cuerpo-rostro-prestado": "dex",
  "cuerpo-peso-ligero": "dex",
  "cuerpo-ligereza-grupo": "dex",
  "vida-cuerpo-paso-danzante": "dex",
  "cuerpo-escape": "dex",
  "cuerpo-palma-desvia": "dex",
  "cuerpo-juntura": "dex",
  "cuerpo-pavo-alba": "dex",
  "cuerpo-mil-esferas": "dex",
  "cuerpo-clan-hyuga-tenketsu": "dex",
  "cuerpo-clan-hyuga-sesenta-y-cuatro": "dex",
  "cuerpo-clan-hyuga-paso-ocho": "dex",
  "cuerpo-clan-hyuga-leones": "dex",
  "cuerpo-clan-tenro-piel-loba": "dex",

  // Constitución
  "cuerpo-guardia": "con",
  "cuerpo-cerrado": "con",
  "cuerpo-sin-techo": "con",
  "cuerpo-doble-palma": "con",
  "cuerpo-tanque-carne": "con",
  "cuerpo-tanque-espinas": "con",
  "cuerpo-mariposa": "con",
  "cuerpo-magma-coraza": "con",
  "cuerpo-vapor-presion": "con",
  "cuerpo-hierro": "con",
  "cuerpo-clan-akimichi-mariposa": "con",
  "cuerpo-clan-inuzuka-sotoro": "con",
  "cuerpo-clan-hozuki-manto": "con",
  "cuerpo-clan-funato-aliento": "con",
  "cuerpo-orochimaru-muda": "con"
});

/**
 * Elige el modificador que gobierna una técnica de Cuerpo según su ejecución.
 * Aguantar es la excepción del propio texto: usa el mayor modificador entre Fuerza y Destreza.
 * Para una técnica futura no catalogada todavía, se aplica una heurística por descripción; el valor por defecto
 * es Fuerza porque representa la ejecución física directa.
 */
export function caracteristicaTecnicaCuerpo(tec = {}) {
  const id = normalizar(tec.id);
  if (id === "cuerpo-aguantar") return "strDex";
  const asignada = ATRIBUTO_CUERPO_POR_ID[id];
  if (asignada) return asignada;
  const texto = normalizar(`${tec.nombre ?? ""} ${tec.texto ?? ""} ${tec.req ?? ""}`);
  if (/(equilibr|salto|veloz|liger|precis|coordin|agil|esquiva|acrob|destreza)/.test(texto)) return "dex";
  if (/(aguante|resist|endurec|defens|coraza|blind|sostener|soportar|recibir dano|absorber|vital|resistencia)/.test(texto)) return "con";
  return "str";
}

export const NOMBRE_CARACTERISTICA_CUERPO = Object.freeze({
  str: "Fuerza",
  dex: "Destreza",
  con: "Constitución",
  strDex: "el mayor entre Fuerza y Destreza"
});
