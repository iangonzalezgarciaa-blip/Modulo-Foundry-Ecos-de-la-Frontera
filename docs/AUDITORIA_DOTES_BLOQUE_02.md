# Auditoría de dotes del Verbe · Bloque 2 (11–20)

**Base:** rama de auditoría sobre el `main` posterior a PR #56.  
**Alcance:** Paso del Verbe I–III, Sentido/Sentir el Verbe, Sentir más lejos, Afinidad natural y Corazones de agua, fuego y rayo. No es una auditoría completa de las 510 dotes del catálogo.

## Criterio

Se comparó el texto del catálogo, requisito y coste con las rutas de ejecución que realmente existen en `scripts/verbe.js`. «Automática» significa que hay un Active Effect o una ruta de lógica que aplica el beneficio. Las condiciones que requieren percepción de escena o adjudicación se marcan manuales.

| # | Dote | Requisito / coste | Qué ejecuta el módulo | Resultado y corrección |
|---:|---|---|---|---|
| 11 | **Paso del Verbe** | Don innato · 0 Trazos | No hay detector de superficie, movimiento vertical, consumo mínimo ni soporte para caminar sobre agua. | **Manual.** El jugador avisa al DM cuando usa el paso por pared o agua quieta; la condición «al menos 1 de Verbe» y el límite de una vez por turno se controlan en mesa. |
| 12 | **Paso del Verbe II** | Nivel 3 · requiere Paso del Verbe · 2 Trazos | `efecto.ae` añade +3 m de velocidad de marcha a través de `asegurarAEDotes`. | **Parcialmente automático.** Se conserva el Active Effect de +3 m. No hay automatización de caminar por agua en movimiento, trepar paredes ni evitar caídas por recibir daño; esas condiciones siguen en mesa. Se corrigió la declaración de automatización para no prometerlas como automáticas. |
| 13 | **Paso del Verbe III** | Nivel 7 · requiere Paso del Verbe II · 3 Trazos | No hay Active Effect, salto calculado ni reacción automatizada para anular daño por caída. | **Manual.** El salto triple y la caída de menos de 18 m sin daño dependen de conservar al menos 1 Verbe y la reacción; el DM comprueba y resuelve ambos. |
| 14 | **Sentido del Verbe** | Don innato · 0 Trazos | No hay sondeo automático de criaturas tocadas ni detector radial de usos de Verbe a 1,5 m. | **Manual.** El contacto y la detección a 1,5 m se adjudican en mesa; no se revela automáticamente información a través de paredes/escenas. |
| 15 | **Sentir el Verbe** | Requiere Sentido del Verbe · 2 Trazos | No hay sensor de uso de Verbe dentro de 9 m. | **Manual.** El jugador informa al DM si percibe una activación dentro del radio indicado. |
| 16 | **Sentir más lejos** | Requiere Sentir el Verbe · 2 Trazos | No hay detector de uso de Verbe a 36 m. | **Manual.** Extiende el radio narrativo a 36 m; no revela tokens ni emite avisos automáticos. |
| 17 | **Afinidad natural** | Nivel 5 · 2 Trazos | La función `subirAfinidad` ya cobraba 2 Trazos y respetaba el nivel 5, pero remitía siempre al DM para pedir maestro. | <badge>Corregida</badge> La primera naturaleza puede subir de Despierta a Entrenada sin maestro si el personaje tiene la dote. El pago y la actualización de afinidad son automáticos para el propietario; la segunda naturaleza y el ascenso a Maestra siguen necesitando maestro/aprobación del DM. |
| 18 | **Corazón de agua** | Naturaleza Agua · 2 Trazos | El AE ya concedía 9 m de nado. La creación de efectos de técnica no duplicaba Empapado con esta dote. | <badge>Corregida</badge> Se conserva la velocidad de nado de 9 m y se duplica la duración del estado Empapado que aplican las técnicas del personaje. Respirar bajo el agua no se puede inferir del mapa ni de la escena y sigue siendo una adjudicación del DM. |
| 19 | **Corazón de fuego** | Naturaleza Fuego · nivel 9 · 2 Trazos | No había Active Effect, ajuste de daño ni integración con la resistencia del objetivo. | **Manual.** La dote ignora resistencia al fuego, no inmunidad; el DM debe aplicar la excepción al resolver el daño. Se corrigió la etiqueta «Automática» que describía una ruta inexistente. |
| 20 | **Corazón de rayo** | Naturaleza Rayo · 2 Trazos | El AE de `asegurarAEDotes` ya añade +2 a iniciativa. No hay ajuste de cobertura en las actividades de rayo. | **Parcialmente automático.** +2 iniciativa se aplica a la hoja. Ignorar media cobertura requiere adjudicación manual; no se altera la cobertura de tres cuartos ni total. La etiqueta quedó precisada. |

## Correcciones de implementación

### Afinidad natural
La ruta anterior enviaba siempre una solicitud al DM, contradiciendo la dote. Ahora se permite la subida sin maestro solo cuando concurren las cuatro condiciones:
1. El actor pertenece al usuario (la protección de edición se conserva en `serializarActor`).
2. La dote Afinidad natural está activa.
3. La afinidad es Despierta (la primera subida, no la Maestría).
4. El elemento coincide con la primera naturaleza del personaje.

Se conservan nivel 5, coste de 2 Trazos, registro de compra e historial. Las otras naturalezas y el ascenso posterior a Maestra siguen en el flujo de aprobación del DM.

### Corazón de agua
Al crear los efectos de una técnica, el módulo comprueba si el personaje tiene Corazón de agua activo. Cuando esa técnica aplica Empapado, la duración pasa de 60 a 120 segundos. No se duplican otros estados ni se apilan dos duplicaciones si también se cumple afinidad Entrenada. El Active Effect existente sigue aportando 9 m de velocidad de nado.

## Pruebas de regresión añadidas

- Afinidad natural: el propietario puede entrenar la primera naturaleza a nivel 5 sin maestro y pagando 2 Trazos.
- La dote no elimina el requisito de maestro para una segunda naturaleza ni para elevar una afinidad a Maestra.
- Corazón de agua: Empapado aumenta de 60 a 120 segundos en las técnicas del usuario y sigue concediendo la velocidad de nado existente.
- Paso del Verbe II y Corazón de rayo: los Active Effects existentes se siguen aplicando (+3 m marcha y +2 iniciativa).
- Tests de catálogo: las descripciones de automatización distinguen qué beneficio sí se ejecuta y qué parte sigue siendo manual.

## Pendiente de prueba visual en mundo Foundry

No ejecuté una sesión gráfica conectada a un mundo real; la validación de esta rama se realiza mediante tests, inspección de los datos y CI. Conviene probar dentro de Foundry:
- que la velocidad de nado se presenta en las unidades del mundo (metros o pies);
- que Empapado dura el doble cuando se confirma la tarjeta de una técnica con Midi-QOL y que el efecto no se duplica dos veces;
- que el jugador propietario puede elevar la afinidad inicial sin maestro, mientras el DM conserva el control de las demás subidas;
- que los tres beneficios de percepción/movimiento manuales se adjudican sin conceder automatizaciones falsas.

No se cambiaron los requisitos, niveles o costes de las dotes salvo aplicar la excepción que ya describía Afinidad natural.
