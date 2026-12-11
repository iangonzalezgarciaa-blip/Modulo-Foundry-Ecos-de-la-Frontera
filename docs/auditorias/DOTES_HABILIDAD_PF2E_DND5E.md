# Auditoría de dotes de habilidad PF2e adaptadas a D&D 5e

Este documento registra adaptaciones concretas del catálogo de dotes de habilidad. Cada dote conserva su ID PF2e para que el importador no duplique documentos ni pierda compatibilidad con las hojas ya importadas.

## Medicina natural · Natural Medicine

- ID PF2e: `WC4xLBGmBsdOdHWu`.
- Requiere la dote y Naturaleza entrenada.
- Naturaleza puede sustituir Medicina solo en el procedimiento de tratamiento de heridas de campaña: botón «Curar» y tratamiento posterior al Descanso Largo en Santuario.
- El tratamiento usa el mismo motor `aplicarTratamiento`: Herida No Tratada, Malherido, Secuelas, intentos diarios, infección, interrupciones, progreso de días y consecuencias nocturnas no cambian.
- No reemplaza Medicina para estabilizar, diagnosticar ni para otras pruebas. Los beneficios de Médico del Verbe y rango de Pulso permanecen vinculados a Medicina, sin trasladarse a Naturaleza.
- Un kit sigue siendo necesario al usar Medicina sin competencia; Naturaleza entrenada por esta dote no exige kit.
- El +2 circunstancial silvestre es opcional y explícito en el diálogo del DM; no se presume por estar fuera del Santuario.

## Esquiva ágil · Nimble Dodge

- ID PF2e: `dNH8OHEvx3vI9NBQ`.
- Requiere la dote, no estar encumbrado, poder reaccionar y disponer de Reacción en el combate.
- Ante un ataque de una sola criatura con CA conocida y atacante visible, se pausa la tirada y se pregunta al dueño del objetivo.
- Si acepta, el GM valida dote, propietario, atacante y estado de reacción; el turno consume la Reacción mediante el registro `turnoDnD`. La actividad se reanuda con +2 a la CA de ese ataque concreto.
- Si rechaza/cierra, el ataque continúa sin +2 y sin gastar Reacción. La espera expira automáticamente y deja continuar el ataque sin bono.
- No se aplica a ataques multiobjetivo ni a ataques sin CA conocida: no se altera la resolución nativa ni se concede una defensa incorrecta.
- Sin Active Effect persistente ni modificación de CA permanente.

## Impresión de grupo · Group Impression

- ID PF2e: `KpFetnUqTiweypZk`.
- Requiere la dote y Persuasión entrenada (equivalente D&D de Diplomacy entrenada).
- Se enlaza con la acción existente «Influir» en `scripts/reglas-dnd.js`; no crea una segunda acción social ni altera sus reglas de actitud.
- Con la dote y varios PNJ seleccionados, el jugador puede aplicar una sola tirada de Persuasión al grupo conversado. La tirada se compara por separado con la CD de actitud de cada objetivo, y se informa éxito/fallo individual. El GM conserva los controles de actitud por cada token.
- La adaptación D&D usa un máximo de 10 objetivos con Persuasión entrenada y 20 con pericia (expertise). PF2e Remaster escala a 10/20/50/100 por sus cuatro rangos de competencia; D&D dispone de competencia y pericia como los dos rangos aplicables. Una selección que excede el máximo se rechaza completa: no se trunca silenciosamente.
- Impresión de grupo solo se aplica a Persuasión. Si se escoge Engaño, Intimidación, Interpretación o Trato con animales, se usa únicamente el primer objetivo y se conserva el flujo previo.

## Validación y límites

La CI automatiza las reglas puras, los límites y el empaquetado. Para Esquiva ágil todavía se necesita una prueba de mesa en Foundry con dos clientes conectados, pues la CI no puede simular la sincronización de sockets, la respuesta real de la ventana ni la reanudación visual de una actividad de ataque. Impresión de grupo aún requiere verificación funcional en un mundo de campaña con varios tokens NPC seleccionados.
