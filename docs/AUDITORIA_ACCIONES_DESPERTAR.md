# Auditoría FUT-V1 · Acciones y dones al Despertar el Verbe

**Estado:** auditoría de código y propuesta; no cambia reglas de juego.  
**Alcance:** `scripts/verbe.js`, `scripts/verbe-progression.js`, `scripts/verbe-entreno.js`, `scripts/turno-tracker.js`, `scripts/accion-estandar.js`, `scripts/verbe-ui.js`, `scripts/verbe-ayuda.js`, `scripts/verbe-334.js` y generadores de catálogo.

## 1. Hallazgo principal

Despertar el Verbe **no concede una Acción de D&D adicional ni una acción de combate universal nueva**. Las acciones normales siguen siendo las del sistema D&D5e y las que el personaje ya obtiene por clase, rasgos, equipo y conjuros.

El despertar instala una economía de uso propia del Verbe, añade el rasgo explicativo **El Verbe** y entrega cinco dones innatos universales: **Sentido del Verbe**, **Cuerpo despierto**, **Aliento del Verbe**, **Paso del Verbe** y **Moneda al Verbe**. Los cuatro primeros ya están en la lista base `D.innatos`; la expansión 3.34 añade Moneda al Verbe. Los cinco cuestan 0 Trazos y se clasifican como Don. El linaje y su fuerza pueden añadir pasivos específicos aparte de esos dones comunes.

## 2. Qué recibe el personaje al despertar

En `despertar(actor, opciones)`, el módulo:
- marca `despierto: true` y guarda característica, naturaleza(s), etapa, familia/tradición, linaje y fuerza elegidos;
- abre rango 1 en la rama principal si el DM la seleccionó;
- inicializa las dotes con `D.innatos`;
- inicializa la reserva en cero y tira los dados que falten según nivel; solo queda llena si el DM marca expresamente `lleno`;
- crea o actualiza **El Verbe**, el rasgo de hoja que explica la reserva, su recuperación y dónde consultar técnicas y panel.

La lista base `D.innatos` contiene `innato-sentido`, `innato-cuerpo`, `innato-aliento` e `innato-paso`; `tools/expand-334.mjs` añade `moneda-al-verbe`. `asegurarRasgos` concede todos los IDs de esa lista sin coste y también los repone a personajes de versiones anteriores que ya habían despertado.

| Don innato | Integración visible en la cobertura | Qué debe entenderse |
|---|---|---|
| Sentido del Verbe | Texto/mesa | Es un don de base; la dote posterior **Sentir el Verbe** lo exige como requisito y se compra aparte. |
| Cuerpo despierto | `sobreCD` | Su efecto modifica el umbral/CD del sobreesfuerzo según el catálogo. Cuerpo despierto II y III son mejoras entrenables de nivel 3 y 7. |
| Aliento del Verbe | `aliento` | Hook de recuperación al gastar realmente un Dado de Golpe; comparte el presupuesto breve. Los niveles II/III son mejoras, no dones automáticos. |
| Paso del Verbe | Texto/mesa | Don de base; las versiones II/III son mejoras entrenables. Su efecto de partida se explica en la dote y se resuelve en mesa. |
| Moneda al Verbe | Botón de recurso | Rompe una Moneda Antigua para recuperar Verbe (2 × competencia; 3 × con Mano para las monedas). En combate consume una Acción Verbe; fuera de combate no. |

Los cinco cuestan 0 Trazos y se clasifican como Don. **Moneda al Verbe** no crea una Acción de D&D ni una actividad de ataque gratuita; consume el recurso separado de acción Verbe cuando se usa en combate.

## 3. Linaje, familia y dones: no confundir con acciones universales

Si el personaje despierta con linaje y fuerza activos, `asegurarRasgos` aplica el pasivo descrito en `her.rasgo` (por ejemplo, resistencias o bonos de habilidad/velocidad) como efecto del actor. Para los linajes primigenios, `donDivino` también calcula sus beneficios pasivos de reserva y CA según linaje, fuerza y nivel.

Esos beneficios dependen del linaje y no se conceden a todos. Las dotes de los árboles de legado se conceden por el DM y se confirman por separado; no se añaden en bloque como dotes universales del despertar.

**Punto que necesita confirmación:** existe `ponerDespertar(actor)`, que aplica durante un minuto el efecto temporal `Despertar del linaje` (CA, vuelo/nado o resistencias según la herencia). En la búsqueda de referencias del repositorio solo aparece invocada por la prueba `tests/divinity.test.mjs`; no encontré un botón ni una llamada desde el flujo general `despertar(actor, opciones)`. Por tanto, no doy por hecho que ese efecto temporal se active automáticamente al Despertar el Verbe. Hay que confirmar si su activación pertenece a una escena, a una técnica de Sangre o a una acción del DM antes de tocarlo.

## 4. Acciones normales de D&D disponibles en el módulo

`scripts/accion-estandar.js` define 13 entradas descriptivas para el menú de acciones universales: **Atacar, Magia, Correr, Desengancharse, Esquivar, Ayudar, Esconderse, Buscar, Estudiar, Influir, Usar un objeto, Preparar y Ataque de oportunidad**. El menú las mezcla con las actividades reales de la ficha; no las compra, no las registra como dotes del Verbe y no las concede mediante `despertar`.

