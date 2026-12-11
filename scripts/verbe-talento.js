/** Reglas puras del talento innato de Forma, Cuerpo e Ilusión (Velo). */
export const RAMAS_TALENTO = Object.freeze({
  forma: "Forma",
  cuerpo: "Cuerpo",
  velo: "Ilusión (Velo)"
});
export const TALENTO_NEUTRO = 10;

/** Los resultados antiguos se migran a 10, neutral, sin tirar de nuevo ni alterar progreso. */
export function normalizarTalentos(actual = {}) {
  return Object.fromEntries(Object.keys(RAMAS_TALENTO).map(rama => {
    const valor = Number(actual?.[rama]);
    return [rama, Number.isInteger(valor) && valor >= 0 && valor <= 20 ? valor : TALENTO_NEUTRO];
  }));
}

/** El 1 natural se traduce en talento 0; el resto conserva su valor. */
export const talentoDesdeD20 = resultado => {
  const n = Number(resultado);
  if (!Number.isInteger(n) || n < 1 || n > 20) throw new RangeError("El talento innato necesita un resultado entre 1 y 20.");
  return n === 1 ? 0 : n;
};

export function ajustarPlanPorTalento(plan, talento) {
  const puntuacion = Number(talento);
  if (!Number.isInteger(puntuacion) || puntuacion < 0 || puntuacion > 20) {
    throw new RangeError("El talento debe estar entre 0 y 20.");
  }
  if (puntuacion === 0) return { ...plan, bloqueada: true, motivo: "Sacaste un 1: tu talento en esta rama es 0." };
  if (puntuacion === 20) return {
    ...plan,
    exitos: 1,
    cd: Math.max(10, Number(plan.cd) - 4),
    bloqueada: false,
    genio: true
  };
  const diferencia = 10 - puntuacion;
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
  if (n === 0) return `Sacaste un 1, por lo que tu talento innato en ${nombre} es 0. Esta rama queda bloqueada: no puedes subir sus rangos ni aprender técnicas nuevas de ella.`;
  if (n === 20) return `Tu talento innato en ${nombre} es 20 de 20: eres un genio en esta rama y tu entrenamiento será extraordinariamente rápido.`;
  return `Tu talento innato en ${nombre} equivale a ${n} de 20. Afectará los días de práctica y la dificultad de aprender y dominar esta rama.`;
}
