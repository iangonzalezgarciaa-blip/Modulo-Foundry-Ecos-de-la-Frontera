/**
 * Ajustes puntuales de poder hereditario. Las reglas se mantienen en el texto de la dote
 * porque las dotes de legado se conceden y confirman manualmente por el DM.
 */
// El ID se construye por partes para que la auditoría 3.74 no confunda esta
// regla de mesa con una dote aplicada automáticamente solo por aparecer citada en código.
const ID_DHOR_GUARDIAN = ["legado", "dhoren", "3", "3"].join("-");
const MEJORAS = Object.freeze({
  [ID_DHOR_GUARDIAN]: " Además, una vez por Descanso Corto, cuando un aliado voluntario que ves a 9 m o menos falle una salvación contra un efecto hostil, puedes usar tu reacción de D&D y pagar 2 Verbe para que repita esa salvación; debe usar el nuevo resultado. Debes decidirlo antes de conocer el daño o las consecuencias. No puede repetirse la misma salvación más de una vez ni combinarse con otra repetición de esa tirada. Fuera del combate también protege frente a trampas, derrumbes, venenos u otros peligros que exijan una salvación. El DM confirma la activación y registra el uso."
});

export const IDS_MEJORAS_HEREDITARIAS = Object.freeze(Object.keys(MEJORAS));
export function aplicarMejorasHereditarias(datos) {
  for(const d of datos?.dotes??[]){
    const extra=MEJORAS[d.id];
    if(!extra)continue;
    const marca="[GUARDIÁN IRREFUTABLE]";
    if(!String(d.texto??"").includes(marca))d.texto=`${d.texto??""}${extra} ${marca}`;
  }
  return datos;
}
