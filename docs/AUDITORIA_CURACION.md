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
## Primeros auxilios tácticos · regla D&D 5e activa (v3.92.27)

La adaptación anterior de **Battle Medicine** PF2e con 1d8 + Sabiduría, grados de éxito y recuperación a las 24 horas quedó sustituida por la dote original de D&D 5e **Primeros auxilios tácticos**. El ID PF2e `wYerMk6F1RZb0Fwt` se conserva únicamente para reconocer fichas importadas; sus valores de curación y frecuencia no son la regla activa de Ecos.

- Requiere la dote, competencia en Medicina y un kit de sanador con al menos una carga.
- Durante el turno del sanador, consume su Acción y atiende a un aliado no hostil a 5 pies o menos. La prueba de Sabiduría (Medicina) tiene CD fija 12.
- Con éxito cura `1d6 + bonificador de competencia` PG. Con fallo no cura. No hay éxito crítico automático por 20 natural ni por superar la CD por 5: se usa la resolución binaria normal de D&D.
- La Acción y una carga del kit se consumen tanto si tiene éxito como si falla.
- El bloqueo se guarda en la ficha del paciente: ese paciente no puede beneficiarse de nuevo hasta completar un Descanso Largo. No es un bloqueo de 24 horas ni depende de que lo atienda el mismo sanador.
- Es una cura de emergencia de PG. No marca `cura`, no avanza Herida No Tratada, no trata Malherido ni recupera Secuelas. La curación pasa por la API normal de D&D y respeta el tope de PG efectivo de la campaña.

El adaptador de dotes PF2e debe mostrar esta regla D&D como la regla de Ecos y señalar expresamente que sustituye el efecto fuente; no debe volver a presentar la fórmula antigua como si siguiera activa.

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


## Resistencia antitóxica y enfermedades (actualización de etapa 3 · 11-12-2026)

La adaptación anterior llamada **Recuperación robusta** ha sido sustituida por dos feats originales D&D 5e:

- **Protocolo antitóxico**: exige Constitución 13, competencia en Medicina y un kit de sanador con una carga. Después de una prueba de Sabiduría (Medicina) contra la CD del veneno, si el sanador tiene éxito, el objetivo suma el bonificador de competencia del sanador a su siguiente salvación de Constitución contra ese veneno.
- **Resistencia antitóxica**: exige Constitución 13, Pericia en Medicina y Protocolo antitóxico. Si la posee el sanador o el paciente, añade +2 a la misma salvación después de un tratamiento exitoso.

El motor de tratamiento utiliza éxito/fallo binario de D&D: igualar o superar la CD concede el efecto; no alcanzarla no concede bono ni penalización. No aplica éxitos críticos, fallos críticos, regla de ±10 ni penalización por un 1 natural. La carga del kit se consume tanto si el tratamiento tiene éxito como si falla.

El tratamiento no elimina el veneno ni modifica sus etapas. El motor de progresión por etapas y resultados ampliados sigue siendo una **regla casera de campaña** que se debe auditar por separado; no se presenta como regla básica de D&D 5e.

**Tratamiento de enfermedades no está automatizado.** Ecos no dispone de un subsistema de enfermedades equivalente al de venenos por etapas. Las dos dotes nuevas se limitan expresamente a venenos y no se anuncian como protección o cura de enfermedades.
