# Auditoría de curación y heridas (3.6, tarea 2.6a)

Qué hay, cómo se enlaza y qué faltaba. Fuentes: `scripts/main.js` (heridas de la casa, botón Curar, magia que cura), `scripts/verbe-medicina.js` (puente con las técnicas), `scripts/rest-core.js` (descansos) y el diario «Reglas de la casa», página «1 · Santuarios, descanso y heridas».

## Cómo funciona

| Pieza | Qué hace |
|---|---|
| Herida No Tratada (HNT, niveles 1–6) | Se gana al volver de 0 PG. Cada nivel se cierra con **3 días tratados** (un tratamiento con éxito por día). Si ese día hubo combate, viaje forzado o trabajo pesado, el día no avanza. Mientras haya HNT, el Agotamiento no baja. |
| Malherido | Tope de curación (los PG no suben del tope). Tratado: sube hasta el 75 %. Se va tras 3 Descansos Largos. |
| Botón «Curar» | Prueba de Medicina contra CD 10 + nivel de HNT, una vez por día y herido. A uno mismo, con desventaja. Kit de sanador obligatorio sin competencia. 1 natural: la herida se infecta. |
| Noche sin tratar | Salvación de Constitución: si falla, +1 Agotamiento. En Santuario, −2 a la CD. |
| Magia que cura heridas | Restauración menor, Sanar, Sanación en masa, Imposición de manos, Keoghtom y las técnicas de Pulso enlazadas: antes cerraban **un nivel de HNT al instante** y trataban Malherido. |
| Palma que cierra (Pulso) | Cuenta como el tratamiento mágico del día (CD automática) y trata Malherido. |
| Dotes de medicina | Médico del Verbe: +2 a Medicina y, según su texto, ventaja con el botón Curar. Médico de oficio: +1 dado a las curas de Pulso y −1 Verbe en Sacar el veneno y Restaurar. Cirujano del Verbe: cirugía en 10 minutos y 1 punto de Secuela por Descanso Largo (resolución de mesa). Disciplina de Pulso: +1 a Medicina. |

## Huecos encontrados

1. **La ventaja de «Médico del Verbe» no se aplicaba**: el texto la promete en el botón Curar, pero la tirada no la pedía. Corregido.
2. **El rango en Pulso no pesaba en Medicina.** Un Maestro de Pulso trataba igual que un novato con la misma Sabiduría. Ahora suma +1 por rango desde Experto (Experto +1, Maestro +2, Legendario +3, Mítico +4).
3. **Medicina valía poco frente a la magia:** un conjuro de nivel bajo borraba un nivel de HNT entero, el trabajo de tres días de un médico. Ahora una cura excelente (5 o más sobre la CD) cuenta dos días, y la magia cuenta como el tratamiento del día con dos días (ajuste «Heridas graves piden reposo»).
4. **Las heridas graves no pedían reposo con magia:** cerrar un nivel con magia ignoraba el combate o el viaje de ese día. Ahora la magia respeta la misma condición que el médico: si ese día hubo combate, viaje forzado o trabajo pesado, no avanza.
5. **Cirujano del Verbe** y la devolución de Secuela siguen siendo de mesa (sin botón propio). Pendiente si el autor lo quiere automatizar.
6. **Médico de oficio** se aplica en el coste y los dados de las técnicas de Pulso, pero no toca el tratamiento de heridas. Es lo que dice su texto: no es un hueco.

## Lo que cambia en 3.6 (tarea 2.6b)

- Botón Curar: el Verbe médico pesa (+rango de Pulso, ventaja de Médico del Verbe; a uno mismo, la ventaja anula la desventaja).
- Superar la CD por 5 o más: dos días de tratamiento.
- Magia curativa con el ajuste «Heridas graves piden reposo» (encendido por defecto): cuenta como el tratamiento del día y avanza dos días, sin borrar un nivel de golpe. Apagado vuelve a lo de antes.

## Compatibilidad con Medicina natural (PF2e)
## Medicina de batalla (Battle Medicine · PF2e)

La dote fuente **Battle Medicine** (ID `wYerMk6F1RZb0Fwt`) no equivale a la dote Healer de D&D. El conversor ya no la descarta como sinónimo: el importador la reconoce y la hoja muestra una acción propia de Ecos.

- Requiere la dote, Medicina entrenada y un kit de sanador con una carga.
- Se usa durante el turno del sanador, consume su Acción y exige un aliado no hostil a 5 pies o menos.
- Prueba Medicina contra CD 10 + nivel del paciente. En éxito cura 1d8 + modificador de Sabiduría; con 20 natural o al superar la CD por 5 cura 2d8 + Sabiduría. Un fallo natural 1 o una prueba inferior a la CD no cura.
- Cada intento consume una carga del kit y deja al paciente inmune a Medicina de batalla de ese sanador durante 24 horas de tiempo de juego, incluso si falla.
- Es una cura de emergencia de PG, no un tratamiento diario. No marca `cura`, no avanza Herida No Tratada, no trata Malherido ni recupera Secuelas. La curación sigue pasando por la API normal de D&D y respeta el tope de PG efectivo de la campaña.

