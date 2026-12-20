# Auditoría de técnicas · Rango Novato · Bloque 1 (1–10)

**Versión de trabajo:** 3.92.10  
**Rango:** Novato · grados 0–1  
**Cobertura de este rango:** 237 técnicas.  
**Alcance de este documento:** las primeras diez fichas según el orden del catálogo. No representa la auditoría de las 237.

## Criterio de comprobación

- **Automática:** la técnica utiliza una actividad nativa de D&D 5e o una ruta comprobada del módulo para resolver el efecto principal.
- **Asistida:** Foundry ofrece la actividad, el disparador o el estado, pero el jugador/DM debe tomar decisiones o aplicar parte del efecto.
- **Manual:** la actividad crea una tarjeta, pero la ficha no aplica por sí sola el efecto en el mapa o a los actores.

La presencia de una actividad de Foundry no significa que toda la ficción de la técnica esté automatizada. No se modificaron costes, dados, requisitos, alcance, duración ni efectos estructurados en este bloque.

## Fichas revisadas

| # | ID · Técnica | Datos comprobados | Estado funcional | Decisión de auditoría |
|---:|---|---|---|---|
| 1 | `forma-punta` · Punta de Verbe | Grado 0, Forma, acción, ataque a distancia, 18 m, 1d8 de fuerza. | **Automática** para ataque y daño. La característica de ataque se completa con la característica del Verbe al preparar el objeto. | El texto ya distingue la tirada de ataque del daño. Se conserva. |
| 2 | `forma-mano` · Mano de Verbe | Grado 0, Forma, acción, utilidad, 9 m, 1 minuto. Puede manipular un objeto suelto de hasta 5 kg; se controla con acción adicional. | **Manual.** La ficha es una utilidad sin efectos activos ni token propio. | Se aclara qué puede manipular, el límite de fuerza y que Foundry no crea ni mueve una mano/token por sí solo. El DM resuelve la interacción con objetos. |
| 3 | `forma-brillo` · Brillo | Grado 0, Forma, acción, contacto, 1 hora. Luz brillante 6 m y tenue otros 6 m. | **Manual.** La actividad de utilidad no cambia la luz del token ni de un objeto. | Se aclara que el jugador/DM debe ajustar y apagar la luz manualmente. |
| 4 | `forma-sustitucion` · Sustitución | Grado 1, Velo, reacción. Deja una copia ilusoria que se desvanece y mueve al usuario a una casilla adyacente libre. Admite ataques con tirada de ataque; un 20 natural, áreas, salvaciones y efectos automáticos no se evitan. | **Automatización asistida por DM:** se consulta al dueño, se validan las casillas adyacentes, el DM crea una imagen temporal y el módulo mueve al token y excluye al defensor del daño. | El coste usa 2 Verbe base más recargos por margen y diferencia de grado. Las dotes de nivel 5/9/13/17 elevan el margen máximo y reducen recargos. El funcionamiento de escena debe verificarse en Foundry con D&D 5e y Midi-QOL. |
| 5 | `forma-replica` · Réplica | Grado 1, Forma, acción, sobre ti, 1 minuto. Con 1d20 y 11+, el ataque se dirige a la copia (CA 10 + Destreza); con 10 o menos sigue contra el usuario. | **Manual.** La actividad es de utilidad y no crea una copia ni redirige ataques. | Se explicitan el resultado de ambos lados del d20, el carácter ilusorio, las interacciones que no puede realizar y la resolución manual por el DM. No se finge una automatización que no existe. |
| 6 | `forma-transformacion` · Transformación | Grado 1, Forma, acción, sobre ti, 1 hora. Cambia apariencia; tocar al usuario o superar Investigación contra su CD revela el engaño. | **Manual.** La utilidad no cambia la imagen del token ni concede habilidades. | Se explicita que no cambia el cuerpo ni las capacidades y que la imagen del token debe ajustarse/restaurarse manualmente. |
| 7 | `forma-andar` · Andar por muros | Grado 1, Forma, acción adicional, sobre ti, hasta 10 minutos con Concentración. Permite caminar por paredes, techos y agua. | **Manual con requisito de Concentración declarado.** La utilidad no cambia elevación, colisión ni recorrido del token. | Se mantiene el alcance ficticio y se advierte que el DM resuelve el trayecto y la caída si se pierde Concentración. Se identifica como combinación de dos prácticas de control del chakra, no como una única técnica canónica. |
| 8 | `forma-tres-puntas` · Tres puntas | Grado 1, Forma, acción, daño automático de 1d4+1 de fuerza por punta; la actividad referencia Brecha. | **Asistida.** La actividad aplica un paquete de daño por objetivo seleccionado, hasta tres objetivos; no distribuye automáticamente varias puntas sobre un único token. | Se aclara el límite real del reparto automático. Si se concentran varias puntas en un objetivo, el DM aplica manualmente los paquetes adicionales. No se cambia el número de puntas ni su daño. |
| 9 | `fuego-brasa` · Brasa | Grado 0, Forma, naturaleza Fuego, acción, ataque a distancia, 18 m, 1d10 de fuego. | **Automática** para ataque y daño; la ignición de objetos es adjudicación de mesa. | Se aclara que los objetos inflamables no vestidos ni transportados pueden prender si el DM considera que quedan alcanzados. La actividad no aplica un estado de fuego a objetos automáticamente. |
| 10 | `fuego-soplo` · Soplo de brasa | Grado 0, Forma, naturaleza Fuego, acción, cono de 3 m, salvación de Destreza, 1d6 de fuego si falla; éxito evita el daño. | **Automática** para plantilla, salvación y daño mediante actividad nativa. El usuario está excluido del área. | Se hace explícito que la plantilla de Foundry no alcanza al lanzador y qué ocurre en éxito/fallo. |

