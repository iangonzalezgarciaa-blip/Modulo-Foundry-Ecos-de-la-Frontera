# Auditoría de calidad de la exportación local de dotes PF2e v3

Fecha de inspección: 10-12-2026  
Archivo inspeccionado: `dotes-dnd5e.json` (aportado por el autor; no se incorpora al repositorio).  
Versión: 3 · huella de origen: `09677534ace26d1c` · registros: **2.874**.

## Alcance y límites

Esta revisión comprueba la estructura del JSON, la cobertura de metadatos, los tipos de Rule Elements y defectos repetidos de normalización. No certifica que una dote esté equilibrada ni que su efecto esté completamente adaptado a D&D 5e. Las descripciones de origen no se reproducen en este informe.

Los 2.874 registros llegan marcados como `manual` y `no-verificada` por el conversor v3. El importador runtime v14 recalcula parte de la cobertura segura al importar; por tanto, estas etiquetas son el estado de la exportación, no el resultado final de Foundry.

## Integridad del archivo

- 2.874 registros: todos contienen identificador, nombre, metadatos PF2e y bloque de adaptación.
- Identificadores duplicados: 0.
- Descripciones vacías: 0.
- Registros sin requisitos explícitos: 1.587; esto no implica un error, ya que muchas dotes no tienen requisito.
- 1.343 dotes incluyen uno o más Rule Elements; 1.531 no incluyen ninguno.
- 955 dotes contienen al menos un predicado en sus reglas fuente.
- 267 dotes contienen al menos un `FlatModifier` tipado.

## Distribución

| Categoría | Dotes |
|---|---:|
| Ascendencia | 1.613 |
| Clase | 1.002 |
| Habilidad | 227 |
| General | 32 |
| **Total** | **2.874** |

| Activación fuente | Dotes |
|---|---:|
| Pasiva | 1.966 |
| Acción | 605 |
| Reacción | 229 |
| Gratuita | 74 |

| Nivel | Dotes |
|---:|---:|
| 1 | 762 |
| 2 | 148 |
| 3 | 15 |
| 4 | 125 |
| 5 | 357 |
| 6 | 120 |
| 7 | 54 |
| 8 | 126 |
| 9 | 318 |
| 10 | 98 |
| 11 | 7 |
| 12 | 100 |
| 13 | 228 |
| 14 | 80 |
| 15 | 17 |
| 16 | 57 |
| 17 | 135 |
| 18 | 50 |
| 19 | 1 |
| 20 | 76 |

## Rule Elements presentes

Cada cifra es el número de dotes que contiene ese tipo de regla al menos una vez. Una dote puede aparecer en varias filas.

| Tipo de regla | Dotes |
|---|---:|
| ItemAlteration | 413 |
| FlatModifier | 306 |
| ActiveEffectLike | 244 |
| RollOption | 232 |
| GrantItem | 191 |
| Note | 117 |
| ChoiceSet | 105 |
| AdjustDegreeOfSuccess | 84 |
| BaseSpeed | 67 |
| DamageDice | 46 |
| Strike | 41 |
| AdjustModifier | 40 |
| CriticalSpecialization | 38 |
| Resistance | 36 |
| MartialProficiency | 35 |
| AdjustStrike | 21 |
| Sense | 15 |
| DamageAlteration | 14 |
| Aura | 11 |
| ActorTraits | 8 |
| CreatureSize | 7 |
| EphemeralEffect | 6 |
| DexterityModifierCap | 5 |
| CraftingAbility | 3 |
| SubstituteRoll | 3 |
| Weakness | 3 |
| TokenLight | 2 |
| MultipleAttackPenalty | 1 |
| TokenEffectIcon | 1 |
| FastHealing | 1 |
| Immunity | 1 |

1.055 dotes incluyen al menos un tipo de Rule Element que el runtime v14 no traduce directamente. Esto no significa que todos los demás elementos de esas mismas dotes sean intraducibles; indica que requieren una revisión adicional. Las reglas condicionadas y los modificadores tipados también requieren atención aunque su tipo tenga una traducción parcial.

## Defectos de normalización reproducibles

