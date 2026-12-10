# Auditoría del Verbe · menú inicial y dotes 1–10

**Rama de trabajo:** `audit/verbe-onboarding-bloque-01`  
**Base:** `main` en 3.92.9 · versión de entrega preparada: 3.92.10  
**Alcance de esta pasada:** primera pantalla del jugador y las diez primeras dotes de la tabla `docs/DOTES_DONES_Y_ENTRENADAS.md`.

## 1. Menú inicial: ramas ocultas

Se añadió un aviso visible en los tres primeros pasos de bienvenida del jugador. Explica que subir de nivel no abre automáticamente todas las ramas, diferencia las ramas normales de las que tienen acceso especial y muestra el límite de ramas de cada etapa.

| Acceso | Requisito explicado |
|---|---|
| Ramas normales | Mejorar → Especialidades → Abrir; 2 Trazos y 2 días buenos de entrenamiento con Control del Verbe CD 13. |
| Pulso | Dote Control fino del Verbe. |
| Mirada | Despertar un ojo. |
| Sangre | Tener una herencia o uno de los hitos de historia autorizados. |
| Pacto | Obtener un pacto. |
| Vasija | Vincular una bestia o alcanzar uno de los hitos de historia admitidos. |

También se explica el límite por etapa: Aprendiz 1 rama, Practicante 2, Iniciado 4 y Pleno sin límite por etapa. El aviso deja de mostrarse al terminar la bienvenida; no modifica los permisos ni concede accesos.

**Prueba añadida:** la primera pantalla debe contener el aviso, el precio, el entrenamiento, la CD, las cinco vías especiales y los límites de etapa. El comportamiento de apertura de ramas ya cuenta con pruebas de integración existentes en `tests/entreno364.test.mjs`.

## 2. Dotes revisadas

Se contrastaron nombre, categoría, coste, requisitos, texto, datos estructurados y adaptador de Foundry. «Automática» solo se marca cuando se encontró una ruta de código que aplica el efecto; no se infiere a partir del texto de la dote.

## Fidelidad a Naruto: distinguir inspiración de canon

Estas diez dotes no son diez jutsu del manga/anime. Son, en su mayoría, reglas de progresión, recuperación y resistencia propias de esta campaña. Para mantener la fidelidad sin inventar equivalencias, la revisión las clasifica así:

| Dote | Relación con Naruto |
|---|---|
| Control por instinto | La idea de control intuitivo del chakra encaja con el entrenamiento shinobi, pero el cambio de Sabiduría es una regla de juego del Verbe; no se presenta como un jutsu canónico. |
| Ascensión mítica / trascendente | Son hitos de progresión de Nimerios que abren grados excepcionales. No equivalen por sí solos al Modo Sabio, al Rikudō ni a una transformación concreta de un personaje. |
| Aliento del Verbe I–III | Recuperación de un recurso propio de la campaña. Puede evocar respiración, concentración y recuperación de chakra, pero el gasto de Dados de Golpe y su presupuesto son mecánicas D&D/Verbe, no una regla literal de Naruto. |
| Cuerpo despierto I–III | Representa resistencia física y capacidad de soportar el sobreesfuerzo. La ficha no declara que abra los Ocho Cerrojos; no se le atribuyen las técnicas, riesgos ni multiplicadores de las Ocho Puertas por semejanza de nombre. |
| Moneda al Verbe | Es una regla de economía y destino propia de la campaña. No tiene una equivalencia narrativa directa en Naruto. |

**Criterio para los siguientes tramos:** cuando una técnica o dote tenga una referencia verificable (nombre, usuario, naturaleza, condición o escena), se contrastará con esa referencia. Cuando sea una regla original de la campaña, se dirá que es original y se evaluará por coherencia con el mundo y el sistema; no se le inventará un origen canónico.

