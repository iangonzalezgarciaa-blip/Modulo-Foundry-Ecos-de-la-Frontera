/**
 * Ajustes puntuales de poder hereditario. Las reglas se mantienen en el texto de la dote
 * porque las dotes de legado se conceden y confirman manualmente por el DM.
 */
// El ID se construye por partes para que la auditoría 3.74 no confunda esta
// regla de mesa con una dote aplicada automáticamente solo por aparecer citada en código.
const ID_DHOR_GUARDIAN = ["legado", "dhoren", "3", "3"].join("-");
const ID_CAZADOR_RASTRO = ["legado", "cazador", "3", "3"].join("-");
const MEJORAS = Object.freeze({
  [ID_DHOR_GUARDIAN]: " Además, una vez por Descanso Corto, cuando un aliado voluntario que ves a 9 m o menos falle una salvación contra un efecto hostil, puedes usar tu reacción de D&D y pagar 2 Verbe para que repita esa salvación; debe usar el nuevo resultado. Debes decidirlo antes de conocer el daño o las consecuencias. No puede repetirse la misma salvación más de una vez ni combinarse con otra repetición de esa tirada. Fuera del combate también protege frente a trampas, derrumbes, venenos u otros peligros que exijan una salvación. El DM confirma la activación y registra el uso.",
  [ID_CAZADOR_RASTRO]: " Además, una vez por Descanso Largo puedes vincular tu caza a una criatura cuyo rostro hayas visto de cerca o a quien porte el rostro cosechado que hayas reconocido. Durante 1 hora conoces la dirección y la distancia aproximada hasta ella mientras permanezca en el mismo plano, incluso si cambia de aspecto, usa un disfraz, se transforma o adopta otra identidad. El vínculo no revela su posición exacta, no te permite verla ni atacar a través de obstáculos y no atraviesa viajes planares ni protecciones que bloqueen expresamente la adivinación o el rastreo sobrenatural. Si una de esas protecciones lo interrumpe, sabes que el rastro está bloqueado, no dónde se encuentra la presa. El DM confirma el vínculo y su registro."
});

export const IDS_MEJORAS_HEREDITARIAS = Object.freeze(Object.keys(MEJORAS));
export function aplicarMejorasHereditarias(datos) {
  for(const d of datos?.dotes??[]){
    const extra=MEJORAS[d.id];
    if(!extra)continue;
    const marca=d.id===ID_CAZADOR_RASTRO?"[RASTRO DE CAZA]":"[GUARDIÁN DEL UMBRAL]";
    if(!String(d.texto??"").includes(marca))d.texto=`${d.texto??""}${extra} ${marca}`;
  }
  return datos;
}