Se localizaron estas duplicaciones en las descripciones exportadas:

| Defecto | Ocurrencias | Dotes afectadas |
|---|---:|---:|
| La advertencia «no equivale a un Descanso Corto» se añade dos veces al intervalo en minutos | 30 | 29 |
| Repetición literal «prueba de prueba» | 21 | 21 |
| Repetición literal «daño de veneno daño» | 10 | 4 |

La rama asociada corrige los patrones de origen y añade pruebas de regresión para que estas duplicaciones no reaparezcan al regenerar el JSON. El archivo recibido también se saneó por separado para uso local; no se publica en GitHub.

## Grupo para la siguiente pasada

Hay **151 dotes pasivas de categoría general o habilidad sin Rule Elements** (14 generales y 137 de habilidad). Es un grupo manejable para una primera revisión individual del texto, pero no se presupone que todas sean simples ni que puedan automatizarse: cada beneficio y requisito debe decidirse por separado.

La siguiente etapa debe producir adaptaciones D&D explícitas y pruebas por dote o por familia mecánica, conservando como manual todo aquello que no tenga una equivalencia fiel.


## Adaptación individual añadida después del análisis

La exportación contiene una regla `FastHealing` pasiva, numérica y sin predicado: 20 PG en la dote de nivel 20 **Cuerpo dorado** (monje). El runtime v15 aplica esa curación al comienzo de cada turno de combate del actor, si conserva al menos 1 PG, y limita el resultado a sus PG máximos. La ejecución usa el evento de Foundry `combatTurnChange`, que se produce después de actualizar el turno del combate.

La misma dote también altera el rasgo de sus ataques desarmados a `deadly-d12`. Esa `ItemAlteration` no se presenta como una regla crítica equivalente de D&D y permanece pendiente; por eso la dote se etiqueta como **automatización parcial**, no como automática. El código y las pruebas sintéticas están en la PR 16; la validación final dentro de una partida real requiere importar la actualización y probar un combate.

## Adaptación prioritaria: Improvisación no entrenada

Se identificó la dote general **Improvisación no entrenada** (PF2e id `9jGaBxLUtevZYcZO`). Su regla fuente es un `FlatModifier` de tipo `proficiency` sobre `skill-check`, con la fórmula remaster `nivel + clamp(-2, floor((nivel - 7) / 2), 0)`.

El runtime v17 la aplica a las pruebas de habilidad D&D únicamente cuando el personaje no tiene competencia en esa skill. Los tramos resultantes son: nivel 3 **+1**; nivel 4 **+2**; nivel 5 **+4**; nivel 6 **+5**; nivel 7 en adelante, el nivel completo. El bono se suma a cualquier bono adicional ya configurado en la tirada.

La aplicación es dinámica, no un Active Effect permanente sobre todas las skills: vuelve a calcularse al lanzar cada prueba, por lo que refleja cambios de nivel y de competencia, y deja de aplicarse al quitar la dote. También se reconocen las dotes de ascendencia que la conceden mediante `GrantItem`; sus permisos adicionales para acciones de habilidad que PF2e restringe por entrenamiento permanecen pendientes, porque deben revisarse por acción y no tienen una equivalencia general en D&D.

La suite cubre los tramos de nivel, skill competente/no competente, media competencia, retirada de la dote, conservación de bonos preexistentes, prevención del doble hook, adaptación del documento fuente y concesión desde otras dotes. La validación en la hoja real de Claudia sigue siendo necesaria para comprobar la interacción con sus demás módulos y reglas de campaña.


## Runtime v19 · Resistencia plana por instancia tipada

El motor adapta reglas `Resistance` pasivas de valor estático solo cuando el tipo de daño tiene equivalencia directa con D&D 5e. Cada entrada `DamageDescription` de dnd5e se trata como una instancia tipada de PF2e: se elige la resistencia plana más alta de ese tipo y se resta a esa entrada. No se combinan componentes de tipos distintos para elegir una resistencia global. Consulta las dotes actuales en cada aplicación, de modo que al añadir o retirar la dote se actualiza el resultado sin Active Effects persistentes. Reglas con predicados, definición, excepciones, doble daño, retirada o tipos especiales siguen pendientes.