## Fidelidad e inspiración en Naruto

Estas fichas no deben presentarse todas como nombres canónicos:

- **Sustitución** está vinculada en el catálogo a *Kawarimi no Jutsu*. Conserva la idea de reemplazo instantáneo, pero esta adaptación de la campaña usa una copia ilusoria y una evasión de una casilla adyacente, no un intercambio físico con un objeto. Los límites de margen, los costes de Verbe y las excepciones son reglas propias de la campaña.
- **Réplica** está vinculada a *Bunshin no Jutsu*. La copia ilusoria y no física encaja con la técnica básica de clon, pero la probabilidad de desviar ataques (1d20, resultado 11+) y su CA son una adaptación mecánica de la campaña.
- **Transformación** está vinculada a *Henge no Jutsu*. Es una transformación de apariencia; la prueba de Investigación, el alcance de tamaño y su duración son reglas de esta campaña.
- **Andar por muros** está vinculado a *Kinobori no Waza*. La ficha también permite caminar sobre agua, capacidad que en Naruto se enseña mediante otra práctica de control de chakra (*Suimen Hokō*). Por tanto, esta ficha combina ambas ideas en una técnica propia.
- **Brasa** y **Soplo de brasa** son técnicas elementales originales de Fuego. Evocan el uso de Katon, pero no son una traducción directa de *Gōkakyū no Jutsu* ni de *Hōsenka no Jutsu*.
- **Punta de Verbe**, **Mano de Verbe**, **Brillo** y **Tres puntas** son recursos originales del sistema de la campaña; no se les asigna un jutsu de Naruto sin una referencia concreta.

## Correcciones aplicadas en esta pasada

1. Se exportó una función común de aclaración textual para las técnicas de grado 0–1.
2. El generador `tools/clarify-catalog.mjs` ahora aplica esa función antes de generar las descripciones de las fichas.
3. Se aclararon las utilidades manuales y los límites de automatización de Mano, Brillo, Réplica, Transformación, Andar por muros y Tres puntas.
4. Se precisaron Brasa y Soplo de brasa para diferenciar sus actividades nativas de los efectos ambientales que resuelve el DM.
5. Se añadió una prueba que verifica que la aclaración se aplica sin alterar grado, coste de aprendizaje, coste de uso, actividades, efectos, alcance ni requisitos.

## Pendientes detectados para los siguientes tramos

- Automatizar, si el diseño final lo confirma, la iluminación de Brillo, la copia/deflexión de Réplica, la apariencia de Transformación, el desplazamiento de Mano y la asistencia de movimiento de Andar por muros.
- Resolver en interfaz el reparto de varias puntas de Tres puntas sobre un solo objetivo, sin multiplicar por error el daño recibido por todos los objetivos.
- Probar visualmente las diez fichas dentro de Foundry con el sistema dnd5e y los módulos de combate instalados. La CI valida la lógica y los datos; no sustituye esa prueba real.
- Continuar con las técnicas 11–20 del mismo rango Novato antes de avanzar a Entrenado.

No se marca el rango Novato como terminado: esta es solo su primera tanda de diez.
## Nota de integridad del catálogo regenerado

La regeneración completa del catálogo dejó una única diferencia estructurada respecto del archivo que estaba versionado en la rama base: el nombre visible del efecto de `Pulso · Escuchar el cuerpo`, de «Escuchar el cuerpo» a «Escuchando los cuerpos». Está declarado en los ajustes existentes de la tarea 3.61 y no cambia alcance, duración, concentración, objetivo, estados, actividades ni costes. La huella de esta versión se actualiza únicamente para registrar ese cambio de etiqueta. No se aceptaron diferencias adicionales: la comparación de todos los campos cubiertos por la huella encontró exactamente ese campo.
