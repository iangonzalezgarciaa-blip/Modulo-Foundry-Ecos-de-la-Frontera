# Propuesta FUT-V2–V4 · Recuperación primitiva de Verbe y su entrenamiento

**Estado:** propuesta para aprobación del autor. No activa reglas ni altera el catálogo.  
**Principio rector:** recuperar Verbe debe exigir tiempo consciente de la jornada, y no crear una segunda vía para recuperar más recursos que el presupuesto actual permite.

## 1. Lo que ya existe y no debe romperse

La recuperación larga actual usa la fórmula de `recuperacionLargaVerbe(actor)`: 15 % de la reserva máxima más Constitución por tramos de dos niveles, con los modificadores de dotes y herencia que ya existen.

Respiro, Aliento del Verbe y la recuperación a la intemperie comparten `recCortos`, calculado por `presupuestoBreveVerbe`. El tope por defecto es la mitad de una recuperación larga, redondeada hacia abajo y nunca igual al total de una larga; **Sueño reparador** lo sube a dos tercios. Un Descanso Largo reinicia el contador.

La aplicación de una cantidad a la reserva usa `recuperarReserva`: cada punto de deuda consume dos puntos de recuperación; un punto impar permanece en `recResto` para la siguiente recuperación. Esta regla debe seguir centralizada, sin hacer sumas directas a `estado.valor`.

## 2. Regla base propuesta (sin dotes)

**Actividad: Respiración primitiva.** El personaje se queda quieto, consciente y sin realizar otra tarea importante; concentra su Verbe y regula la respiración. No es descanso, no recupera PG, Dados de Golpe, acciones, usos diarios ni otros recursos.

| Situación | Bloque ininterrumpido | Recuperación solicitada |
|---|---:|---:|
| Dentro de un Santuario | 8 horas | 1 punto del presupuesto breve |
| A la intemperie | 16 horas | 1 punto del presupuesto breve |

El punto solicitado no se añade automáticamente a la barra. Se procesa como una recuperación breve: entra en `recCortos`, respeta el límite común y pasa por `recuperarReserva`. Por tanto, si hay deuda, puede reducirla en vez de aumentar el valor visible; si queda un crédito impar, se conserva en `recResto`.

**No empieza** si el personaje está a reserva máxima, no tiene el Verbe despierto, está incapacitado, ya está en combate o no queda al menos un punto en el presupuesto breve compartido. Esta última condición preserva el diseño actual incluso en niveles donde el límite calculado sea cero: en esos casos la actividad no concede recuperación hasta que exista presupuesto disponible. No se debe inventar un mínimo nuevo para saltarse ese tope.

No hay un límite diario independiente: el límite real es el presupuesto breve que ya comparten Respiro, Aliento e intemperie. Al agotarse, no se puede iniciar otra sesión útil hasta que un Descanso Largo reinicie ese presupuesto. El botón debe mostrar cuánto queda antes de confirmar.

## 3. Interrupciones, tiempo y agotamiento

La sesión se considera interrumpida si el personaje recibe daño, queda incapacitado, es desplazado por la fuerza, entra en combate, inicia otra actividad exigente o el jugador/DM cancela el ejercicio. Una sesión interrumpida:
- no concede el punto de recuperación;
- no devuelve el tiempo que ya transcurrió;
- registra «interrumpida» y el motivo disponible;
- requiere comenzar de nuevo el bloque completo para recibir el punto.

El tiempo se avanza con el reloj de mundo de Foundry (`game.time.advance`), no con un contador local ni con una fecha escrita a mano. Al completarse, el recibo registra horas consumidas, lugar (Santuario/intemperie), presupuesto antes/después, Verbe antes/después, deuda o crédito impar aplicado y motivo.

La actividad **no causa Agotamiento por sí sola** dentro de un Santuario. A la intemperie no elimina ni sustituye los riesgos normales de exposición, clima, hambre, heridas o falta de sueño; se aplican las reglas de campaña que correspondan. La actividad no cuenta como Descanso Largo ni evita una tirada de Agotamiento que otras reglas ya exijan.

El personaje no puede usar esta actividad durante un viaje en marcha, un combate o mientras realiza un encargo/trabajo simultáneo. El DM puede interrumpirla por un suceso de escena. En caso de interrupción, el tiempo ya pasado sigue transcurriendo en el mundo.

## 4. Lectura de balance y casos límite

La actividad base transforma tiempo de campaña en una cantidad modesta de presupuesto, no en una reserva adicional. Como máximo consume el remanente de `presupuestoBreveVerbe`; por diseño no supera la mitad de la recuperación larga (o los dos tercios que ya permite Sueño reparador).

