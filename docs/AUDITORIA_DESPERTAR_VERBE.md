# Auditoría del despertar del Verbe

Fecha: 10 de diciembre de 2026. Alcance: auditoría estática de la concesión inicial, presentación de los dones y economía de acciones. No modifica el balance ni concede acciones nuevas.

## Resultado

La función `despertar(actor, opciones)` de `scripts/verbe.js` inicializa las dotes del personaje con `D.innatos`. La función `asegurarRasgos(actor)` vuelve a añadir cualquier don innato ausente en personajes que ya habían despertado, sin cobrar Trazos. El catálogo añade expresamente `moneda-al-verbe` a `D.innatos` mediante `tools/expand-334.mjs`.

Por tanto, al despertar se reciben **cinco dones innatos**:

1. **Sentido del Verbe**.
2. **Cuerpo despierto**.
3. **Aliento del Verbe**.
4. **Paso del Verbe**.
5. **Moneda al Verbe**.

Los cuatro primeros tienen mejoras que se compran con Trazos. Moneda al Verbe se concede sin coste y permite romper una Moneda Antigua para recuperar Verbe: 2 × competencia, o 3 × con Mano para las monedas. Fuera de combate se usa como un momento; en combate gasta la acción Verbe y se activa desde el botón junto a la barra.

## Economía de acciones comprobada

- El despertar no otorga una Acción, Acción adicional ni Reacción de D&D. Esas siguen siendo las acciones normales del sistema dnd5e.
- `scripts/turno-tracker.js` muestra y descuenta por separado Acción, Acción adicional, Reacción e interacción con objeto de D&D.
- `scripts/verbe-progression.js` define una acción Verbe por turno, dos desde nivel 11 (más cualquier bonificación explícita), una acción adicional Verbe y una reacción Verbe. Estos contadores se muestran aparte de los de D&D.
- La regla de turno conserva los usos especiales y las reacciones sin convertirlos en acciones normales de D&D.

## Discrepancia corregida

La ayuda del Verbe describía solo los cuatro dones clásicos y omitía Moneda al Verbe, aunque el código ya la concedía al despertar. La versión 3.91.7 actualiza ese texto para mostrar los cinco dones y explicar el uso de Moneda al Verbe. **No cambia** la concesión, los costes, las acciones ni la progresión.

## Recomendación

Conservar la economía actual. La mejora recomendable es de comunicación: mostrar los cinco dones al confirmar el despertar y recordar que las acciones Verbe se gastan aparte de las acciones de D&D. No conceder acciones estándar adicionales.

## Prueba que requiere mundo Foundry

La auditoría de código no sustituye la interacción real. En un mundo de prueba, el DM debe despertar un PJ nuevo y comprobar que aparecen los cinco dones, todos sin coste inicial, que las mejoras se compran con Trazos y que la barra muestra los contadores separados. También debe abrir un PJ que despertó con una versión anterior y confirmar que la migración añade Moneda al Verbe una sola vez. Estos casos siguen dentro de la lista de pruebas reales de Foundry; no se declaran probados en una sesión que no estuvo conectada durante esta auditoría.

## Dependencias de diseño relacionadas

La recuperación primitiva fuera de combate, los feats que la mejoren y su ubicación en la progresión (FUT-V2 a FUT-V4) requieren fijar duración, cantidad, interrupciones, agotamiento, condiciones de Santuario/intemperie, requisitos y niveles. No se han inventado esos valores ni se han cambiado las reglas.

La revisión individual de los 231 beneficios de los 21 legados hereditarios queda registrada como HER-V1. La matriz de linajes no equivale a una revisión de balance de cada beneficio.
