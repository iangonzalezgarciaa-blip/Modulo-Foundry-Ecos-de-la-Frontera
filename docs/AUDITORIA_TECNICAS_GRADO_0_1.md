# Auditoría de técnicas de grado 0 y 1 · 3.89

## Alcance

Se revisaron las **235 técnicas originales** de grado 0 y 1 del catálogo, recorriendo las 13 ramas, sus textos, activaciones, etiquetas de requisito, actividades de Foundry, alcance, duración, tiradas, costes y mejoras. El catálogo añade ahora cuatro reacciones nuevas, por lo que el conjunto pasa a **239 técnicas** en estos grados.

La revisión es editorial y mecánica: no convierte automáticamente cada efecto en una automatización nativa. Cuando una ficha depende de una decisión del DM, una posición, una condición o una consecuencia narrativa, la ficha debe indicarlo y la mesa debe resolverlo.

## Cambios de lectura aplicados

- Las tarjetas de selección ya no truncan el efecto a una frase: muestran el texto completo y sus apartados de límites, duración, herramientas y mejoras.
- Las etiquetas de requisitos se muestran antes de aprender la técnica: nivel, grado/rango de rama, naturaleza, técnica previa, dote, herencia, tradición, mirada, hito, bestia/vasija, artefacto o modo, según corresponda. No se inventan requisitos nuevos para técnicas existentes.
- Las reacciones muestran su disparador y explican que consumen la reacción del Verbe de la ronda, separada de la reacción normal de D&D.
- Las abreviaturas de características, CD, CA, puntos de golpe y modificadores se desarrollan en la lectura para jugadores.
- Se corrigieron de forma específica 22 descripciones de mayor ambigüedad y se normalizó la frase repetida que decía que el daño era bajo «a propósito» sin explicar que el objetivo principal era aplicar Brecha o Grieta.
- Se aclararon casos donde el texto mezclaba dos disparadores, no distinguía el ataque de un daño de área, no explicaba qué sucedía al superar/fallar una salvación o no separaba el daño inicial de los usos posteriores.

## Cuatro reacciones incorporadas

Todas son técnicas de grado 1 y requieren 2 Trazos para aprenderse. El coste de Verbe se calcula en el panel según el grado y los ajustes del personaje. Se activan fuera de tu turno, dentro de la ventana concreta que describe cada ficha.

| Rama | Técnica | Disparador y efecto |
|---|---|---|
| Sello | Sello de resguardo | Cuando un ataque visible va a impactarte y llevas Marca menor en una pieza de equipo, obtienes +2 a la CA contra ese ataque. Requiere conocer Marca menor. |
| Pulso | Pulso amortiguador | Cuando un ataque te impacta, reduces ese daño en 1d8 + tu modificador de Constitución, antes de restar puntos de golpe. No cura ni elimina efectos secundarios. |
| Umbral | Paso fugaz | Cuando una criatura que ves va a impactarte, después de la tirada y antes del daño, te desplazas hasta 1,5 m y el atacante repite el ataque con desventaja; si tu nueva posición invalida el ataque, el DM puede declararlo fallido. |
| Vasija | Manto del huésped | Cuando un ataque te impacta, recibes puntos de golpe temporales iguales a 1d6 + tu bonificador de competencia. Requiere una bestia vinculada que coopere. |

Las reacciones de efecto directo (Pulso, Umbral y Vasija) presentan su disparador y texto completo; su resolución se aplica manualmente por el jugador/DM. Sello de resguardo entra por el flujo nativo de defensas y aplica el bono de CA antes de la comprobación de impacto de Midi-QOL.

## Cobertura de reacciones en las 13 ramas

La auditoría añade una comprobación automática para que ninguna rama representada en los grados 0–1 se quede sin al menos una reacción, y para que las reacciones tengan un disparador no vacío.

| Rama | Reacciones de grado 0–1 tras la revisión |
|---|---:|
| Forma | 3 |
| Velo | 3 |
| Cuerpo | 2 |
| Mirada | 1 |
| Sello | 1 |
| Pacto | 1 |
| Pulso | 1 |
| Hilo | 1 |
| Quietud | 1 |
| Rastro | 2 |
| Sangre | 4 |
| Umbral | 1 |
| Vasija | 1 |

## Nuevo entrenamiento para todas las técnicas

Al iniciar el estudio, primero se pagan los Trazos. Después hace falta conseguir días buenos de práctica, con una sola tirada diaria por técnica:

\[
\text{Días buenos requeridos}=3+2\times\text{grado}
\]

\[
\text{CD}=\min(20,13+\text{grado})
\]

| Grado | Días buenos | CD |
|---:|---:|---:|
| 0 | 3 | 13 |
| 1 | 5 | 14 |
| 2 | 7 | 15 |
| 3 | 9 | 16 |
| 4 | 11 | 17 |
| 5 | 13 | 18 |
| 6 | 15 | 19 |
| 7 | 17 | 20 |
| 8 | 19 | 20 |
| 9 | 21 | 20 |
| 10 | 23 | 20 |
| 11 | 25 | 20 |

Un éxito normal aporta 1 día bueno. Un 20 natural aporta 2. Un fallo consume el día sin avanzar. Un 1 natural resta 1 día de progreso. No se puede practicar dos veces la misma técnica en un mismo día del calendario. La dificultad de la tirada crece por grado hasta CD 20, mientras que el tiempo sigue aumentando incluso en los grados más altos.

Los estudios que ya estaban en curso conservan los días y la CD que tenían guardados; el nuevo cálculo se aplica al empezar un estudio nuevo.

## Validación y límites

Las pruebas automatizadas verifican el cálculo de entrenamiento, el fallo/éxito natural, la práctica diaria, la idempotencia del añadido de reacciones y los identificadores únicos de las nuevas fichas y actividades. El validador también recorre todas las ramas de grado 0–1 y detecta reacciones sin disparador.

La validación automatizada no sustituye la prueba dentro de Foundry. En especial, se debe probar la ventana real de cada reacción con Midi-QOL/DAE, la aplicación del efecto de Sello y la actualización de los puntos de golpe temporales/daño en mesa.