Casos que la implementación debe cubrir:
- **Reserva llena:** no se inicia y no consume tiempo.
- **Presupuesto breve agotado:** no se inicia y no consume tiempo.
- **Deuda de Verbe:** se aplica la conversión 2:1 actual; el mensaje distingue reducción de deuda, cambio de valor y `recResto`.
- **Crédito impar:** no se pierde al aplicar la sesión.
- **Personaje de nivel bajo:** si `presupuestoBreveVerbe` devuelve cero, no obtiene un punto gratuito. El autor debe aprobar cualquier excepción antes de alterar la fórmula.
- **Santuario/intemperie:** el tiempo es distinto, pero el punto solicitado y el límite compartido son iguales.
- **Descanso Largo posterior:** reinicia el presupuesto breve según la implementación existente; la sesión no lo reinicia ni recupera usos diarios.

## 5. Progresión propuesta de dotes (FUT-V3)

Las dotes mejoran **solo el tiempo**, no la cantidad de recuperación ni el tope compartido. Se aplica únicamente el tramo más alto que el personaje tenga; no se suman reducciones. Los nombres, costes y requisitos son borrador:

| Dote propuesta | Nivel mínimo | Hueco candidato | Trazos | Requisito propuesto | Santuario / intemperie |
|---|---:|---|---:|---|---:|
| Respiración acompasada | 3 | General (nivel 3) | 2 | Sentido del Verbe | 6 h / 12 h |
| Pulso profundo | 7 | Habilidad (nivel 7) | 3 | Respiración acompasada y competencia en Medicina | 4 h / 8 h |
| Fuente interior | 15 | Habilidad (nivel 15) | 4 | Pulso profundo y Constitución 15 | 2 h / 4 h |

Los huecos candidatos corresponden a los espacios existentes de `HUECOS_DOTE`: nivel 3 general, nivel 7 habilidad y nivel 15 habilidad. No se crean huecos nuevos ni se desplazan las dotes generales. Las dotes no se entregan automáticamente al alcanzar esos niveles: deben aparecer como opciones elegibles, pagarse con Trazos y completarse con el entrenamiento ordinario. El nivel mínimo, el tipo de hueco y el requisito de competencia en Medicina deben contrastarse con las reglas del mundo antes de publicar el catálogo.

La reducción de tiempo no puede reducirse por debajo de 2 h en Santuario/4 h a la intemperie. Los tres rangos conservan 1 punto solicitado por sesión y el mismo presupuesto común, de modo que las dotes no aumentan la cantidad recuperable.

## 6. Integración técnica prevista (solo después de aprobación)

1. Añadir una función pura que calcule duración, presupuesto disponible y cantidad solicitada según actor, ubicación y dotes.
2. Añadir el inicio/confirmación de sesión fuera de combate. Guardar un estado persistente con inicio, hora final, duración, ubicación y estado; bloquear una segunda sesión simultánea.
3. Vigilar interrupciones relevantes (daño, incapacitación, movimiento forzado, combate y cancelación). Una interrupción cancela la sesión y no entrega recuperación.
4. Al concluir, volver a leer el estado actual del actor, recalcular el presupuesto y aplicar el punto mediante `recuperacionBreve`/ `recuperarReserva` en una operación serializada. No confiar en el valor visto al iniciar.
5. Guardar historial/recibo incluso si el resultado inmediato es solo reducir deuda o conservar crédito impar.
6. Avanzar el reloj mundial con `game.time.advance`, para que se ejecuten los eventos de día, relojes de facción y sucesos de calendario ya integrados.
7. Añadir pruebas puras para niveles 1, 5, 11, 16 y 20; Constitución negativa/0/positiva; Santuario/intemperie; reserva llena; presupuesto agotado; deuda y crédito impar; sesiones interrumpidas; concurrencia y feats con/sin.

## 7. Decisiones pendientes del autor

La recomendación de esta propuesta es **8 h/16 h por un punto solicitado**, con mejoras de tiempo 6/12, 4/8 y 2/4; coste de oportunidad alto, efecto pequeño y tope compartido inalterado.

Antes de programar hay que aprobar o modificar:
- la duración base 8 h en Santuario y 16 h a la intemperie;
- el punto por sesión y su consumo del presupuesto breve compartido;
- la cancelación sin reembolso del tiempo ya transcurrido;
- que la actividad no añada Agotamiento por sí misma y deje vigentes los riesgos normales de intemperie;
- las tres dotes candidatas, sus costes y los huecos de nivel 3/7/15.

**No implementado:** no se ha añadido botón, acción, recuperación ni dote. FUT-V2, FUT-V3 y FUT-V4 permanecen pendientes hasta la aprobación del autor. La validación real del flujo en Foundry corresponderá al autor.
