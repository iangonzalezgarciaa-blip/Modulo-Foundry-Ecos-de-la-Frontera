/** Resolución pura de la tabla de nacimiento animal (d100). */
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
    for(const campo of ["modoTecnicaId","tecnicaId"])if(!a[campo])errores.push(`${a.id}: falta ${campo}`);
  }
  return errores;
}

export const TALENTO_MINIMO_DESPERTAR_PACTO = 15;
export const puedeDespertarPactoAnimal = (talento, vinculo = null) => Number(talento) >= TALENTO_MINIMO_DESPERTAR_PACTO && !vinculo;
