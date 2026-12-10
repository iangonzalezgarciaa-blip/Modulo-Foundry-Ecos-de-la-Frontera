# Auditoría corregida de los dones al Despertar el Verbe

**Versión revalidada:** 3.92.4  
**Fecha:** 10 de diciembre de 2026  
**Alcance:** FUT-V1 de docs/PLAN_TAREAS.md. Revisión del catálogo base, expansión, concesión de dotes y tutorial. No es una prueba ejecutada dentro de un mundo Foundry.

## Resultado corregido

La conclusión del informe anterior era incorrecta. Se revisó únicamente la modificación de tools/expand-334.mjs, que incorpora moneda-al-verbe, y no el contenido previo de D.innatos en el catálogo base data/verbe.txt.

La validación de CI ejecutó npm run catalog:expand y después las pruebas Node. La prueba de regresión confirmó que, tras la expansión, D.innatos contiene los cinco identificadores siguientes:

| ID | Don | Coste inicial |
|---|---|---:|
| innato-sentido | Sentido del Verbe | 0 Trazos |
| innato-cuerpo | Cuerpo despierto | 0 Trazos |
| innato-aliento | Aliento del Verbe | 0 Trazos |
| innato-paso | Paso del Verbe | 0 Trazos |
| moneda-al-verbe | Moneda al Verbe | 0 Trazos |

Los cuatro primeros ya estaban en el catálogo base. tools/expand-334.mjs añade el quinto, Moneda al Verbe. Por eso los cinco forman parte de los dones innatos una vez expandido el catálogo.

## Flujo de concesión

El flujo de despertar inicializa las dotes del personaje usando D.innatos; asegurarRasgos(actor) repone las entradas innatas que falten. La corrección de esta tarea no modifica ese mecanismo ni altera personajes, costes o reglas: corrige la ayuda para que enumere los cinco dones que ya se conceden.

## Acciones y recursos durante el turno

La ayuda mantiene separadas las economías:

- D&D: Acción, Acción adicional y Reacción.
- Verbe: Acción Verbe, Acción adicional Verbe y Reacción Verbe.

Las técnicas de Verbe consumen sus recursos propios; las acciones normales de D&D siguen el rastreador de D&D. Esta corrección no cambia el gasto, la progresión ni la disponibilidad de acciones.

## Corrección aplicada y protección contra regresiones

- La ayuda ahora enumera los cinco dones innatos y aclara que las versiones iniciales cuestan cero Trazos.
- La prueba de regresión verifica que los cinco IDs estén en D.innatos, que sus dotes tengan coste inicial cero y que la ayuda los enumere.
- La prueba también impide reintroducir la afirmación incorrecta de que los cuatro primeros no se conceden automáticamente.

## Límites

- La validación automatizada comprueba el catálogo expandido y el texto de ayuda.
- No se ha abierto una hoja ni ejecutado un despertar dentro de la instalación Foundry del usuario.
- No se han cambiado concesiones, acciones, costes, progresión ni economía de juego.
