# Auditoría corregida de los dones al Despertar el Verbe

**Versión base:** 3.92.6  
**Fecha:** 10 de diciembre de 2026  
**Alcance:** FUT-V1. Revisión de catálogo, expansión, concesión automática y ayuda. No equivale a una prueba de interfaz dentro de la instalación Foundry del usuario.

## Resultado

La conclusión del informe anterior era incorrecta. La revisión inicial examinó únicamente lo que añade `tools/expand-334.mjs` y omitió los cuatro dones que ya existían en el catálogo base.

Después de expandir el catálogo, `D.innatos` contiene los cinco identificadores:

| ID | Don | Coste inicial |
|---|---|---:|
| `innato-sentido` | Sentido del Verbe | 0 Trazos |
| `innato-cuerpo` | Cuerpo despierto | 0 Trazos |
| `innato-aliento` | Aliento del Verbe | 0 Trazos |
| `innato-paso` | Paso del Verbe | 0 Trazos |
| `moneda-al-verbe` | Moneda al Verbe | 0 Trazos |

Los cuatro primeros proceden del catálogo base. `tools/expand-334.mjs` registra el quinto, Moneda al Verbe. Los cinco son innatos una vez que termina la expansión del catálogo.

## Flujo de concesión y automatización

El despertar usa la lista `D.innatos` y el mecanismo de aseguramiento de rasgos del personaje. Moneda al Verbe también tiene automatización: requiere tener una Moneda Antigua, recupera Verbe según competencia (o más con Mano para las monedas) y consume la acción Verbe durante el combate.

Esta corrección no cambia el mecanismo, ni entrega nuevas dotes, ni altera costes, acciones o progresión. Corrige la ayuda para describir lo que el módulo ya hace.

## Pruebas añadidas

La prueba de regresión comprueba que:

- Los cinco IDs están en `D.innatos` tras leer el catálogo expandido.
- Cada uno tiene coste inicial de cero Trazos.
- La ayuda enumera los cinco nombres.
- No vuelve a afirmarse que solo hay cuatro dones innatos.

## Límites de esta auditoría

- Las pruebas automatizadas validan catálogo y texto de ayuda.
- No se ha abierto una ficha ni ejecutado un Despertar dentro de un mundo Foundry conectado.
- No se han cambiado reglas ni concesiones.
