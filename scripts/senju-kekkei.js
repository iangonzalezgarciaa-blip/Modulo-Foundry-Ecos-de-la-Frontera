/** Kekkei Genkai Senju: Mokuton (Madera), Agua + Tierra, asociado a Maethra. */
export const SENJU_PROGRESION = {
  nombre:"Mokuton · Madera", origen:["agua","tierra"], deidadAsociada:"maethra", eco:"verde",
  grados:{
    0:["sangre-senju-semilla"],1:["sangre-senju-muro-corteza"],2:["sangre-senju-raices-presa"],
    3:["madera-estacas","madera-casa","sello-madera-raices"],4:["sangre-senju-lianas","madera-muro"],5:["sello-madera-prision","forma-clon-madera"],
    6:["sello-madera-dragon"],7:["sello-madera-bosque","quietud-modo-bosque"],
    8:["sello-madera-flores","hilo-madera-coloso","quietud-puertas-dios"],
    9:["sangre-senju-bosque-profundo"],10:["quietud-mil-brazos"],11:["quietud-brazos-corona"]
  }
};
export const SENJU_TECNICAS = [
 {id:"sangre-senju-semilla",nombre:"Semilla del primer bosque",origen:"Mokuton · brote de madera",pagina:17,g:0,tipo:"utility",t:"A",
  texto:"Haces brotar una planta leñosa pequeña desde tierra, una grieta o una superficie natural que toques. Puedes darle una forma sencilla —marca, vara, brote o cuña— y hacer que crezca hasta 30 cm. No crea madera comerciable, no daña criaturas y no atraviesa piedra trabajada.",
  alcance:0,duracion:60,conc:false,nat:"madera",limite:"Creación menor y no ofensiva; el brote es materia ordinaria, frágil y no crece dentro de una criatura u objeto cerrado."},
 {id:"sangre-senju-muro-corteza",nombre:"Muro de corteza fugaz",origen:"Mokuton · defensa de madera",pagina:17,g:1,tipo:"buff",t:"R",
  texto:"Cuando un ataque que ves vaya a golpearte, haces surgir una placa de corteza delante de tu cuerpo. Obtienes +2 a la CA contra ese ataque hasta que se resuelva; no protege contra áreas ni salvaciones.",
  alcance:0,duracion:6,conc:false,nat:"madera",cambios:[["system.attributes.ac.bonus",2,"2"]],disparador:"Cuando un ataque visible vaya a golpearte, antes de resolverlo.",grupoModo:"senju-defensa",
  limite:"Una reacción para un ataque concreto. No se acumula con otra defensa de reacción y termina al resolverse el ataque."},
 {id:"sangre-senju-raices-presa",nombre:"Raíces de presa",origen:"Mokuton · Jubaku",pagina:17,g:2,tipo:"control",t:"A",
  texto:"Raíces cortas brotan bajo una criatura que ves a 9 m. El objetivo salva FUE o queda Apresado durante un asalto.",
  alcance:9,duracion:6,conc:false,salv:"str",estados:["restrained"],nat:"madera",
  limite:"Una criatura; repite FUE al final de su turno. Cortar las raíces o romper el efecto libera al objetivo. No afecta a criaturas sin cuerpo."},
 {id:"sangre-senju-lianas",nombre:"Lianas del guardabosque",origen:"Mokuton · red de enredaderas",pagina:17,g:4,tipo:"control",t:"A",
  texto:"Un conjunto de lianas invade una esfera de 3 m cuyo centro esté a 18 m. Las criaturas que fallen su salvación de DES quedan Apresadas mientras mantengas la Concentración, hasta un minuto.",
  alcance:18,area:3,duracion:60,conc:true,salv:"dex",estados:["restrained"],nat:"madera",
  limite:"La vegetación ocupa el terreno y afecta también a aliados. Cada criatura repite DES al final de su turno; fuego intenso o cortar las lianas puede abrir una salida."},
 {id:"sangre-senju-bosque-profundo",nombre:"Bosque profundo de contención",origen:"Mokuton · Jukai Kōtan superior",pagina:37,g:9,tipo:"control",t:"A",
  texto:"Levantas un bosque de raíces y troncos en una esfera de 12 m cuyo centro esté a 45 m. Las criaturas que fallen una salvación de FUE quedan Apresadas mientras mantengas la Concentración, hasta un minuto.",
  alcance:45,area:12,duracion:60,conc:true,salv:"str",estados:["restrained"],nat:"madera",
  limite:"Una utilización por Descanso Largo. No crea un bosque permanente ni destruye construcciones automáticamente; afecta a todas las criaturas expuestas, incluidos aliados."}
];
