# Auditoría de legados de sangre · 3.90

## Alcance y regla de diseño

El catálogo de legados de `tools/nimerios/legados.mjs` contiene **21 árboles**. Cada uno reúne una Marca, tres ramas de tres escalones (Débil, Media y Plena) y un Destino. La expansión asigna la Marca a sangre Rastro o superior; los escalones de rama se abren a nivel 3, 7 y 13, con costes de 2, 3 y 4 Trazos; el Destino exige nivel 17, sangre Plena y el tercer escalón de una rama, y cuesta 6 Trazos. La progresión está definida en `tools/expand-legados.mjs`.

La regla aprobada para esta revisión es que un don hereditario debe ser **una ventaja excepcional frente a una técnica corriente de acceso comparable**, no necesariamente más daño. Puede superar los límites normales mediante una facultad pasiva única, una defensa extraordinaria, información que ninguna técnica ordinaria ofrece, una modificación permanente de otra rama o un efecto de campaña. La contrapartida debe estar escrita y ser real: frecuencia, requisito de sangre, acción, concentración, exposición, Agotamiento o consecuencia narrativa. No debe depender de que el DM improvise un coste después de activarlo.

Un don hereditario no se convierte automáticamente en una técnica de Verbe. Sus efectos de legado siguen concediéndose y resolviéndose mediante la progresión de sangre y la autorización del DM. Esta auditoría no inventa nuevos dioses, linajes ni revelaciones.

## Revisión de identidad y potencia

| Legado | Facultad distintiva que ya lo separa de una técnica común | Punto que todavía necesita precisión |
|---|---|---|
| Sangre Antigua · Maethra | Sobrevivir a caer a 0 PG, adoptar formas bestiales conservando el Verbe y entrar en el sueño de otra criatura | Definir cuándo se dispara cada protección, si exige reacción y qué ocurre ante daño masivo o una criatura que no sueña |
| Ojo de vidrio · Ikkra | Ver lo invisible y a través de piedra, conservarse ante un golpe mortal y mantener dos enjambres | Definir qué cuenta como piedra, cómo se detecta una criatura oculta y el máximo real de enjambres simultáneos |
| Sangre de marea · Thalos | Convertirse en agua, sostener dos Concentraciones y afectar a un grupo entero con la marea | Fijar acción, área exacta, salvación, duración y compatibilidad con otras fuentes de Concentración |
| Sangre de brasa · Ignis | Ignorar resistencias al fuego, proteger a aliados y detonar material preparado | «Mano de fragua» ofrece dos resultados distintos; debe fijar qué elige el usuario, duración y cómo se resuelve el metal |
| Sangre que presiente · Orun | Actuar sin línea de visión, teletransportarse, repetir resultados y revertir el último asalto | El retroceso temporal requiere un coste de historia decidido antes de usarlo; definir qué estados, recursos y decisiones se revierten |
| Sangre de aurora · Nerys | Congelar un área, levantar un glaciar y castigar la ruptura de un juramento | Precisar alcance de «quien rompe una promesa», cómo se prueba la ruptura y qué defensas normales todavía pueden aplicarse |
| Sangre de vendaval · Ashka | Comunicación a distancia, percepción a través de aves, vuelo y tormenta persistente | Definir si el vuelo es permanente, cómo se mantiene el vínculo con el ave y qué información transmite el viento |
| Sangre de hueso · Varro | Armadura natural, resistencia física, control de metal y reducción del coste de Sello | «Arrancar el metal de una armadura» necesita una prueba, tiempo, efecto sobre el portador y límite por tamaño |
| Sangre del alba · Vhaeros | Resistencia a todo daño durante un asalto, forma de dragón y presión que causa Agotamiento | Especificar si la resistencia incluye daño verdadero, cómo se resuelve la forma y qué criaturas pueden sufrir el Agotamiento |
| Ojo que registra · Aster | Copiar técnicas vistas, conservar varias copias y materializar una página | La copia debe conservar los requisitos, costes, restricciones de sangre, usos altos y consecuencias del original |
| Ojo que arropa · Nocta | Invisibilidad en oscuridad, sueño inducido y dar cuerpo a una criatura soñada | Definir qué rompe invisibilidad, límites de PG/VD, órdenes, duración y si el sueño exige Concentración |
| Sangre de muralla · Bastio | Impedir desplazamiento y derribo, resistir el primer golpe de aliados y mantenerse en pie a 0 PG | Definir si «terreno imposible» detiene también vuelo, teletransporte o criaturas enormes; fijar el disparador de protección |
| Sangre de savia · Verde | Convertirse en árbol inmune a armas, crecer un bosque y evitar morir mientras conserve recuerdo | Precisar qué daños afectan al árbol, cuánto tarda en crecer el bosque y qué significa exactamente «no morir del todo» |
| Sangre de hogar · Cendra | Crear Santuario tras dormir, transformarse en humo y crecer hasta una forma gigantesca | Establecer qué cuenta como dormir en un lugar, qué detecta el humo y los límites de tamaño, carga y duración de la forma |
| Ojo de aguja · Ennia | Resucitar a alguien muerto hace menos de un minuto, tratar heridas y ver puntos débiles | La resurrección debe especificar qué muertes admite, coste, estado al volver y frecuencia de uso |
| Ojo de la balanza · Moneta | Repartir daño, impedir ataques de un deudor y cambiar un recurso por otro | Definir quién confirma el valor equivalente y cómo se evita convertir una deuda narrativa en control permanente |
| Sangre de despedida · Ahnkree | Cambiar el cuerpo, regresar a un lugar anterior y devolver a alguien a donde estaba un día atrás | Determinar qué se revierte del equipo, memoria, daño, tiempo transcurrido y efectos sobre terceros |
| Sangre de despedida · Gracefeel | Viajar por el camino de los muertos, hablar con difuntos y dar un turno final a quien está a 0 PG | Definir qué ocurre si el muerto no puede hablar, qué significa «donde murió alguien» y los límites del turno extra |
| Sangre de rastro · Cazador | Ocultar el rostro, tomar el de una víctima y debilitar criaturas de VD elevado | Aclarar duración del rostro robado, qué recuerdos reproduce y cómo se aplica Brecha contra una criatura de VD 10 o más |
| Sangre de nudo · Seyra | Traer a un aliado desde cualquier lugar, sostener a dos personas en una caída y compartir destinos | Establecer si traer al aliado exige consentimiento, qué ocurre en espacios sin salida y cómo se comparte el daño |
| Sangre de umbral firme · Dhoren | Sellar puertas, consagrar Santuarios y abrir un paso a un refugio de las Luces | Definir qué cierres pueden sellarse, qué fuerza rompe el sello y quién puede atravesar la puerta de refugio |

