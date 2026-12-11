# Auditoría de técnicas · Rango Novato · Bloque 4 (31–40)

**Base:** rama de auditoría sobre el `main` posterior a PR #56.  
**Cobertura del rango:** 245 técnicas Novato (grados 0–1).  
**Alcance:** fichas 31–40 del orden del catálogo. Este documento no certifica las 245 técnicas completas.

## Criterio

- **Automática:** Foundry ejecuta la tirada, daño o efecto configurado.
- **Asistida:** parte de la resolución es automática y otra parte depende del DM.
- **Manual:** el módulo registra u ofrece la acción, pero la escena/condición se resuelve en mesa.

## Fichas revisadas

| # | ID · Técnica | Datos funcionales contrastados | Estado | Corrección / decisión |
|---:|---|---|---|---|
| 31 | `velo-romper` · Liberar el Velo | Reacción frente a un efecto del Velo; también se puede intentar sobre una criatura tocada. Incluye una prueba de Control contra la CD del efecto. | **Asistida.** El menú puede ofrecer la reacción y registrar el coste, pero no identifica por sí mismo qué efecto de Velo está activo ni lo elimina al superar la prueba. | Se aclaró que el DM resuelve la prueba y termina el efecto correspondiente. No se automatizó una eliminación indiscriminada de efectos que pudiera borrar condiciones ajenas al Velo. |
| 32 | `velo-miedo` · Rostro del miedo | Salvación de Sabiduría; aplica Asustado al fallar. La regla incluye consecuencias sociales y de huida para determinados objetivos. | **Asistida.** Salvación y condición inicial están en la actividad; huida, ventaja en Intimidación y condiciones de repetición/visibilidad requieren adjudicación. | Se separó el estado inicial automático de los efectos narrativos y tácticos que el DM debe resolver. |
| 33 | `velo-parpados` · Párpados de plomo | Salvación de Sabiduría; incapacitación inicial. La regla exige una segunda salvación al final del siguiente turno y, si vuelve a fallar, el paso a sueño y sus condiciones de despertar. | **Asistida.** Foundry aplica la primera salvación y la incapacitación, pero no ejecuta el segundo control ni la transición a Dormido. | Se aclaró expresamente que la secuencia posterior sigue siendo manual; no se creó una condición de sueño que no existe como estado estándar del sistema. |
| 34 | `velo-imagen` · Imagen falsa | Utilidad de ilusión estática con área y duración configuradas. Las reglas contemplan ocultación/cobertura y la posibilidad de descubrir la falsedad. | **Manual.** La plantilla puede delimitar el área, pero no crea una imagen, no oculta tokens ni bloquea línea de visión. | Se aclaró la representación de la ilusión, contacto físico, Investigación y cobertura como adjudicaciones del DM. |
| 35 | `velo-amigo` · Rostro amigo | Salvación de Sabiduría; Hechizado; duración del objeto de una hora. El Active Effect del catálogo estaba configurado inicialmente para 6 segundos/1 asalto. | <badge>Corregida</badge> El efecto Hechizado ahora hereda la duración real de la técnica (3.600 s / 600 asaltos de 6 s). El beneficio social y la conducta del objetivo siguen bajo adjudicación del DM. |
| 36 | `velo-paso-falso` · Paso falso | Reacción defensiva y beneficio fuera de combate sobre pruebas de destreza/ocultación según el texto de la técnica. | **Asistida.** La reacción puede ofrecerse y pagar su coste, pero la actividad no impone desventaja al ataque disparador ni concede por sí sola los beneficios narrativos fuera de combate. | Se explicitó qué debe resolver el DM. No se añadió un efecto permanente que pudiera penalizar ataques posteriores al disparador. |
| 37 | `cuerpo-golpe-hondo` · Golpe hondo | Refuerza el siguiente golpe cuerpo a cuerpo con 1d6 de fuerza. | **Automática para el daño adicional.** El lector de técnicas reconoce el dado, el flujo de ataque lo agrega al golpe compatible y se consume al impactar. | Se añadió una prueba que verifica que la ficha real se reconoce como ataque reforzado. |
| 38 | `cuerpo-impulso` · Impulso | Mejora el salto y reduce consecuencias de caída según la regla de la técnica. | **Manual.** No modifica distancia de salto, elevación del token o daño de caída de forma autónoma. | Se aclara que jugador y DM aplican la geometría y la reducción de daño en escena. |
| 39 | `cuerpo-postura` · Postura firme | Beneficio condicional frente a ser derribado, empujado o apresado. | **Manual.** No existe un efecto global que detecte automáticamente todos esos disparadores y otorgue ventaja en pruebas/salvaciones. | Se aclara que el jugador debe señalar el disparador y el DM aplica la ventaja que corresponda. |
| 40 | `cuerpo-martillo` · Golpe de martillo | Refuerza el siguiente golpe cuerpo a cuerpo con 2d6 de fuerza; al impactar, el objetivo debe superar una salvación de Fuerza o quedar Derribado. | **Asistida.** El lector reconoce el daño extra y lo añade al siguiente golpe compatible; el guardado posterior y Derribado requieren resolución del DM. | Se mantiene el daño extra en el flujo de ataque y se preserva el texto de la consecuencia posterior para que aparezca al resolver el golpe. No se automatizó una salvación separada que podría ejecutarse incluso si no hubo impacto. |

## Correcciones aplicadas

### Rostro amigo: duración de Hechizado

El objeto declara una hora, pero el efecto `charmed` estaba limitado a 6 segundos. La normalización de los estados de Verbe no lo corregía porque `charmed` no pertenece a la tabla de estados propios del módulo. Ahora la técnica `velo-amigo` sincroniza expresamente el efecto con su duración real:

- duración: 3.600 segundos;
- asaltos equivalentes: 600 (asaltos de seis segundos);
- no se cambia la duración ni el coste del objeto;
- las ventajas sociales y las decisiones de comportamiento no se automatizan.

### Golpes reforzados: conservar efectos posteriores

El lector `golpeDeTexto` ya reconocía el daño extra de los ataques reforzados, pero al interpretar el modo de ataque descartaba el texto que venía después de «Si impacta, suma…». Ahora conserva ese tramo como `nota`; así el resultado del ataque puede mostrar la salvación o consecuencia posterior al daño. Esto no ejecuta por sí solo la salvación de Fuerza de Golpe de martillo: evita que esa regla desaparezca del flujo de resolución.

## Pruebas añadidas

- Rostro amigo: el efecto Hechizado dura exactamente 3.600 segundos/600 asaltos.
- Parser de ataques reforzados: el daño y el rider posterior se conservan sin incluir la línea de progresión.
- Golpe hondo y Golpe de martillo: ambas fichas se reconocen con sus dados de fuerza esperados.
- Integridad de catálogo: las aclaraciones no cambian grado, coste, actividades, alcance, efectos, requisitos ni progresión.
- Idempotencia de los textos aclaratorios.

## Pendiente de prueba en un mundo real de Foundry

- Confirmar la aplicación de la duración de Hechizado durante una hora con dnd5e y Midi-QOL.
- Confirmar que Golpe hondo y Golpe de martillo consumen el dado adicional al primer impacto válido y no al fallar el ataque.
- Comprobar que el aviso de la salvación de Fuerza de Golpe de martillo aparece tras impactar y que el DM no lo resuelve dos veces.
- Validar en mesa las ilusiones, miedo, sueño, reacciones y beneficios de movimiento cuya ejecución depende de la escena.

La auditoría estática y las pruebas de CI no sustituyen una sesión gráfica con el módulo cargado en un mundo de Foundry.