La fórmula de dados es una adaptación de Ecos para D&D; no pretende reproducir literalmente los grados de competencia ni las cantidades de curación de PF2e. El alcance, consumo, Acción y bloqueo por paciente sí tienen validación propia en el servidor DM.

## Revisión de Empatía vegetal (Plant Empathy · PF2e)

**Empatía vegetal** (ID `ahyQpMVDIqhvXkQ4`) es una dote de clase de **Druida, nivel 1**, no una dote de ascendencia Firbolg. El runtime reconoce su ID y añade una nota contextual a las pruebas de Persuasión dirigidas a actores cuyo tipo de criatura esté declarado como planta u hongo. No concede competencia ni un bono numérico, no funciona contra humanoides que solo tengan aspecto vegetal y no garantiza que el objetivo coopere. La dote sigue siendo elegible por su categoría de clase de druida.


La dote PF2e **Natural Medicine** (ID `WC4xLBGmBsdOdHWu`) permite usar Naturaleza en vez de Medicina para tratar heridas; exige Naturaleza entrenada. En Ecos se integra con el procedimiento de heridas existente:

- Se ofrece como habilidad alternativa en el botón «Curar» y en el tratamiento que se abre después del Descanso Largo en Santuario.
- El resultado entra en el mismo `aplicarTratamiento`: HNT, Malherido, Secuelas, límite de un intento diario, infección con 1 natural, interrupciones por combate/viaje/trabajo pesado, avance de dos días por cura excelente y salvación nocturna no cambian.
- Naturaleza no sustituye Medicina para estabilizar, diagnosticar ni para ninguna otra tirada. Tampoco modifica requisitos de otras dotes.
- La dote exige Naturaleza entrenada; si no la tiene, el selector no la ofrece. Si el actor también tiene Medicina, puede escoger cualquiera.
- El posible +2 circunstancial de PF2e en entorno silvestre se deja como casilla explícita a criterio del DM; no se deduce que todo lugar fuera del Santuario sea silvestre.
- El bono y la ventaja propios de Médico del Verbe se mantienen ligados a Medicina; no se trasladan a Naturaleza. Un kit sigue siendo necesario para usar Medicina sin competencia, pero no para quien usa Naturaleza entrenada mediante la dote.

## Esquiva ágil (Nimble Dodge)

La dote de pícaro PF2e (ID `dNH8OHEvx3vI9NBQ`) se integra al hook de ataque dnd5e:

- Cuando un ataque de una sola víctima con CA conocida apunta al poseedor, el defensor ve al atacante y conserva su Reacción, aparece una pregunta para gastar la Reacción.
- Al aceptar, el módulo consume la Reacción del combatiente mediante el mismo registro `turnoDnD` y reanuda la actividad con +2 CA para ese ataque. No deja un Active Effect ni sube la CA permanente.
- Al rechazar o cerrar, el ataque se reanuda sin bonificador y sin consumir Reacción.
- Se comprueban la dote, la carga, la visibilidad del atacante, los estados que impiden reaccionar, los PG y la Reacción de la ronda.
- La primera adaptación se limita intencionadamente a ataques de un solo objetivo con CA disponible; ataques multiobjetivo o sin CA conocida siguen su flujo normal y no muestran el prompt.

La CI de la rama valida las reglas puras y los requisitos; todavía falta una prueba de mesa en Foundry con dos clientes conectados para comprobar el intercambio de socket, el consumo sincronizado de Reacción y la reanudación de la actividad.


## Recuperación robusta y enfermedades (actualización 11-12-2026)

La adaptación añade «Tratar veneno» para venenos por etapas. Recuperación robusta requiere Pericia en Medicina en quien posee la dote: tanto si la tiene quien trata como si la tiene el paciente, el éxito del tratamiento concede +4 a la siguiente salvación contra ese veneno y un éxito en esa salvación cuenta como éxito crítico; un fallo crítico del tratamiento resta 2. La bonificación queda en el efecto de veneno y se consume en la siguiente salvación; el tratamiento no elimina etapas ni sustituye la tirada.

**Tratamiento de enfermedad no está automatizado todavía.** Ecos no dispone de un subsistema de enfermedades equivalente al de venenos por etapas. Por eso Recuperación robusta queda marcada como adaptación parcial y no se presenta como completamente funcional para enfermedades.
