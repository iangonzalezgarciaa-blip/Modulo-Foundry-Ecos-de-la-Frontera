# Auditoría de los dones al Despertar el Verbe

**Versión auditada:** 3.91.6  
**Fecha:** 10 de diciembre de 2026  
**Alcance:** FUT-V1 de `docs/PLAN_TAREAS.md`. Auditoría estática del flujo de despertar, catálogo de dones, tutorial y economía de acciones. No es una prueba ejecutada dentro de un mundo Foundry.

## Resultado verificado

### 1. Qué se concede automáticamente

El flujo `despertar(actor, o)` inicializa el arreglo de dotes del actor con `D.innatos`. A continuación llama a `asegurarRasgos(actor)`, que incorpora al personaje cualquier entrada de `D.innatos` que todavía no figure en su estado, sin cobrar Trazos.

La construcción de catálogo de `tools/expand-334.mjs` añade actualmente una sola entrada a `D.innatos`:

- `moneda-al-verbe` — **Moneda al Verbe**.

Por tanto, el único don cuya concesión automática está confirmada por esta ruta es Moneda al Verbe. No se observa en esa lista una concesión automática de los cuatro dones siguientes.

### 2. Dones de coste cero que existen en el catálogo

El catálogo `docs/DOTES_Y_OBTENCION.json` contiene estas entradas con requisito de nivel 1 y coste de 0 Trazos:

| ID | Don | ¿Está en `D.innatos`? |
|---|---|---:|
| `innato-sentido` | Sentido del Verbe | No |
| `innato-cuerpo` | Cuerpo despierto | No |
| `innato-aliento` | Aliento del Verbe | No |
| `innato-paso` | Paso del Verbe | No |
| `moneda-al-verbe` | Moneda al Verbe | Sí |

Las entradas de coste cero no equivalen, por sí solas, a una concesión automática al despertar. Las descripciones de automatización de las cuatro primeras las dejan como beneficios que requieren las condiciones de mesa indicadas en el panel.

### 3. Acciones y recursos durante el turno

El tutorial de `scripts/verbe.js` explica que son economías separadas:

- D&D: Acción, Acción adicional y Reacción.
- Verbe: Acción Verbe, Acción adicional Verbe y Reacción Verbe.

El mismo tutorial indica que las técnicas consumen los recursos de Verbe y las acciones de armas los de D&D. La progresión de `scripts/verbe-progression.js` define una Acción Verbe por turno y una segunda desde el nivel 11, además del tratamiento separado de la acción adicional y la reacción Verbe.

El rastreador `scripts/turno-tracker.js` identifica las actividades normales de dnd5e y descarta del gasto de D&D los ítems marcados como técnicas de Verbe. El código revisado, por tanto, mantiene separadas ambas economías en la ruta inspeccionada.

### 4. Propuesta para decisión del autor

La implementación actual es conservadora: concede automáticamente Moneda al Verbe y deja los otros cuatro dones de coste cero fuera del arreglo de dones automáticos.

Hay dos opciones coherentes, pero el repositorio no contiene una aprobación para cambiar de una a otra:

**Opción A — mantener el comportamiento actual.** Moneda al Verbe es el único don automático. Sentido, Cuerpo, Aliento y Paso siguen siendo elecciones o beneficios de mesa independientes, aunque tengan coste cero.

**Opción B — ampliar los dones automáticos.** Añadir explícitamente los cuatro IDs `innato-sentido`, `innato-cuerpo`, `innato-aliento` e `innato-paso` a `D.innatos`, de modo que todos los personajes los reciban al despertar.

No se ha aplicado la opción B. Antes de modificar personajes existentes, debe decidirse si los cuatro dones son universales por defecto o si son elecciones/beneficios que el DM concede según la ficción. Si se elige B, la migración también debe contemplar a quienes ya despertaron, evitar duplicados y dejar un registro de la concesión.

## Límites de esta auditoría

- Se revisó código y catálogo estáticos; no se abrió una hoja ni se hizo un turno real en la instalación de Foundry del usuario.
- No se alteraron los dones concedidos, las acciones, costes, reacciones ni el progreso por nivel.
- Esta auditoría cierra la revisión técnica solicitada en FUT-V1; la decisión sobre el conjunto de dones automáticos permanece como decisión de diseño del autor.