El menú explica la economía normal de D&D: una Acción, una Acción adicional solo si algo la concede, movimiento y una Reacción por ronda. El rastreador de turno muestra esos recursos, la interacción con objeto y el movimiento. Cuando el actor está despierto, añade otros indicadores separados para las acciones del Verbe.

## 5. Economía actual del Verbe

`accionesVerbePorTurno(nivel)` y `permisoTurno` separan el gasto de Verbe del gasto de D&D:

| Recurso propio del Verbe | Regla actual |
|---|---|
| Acción Verbe | 1 por turno; 2 desde nivel 11 |
| Acción adicional Verbe | 1 por turno |
| Reacción Verbe | 1 por ronda, independiente de la Reacción de D&D |
| Técnicas de grado 6 o más | Como máximo una por turno |
| Choque de técnicas | Intercepta sin consumir la Reacción Verbe |
| Fuera de combate | Los contadores de acciones/reacciones no se agotan; siguen aplicando costes, alcance, duración y requisitos de cada técnica |

La actividad de cada técnica determina si consume Acción, Acción adicional o Reacción Verbe. El módulo no convierte una Acción Verbe en una Acción de D&D ni viceversa. Las reacciones quedan fuera del contador de acciones y tienen su propio bloqueo; las réplicas también tienen su excepción específica.

## 6. Cómo se presenta al jugador hoy

- **Primeros pasos:** `pasoInicial/progresoHTML` presenta cuatro pasos: Elige elemento, Elige especialidad, Aprende una técnica y Listo para jugar.
- **Guía de etapa:** para Aprendiz dice que el personaje puede usar técnicas de grado 0–1 en una rama y resume que en combate tendrá «1 o 2 trucos por pelea; el resto lo hace con D&D». Es una orientación sobre la reserva y el papel inicial, no un límite mecánico de una o dos técnicas por combate.
- **Hoja:** el rasgo **El Verbe** dirige al panel y a la pestaña de técnicas.
- **Turno:** `turnoVerbeHTML` y `turno-tracker.js` muestran las acciones Verbe aparte de las acciones D&D, con sus estados libre/gastada.
- **Menú de acciones:** explica Acción/Adicional/Reacción y dice expresamente que el Verbe va aparte.

La información existe, pero está repartida. El tutorial de cuatro pasos no explica de forma explícita que el personaje no recibe una acción D&D extra, que tiene una Acción Verbe separada y que la Moneda consume esa acción cuando se usa en combate.

## 7. Propuesta para aprobación del autor (sin implementar)

1. **Conservar** las acciones D&D actuales y la separación Acción D&D / Acción Verbe. No duplicar acciones básicas ni convertir una dote del Verbe en un ataque gratuito.
2. **Añadir al tutorial de inicio** una quinta tarjeta o paso corto, «Tu primer turno»: mostrar Acción D&D, Acción adicional, Reacción y movimiento frente a Acción Verbe, Acción adicional Verbe y Reacción Verbe. Incluir un ejemplo: técnica ofensiva usa Acción Verbe; una defensa usa Reacción Verbe; recargar con Moneda consume Acción Verbe en combate.
3. **Aclarar el texto de Aprendiz** para que «1 o 2 trucos por pelea» quede identificado como orientación de uso de reserva, no como límite total de técnicas por encuentro.
4. **Resolver el disparador de Despertar del linaje**: confirmar si la activación de un minuto la debe hacer el DM, el jugador mediante una técnica concreta o si la función de test quedó sin conectar. No activarla gratuitamente al despertar hasta tomar esa decisión.
5. **No añadir todavía** más dotes innatas ni una técnica de combate gratuita. Si se quiere que todos los Aprendices comiencen con una técnica ofensiva o defensiva, definir antes si será una técnica gratuita de una rama, una técnica de elección del jugador o un recurso de entrenamiento; cualquiera de esas opciones cambia el presupuesto de Trazos y el equilibrio de inicio.

## 8. Validación y límites de esta auditoría

La regresión existente `tests/progression.test.mjs` cubre el límite de una técnica de grado 6+ por turno, el contador de acciones y las excepciones de reacción/réplicas. `tests/verbe334.test.mjs` comprueba que Moneda al Verbe es innata y cuesta 0 Trazos. La auditoría no sustituye una prueba de mesa de la barra, del diálogo de despertar ni del Despertar del linaje en Foundry.

**Pendiente de decisión:** FUT-V1 sigue abierto hasta que el autor apruebe o descarte la propuesta. No se ha modificado qué recibe un personaje al despertar.


## 9. Correcciones editoriales ya aplicadas

Se corrigieron dos frases que podían inducir a error sin alterar ninguna concesión ni regla:
- El plan del sensei ahora dice que los cinco dones universales se conceden automáticamente al despertar; aparecen en **Mejorar → Dotes → Dones** para consulta, pero no hay que comprarlos ni entrenarlos.
- La guía de Aprendiz explica que «1 o 2 técnicas importantes por combate» es una orientación para administrar una reserva pequeña, no un límite de encuentros. El límite real depende de Verbe disponible, coste, acciones Verbe por turno y activación de cada técnica.

La prueba FUT-V1 verifica ambas explicaciones para evitar que vuelvan a divergir del flujo real de Despertar.
