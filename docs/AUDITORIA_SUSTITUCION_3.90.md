# Auditoría histórica de Sustitución física · 3.90

> **Obsoleta desde 3.92.96.** Este documento registra una implementación anterior basada en objetos físicos. No describe la regla vigente. La versión actual es una reacción ilusoria de Velo, explicada en [Manual](MANUAL.md) y en [Auditoría de Sustitución, choque y herencias](AUDITORIA_SUSTITUCION_CHOQUE_HERENCIAS.md).

## Regla histórica de la versión 3.90

Sustitución es una defensa de reacción Verbe. Ante un ataque con tirada que va a impactar, el usuario puede cambiar su posición por la de un objeto inanimado de su tamaño o menor que esté dentro del alcance. El ataque golpea al objeto y falla contra el personaje. No es un movimiento libre hacia cualquier casilla.

La regla actual de movimiento de 3.34 establece 5 ft de base, +5 ft por cada mejora `sust-distancia` y 30 ft con Sustitución lejana. La redacción anterior de catálogo hablaba de 3 m y no coincidía con el movimiento real.

## Hallazgos corregidos

| Hallazgo | Corrección aplicada |
|---|---|
| La descripción pedía un objeto a 3 m, pero el movimiento solo llegaba a 5 ft | Texto y aviso ahora comparten la base de 5 ft; cada mejora `sust-distancia` añade 5 ft y Sustitución lejana fija 30 ft |
| Se podía llegar a la selección de casilla sin confirmar que hubiera un sustituto físico | Antes de pagar, el diálogo exige confirmar objeto inanimado, visible, de tamaño válido y aceptado por el DM |
| Se podía cancelar la selección después de haber consumido Verbe o reacción | La casilla se elige antes de pagar; cancelar devuelve `false` sin consumir el recurso |
| El movimiento se iniciaba en segundo plano después de declarar la defensa | El módulo espera el movimiento antes de devolver éxito |
| Un destino sin token activo podía dejar la defensa pagada aunque el movimiento no ocurriera | Sin token o escena activa, Sustitución no se ofrece como defensa completada |
| El cálculo de movimiento contaba cualquier mejora de cultivo, incluida `sust-control` | Solo `sust-distancia` amplía la distancia |
| Con Sustitución amplia, el texto no hacía explícito que el objeto debía quedar fuera del área | La confirmación de sustituto para áreas pide un objeto completamente fuera del área |
| El destino podía dejar de ser válido entre la selección y el movimiento | `moverLibreA` revalida token y distancia antes de mover; si falla, se revierte el gasto y los efectos creados |

## Límites que continúan siendo decisión de mesa

El módulo mueve el token y excluye al personaje de la aplicación del ataque. **No crea un token para el objeto, no transfiere el ataque al objeto y no aplica automáticamente daño ni destrucción a la escenografía.** El DM resuelve manualmente el daño que corresponda según material, tamaño y tipo de ataque.

El módulo no puede deducir de una casilla que el objeto ilustrado sea realmente un objeto utilizable, que tenga el tamaño correcto o que el DM lo considere un sustituto válido. La confirmación de la interfaz registra esa decisión, pero no analiza la imagen de la escena ni convierte automáticamente un decorado en un objeto con tamaño y propiedades físicas. El DM sigue validando el objeto.

Para áreas, la interfaz solicita que el objeto esté completamente fuera del área, pero no calcula por sí sola la geometría de cada plantilla, cobertura o intersección con objetos. Ese punto se debe comprobar en la escena real.

## Casos de regresión añadidos

- Sustitución frente a ataque: exige confirmación, mueve al token y evita el daño contra ese objetivo.
- Cancelación o ausencia de token activo: no consume Verbe ni reacción.
- `sust-control` no amplía el alcance; solo `sust-distancia` lo hace.
- Sustitución amplia pide un objeto fuera del área.
- La ayuda manual registra la diferencia entre validar reglas de código y probar una escena real.

Esta auditoría no afirma que se haya verificado visualmente dentro de Foundry. La prueba de escena, los tamaños de objetos y la interacción con Midi-QOL corresponden a la validación manual.
