/** Resolución pura de vínculos naturales, tabla d100 y crecimiento del compañero. */
export function animalPorD100(animales, resultado) {
  const n=Number(resultado);
  if(!Number.isInteger(n)||n<1||n>100)throw new RangeError("El despertar animal requiere un resultado de d100 entre 1 y 100.");
  const coincidencias=(Array.isArray(animales)?animales:[]).filter(a=>n>=Number(a.desde)&&n<=Number(a.hasta));
  if(coincidencias.length!==1)throw new Error(`La tabla animal debe cubrir una sola especie en ${n}; encontró ${coincidencias.length}.`);
  return coincidencias[0];
}
export function validarTablaAnimales(animales) {
  const errores=[];
  for(let n=1;n<=100;n++){
    const c=(Array.isArray(animales)?animales:[]).filter(a=>n>=Number(a.desde)&&n<=Number(a.hasta));
    if(c.length!==1)errores.push(`d100 ${n}: ${c.length} especies`);
  }
  const ids=new Set();
  for(const a of animales??[]){
    if(!a.id||ids.has(a.id))errores.push(`Identificador animal duplicado o vacío: ${a.id}`);
    ids.add(a.id);
    for(const campo of ["modoTecnicaId","tecnicaId","tradicionId"])if(!a[campo])errores.push(`${a.id}: falta ${campo}`);
  }
  return errores;
}

export const TALENTO_MINIMO_DESPERTAR_PACTO = 15;
export const puedeDespertarPactoAnimal = (talento, vinculo = null) =>
  Number(talento) >= TALENTO_MINIMO_DESPERTAR_PACTO && !vinculo;

/** PB D&D 5e: +2 en niveles 1–4 y aumenta cada cuatro niveles. */
export function competenciaVinculo(nivel) {
  const n=Math.max(1,Math.min(20,Math.trunc(Number(nivel)||1)));
  return Math.floor((n-1)/4)+2;
}

/**
 * Perfil de mesa del compañero, derivado del nivel del invocador.
 * Solo las técnicas universales aprendidas añaden mejoras permanentes.
 */
export function progresionVinculoAnimal(nivel, tecnicasAprendidas = []) {
  const n=Math.max(1,Math.min(20,Math.trunc(Number(nivel)||1)));
  const pb=competenciaVinculo(n);
  const hito=n>=17?5:n>=13?4:n>=9?3:n>=5?2:1;
  const dados=['1d6','1d8','1d10','2d6','2d8'];
  const aprendidas=new Set(Array.isArray(tecnicasAprendidas)?tecnicasAprendidas:[]);
  const vigor=aprendidas.has('pacto-entrenamiento-vigor');
  const guardia=aprendidas.has('pacto-entrenamiento-guardia');
  const instinto=aprendidas.has('pacto-entrenamiento-instinto');
  const fuerza=aprendidas.has('pacto-entrenamiento-fuerza');
  const pgBase=5+(4*n)+(2*pb);
  return {
    nivel:n,hito,nombre:['','Confianza','Coordinación','Resonancia','Armonía','Pacto pleno'][hito],
    competencia:pb,
    pg:pgBase+(vigor?n:0),
    ca:12+pb+(guardia?1:0),
    ataque:pb+3+(instinto?1:0),
    dano:`${dados[hito-1]}${fuerza?' + 1d4':''} + ${pb}`,
    cd:8+pb+3+(instinto?1:0),
    salvaciones:pb+(instinto?1:0),
    entrenamiento:{vigor,guardia,instinto,fuerza},
    ordenesPorRonda:1,
    iniciativaCompartida:true,
    reglas:'Una única acción de compañero por ronda, en la iniciativa del invocador. Sin acción adicional, reacción propia, multiataque ni turno independiente.'
  };
}

/**
 * Perfil del ninken Inuzuka: reutiliza las mismas fórmulas de crecimiento,
 * pero admite solo los cuatro adiestramientos exclusivos del clan.
 */
export function progresionNinken(nivel, tecnicasAprendidas = []) {
  const aprendidas = new Set(Array.isArray(tecnicasAprendidas) ? tecnicasAprendidas : []);
  const equivalencias = [
    ["rastro-inuzuka-adiestramiento-vigor", "pacto-entrenamiento-vigor"],
    ["rastro-inuzuka-adiestramiento-guardia", "pacto-entrenamiento-guardia"],
    ["rastro-inuzuka-adiestramiento-instinto", "pacto-entrenamiento-instinto"],
    ["rastro-inuzuka-adiestramiento-fuerza", "pacto-entrenamiento-fuerza"]
  ];
  const perfil = progresionVinculoAnimal(nivel, equivalencias
    .filter(([propio]) => aprendidas.has(propio))
    .map(([, comun]) => comun));
  return {
    ...perfil,
    tipo: "ninken",
    nombre: ["", "Cría vinculada", "Rastro compartido", "Coordinación", "Manada", "Forma conjunta"][perfil.hito],
    reglas: "El ninken acompaña al Inuzuka; comparte iniciativa y solo una acción por ronda. No recibe turno independiente, acción adicional, reacción propia, multiataque, Modo Sabio ni acceso a la rama Pacto."
  };
}