La tabla identifica facultades existentes; no afirma que cada una esté automatizada en Foundry. Muchas siguen siendo beneficios de mesa confirmados por el DM.

## Excepción hereditaria implementada en esta revisión

**Dos océanos · Thalos, rama Marea, escalón Plena (`legado-thalos-1-3`).** El legado autoriza mantener una segunda Concentración aunque su grado supere el máximo ordinario que permite Dos hilos. Para activar esta excepción, el personaje debe tener exactamente una Concentración previa activa y esa técnica previa y la nueva deben ser de Agua. No permite una tercera Concentración y no se aplica a técnicas de otras naturalezas. La regla está integrada en `scripts/verbe-progression.js` y en el consumo nativo de `scripts/verbe.js`; las pruebas de progresión verifican tanto las condiciones positivas como las negativas.

Esta es una mejora de sangre más allá de una técnica ordinaria: rompe de forma selectiva un límite general del sistema, pero restringe esa excepción a la especialidad hereditaria de Thalos. Se mantiene separada de la dote general Dos hilos.

## Criterio de superioridad hereditaria

1. **Marca:** identidad de nacimiento, percepción, resistencia o acceso único. No tiene que ganar un combate por sí sola.
2. **Débil:** debe ofrecer una ventaja concreta superior a una técnica de grado bajo dentro de su especialidad. Una pasiva permanente puede equivaler a una técnica porque no consume Verbe ni acción cada vez.
3. **Media:** debe cambiar una escena o combate de forma visible. Las facultades de control, defensa o movilidad deben tener objetivo, alcance, acción, duración y resistencia claramente definidos.
4. **Plena:** puede romper una regla corriente del Verbe —por ejemplo, mantener dos Concentraciones o alterar una resolución temporal—, pero debe tener un límite fuerte y explícito.
5. **Destino:** es excepcional y ligado a la historia. Su poder no debe confundirse con una técnica de compra ordinaria ni concederse automáticamente por alcanzar nivel 17.

No se añadirá daño a todos los legados para hacerlos «más fuertes». Eso borraría su identidad: una herencia de información, protección, medicina, viaje o materia debe superar a una técnica común en su propio ámbito.

## Excepción Imparable del choque · 3.90

Tres técnicas del catálogo reciben una excepción estrecha:

- **Puño de la montaña** (`forma-tierra-puno-montana`).
- **Puerta que colapsa** (`umbral-puerta-colapso`).
- **Latido de la sangre** (`sangre-latido-antiguo`), técnica que exige una herencia.

No pueden interceptarse con una contratécnica ni elegirse como contratécnica. Al liberarlas, el usuario sufre **1 nivel obligatorio de Agotamiento**, sin salvación, resistencia, reducción ni transferencia. Si pagar el precio superaría el máximo de Agotamiento, la activación se bloquea antes de usar la técnica.

«Imparable» se refiere al **choque de técnicas**: no elimina la Sustitución ni otras defensas previas, no ignora una salvación, la cobertura, la inmunidad o una condición que impida actuar. El perjuicio no puede evitarse una vez liberada la técnica. Así la excepción tiene un precio cierto sin convertirla en un impacto automático contra cualquier objetivo.

## Estado de esta pasada

Esta pasada implementa el mecanismo Imparable y su precio para las tres técnicas indicadas, y establece la matriz de revisión de los 21 legados. **No se declara terminada la reescritura mecánica de los 231 beneficios hereditarios**: los efectos ambiguos de la tabla requieren una pasada específica, conservando su identidad y sin inventar canon. Las comprobaciones de código no sustituyen la verificación de los efectos dentro de la mesa real.


## Corrección de sincronización del índice de legados

La pasada 3.90 dejó correctamente registrados los 21 árboles (231 dones), pero el índice derivado `docs/DOTES_Y_OBTENCION.json` conservaba los requisitos anteriores de los 231 registros: no mostraba la sangre admitida, la fuerza mínima ni la concesión del DM. La sincronización final de `ajustes-374` ahora copia nombre, coste, requisitos y clasificación de uso desde el catálogo ya expandido y falla si falta una dote hereditaria en el índice.

La cobertura mecánica sigue siendo deliberadamente honesta: **227 dones son Texto/mesa, tres tienen lógica propia verificada por pruebas (`Marea que sube`, `Dos océanos` y `Presión`) y uno (`Cuerpo de agua`) tiene actividad propia**. El cambio no los convierte en automáticos; evita que el índice oculte sus requisitos reales o sugiera una automatización no existente. Se añade una prueba que compara cada uno de los 231 registros de consulta con su fuente en `data/verbe.txt`.
