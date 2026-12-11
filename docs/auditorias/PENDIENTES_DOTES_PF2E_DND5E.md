# Plan de adaptación individual de dotes PF2e a D&D 5e

Estado: **en curso; no se certifica todavía el catálogo completo**.  
Fecha de referencia: 10-12-2026.  
Versión base del módulo: 3.92.13.

## Inventario y alcance real

El snapshot local del 10-12-2026 registra 2.874 dotes convertidas: 1.613 de categoría PF2e `ancestry`, 1.002 de clase, 227 de habilidad y 32 generales. También registra 45 especies, 334 herencias y 5.723 objetos. La auditoría estructural de la exportación v3 halló 2.874 identificadores únicos y descripciones presentes; no certificó el balance ni la equivalencia de las reglas.

La clasificación `manual` del snapshot es histórica: se generó antes de varias versiones del motor runtime. El importador actual vuelve a evaluar las reglas fuente y puede aplicar efectos selectivos; no debe presentarse el total de 2.874 como si todas siguieran completamente manuales. Aun así, cada dote conserva `revisionIndividual: pendiente` y `compatibilidadDnd: no-verificada` hasta que se contraste su beneficio completo con D&D.

## Corrección conceptual de especie y linaje

PF2e usa `ancestry` como categoría de origen. D&D 5e no utiliza esa categoría: el equivalente jugable se representa aquí como **especie** y, cuando procede, **linaje/rasgo hereditario**. El identificador de origen `ancestry` se conserva en los metadatos para no invalidar las dotes ya importadas, pero la interfaz muestra «De especie/linaje».

La selección se filtra por correspondencias explícitas de especie D&D a rasgos PF2e. No se deduce la especie buscando fragmentos de texto en identificadores propios. Si una especie no tiene equivalencia razonable, no se le atribuyen dotes de otra especie: se muestran las alternativas generales o de habilidad que admite la regla de huecos, o el DM configura una compatibilidad expresa.

Las correspondencias aproximadas se tratan como tales, no como identidad canónica. Ejemplos: Aasimar/Tiefling → Nephilim; Dragonborn → Dragonblood; Goliath → Jotunborn; Half-Elf → Human/Elf/Aiuvarin; Half-Orc → Human/Orc/Dromaar; Tabaxi → Catfolk; Kenku → Tengu; Warforged → Automaton; Triton → Azarketi; Owlin/Aarakocra → Strix; Shifter → Beastkin; Fairy → Sprite. Genasi se separa por elemento; un Genasi sin subtipo no recibe automáticamente las cuatro correspondencias. «Changeling» de D&D no se equipara automáticamente al linaje Changeling de PF2e por compartir nombre.

**Thri-kreen (progresión acumulativa):** nivel 1 → Anadi (artrópodo, fauces/veneno y rasgos de caza) y Kholo (incluye la herencia Ant Kholo, de aspecto insectoide); nivel 5 → Grippli (movilidad y salto); nivel 9 → Iruxi/Lizardfolk (armas naturales y supervivencia); nivel 13 → Vishkanya (toxinas y veneno); nivel 17 → Kashrishi (facultades mentales y rasgos insectiles). El desbloqueo depende del nivel actual del actor y se acumula: al llegar al 17 dispone de las cinco familias. El identificador PF2e del grupo Iruxi se conserva como lizardfolk para que coincida con las dotes importadas. Estas familias son analogías para seleccionar dotes, no equivalencias biológicas o culturales exactas.

Una herencia versátil PF2e tampoco se presume aplicable a cualquier especie D&D. Se ofrece cuando la especie tiene una correspondencia explícita con ese linaje o cuando el DM la habilita en la compatibilidad del actor. Esto evita que una etiqueta de PF2e se convierta en una raza universal de D&D.

## Cobertura mecánica y grupos pendientes

La auditoría de texto detectó mecánicas que requieren decisiones D&D específicas. Los siguientes conteos no son excluyentes: una dote puede aparecer en varias filas.

| Mecánica detectada | Dotes |
|---|---:|
| Estados graduados PF2e | 365 |
| Bonificadores tipados | 326 |
| Grados de éxito PF2e | 315 |
| Habilidades sin equivalencia directa | 165 |
| Acción de movimiento / Paso | 118 |
| Ocultación y detección | 79 |
| Desprevenido / Off-Guard | 76 |
| CD de clase PF2e | 64 |
| Daño persistente | 55 |
| Prueba plana | 54 |
| Especialización crítica | 43 |
| Economía de acciones PF2e | 38 |
| Resistencia plana | 34 |
| Recursos de foco | 18 |
| Moribundo / Herido | 15 |
| Actividades de exploración | 14 |
| Ataques múltiples (MAP) | 13 |
| Mantener un conjuro | 12 |
| Debilidad plana | 8 |
| Alzar un escudo | 5 |

Además, la revisión estructural identificó 1.343 dotes con Rule Elements, 1.531 sin ellos, 955 con predicados y 267 con al menos un `FlatModifier` tipado. El análisis original también identificó un grupo inicial de 151 dotes pasivas generales/de habilidad sin Rule Elements (14 generales y 137 de habilidad) para revisión individual; «sin Rule Elements» no significa que el texto sea automáticamente simple.

## Secuencia de revisión

1. **Taxonomía y requisitos**: especie/linaje, herencias versátiles, categoría de dote, nivel, clase, competencias, características, dotes previas, rareza y permisos.
2. **Dotes pasivas sencillas**: revisar beneficio y requisito completos; convertir a Active Effects solo cuando la ruta de D&D sea directa, reversible y comprobable.
3. **Bonificadores y aptitudes**: revisar tipos, acumulación, predicados, competencia, pericia, sentidos, tamaños, velocidades, resistencias, debilidades e inmunidades.
4. **Dotes activas y reacciones**: rediseñar activación, desencadenante, duración, usos, recuperación, concentración y costes; una acción PF2e no se convierte automáticamente en una acción D&D.
5. **Reglas sin equivalente directo**: grados de éxito, estados graduados, MAP, precisión, especializaciones críticas, acciones de exploración, foco y habilidades sin equivalencia. Mantener manual lo que no tenga una traducción fiel.
6. **Prueba por dote/familia**: test unitario de fórmula y requisitos, prueba de retirada, prevención de duplicación, prueba de regresión y, cuando afecte a la hoja o combate, validación en un mundo Foundry real.

## Qué se puede certificar hoy

El runtime ya contiene adaptaciones selectivas para modificadores de habilidades, Notes, Improvisación no entrenada, curación rápida, ataques simples, bonificadores y defensas de daño estáticas, e incrementos DamageDice con límites documentados. Cada una tiene exclusiones explícitas y pruebas sintéticas. Que una parte de una dote se automatice no certifica el resto de su descripción ni su equilibrio.

**Pendiente para la revisión íntegra:** contrastar cada descripción y `reglasFuente` del JSON local `Data/ecos-pf2e/dotes-dnd5e.json`. Ese archivo contiene texto de origen de los packs instalados y no se publica en este repositorio; el snapshot de auditoría público contiene metadatos y alertas, no las descripciones completas. No se debe declarar cerrada la revisión individual hasta disponer de ese contenido y comprobar el resultado del importador en Foundry.