## Runtime v19 · Debilidad plana por instancia tipada

El motor traduce reglas `Weakness` pasivas de valor estático cuando sus tipos tienen equivalencia directa con D&D 5e. Para cada entrada tipada de daño de dnd5e selecciona la debilidad aplicable más alta de ese tipo y la suma una sola vez a esa instancia; después ejecuta la reducción plana `Resistance`, respetando el orden de PF2e (debilidad antes que resistencia). Las fuentes se leen desde las dotes presentes en la ficha en cada aplicación, por lo que añadir o retirar una dote actualiza el resultado sin Active Effects persistentes. Las reglas con `applyOnce`, excepciones, definición, predicados, retirada, materiales o tipos especiales permanecen manuales. Esta adaptación trata cada llamada de aplicación de daño de dnd5e como un paquete/instancia; las acciones PF2e que resuelvan varias instancias en una única aplicación necesitan una conversión específica.


La corrección de runtime v18 se contrastó con el código de PF2e: cada instancia selecciona la resistencia aplicable de mayor valor (no suma una resistencia distinta por cada tipo de componente). El hook de dnd5e representa aquí un paquete de daño; las acciones PF2e que separen varias instancias en una sola aplicación requieren una adaptación específica.


## Runtime v19 · Inmunidades directas a daño

El motor amplía `Immunity` con tipos de daño D&D de equivalencia directa y con las categorías `physical` y `all-damage`, además de conservar las inmunidades a condiciones ya mapeadas. Las inmunidades de daño se consultan desde las dotes actuales en cada llamada y anulan la entrada tipada antes de debilidad y resistencia. Excepciones, definiciones, predicados, golpes críticos, precisión, materiales y efectos de veneno no representados por daño permanecen manuales.


## Runtime v20 · Bonificadores tipados de habilidad

El motor v20 adapta `FlatModifier` pasivos, estáticos y no condicionados que afecten a `skill-check` o habilidades con mapeo directo. Solo admite tipos `circumstance`, `status` e `item`. En cada tirada mantiene el mejor bono positivo y la peor penalización negativa de cada tipo; después acumula tipos distintos. Se leen las dotes actuales en el momento de tirar, se preservan los bonos nativos y se evita sumar dos veces por los hooks V1/V2. Los selectores no relacionados con habilidades, habilidades PF2e ambiguas, valores dinámicos y tipos `proficiency`, `ability` y `potency` permanecen pendientes.


## Runtime v21 · Notes de habilidad

El motor añade al chat de las pruebas de habilidad las reglas `Note` pasivas, estáticas e incondicionales cuyo selector es `skill-check` o una habilidad con equivalencia directa en D&D. Las notas se leen de las dotes presentes en la ficha en cada tirada; añadir o retirar la dote actualiza el mensaje sin efectos persistentes. Se excluyen expresamente predicados, grados de éxito específicos, visibilidad restringida, texto HTML, claves de localización y referencias dinámicas: requieren una adaptación contextual y permanecen pendientes.


## Runtime v22 · DamageDice de ataques

El adaptador traduce `DamageDice` pasivos, estáticos e incondicionales con selectores `strike-damage`, `melee-strike-damage` o `ranged-strike-damage`, cantidad fija (1–10), tamaño d4/d6/d8/d10/d12 o tamaño heredado del ataque, y tipo de daño explícito equivalente a D&D o heredado del daño base. En la tirada de daño añade un componente separado: no altera permanentemente el arma y se reconstruye desde las dotes presentes en el actor en cada tirada. Respeta `critical: true` (solo en críticos y sin duplicación) y `critical: false` (se aplica en cualquier impacto sin duplicarse en críticos).

Se mantienen manuales los predicados, fórmulas dinámicas, `override`, tags, categorías `persistent`/`splash`, valores no compatibles y selectores distintos de esos tres. La categoría `precision` añade dados, pero queda marcada parcial: D&D no conserva una categoría independiente de precisión ni sus reglas específicas de inmunidad.