| # | Dote | Coste / acceso | Resultado de la revisión |
|---:|---|---|---|
| 1 | **Control por instinto** | 2 Trazos · don | Funcional. Al adquirirla, `ajustarControl` cambia la característica de Control del Verbe a Sabiduría; al retirarla, el adaptador vuelve a calcular la característica. No se acumula con Control por presencia. |
| 2 | **Ascensión mítica** | 4 Trazos · nivel 19 | Funcional como acceso, no como técnica gratuita. Exige la senda Leyenda de una rama, el hito Prueba mítica y concesión del DM. Habilita el aprendizaje de grado 10 dentro de los demás límites. |
| 3 | **Ascensión trascendente** | 5 Trazos · nivel 20 | Funcional como acceso. Exige Ascensión mítica y Prueba trascendente del DM. El grado 11 conserva el presupuesto compartido y el límite de una técnica de grado 11 por Descanso Largo. |
| 4 | **Aliento del Verbe** | 0 Trazos · don | Funcional. Recupera 1 punto de Verbe por Dado de Golpe gastado; la recuperación usa el presupuesto breve compartido. |
| 5 | **Aliento del Verbe II** | 2 Trazos · requiere Aliento del Verbe | Funcional. Eleva la recuperación a 2 puntos por Dado de Golpe; el adaptador usa el grado más alto, no suma I y II. |
| 6 | **Aliento del Verbe III** | 3 Trazos · requiere Aliento del Verbe II | Funcional. Añade el modificador de la característica del Verbe a la curación del Dado de Golpe cuando ese modificador es positivo. **Aclaración editorial pendiente:** el texto no precisa qué sucede con un modificador igual o inferior a 0; esta pasada no cambia esa regla por inferencia. |
| 7 | **Cuerpo despierto** | 0 Trazos · don | Funcional. Reduce en 1 la CD de Constitución por sobreesfuerzo. El modificador entra en la fórmula común de sobreesfuerzo. |
| 8 | **Cuerpo despierto II** | 2 Trazos · nivel 3 · requiere Cuerpo despierto | Funcional. Añade 1 PG máximo por nivel mediante un ActiveEffect del actor. |
| 9 | **Cuerpo despierto III** | 3 Trazos · nivel 7 · requiere Cuerpo despierto II | Corregido en esta rama. Conserva el +1 PG máximo por nivel adicional y permite repetir voluntariamente una salvación de Constitución fallida una vez por Descanso Largo. En D&D 5e nativo se repite el objeto `Roll`; con Midi-QOL se usa su bono opcional de fallo `reroll-query`, por lo que el nuevo resultado entra en el flujo de la salvación del combate. Ambas vías comparten el uso del objeto de la dote (`system.uses`, identificador `innato-cuerpo-3`), que se consume una vez y se repone con Descanso Largo, nunca con uno Corto. |
| 10 | **Moneda al Verbe** | 0 Trazos · don | Funcional. Muestra el botón junto a la barra de Verbe, comprueba la dote y las Monedas Antiguas disponibles y, en combate, consume la acción de Verbe antes de pagar la moneda. |

## 3. Corrección de Cuerpo despierto III

Antes de esta pasada, los datos de la dote incluían el efecto de PG máximos, pero no había una ruta que ejecutara la repetición de la salvación prometida por el texto. Se añadieron dos rutas incompatibles entre sí, seleccionadas según esté activo Midi-QOL:

**D&D 5e nativo:**
1. Espera a que D&D 5e resuelva la salvación original.
2. Solo ofrece la repetición si el personaje tiene la dote, la salvación es de Constitución, existe una CD y el total quedó por debajo de ella.
3. Pregunta al jugador antes de gastar el uso.
4. Repite el objeto de tirada original, sin sustituirlo por ventaja ni reconstruir manualmente sus modificadores.
5. Guarda el uso y devuelve la nueva tirada al llamador.

**Midi-QOL:**
1. La dote transfiere un Active Effect con `flags.midi-qol.optional...save.fail.con = reroll-query`.
2. Midi-QOL muestra la opción después del fallo y usa el resultado nuevo en su flujo de salvación, en vez de intentar reemplazarlo después de cerrar la tarjeta.
3. El contador `ItemUses.identifier.innato-cuerpo-3` consume el uso del objeto de la dote. La vía nativa se desactiva mientras Midi-QOL esté activo, evitando dos avisos para la misma salvación.

Ambas rutas sincronizan el uso con `usosDote` y repone la carga en Descanso Largo. El Corto no la renueva.

La integración usa el método nativo de repetición de una tirada de Foundry y la API `rollSavingThrow` de dnd5e. La referencia del sistema dnd5e 6.0.6 está en [su código de actor](https://github.com/foundryvtt/dnd5e/blob/release-6.0.6/module/documents/actor/actor.mjs) y en [la documentación de sus ganchos](https://github.com/foundryvtt/dnd5e/wiki/Hooks).

**Regresiones añadidas:** `tests/cuerpo-despierto-iii.test.mjs` comprueba los criterios de elegibilidad, la devolución de la nueva tirada, la conservación de tiradas adicionales, el bloqueo de una segunda repetición, el contador y su reinicio en Descanso Largo, la ausencia de reinicio en Descanso Corto y la estructura del Active Effect de Midi-QOL. La suite no sustituye una partida real con el módulo de combate instalado.

## 4. Estado y límites

- La explicación de ramas ocultas está implementada y tiene una prueba de interfaz.
- Las diez dotes fueron contrastadas con sus campos estructurados y las rutas de código disponibles.
- La falta de repetición de Cuerpo despierto III se corrigió en esta rama.
- Queda pendiente decidir la redacción exacta de Aliento del Verbe III para modificadores de característica no positivos.
- **Esta auditoría no equivale a una prueba visual dentro de un mundo Foundry real.** Las pruebas automatizadas y la CI deben completarse antes de integrar los cambios en `main`.
- La auditoría de técnicas todavía no se ha iniciado en este bloque; el siguiente tramo debe comenzar por el grado/rango inicial y avanzar en grupos pequeños, verificando cada actividad y efecto.

No se modificaron los costes, requisitos ni efectos de las otras nueve dotes.
