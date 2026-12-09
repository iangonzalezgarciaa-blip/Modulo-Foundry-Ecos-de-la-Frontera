import {readCatalog,writeCatalog,validateCatalog} from './catalog.mjs';
import {fichaLecturaHTML} from '../scripts/verbe-reading.js';
const D=readCatalog();
const textos={
 'rastro-ver-todo':'Durante 8 horas ves el Verbe como luz: sabes dónde está toda criatura con Verbe a 1,5 km, qué naturaleza tiene, si su Verbe es más débil, parejo o más fuerte que el tuyo, si su reserva está llena, a medias, baja o vacía y si su cuerpo está ileso, herido o a punto de caer (impresiones, no cifras). Ninguna ilusión ni Velo te engaña. Pide: El valle entero.',
 'fuego-aliento':'Las criaturas alcanzadas hacen una salvación de Destreza. Si fallan, reciben 3d6 de fuego; si tienen éxito, reciben la mitad. Prende los materiales inflamables que alcanza. Al elegir un grado mayor, añade 1d6 por cada grado adicional.',
 'forma-sustitucion':'Cuando ves un ataque con tirada que va a impactarte, puedes cambiarte por un objeto de tu tamaño o menor que esté a 3 m o menos. El ataque golpea al objeto y falla contra ti. Coste base: 2 Verbe; añade 2 por cada grado que el ataque supere tu grado máximo. El grado del ataque es el de la técnica o conjuro; para armas o criaturas se usa la mitad del nivel o valor de desafío, redondeada hacia arriba. Necesitas un objeto válido y ver el ataque. No sirve contra áreas ni salvaciones, salvo lo que permita la dote Sustitución amplia. El DM confirma el objeto y la nueva posición.',
 'pulso-cerrar':'El objetivo recupera una cantidad de puntos de vida igual a 2d8 más el modificador indicado en la ficha. Además cuenta como un tratamiento diario exitoso: deja tratado el estado Malherido y suma el día de tratamiento a la Herida No Tratada. Repetir la técnica no suma varios días de tratamiento en un mismo día ni elimina directamente un nivel de herida. Al elegir un grado mayor, añade 2d8 de curación por cada grado adicional.',
 'pulso-pudrir':'El objetivo hace una salvación de Constitución. Si la supera, recibe la mitad del daño: 10d6 necrótico. Si falla, sus puntos de vida máximos se reducen en una cantidad igual al daño necrótico recibido hasta un Descanso Largo. Sus puntos de vida máximos no pueden bajar de 1. Ablanda: si falla la salvación, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).',
 'quietud-respiracion-ajena':'Le robas el ritmo de la respiración: si falla la salvación, queda Quebrado. Pega poco a propósito: lo que importa es la debilidad que deja. Final: Quebrado: hasta el final de su próximo turno no cuenta su Coraza ni su Fortaleza y el daño ignora sus resistencias.',
 'pulso-cauce-vida':'Concentras tu Pulso en las manos mientras canalizas la técnica y lo vuelcas en una criatura que tocas: recupera puntos de vida. Límites: Técnica cargada: se canaliza desde el panel antes de soltarla; mientras, velocidad 0 y sin reacciones ni choques.',
 'rastro-esconde':'Sabes cuándo miente una criatura que esté dentro del alcance de esta técnica, salvo que supere una salvación de Carisma contra la dificultad de tu Verbe. No la obliga a decir la verdad.',
 'sangre-thalos-marea':'Una vez por Descanso Corto, recuperas 1d6 + tu bonificador de competencia de Verbe. Esta recuperación respeta el máximo de reserva, paga la deuda al doble y consume el presupuesto breve compartido. Si ese presupuesto se agotó, no recuperas más. El DM resuelve y registra esta utilidad; mostrar la tarjeta no rellena la reserva por sí solo.'
};
for(const t of D.tecnicas){
 if(textos[t.id])t.texto=textos[t.id];
 if(t.id==='forma-rayo-lanza-tormenta')t.texto=t.texto.replace('la arrojas lejos','la arrojas contra el objetivo dentro del alcance indicado en la ficha');
 if(t.id==='viento-filo-creciente')t.texto=t.texto.replace('corta lejos','alcanza hasta el rango indicado en la ficha');
 if(t.id==='forma-clon-sombra')t.texto=t.texto.replace('Es una técnica rara: pocos la aprenden.','Es una técnica poco común; su dominio depende de las dotes y etapas de clon que consigas.');
 if(t.id==='forma-clones-masivos')t.texto=t.texto.replace('El máximo depende de tu etapa de dominio y de las dotes de clones; cada copia usa el perfil que hayas desbloqueado.','Con Clones múltiples puedes mantener hasta dos copias; Legión permite hasta tres en las etapas que la habilitan. La etapa, el nivel y las dotes determinan el perfil de cada copia.');
 if(t.divina){const lin=D.linajes.find(l=>l.id===t.acceso?.linaje);if(lin)t.textoJ=t.texto.replaceAll(lin.real,lin.id==='maethra'?'la Madre':'la deidad de este linaje');}
 t.item.system.description.value=fichaLecturaHTML(t);
}
D.lectura={version:1,tecnicas:D.tecnicas.length};
const errores=validateCatalog(D);if(errores.length)throw Error(errores.join('\n'));writeCatalog(D);
console.log(`Lectura guiada aplicada a ${D.tecnicas.length} técnicas.`);
