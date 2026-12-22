> **AVISO — SISTEMA HISTÓRICO, NO VIGENTE.** La progresión activa fue sustituida por el sistema de mega-dones de tres clasificaciones. La regla actual, los 14 huecos, las cadenas y el catálogo jugable están en [MEGA_DONES.md](../MEGA_DONES.md) y en `data/mega-dones.json`. Este documento se conserva como referencia de auditoría y compatibilidad; no debe usarse para crear nuevas elecciones de personaje.

# Plan de adaptación individual de dotes PF2e a D&D 5e

Estado: **en curso; no se certifica todavía el catálogo completo**.  
Fecha de referencia: 12-12-2026.  
Versión base del módulo: 3.92.88.

## Catálogo fuente online y actualización automática

El catálogo fuente de dotes se mantiene en [pf2e-dotes-fuente.json](./pf2e-dotes-fuente.json). Ya no depende de la carpeta local Data ni de que el autor suba el archivo a una conversación. El workflow [Actualizar catálogo fuente de dotes PF2e](../../.github/workflows/refresh-pf2e-feats.yml) consulta diariamente la última versión estable de PF2e, verifica la huella SHA-256 del paquete y regenera el JSON dentro de este repositorio. También admite ejecución manual y se ejecuta al integrar cambios del propio generador.

El archivo conserva el ID PF2e, descripción original, traducción española solo cuando su texto inglés de referencia coincide con la dote fuente, categoría, nivel, rasgos, requisitos, activación, frecuencia, Rule Elements completos, publicación y licencia de cada entrada. Incluye dotes normales de especie/ascendencia, clase, habilidad y generales; excluye arquetipos y categorías especiales. Si una traducción no se puede emparejar con seguridad, mantiene el texto original en inglés.

**Importante:** este catálogo es el registro fuente online para auditoría y reemplaza la necesidad de subir el JSON local para revisar dotes. No es una copia literal del antiguo exportador convertido a D&D 5e (Data/ecos-pf2e/dotes-dnd5e.json): conserva la fuente PF2e y sus reglas originales para que la adaptación se pueda contrastar sin perder información.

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

El runtime ya contiene adaptaciones selectivas para modificadores de habilidades, Notes, Aptitud polivalente (compatibilidad de Items antiguos), curación rápida, ataques simples, bonificadores y defensas de daño estáticas, e incrementos DamageDice con límites documentados. Cada una tiene exclusiones explícitas y pruebas sintéticas. Que una parte de una dote se automatice no certifica el resto de su descripción ni su equilibrio.

**Pendiente para la revisión íntegra:** contrastar individualmente el beneficio completo de cada entrada contra `docs/auditorias/pf2e-dotes-fuente.json`, usando `documentoFuenteCompleto.system.description.value`, sus requisitos, activación, frecuencia, Rule Elements y licencia. El snapshot versionado sí conserva el documento fuente completo y los campos normalizados de las 6.469 dotes; no hace falta recuperar ni subir `Data/ecos-pf2e/dotes-dnd5e.json` desde una instalación local. La fuente PF2e es material de investigación, no un catálogo de feats D&D ya aprobados. No se debe declarar cerrada la revisión individual sin una adaptación D&D concreta, sus exclusiones, pruebas de requisitos/retirada y validación del paquete.


## Actualización de cobertura · 11-12-2026 · rama de auditoría de feats

El inventario sigue siendo de **2.874 dotes** (1.613 de especie/linaje, 1.002 de clase, 227 de habilidad y 32 generales). Los estados «manual» y «no verificada» del JSON de 10-12 son una fotografía histórica de la exportación v3, no el resultado del motor actual. El importador runtime se elevó a **v24** para recalcular también documentos ya importados al actualizar el módulo.

### Recetas y automatizaciones comprobadas en esta pasada

| Dote | Integración actual | Límite que se mantiene visible |
|---|---|---|
| Aptitud polivalente (compatibilidad con Improvisación no entrenada) | Añade la mitad del bonificador de competencia D&D a pruebas de habilidades sin competencia. El bono se calcula en cada tirada y desaparece al retirar la dote. | No se acumula con otra fuente de competencia parcial o completa; no se traslada la fórmula por nivel de PF2e. |
| Medicina natural | Naturaleza entrenada se ofrece en «Curar» y en tratamiento matinal del Santuario; comparte el motor de HNT, Malherido y Secuelas. | No sustituye otras pruebas de Medicina. Sigue exigiendo Naturaleza entrenada; si también hay Medicina, se puede escoger una u otra. |
| Luchador titánico | Aumenta el límite de tamaño que describen Presa, Desarmar, Empujón (derribar/apartar) y Zancadilla; migra los seis rasgos de acciones de cualquier hoja. | La adaptación D&D usa Atletismo entrenado para dos categorías mayores y Pericia para tres. El texto de la actividad y la hoja hacen visible el límite y la acción lo bloquea automáticamente si el objetivo lo supera. Reposition no tiene aún una acción equivalente propia en el repertorio D&D de Ecos. |
| Esquiva ágil | Pregunta al defensor antes del ataque, consume su Reacción al aceptar y da +2 CA solo contra ese ataque. | Se limita a ataques de un objetivo con CA disponible; la interacción entre dos clientes todavía requiere prueba de mesa en un mundo Foundry. |
| Primeros auxilios tácticos (identidad heredada: Battle Medicine) | Acción D&D 5e separada en combate; Medicina entrenada, kit, aliado a 5 pies, CD 12, curación 1d6 + bonificador de competencia y bloqueo en el paciente hasta su Descanso Largo. | Acción y carga se consumen incluso con fallo. No aplica grados de éxito PF2e ni trata HNT, Malherido o Secuelas. |
| Recuperación robusta heredada | El Item antiguo se reconoce como la cadena D&D completa: Protocolo antitóxico (bonificador de competencia) + Resistencia antitóxica (+2), siempre que el personaje conserve Pericia en Medicina. | Solo cubre el tratamiento de venenos y la siguiente salvación contra ese veneno. Treat Disease no tiene todavía un subsistema de enfermedades en Ecos; no se certifica esa parte. |

La detección de las dotes prioritarias admite ID PF2e, sourceId o nombre/identificador exacto español/inglés. Esto sirve para fichas que conservaron el objeto pero perdieron las banderas del importador; no emplea coincidencias parciales. Se añadió también el alias exacto para Impresión de grupo, sin cambiar su límite heredado de 10/20 objetivos.

### Qué no significa esta actualización

No se declara que las 2.874 dotes estén revisadas una a una ni que sus beneficios completos estén certificados. Los recuentos de mecánicas del snapshot siguen indicando grupos de alto riesgo (365 estados graduados, 326 modificadores tipados, 315 grados de éxito, 165 habilidades sin equivalencia directa, entre otros). Las recetas de arriba cubren beneficios concretos, no borran otros requisitos o efectos pendientes de la misma dote.

El export local `Data/ecos-pf2e/dotes-dnd5e.json` no es necesario ni forma parte del flujo de edición del módulo. La revisión se realiza desde `docs/auditorias/pf2e-dotes-fuente.json`, mantenido en GitHub y actualizado diariamente mediante Actions. Ese archivo es una fuente de investigación separada del catálogo jugable: no se copian sus nombres, descripciones, IDs ni Rule Elements a los feats D&D. Cada idea debe revisarse por su efecto completo, requisitos, frecuencia y límites; el nombre por sí solo nunca basta para certificar una conversión.


## Compatibilidad heredada y migración de fichas

El catálogo original de 34 feats D&D ya no carga feats PF2e como opciones jugables. Sin embargo, el repositorio mantiene adaptadores de compatibilidad para Items PF2e que pueden existir en fichas antiguas. No se deben borrar ni renombrar esos objetos en masa: primero hay que identificar qué opciones tienen los personajes, asignarles un feat D&D original equivalente o una sustitución aprobada por el DM, y probar una migración reversible de Items y flags. Solo después se podrá retirar el adaptador PF2e correspondiente sin dejar personajes con efectos rotos.

La primera etapa ya ofrece equivalentes D&D originales para dos prioridades conocidas: **Esquiva ágil → Desvío instintivo** y **Battle Medicine → Primeros auxilios tácticos**. **Luchador titánico** ya tiene equivalentes D&D originales Presa de coloso y Dominio de colosos. **Recuperación robusta** ya tiene la cadena Protocolo antitóxico + Resistencia antitóxica; el Item antiguo activa ambos beneficios cuando la ficha tiene Pericia en Medicina. Esta compatibilidad se resuelve sin borrar ni reescribir los Items antiguos. Treat Disease permanece pendiente.

El catálogo fuente online elimina la dependencia del disco local del DM, pero no convierte automáticamente un Item PF2e preexistente en un Item D&D. Esa migración es una tarea separada, explícita y reversible.


## Etapa 3 · 11-12-2026

Se amplía el catálogo jugable a **64 feats D&D 5e originales**, tras añadir 30 diseños de habilidad/general. Las entradas principales incluyen nuevas herramientas sociales, de exploración, investigación, liderazgo y preparación, además de dos cadenas de prerrequisitos.

**Migración de Luchador titánico:**
- **Presa de coloso** (Fuerza 13, Atletismo competente) permite apresar o empujar criaturas hasta dos categorías de tamaño mayores.
- **Dominio de colosos** (Fuerza 15, Pericia en Atletismo y Presa de coloso) permite llegar a tres categorías. Solo modifica las acciones D&D Grapple/Shove; no habilita Desarmar, Zancadilla ni Reposicionar.

**Migración de Recuperación robusta:**
- **Protocolo antitóxico** (Constitución 13, Medicina competente y kit con una carga) sustituye el bono normal de +2 a la siguiente salvación contra el veneno por el bonificador de competencia del sanador, tras una prueba de Medicina exitosa.
- **Resistencia antitóxica** (Constitución 13, Pericia en Medicina y Protocolo antitóxico) añade +2 a esa salvación. El motor ya no aplica éxitos críticos, fallos críticos ni penalización por un 1 natural al tratamiento; utiliza una prueba binaria D&D.

La antigua dote se reconoce temporalmente para compatibilidad heredada. Al migrar fichas se otorga la nueva base y la avanzada según corresponda; no se borran Items antiguos hasta verificar una migración reversible. El veneno por etapas permanece señalado como regla casera de campaña, separada de los feats originales.

**Pendiente para la revisión íntegra:** contrastar individualmente cada descripción y regla fuente usando `docs/auditorias/pf2e-dotes-fuente.json`, el catálogo de investigación versionado en GitHub y actualizado diariamente mediante Actions. Este recurso sustituye la dependencia del JSON local `Data/ecos-pf2e/dotes-dnd5e.json`; no contiene el catálogo jugable D&D ni autoriza copiar textos/IDs fuente. No se debe declarar cerrada la revisión individual hasta contrastar requisitos, efecto completo y resultado del importador en Foundry.


## Actualización · Aptitud polivalente D&D 5e · 11-12-2026

La equivalencia jugable ya no reproduce el escalado por nivel del sistema de origen. Se publica como una dote original general D&D 5e: **Aptitud polivalente**, nivel 4. Concede la mitad del bonificador de competencia real a las pruebas de característica basadas en habilidades no competentes. Se excluyen las pruebas que ya incluyen cualquier fracción de competencia, las habilidades competentes, las salvaciones, los ataques y las herramientas.

La compatibilidad con Items antiguos conserva su reconocimiento, pero aplica la misma regla D&D. Los hooks V1 y V2 de dnd5e modifican solo la tirada actual; no guardan cambios permanentes en la ficha. Retirar la dote elimina el beneficio en la siguiente tirada. Las pruebas cubren la suma, la no acumulación con media competencia y la idempotencia entre ambos hooks.

## Actualización de adaptación · 3.92.56

- **Ward Medic / Médico de sala**: las fichas antiguas siguen siendo reconocidas, pero la opción jugable nueva es **Tratamiento coordinado** D&D 5e, con Pericia en Medicina. Solo permite dos pacientes con Medicina; Naturaleza no activa el beneficio.
- **Impresión colectiva**: el feat D&D original queda integrado al botón Influir con PB + Carisma, conversación de 10 minutos, comparación individual de CDs y uso por Descanso Largo. Impresión de grupo PF2e conserva una ruta de compatibilidad separada.


## Actualización de cobertura · etapa 6 · 12-12-2026

- La fuente de investigación online contiene **6.469** feats PF2e (1.696 ascendencia, 4.386 clase, 40 generales y 347 de habilidad). Es un inventario para investigar, no una lista de conversiones aprobadas.
- El catálogo jugable D&D pasa de **66 a 68** diseños originales: Ascenso experto y Salto de potencia. Ambos tienen requisitos y prerrequisitos D&D estructurados, Items Foundry propios y pruebas de regresión.
- **Empatía vegetal** se corrige a dote de clase de Druida, nivel 1; no se atribuye al Firbolg.
- **Recuperación robusta heredada** ahora conserva Protocolo y Resistencia como una sola compatibilidad de ficha, si el actor tiene Pericia en Medicina. Se prueba el bono PB + 2 en «Tratar veneno». No se concede el beneficio a una ficha con solo competencia.
- Las opciones no convertibles de manera directa (acciones de tres tiempos, foco, estados graduados, grados de éxito, efectos ligados a clases sin equivalente y reglas de subsistemas ausentes) se mantienen pendientes o se descartan. No se rellenan categorías por cantidad ni se copian reglas fuente.

La revisión completa sigue siendo individual: cada nuevo feat requiere adaptar el efecto, requisitos, uso, duración, coste, límites, retirada y pruebas. La mera presencia de una dote en el inventario de investigación no la convierte en una opción jugable.


## Actualización de cobertura · etapa 7 · 12-12-2026

- El catálogo jugable D&D pasa de **68 a 70** feats originales: **Guardado discreto** y **Lector de contratos**. Ambos tienen requisitos estructurados, documento Foundry propio y prueba de selección.
- Guardado discreto adapta la ocultación de un objeto Diminuto a las pruebas de Destreza (Juego de manos) y Percepción pasiva de D&D. No se traslada el «resultado mínimo del dado» de la fuente; una búsqueda activa no recibe ventaja.
- Lector de contratos sustituye el uso de un Saber legal no existente en D&D por Inteligencia (Investigación), con CD fija y un alcance informativo limitado al texto de acuerdos no mágicos. No certifica validez jurídica ni descubre efectos mágicos.
- **Gracia cortesana** no se convierte en un feat separado: su principal función social se solapa con la característica de trasfondo Noble (Posición de privilegio) de D&D 5e. Duplicarla daría el mismo acceso narrativo con otra etiqueta.
- **Rastreador experto** queda pendiente de una conversión de viaje que respete el ritmo de marcha y las reglas de rastreo de D&D; no se traslada directamente su penalizador numérico ni su escalado por rangos.
- **Profesional experto** queda pendiente porque depende de la economía de ingresos por tiempo libre del sistema de origen, que no debe importarse como una fórmula de oro de D&D sin un subsistema de campaña aprobado.

Las nuevas entradas de la etapa 7 son diseños originales; el catálogo fuente sigue siendo material de investigación, no una lista de opciones aprobadas automáticamente.


## Actualización de cobertura · etapa 8 · 12-12-2026

- El catálogo jugable D&D pasa de **70 a 71** feats originales: se añade **Examen forense**, con Documento Foundry propio, requisitos estructurados y pruebas de selección.
- La adaptación inicial se completa en la etapa 38: Examen forense usa Sabiduría (Medicina) CD 15 tras 5 minutos y permite una prueba inmediata de seguimiento con +2, limitada a la misma evidencia física. Se conserva una sola opción jugable y se marca el ID fuente como convertido.
- No se traslada el bonificador tipado ni la escala de competencia maestra/legendaria de la fuente. No se identifica automáticamente arma, toxina, enfermedad, autor, hora exacta o causa mágica.
- Examen forense no duplica Diagnóstico metódico: uno examina cadáveres y restos; el otro evalúa síntomas de criaturas vivas.


## Actualización de cobertura · etapa 9 · 12-12-2026

- El catálogo jugable pasa de **71 a 72** feats originales con **Paso de incógnito**. La dote traduce una idea de infiltración social a D&D: usar Engaño en vez de Sigilo cuando el personaje se integra en una multitud con una identidad y disfraz preparados.
- El selector exige Pericia en Engaño, Carisma 13 y el prerrequisito **Disfraz de reserva**. La descripción no concede invisibilidad, no evita vigilancia directa ni permite acceder a zonas restringidas.
- **Estrechar manos / Glad-Hand** no se importa literalmente. La fuente depende de una ventana obligatoria de un minuto y de reintentos ligados a grados de resultado; D&D no establece esa duración ni esos grados como regla general. Además, un reintento ilimitado podría solaparse con Negociador sereno. Queda pendiente una revisión si se diseña un beneficio nuevo, de uso acotado, distinto.
- **Vislumbrar el contenido / Glean Contents** queda fuera por ahora: leer escritura invertida o parcialmente vista es una adjudicación de Investigación; descifrar una carta sellada sin acceso físico ni magia no tiene un equivalente general D&D. Lector de contratos ya cubre el análisis de documentos no mágicos, sin revelar lo que no puede leerse.
- **A la vista / In Plain Sight** se adapta en Paso de incógnito, exigiendo Disfraz de reserva y Pericia en Engaño. No se importa la dedicación de arquetipo.
- **Porteador recio / Hefty Hauler** no se añade: los límites de Bulk no se traducen directamente a libras y pies de D&D, y una bonificación de carga genérica duplicaría el rasgo Powerful Build o dependería de la regla opcional de carga. No se inventa una escala de carga paralela.
- **Prestidigitación de ocultación / Concealing Legerdemain** queda cubierta en su función principal de esconder objetos pequeños por Guardado discreto; no se crea una segunda dote que conceda el mismo beneficio bajo otro nombre.


## Actualización de cobertura · etapa 10 · 12-12-2026

- El catálogo jugable D&D pasa de **72 a 73** feats originales con **Voz serena** (versión 10, etapa 10). Requiere Carisma 13 y competencia en Persuasión.
- La adaptación de No Cause for Alarm apoya hasta un número de aliados igual al bonificador de competencia, a 10 pies, con ventaja en su siguiente salvación para terminar el efecto que les impone Asustado, durante el minuto siguiente. El uso se limita a una vez por Descanso Largo.
- No se traslada la prueba contra CD de Voluntad, los grados de éxito ni la inmunidad temporal de PF2e. El feat tampoco borra Asustado ni crea una salvación adicional.
- **Levantarse con agilidad / Kip Up** no se añade como feat separado: la dote oficial D&D **Atleta (Athlete)** ya reduce a 5 pies el movimiento necesario para levantarse desde tumbado. Una nueva dote de Ecos duplicaría esa capacidad.
- **Palabras de aliento** sigue siendo diferente: concede PG temporales; Voz serena apoya una salvación para terminar un efecto de miedo. No se fusionan ni se sustituyen entre sí.


## Actualización de cobertura · etapa 11 · 12-12-2026

- El catálogo jugable D&D pasa de **73 a 74** feats originales con **Ojo del embustero** (versión 11, etapa 11). Requiere competencia en Engaño.
- La adaptación de Lie to Me permite usar Carisma (Engaño) en lugar de Sabiduría (Perspicacia) cuando el DM pide una prueba para valorar una mentira deliberada que una criatura te dirige durante una conversación bilateral.
- No se crea una defensa pasiva de Decepción, no se concede ventaja ni se revela la verdad. Se mantienen fuera discursos unidireccionales, textos, mensajes de terceros, omisiones y engaños involuntarios.
- No duplica Interrogador paciente: uno concede ventaja limitada a Perspicacia después de una conversación; el otro permite sustituir la habilidad al evaluar una afirmación engañosa directa.


## Actualización de cobertura · etapa 12 · 12-12-2026

- El catálogo jugable D&D pasa de **74 a 75** feats originales con **Montaje veloz** (versión 12, etapa 12). Requiere Destreza 13 y competencia en Trato con animales.
- La adaptación de Quick Mount reduce a 5 pies el movimiento necesario para montar o desmontar, una vez por turno. Mantiene la exigencia de montura dispuesta, una categoría de tamaño mayor, anatomía adecuada y proximidad de 5 pies.
- No se importa Comandar a un animal ni la economía de acciones de PF2e: las monturas D&D siguen usando sus reglas nativas de control, iniciativa y acciones.
- **Quick Coercion / Intimidación rápida** no se traslada literalmente: D&D no tiene una actividad universal Coaccionar de un minuto ni una secuencia social cuyo coste pueda reducirse sin inventar una economía de acciones. Las otras dotes sociales del catálogo ya cubren interacciones específicas.
- **Quick Contacts / Contactos rápidos** depende de rangos de Sociedad y de acciones de tiempo libre para activar redes de contactos de PF2e. No se convierte en un acceso automático a PNJ; los contactos y su disponibilidad siguen bajo adjudicación del DM y ya hay herramientas de campaña como Contactos del submundo.
- **Quick Disguise / Disfraz rápido** sigue pendiente de una regla D&D común para el tiempo de crear un disfraz. D&D permite usar el kit de disfraces en pruebas, pero no define un tiempo universal de preparación que pueda reducirse fielmente. Disfraz de reserva cubre el uso rápido de un disfraz ya preparado.


## Actualización de cobertura · etapa 13 · 12-12-2026

- El catálogo jugable D&D pasa de **75 a 76** feats originales con **Estilo de combate acuático** (versión 13, etapa 13). Requiere competencia en Atletismo.
- La adaptación de Underwater Marauder elimina solo la desventaja que las reglas subacuáticas apliquen a los ataques cuerpo a cuerpo con armas contundentes o cortantes cuando el personaje carece de velocidad de nado.
- No se traslada «Off-Guard» de PF2e como reducción de CA, porque D&D no tiene ese estado. Tampoco se obtiene velocidad de nado, protección frente al ahogamiento, movimiento adicional ni ataques a distancia sin penalización.
- En D&D 2024 las armas perforantes ya evitan la desventaja para criaturas sin velocidad de nado; por tanto, no se concede un segundo beneficio para ese tipo de arma. En mesas con otra versión de las reglas se conserva el criterio limitado a armas contundentes o cortantes que sufran esa desventaja.
- La dote se mantiene como efecto pasivo descrito en el Item, sin alterar el motor de ataque global ni remover desventajas que provengan de otras fuentes.


## Actualización de cobertura · etapa 14 · 12-12-2026

- El catálogo jugable D&D pasa de **76 a 77** feats originales: se añade **Rastros del entorno**, dote de habilidad de nivel 1.
- La idea de investigar indicios de fauna se adapta a una prueba de Sabiduría (Supervivencia) CD 13 tras 10 minutos de inspección en un radio de 300 pies. La información se limita a la presencia de señales recientes, una categoría amplia y dirección general.
- No importa la escala PF2e de competencia, ni grados de éxito, ni las acciones de exploración del sistema fuente. No se revelan especie, cantidad, identidad, posición actual o intención.
- Se diferencia de Rastreador persistente (seguir un rastro concreto) y Lector de fauna (leer el comportamiento de una bestia observada).
- El selector y el documento Foundry comprueban nivel, categoría, competencia, característica e identidad original. El DM conserva el control de la pista que se comunica; no hay detección automatizada.

La nueva entrada no reduce la deuda de revisión del inventario completo: las 6.469 dotes fuente siguen siendo material de investigación y cada adaptación requiere auditoría individual.


## Actualización de cobertura · etapa 15 · 12-12-2026

- El catálogo jugable D&D pasa de **77 a 78** feats originales con **Mimetismo del terreno**, nivel 4, Destreza 13 y competencia en Sigilo.
- La dote adapta la idea de acechar en un terreno elegido. En escombros sueltos, matorral denso o nieve acumulada, permite intentar Esconderse con ocultación ligera o media cobertura que provengan realmente de ese entorno.
- Se conserva la restricción de estar fuera de la línea de visión de los enemigos y la prueba normal de Destreza (Sigilo) CD 15. No concede ocultación automática, no supera la visión directa, no altera sentidos especiales ni crea invisibilidad mágica.
- No duplica Huellas ocultas ni Paso de incógnito; afecta a las condiciones ambientales para usar Hide, no a los rastros del grupo ni a la infiltración social.

### Ideas de la fuente revisadas y no trasladadas literalmente

- **Seguro / Assurance:** no se importa el reemplazo fijo de la tirada de d20. D&D no usa ese sustituto de competencia; una adaptación general podría solaparse con Reliable Talent del Pícaro y alterar excesivamente la distribución de resultados.
- **Forrajeador / Forager:** no se crea una segunda dote de volumen de recolección. Recolector eficiente ya duplica la cantidad obtenida en un forrajeo exitoso; la cantidad de personas abastecidas depende de las reglas de subsistencia que use el DM.
- **Contrabandista experto / Experienced Smuggler:** su función central de ocultar objetos pequeños ante observadores pasivos ya está cubierta por Guardado discreto. No se duplica el mismo beneficio con otra etiqueta.
- **Frustrar los sentidos / Foil Senses:** permanece sin adaptación automática. Blindsight, tremorsense y otros sentidos especiales no son una única regla de detección en D&D; conceder ocultación universal frente a ellos sería incorrecto.
- **Paso de pluma / Feather Step:** no se importa la acción Step de PF2e ni su economía de movimiento. D&D resuelve el terreno difícil mediante el coste normal de movimiento y oportunidades de ataque, sin una acción equivalente que pueda sustituirse literalmente.

La etapa 15 no cierra la revisión global. Cada nueva adaptación sigue necesitando un texto D&D original, requisitos verificables, límites, pruebas de selección y una explicación de qué no modifica.


## Actualización de cobertura · etapa 16 · 12-12-2026

- El catálogo jugable D&D pasa de **78 a 79** feats originales con **Mentira cautivadora**, nivel 1, Carisma 13 y competencia en Engaño.
- Tras una Influencia exitosa con Engaño sobre un NPC, el DM puede aplicar una mejora de actitud de un paso si la mentira ofrece información relevante y creíble. El DM confirma desde un botón que solo aparece en el mensaje privado de resultados.
- El uso se limita a un NPC por personaje hasta un Descanso Largo. El módulo registra el objetivo en la ficha del personaje y elimina el registro al descansar. El botón verifica skill, total/CD, ficha, NPC, actitud y uso previo; el jugador no puede pulsarlo para cambiar la actitud.
- Esto es una adaptación original de la idea de mentir de forma persuasiva; no traslada los grados de éxito de PF2e ni importa su texto/ID al documento D&D. La acción de campaña **Influir** conserva el control del DM y no fuerza obediencia.
- **Lenguaje de señas común / Common Sign Language** no se convierte en dote separada: el Player's Handbook 2024 ya la incluye entre los idiomas estándar que un personaje puede elegir. No se duplica una opción lingüística ya disponible por reglas D&D. Referencia: https://www.dndbeyond.com/sources/dnd/br-2024/creating-a-character

La etapa 16 amplía la integración social, pero no declara terminada la revisión completa de las 6.469 entradas de investigación. Cada conversión sigue necesitando validar su efecto y sus límites.


## Actualización de cobertura · etapas 17–18 · 12-12-2026

- El catálogo D&D pasa de **79 a 81** dotes originales.
- **Planificación previsora** permite preparar una unidad de equipo mundano de hasta 10 po que estuviera disponible en el último mercado visitado. El personaje paga el precio, respeta capacidad de carga y solo recupera el uso con otra oportunidad real de comprar. No crea equipo gratuito.
- **Aclimatación de campaña** requiere Constitución 13 y Pericia en Supervivencia; tras una hora de exposición compartida, concede ventaja durante ocho horas en salvaciones de Constitución contra el mismo tipo de temperatura extrema no mágica.
- Aclimatación no concede resistencia/inmunidad ni elimina agua potable, penalizaciones por armadura, exposición, daño ni peligros mágicos. La ventaja se aplica con las reglas normales de D&D y no acumula beneficios adicionales si el personaje ya supera automáticamente la salvación.
- Ambas dotes tienen documentos Foundry originales y pruebas sobre categoría, nivel, requisitos, frecuencia, coste y límites. La resolución sigue siendo manual para el DM; no se añaden acciones automáticas ni cambios permanentes de ficha.

La incorporación de estas dos ideas no certifica el inventario completo. Las 6.469 entradas fuente siguen siendo un universo de investigación; se adaptan solo ideas con equivalencia razonable en D&D 5e y sin duplicar beneficios ya presentes.


## Informe general de lectura · 3.92.85

La auditoría textual general regenerada para la base 3.92.85 está archivada en `docs/AUDITORIA_TEXTUAL_3.92.85.md`. Ese informe cubre el módulo completo (técnicas, reliquias, herramientas y dotes), por lo que no equivale a la certificación individual de los 6.469 feats fuente PF2e. Para las conversiones de dotes normales, el registro detallado sigue siendo este plan y `docs/auditorias/FEATS_DND5E_ORIGINALES.md`; cada nuevo diseño se añade solo después de comprobar requisitos, selección, límites y pruebas D&D.


## Actualización de cobertura · etapa 19 · 12-12-2026

- El catálogo jugable D&D pasa de **81 a 82** feats originales; catálogo versión 19, etapa 19.
- **Ojo crítico del comprador** adapta la idea de analizar mercancía antes de coaccionar a un comerciante. La versión D&D requiere Investigación e Intimidación competentes, una inspección de 1 minuto (Investigación CD 15) y limita el beneficio a una prueba de Intimidación con ventaja contra el mismo vendedor dentro de 10 minutos.
- El DM debe confirmar que existe un defecto o discrepancia observable y relevante. La dote no inventa defectos, no garantiza descuentos ni fuerza ventas; no toca precios, objetos ni inventario de forma automática.
- Se descarta una conversión separada de **Equilibrio firme / Steady Balance** porque el beneficio ya está cubierto por **Equilibrio sereno**. Una dote adicional duplicaría la ventaja de equilibrio y solo añadiría excepciones propias de PF2e.
- **Vasodilatación / Vasodilation** queda aplazada: su fuente combina sustitución de varias acciones médicas por sangre propia, daño autoinfligido y bonificadores tipados que escalan con cuatro rangos de competencia. Ecos tiene flujos distintos para Curar heridas de campaña y Tratar veneno; una adaptación segura necesita diseñar un único recurso/coste D&D y probar ambos flujos sin permitir curación o tratamiento gratuito. No se añadirá como texto pasivo sin integración real.
- **Spit-Take** queda aplazada: su efecto depende de los grados de éxito PF2e y de una condición Dazzled sin equivalencia directa en D&D. Convertirla en Cegado por escupir líquido sería demasiado fuerte y no sería fiel.

La fuente de investigación mantiene 6.469 dotes y cada una sigue requiriendo revisión individual. La nueva entrada se guarda solo como feat original D&D y no incorpora ID, descripción ni Rule Elements de la fuente al catálogo jugable.


## Informe general de lectura · 3.92.87

La auditoría textual global regenerada para 3.92.87 está archivada en `docs/AUDITORIA_TEXTUAL_3.92.87.md`. Abarca funciones, técnicas, reliquias, herramientas y el catálogo general del módulo; no constituye una revisión individual de los 6.469 feats PF2e ni certifica el balance de todas sus opciones. Para los feats normales, la cobertura verificable sigue siendo el catálogo D&D original, las pruebas de selector y este registro de ideas convertidas, duplicadas o aplazadas. **Ojo crítico del comprador** es un diseño puntual de la etapa 19; la deuda global no se considera cerrada.


## Actualización de cobertura · etapa 20 · 12-12-2026

- El catálogo jugable D&D pasa de **82 a 83** feats originales; catálogo versión 20, etapa 20.
- **Lector de formaciones** adapta la idea de Agudeza táctica / Tactical Acumen. No se traslada la categoría «tropa», la habilidad Warfare Lore ni el penalizador a salvaciones asociado a dirigir una tropa: esas estructuras no tienen equivalencia directa en D&D 5e. En su lugar, exige Inteligencia 13 y competencia en Historia; tras dedicar una acción a observar un grupo coordinado de al menos tres criaturas, una prueba de Inteligencia (Historia) CD 15 permite al DM comunicar una conclusión táctica observable. El efecto no revela datos ocultos ni modifica tiradas.
- Se diferencia de Planificador de batallas y Tácticas de emboscada: no otorga iniciativa ni prepara una emboscada; interpreta una formación visible.
- La auditoría del catálogo fuente sigue en curso: las 6.469 entradas requieren revisión individual y no se consideran automáticamente convertibles.
- La huella estructurada de la versión 3.92.88 se fija en `55cb07dbd57fd2d903a999c9bb70c5334bcd594082773bdf0ea5187d4da1c305`, el valor documentado en la auditoría aprobada 3.92.87. Es continuidad de una referencia existente, no aprobación tácita de cambios estructurales.

## Actualización de cobertura · etapa 21 · 12-12-2026

- El catálogo jugable D&D pasa de **83 a 84** feats originales; catálogo versión 21, etapa 21.
- **Artista virtuoso** adapta la especialización artística de *Virtuosic Performer*. Requiere competencia en Interpretación y una especialidad anotada al obtener la dote; una vez por Descanso Largo concede ventaja a una única prueba de Carisma (Interpretación) relacionada con esa especialidad.
- No se trasladan bonificadores circunstanciales escalados ni aumentos de competencia PF2e. Tampoco se concede competencia, pericia ni ventaja a pruebas de otras habilidades. La entrada es un Item de tipo feat con ID Foundry único y se ofrece desde el hueco de habilidad de nivel 1.
- No duplica **Intérprete acrobático** ni **Interpretación distractora**, cuyos usos son distintos.
- **Desactivación cautelosa / Wary Disarmament** y **Movimiento furtivo rápido / Swift Sneak** siguen pendientes: requieren resolver respectivamente las herramientas de ladrón y la economía de acción/movimiento con equivalentes D&D comprobables, no una traducción nominal.

La fuente de investigación continúa en revisión individual. Esta etapa no certifica el catálogo completo de 6.469 dotes de PF2e.

## Actualización de cobertura · etapa 22 · 12-12-2026

- El catálogo jugable D&D pasa de **84 a 86** dotes; catálogo versión 22, etapa 22.
- **Conocedor del terreno** adapta la familiaridad con un entorno: competencia en Supervivencia, elección de un terreno y +1 a una prueba de Sabiduría (Supervivencia) cuando la tarea dependa directamente de él. No concede ventaja ni permite repetir la elección.
- **Instinto de desactivación** resuelve la defensa que faltaba tras fallar al desactivar una trampa: exige Pericia con herramientas de ladrón y permite elegir +2 a la CA contra el ataque inicial o +2 a la primera salvación del efecto directamente activado. La validación de requisitos lee la competencia de herramienta del personaje; el efecto se adjudica manualmente.
- **Desactivación cautelosa / Wary Disarmament** queda cubierta por Instinto de desactivación; no se añade un segundo objeto con el mismo concepto.
- **Movimiento furtivo rápido / Swift Sneak** continúa pendiente: la acción Hide de D&D no replica por sí sola el movimiento Sneak de PF2e ni sus alternativas de excavación, trepar, vuelo o nado. No se concede velocidad completa ni se cambia la acción de esconderse por traducción nominal.
- **Forrajeador / Forager** no se duplica: Recolector eficiente ya cubre el aumento de recolección y el éxito automático PF2e no tiene un equivalente directo en los resultados binarios de D&D.
- **Acechador del terreno / Terrain Stalker** no se duplica: Mimetismo del terreno ya regula ocultarse en un entorno elegido, con condiciones D&D de ocultación y cobertura.
- **Escurrirse rápidamente / Quick Squeeze** se adapta en la etapa 24 como **Escurrirse con agilidad**: reduce el coste extra de movimiento al apretujarse, pero conserva la desventaja en ataques y salvaciones de Destreza y la ventaja de los ataques contra el personaje.
- La auditoría sigue siendo individual; esta etapa no certifica la adaptación completa de las 6.469 entradas de la fuente.

## Actualización de cobertura · etapa 23 · 12-12-2026

- El catálogo jugable D&D pasa de **86 a 87** dotes; catálogo versión 23, etapa 23.
- **Recuperación cómica / Comical Recovery**: adaptación de habilidad nivel 1 que requiere Interpretación competente. Una Reacción y una prueba de Carisma (Interpretación) permiten evitar Tumbado cuando una prueba de característica fallida o enfrentada lo causaría directamente; en enfrentadas, el resultado rival es la dificultad de comparación.
- Se elimina la dependencia de «fallo crítico» PF2e y no se importa el rider que impedía Reacciones a una criatura adyacente. La Reacción consumida limita el uso; ataques, salvaciones, conjuros y otros efectos sin prueba de característica quedan fuera.
- La prueba de Interpretación y el mantenimiento de la condición se resuelven manualmente; el Item registra acción, activación, comparación, beneficio y restricciones para que el DM pueda aplicarla sin confundirla con Equilibrio sereno (ventaja previa para mantener el equilibrio) ni Desvío instintivo (+2 CA frente a un ataque).
- La etapa no modifica main.js ni el motor de condiciones; añade la regla de mesa y la dote elegible en el selector de huecos de habilidad.

## Actualización de cobertura · etapa 24 · 12-12-2026

- El catálogo jugable D&D pasa de **87 a 88** dotes originales; catálogo versión 24, etapa 24.
- **Escurrirse con agilidad** adapta la idea de Quick Squeeze con competencia en Acrobacias y reglas nativas de apretujarse: elimina solo el coste de movimiento adicional.
- Se conservan las desventajas al atacar y en salvaciones de Destreza, así como la ventaja de los ataques contra la criatura mientras permanece apretujada. No se concede tamaño reducido, paso por aberturas menores ni velocidades especiales.
- No se importan los 5 pies por ronda ni los grados de éxito de la fuente. El Item es una dote pasiva D&D original y el selector comprueba competencia, categoría y nivel.
- La etapa no certifica las 6.469 dotes fuente; continúa la revisión individual y se mantienen pendientes las ideas sin equivalencia fiel.
## Actualización de cobertura · etapa 32

El catálogo jugable de D&D alcanza **109 dotes originales y adaptadas** (versión interna 32). Se incorporan tres opciones investigadas individualmente:

- **Auxiliar de armaduras** (Armor Assist): reducción a la mitad del tiempo normal para ponerse una armadura tras una prueba de Fuerza (Atletismo) CD 12; puede ayudar a una criatura voluntaria. No acelera la retirada ni funciona en combate.
- **Charlatán arcano** (Charlatan): una prueba de Carisma (Engaño) permite que un observador atribuya al personaje el efecto de un conjuro producido por un objeto mágico. No oculta el objeto ni altera el funcionamiento de la magia.
- **Etiqueta cortesana** (Courtly Graces): ventaja en Historia para reconocer heráldica, linajes y protocolo nobiliario; no concede títulos, acceso ni autoridad.

Los tres diseños tienen requisitos D&D estructurados y pruebas de selector. Los IDs de sus entradas fuente se marcan como ya adaptados para que no aparezcan duplicadas. La auditoría individual de los 6.469 feats de investigación sigue en curso; las etapas anteriores se detallan en FEATS_DND5E_ORIGINALES.md.
## Actualización de cobertura · etapa 33

El catálogo jugable alcanza **112 dotes originales y adaptadas D&D 5e**. Se integran tres ideas de habilidad con reglas D&D propias:

- **Carterista** (*Pickpocket*, ID `jDdOqFmZLwE4dblQ`): ventaja en Destreza (Juego de manos) para sustraer un objeto pequeño y accesible de una criatura que no advierta el intento; no permite retirar objetos empuñados, vestidos, cerrados o sujetos.
- **Sustracción sutil** (*Subtle Theft*, ID `hVZbnsDuXihggylt`): exige Carterista, Destreza 13 y Pericia en Juego de manos; dificulta que terceros adviertan un robo exitoso mediante desventaja o -5 a Percepción pasiva. No protege frente a observadores directos ni impide que la víctima note la falta después.
- **Disfraz rápido** (*Quick Disguise*, ID `e4KB4pSkx2lDBNw3`): Pericia en Engaño; reduce a una décima parte el tiempo de preparar un disfraz no mágico con kit, con mínimo de un minuto. No crea materiales, documentos ni efectos mágicos.

Se añadieron requisitos y límites expresos y se registró la equivalencia con los IDs PF2e para ocultar las entradas fuente ya convertidas. Se mantiene abierta la revisión individual de las 6.469 entradas de investigación; no todas son equivalentes válidas en D&D.

## Actualización de cobertura · etapa 34

El catálogo jugable alcanza **114 dotes originales y adaptadas D&D 5e**. Se añaden dos adaptaciones:

- **Intimidación rápida** (*Quick Coercion*, ID `ar2DUlvDK4LDcH9J`): competencia en Intimidación; reduce de un minuto a un asalto la conversación necesaria para coaccionar a una criatura. Sigue prohibida durante el combate y no obliga al objetivo a obedecer ni le impone Asustado.
- **Conocedor de sociedades secretas** (*Schooled in Secrets*, ID `lEgYzFHransLkSvI`): competencia en Arcanos; usa Inteligencia (Arcanos) para reunir información sobre organizaciones secretas y, cuando la impostura depende de sus signos o rituales, para hacerse pasar por miembro. No concede pertenencia ni acceso.

Se registran ambos IDs fuente en el mapa de equivalencias para ocultar las entradas originales y evitar duplicados. **Callejeo** se aplaza por solapamiento con Confraternizador, Ojos de la ciudad e Indagación discreta; **Aprovechar contactos** y **Contactos rápidos** esperan una definición de contactos generales separada de las dotes sociales y clandestinas ya existentes. La revisión individual de los 6.469 feats PF2e no está cerrada.


## Actualización de cobertura · etapa 35

El catálogo jugable alcanza **115 dotes originales y adaptadas D&D 5e**. Se incorpora:

- **Especialidad artesana** (*Specialty Crafting*, ID `QLeMH5mQgh28sa5o`): requiere competencia con una herramienta de artesano; el personaje elige una herramienta competente y una categoría específica de objetos no mágicos. Obtiene +2 a las pruebas de característica que el DM solicite para fabricar objetos de esa especialidad usando esa herramienta.
- No concede competencia, no crea pruebas que las reglas no exijan, no reduce tiempos, costes ni materiales, y no se aplica a reparaciones, tasación, identificación o creación de objetos mágicos.
- La prueba del selector comprueba la competencia en herramientas de artesano que ya expone la hoja. La herramienta y especialidad concreta se registran en la propia dote.

Se aplazan **Quick Repair** (no existe un tiempo universal de reparación de diez minutos que pueda reducirse a uno), **Quick Identification** (D&D ya permite *Identify* o estudiar un objeto mágico durante un Descanso Corto), **Crafter's Appraisal**, **Magical Crafting** e **Inventor** (no tienen una equivalencia general segura sin reescribir las reglas de identificación o fabricación mágica).


## Actualización de cobertura · etapa 36

El catálogo jugable alcanza **116 dotes originales y adaptadas D&D 5e**. Se añade **Reparador de campo** (*Quick Repair*, PF2e ID `ASy9AKEIRxPYUi5o`):

- Requiere competencia con al menos una herramienta de artesano.
- Concede +2 a las pruebas de característica solicitadas por el DM para reparar objetos no mágicos dañados, siempre que la herramienta competente sea apropiada para el material y el tipo de reparación.
- No reduce tiempos ni costes, no crea una prueba cuando no es necesaria, no aporta piezas ni materiales y no reconstruye objetos destruidos o componentes perdidos.
- No se aplica a fabricación nueva, tasación, identificación, objetos mágicos ni propiedades mágicas. No sustituye ni mejora automáticamente el conjuro Remendar (*Mending*).

El ID PF2e queda registrado como convertido para ocultar la dote fuente y evitar duplicados. Esta adaptación se distingue de **Especialidad artesana** (fabricación) y **Herramienta improvisada** (improvisar un instrumento sin la herramienta apropiada).


## Etapa 37 · remiendo provisional de emergencia

El catálogo alcanza **117 dotes originales y adaptadas D&D 5e**. Se incorpora **Remiendo provisional**, adaptación de *Improvised Repair* (PF2e ID `xT593tHyPkumPuzz`), traducida a una Acción de D&D 5e.

- **Nivel y familia:** nivel 4, dote general; no exige una competencia previa.
- **Uso:** con una mano libre y materiales improvisados adecuados, el personaje remienda un objeto no mágico dañado pero no destruido que sostenga o que porte una criatura voluntaria a 5 pies.
- **Efecto:** el objeto recupera temporalmente solo su función mundana básica. El remiendo termina cuando el objeto recibe daño de nuevo o se repara normalmente.
- **Límites:** no restaura puntos de golpe, no mejora la calidad, no concede bonificadores, no repone componentes ausentes y no reconstruye objetos destruidos o reducidos a 0 puntos de golpe. No funciona con objetos mágicos ni recupera propiedades o activaciones mágicas. El DM decide si el daño admite el apaño.

No sustituye a **Herramienta improvisada** (crear un útil circunstancial para una prueba), **Reparador de campo** (+2 a una reparación real con herramienta competente) ni **Especialidad artesana** (+2 al fabricar una categoría concreta). Es un apaño temporal, no una reparación duradera.

Se registra el ID de origen para ocultar la entrada PF2e y evitar duplicados. La regla queda descrita en la ficha y se adjudica manualmente; no altera PG, estados ni el motor de objetos de Foundry.


## Etapa 38 · completar la adaptación de Perspicacia forense

Se completa la conversión de **Perspicacia forense** (*Forensic Acumen*, PF2e ID `Ws9JlysHcFoz6WAQ`) mediante la dote existente **Examen forense**. No se crea otra dote con el mismo uso: se conserva su ID de catálogo y Foundry, y se actualiza la regla para ajustarla mejor a D&D 5e.

- **Uso:** examen de un cadáver o restos suficientemente conservados durante **5 minutos**, una vez por cadáver; prueba de Sabiduría (Medicina) CD 15.
- **Éxito:** el DM comunica una pista física y una categoría amplia compatible. A continuación, el personaje puede realizar una prueba inmediata de seguimiento con **+2** para profundizar en esa misma evidencia.
- **Prueba de seguimiento:** el DM determina la característica y habilidad adecuadas —por ejemplo, Investigación para analizar el patrón de una herida o Medicina para estudiar sus efectos— y limita la conclusión a lo que las señales permitan sostener.
- **Límites:** no revela automáticamente el arma, veneno, enfermedad o responsable exactos; no determina la hora exacta de muerte ni explica causas mágicas sin evidencia adicional. Los restos alterados o deteriorados pueden impedir una conclusión útil.

El ID de origen queda registrado para ocultar la entrada PF2e y evitar opciones duplicadas. No se importa la escala de rangos de competencia ni los grados de éxito PF2e. El catálogo permanece en **117 dotes** porque esta etapa completa una conversión de una dote ya existente.


## Etapa 39 · aprovechamiento de la presa

El catálogo alcanza **118 dotes originales y adaptadas D&D 5e**. Se incorpora **Aprovechamiento de la presa**, adaptación de *All of the Animal* (PF2e ID `gnH9SpdNQegDqIar`).

- **Nivel y familia:** nivel 1, dote de habilidad.
- **Requisito:** competencia en Supervivencia.
- **Uso:** dedicar 1 hora a aprovechar el cadáver de una Bestia de tamaño Grande o superior que haya muerto durante las últimas 24 horas.
- **Beneficio:** obtienes alimento suficiente para ti y una criatura Mediana adicional durante un día. Solo una vez por cadáver.
- **Límites:** la carne debe ser apta para el consumo y el DM decide si el estado del cuerpo permite aprovecharla. No hace comestible la carne venenosa, contaminada o deteriorada, no la conserva más allá de lo normal y no genera componentes, materiales valiosos ni trofeos.
- **Distinción:** **Recolector eficiente** aumenta el alimento que encuentras al forrajear; esta dote aprovecha una presa concreta. No se duplican ni sustituyen entre sí.

La diferencia restante de *Survey Wildlife* (PF2e ID `tGIXuk0XeWmG04CX`) queda completada en la **etapa 44** mediante la segunda prueba de conocimiento de **Rastros del entorno**. No se crea una dote adicional ni se duplica la inspección que ya existía. Tampoco se fuerza una dote de tasación mundana: las fuentes encontradas para evaluación de objetos son de identificación mágica o de negociación, no una tasación general compatible con D&D 5e. `Crafter's Appraisal` y `Quick Identification` continúan pendientes por afectar a la identificación mágica.


## Etapa 40 · facsímil de campo

El catálogo alcanza **119 dotes originales y adaptadas D&D 5e**. Se incorpora **Facsímil de campo**, adaptación de *Craft Facsimile* (PF2e ID `xLD9EmkEmT8hgwv7`), reescrita para las herramientas y límites de D&D 5e.

- **Nivel y familia:** nivel 4, dote de habilidad.
- **Requisito:** competencia con al menos una herramienta de artesano adecuada.
- **Uso:** con materiales disponibles, dedica 1 minuto a fabricar una imitación rudimentaria de un objeto mundano que puedas ver y que quepa en una mano.
- **Beneficio:** reproduce aproximadamente su silueta, tamaño y aspecto exterior; sirve como señuelo o sustituto visual mientras no sea examinado.
- **Límites:** no reproduce materiales, peso exacto, contenido, inscripciones legibles, sellos, mecanismos, estructura interna o propiedades mágicas. No funciona como llave, herramienta, arma, moneda, documento ni recipiente útil y no conserva el valor del original. Al examinarlo se descubre que es improvisado; quien conoce el objeto auténtico reconoce automáticamente la falsificación.

No concede una prueba de Engaño automática ni hace funcional al objeto sustituido. La dote se distingue de **Disfraz de reserva** y **Disfraz rápido**, que alteran la apariencia de criaturas, y de **Lector de contratos**, que analiza documentos reales. Se descarta el requisito de *Pathfinder Agent Dedication*, que no tiene equivalente directo en la progresión de dotes de D&D; se conserva el componente práctico de elaboración mediante competencia con herramientas de artesano.


## Etapa 41 · completar Intimidación colectiva

Se completa la equivalencia de **Intimidación colectiva** con *Group Coercion* (PF2e ID `gUqvezs2zzoTXFAI`). La dote D&D ya existía en el catálogo, por lo que no se crea una entrada duplicada: se conserva su ID de catálogo y Foundry, y se registra el ID PF2e para que el selector no ofrezca otra copia.

- **Nivel y familia:** nivel 4, dote de habilidad existente.
- **Requisitos:** Carisma 13 y competencia en Intimidación.
- **Uso:** dedicar 1 minuto a comunicar una advertencia o demostración de fuerza que puedan ver y oír los objetivos.
- **Beneficio:** una sola prueba de Carisma (Intimidación) se compara por separado con la CD de cada criatura del grupo, hasta un número igual al bonificador de competencia del personaje.
- **Límites:** el DM determina la reacción individual; no impone Asustado, obediencia, huida ni acciones contrarias a los intereses de las criaturas.

La adaptación mantiene la base de la fuente —una única coacción dirigida a varias criaturas con resultados independientes—, pero usa el bonificador de competencia de D&D como límite escalable en lugar de importar los rangos de competencia y cantidades de PF2e. Se distingue de **Impresión colectiva**, que usa Persuasión para causar una buena impresión, y de **Intimidación rápida**, que reduce el tiempo de coacción contra un objetivo.

El catálogo permanece en **119 dotes**: esta etapa registra y valida una conversión que ya existía, sin crear otra dote.


## Etapa 42 · guardado discreto frente a observadores pasivos

Se completa la equivalencia de **Guardado discreto** con *Experienced Smuggler* (PF2e ID `t3btih0O5RUwWynt`). Se conserva el ID existente de catálogo y Foundry, y se registra la fuente para impedir que se ofrezca una segunda dote duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisitos:** Destreza 13 y competencia en Juego de manos.
- **Beneficio base:** al ocultar un objeto Diminuto sobre tu persona frente a observadores pasivos, cualquier resultado del d20 inferior a **10** se trata como 10 antes de añadir el modificador.
- **Escala:** si tienes **Pericia en Juego de manos**, el mínimo del d20 aumenta a **15**.
- **Límites:** no ayuda ante una búsqueda activa, observación directa mientras ocultas el objeto ni inspección directa del lugar oculto. No oculta objetos mayores que Diminutos, no evita detección mágica y no garantiza superar la Percepción pasiva.

Se adapta el aumento de PF2e para maestría como Pericia de D&D, sin importar la categoría de competencia legendaria ni conceder éxito automático. Se elimina la ventaja anterior para evitar acumularla con el resultado mínimo; el efecto es consistente y verificable contra observadores pasivos.

El catálogo permanece en **119 dotes** porque se completa una conversión existente en lugar de crear otra.


## Etapa 43 · completar Intérprete acrobático

Se completa la equivalencia de **Intérprete acrobático** con *Acrobatic Performer* (PF2e ID `f0faBEUPtspdutKx`). La dote ya existía; se conserva su ID de catálogo y Foundry, se actualiza su texto y se registra la fuente para evitar una segunda entrada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Acrobacias.
- **Beneficio base:** puedes usar Destreza (Acrobacias) en lugar de Carisma (Interpretación) para una actuación cuyo atractivo principal sean saltos, equilibrios, giros o piruetas.
- **Beneficio adicional:** si también tienes competencia en Interpretación, sumas **+1** al resultado de esa prueba de Acrobacias.
- **Límites:** el +1 solo se aplica a la actuación acrobática; no afecta a discursos, música, actuación dramática, intentos de engaño o influencia verbal.

La conversión conserva el uso alternativo de habilidad de la dote D&D existente y traduce el +1 circunstancial de PF2e a un bonificador plano, sin duplicar el bonificador de competencia.

El catálogo permanece en **119 dotes** porque esta etapa completa una conversión existente, no crea otra dote.


## Etapa 44 · completar Rastros del entorno

Se completa la equivalencia de **Rastros del entorno** con *Survey Wildlife* (PF2e ID `tGIXuk0XeWmG04CX`). La dote D&D ya existía: se conserva su ID de catálogo y Foundry (`e03x000000000077`), sin añadir una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** Sabiduría 13 y competencia en Supervivencia.
- **Primera prueba:** se mantienen los 10 minutos de inspección del área natural de hasta 300 pies, la prueba de Sabiduría (Supervivencia) CD 13 y la información básica sobre rastros observables.
- **Segunda prueba:** tras superar la inspección, se puede realizar una prueba de conocimiento apropiada, con característica y habilidad elegidas por el DM según los indicios, para deducir más sobre las criaturas que podrían haberlos dejado.
- **Penalizador:** la segunda prueba recibe −2 al resultado total. Se elimina si el personaje tiene **Pericia en Supervivencia**, traducción D&D del dominio avanzado de la fuente.
- **Límites:** la segunda prueba no crea información que las señales no contengan. No revela automáticamente cantidad, identidad o especie exacta, posición actual ni presencia actual de las criaturas. Fallarla no revoca la información de la primera prueba.

La conversión conserva una sola inspección por área cada 24 horas y la adjudicación del DM. Se registra el ID PF2e para ocultar la entrada fuente y evitar duplicados.


## Etapa 45 · completar Lectura labial

Se completa la equivalencia de **Lectura labial** con *Read Lips* (PF2e ID `yUuU9xyotrpwpTyC`). La dote D&D ya existía; se conserva su ID de catálogo y Foundry (`e02x000000000025`), su nivel y sus requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 4, dote de habilidad existente.
- **Requisito:** competencia en Percepción.
- **Uso tranquilo:** cuando no hay presión ni dificultad, puedes leer automáticamente los labios de una criatura visible que esté a 60 pies o menos y hable un idioma que conozcas.
- **Encuentros y dificultad:** durante un encuentro o cuando el hablante se mueve, articula muy deprisa o tiene la boca parcialmente oculta, debes superar una prueba de Sabiduría (Percepción) con CD determinada por el DM.
- **Atención:** bajo presión debes mantener la vista en la boca del hablante. El DM determina si esa atención visual impide vigilar al mismo tiempo otros peligros.
- **Límites:** no permite entender idiomas desconocidos ni leer pensamientos. No importa las condiciones Fascinado o Desprevenido ni aplica penalizadores a la CA: la dificultad se resuelve con la prueba de Percepción y la atención que exige.

La equivalencia conserva la identidad de la dote D&D existente y traduce la prueba de Sociedad de PF2e a Sabiduría (Percepción). Las condiciones de PF2e que no tienen correspondencia directa se expresan como coste de atención, sin introducir estados o penalizadores ajenos a D&D 5e. El ID de origen queda registrado para ocultar la entrada PF2e y evitar duplicados.


La equivalencia de *Read Lips* (PF2e ID `yUuU9xyotrpwpTyC`) queda completada en la **etapa 45** mediante la ficha D&D existente **Lectura labial**. No se añade una segunda dote.


La equivalencia de *Predict Weather* (PF2e ID `Peyf3L7c9esRTsgR`) queda completada en la **etapa 46** mediante la ficha D&D existente **Pronóstico de intemperie**. No se crea una segunda dote.


## Etapa 46 · completar Pronóstico de intemperie

Se completa la equivalencia de **Pronóstico de intemperie** con *Predict Weather* (PF2e ID `Peyf3L7c9esRTsgR`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e02x000000000010`), nivel y requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisitos:** Sabiduría 13 y competencia en Supervivencia.
- **Uso:** observar el cielo y el entorno durante 10 minutos al aire libre; solo se permite un intento cada 24 horas.
- **CD:** 15 en condiciones normales; baja a 10 con una vista dominante de la región y sube a 25 cuando la visibilidad es muy deficiente. Se aplica solo el ajuste pertinente.
- **Información:** con éxito, el DM informa de la precipitación, temperatura y viento más probables en un radio de 5 millas durante las próximas 24 horas y de si se espera un fenómeno meteorológico natural significativo. La dote no revela necesariamente el tipo exacto ni la hora precisa del fenómeno.
- **Preparación:** si se prevé un fenómeno, obtienes **+1** a tu primera prueba de Sabiduría (Supervivencia) durante esas 24 horas para preparar refugio, ruta o equipo frente a él. El bono se consume una vez.
- **Límites:** no predice fenómenos mágicos o provocados deliberadamente ni condiciones fuera del área. Un fallo no produce información falsa. No se importan grados de éxito ni fallo crítico PF2e; la prueba usa el resultado binario D&D.

La adaptación conserva la CD y el alcance de la ficha D&D y traslada los ajustes de visibilidad a una escala D&D. Los grados de éxito de PF2e se simplifican: se conserva un único resultado de éxito, con una bonificación pequeña y consumible para preparar la respuesta.


## Etapa 47 · completar Ojo del embustero

Se completa la equivalencia de **Ojo del embustero** con *Lie to Me* (PF2e ID `Dvz54d6aPhjsmUux`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e03x000000000074`), nivel y requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Engaño.
- **Uso:** cuando una criatura te dirige una afirmación durante una conversación bilateral y el DM pide una prueba de Sabiduría (Perspicacia) para detectar una mentira deliberada, puedes realizar en su lugar una prueba de Carisma (Engaño).
- **Límites:** no se aplica a discursos unidireccionales, textos, mensajes de terceros, omisiones ni engaños involuntarios. No revela cuál es la verdad y no obliga al DM a pedir una prueba cuando no haya indicios o incertidumbre relevantes.

La fuente PF2e expresa la defensa como una CD pasiva de Engaño; en D&D 5e se conserva el diseño activo de la dote existente: el personaje realiza Engaño en lugar de Perspicacia. Esta traducción usa las pruebas de habilidad propias de D&D y mantiene el alcance conversacional bilateral. Se registra el ID PF2e para que el selector no ofrezca una segunda dote.


La equivalencia de *Lie to Me* (PF2e ID `Dvz54d6aPhjsmUux`) queda completada en la **etapa 47** mediante la ficha D&D existente **Ojo del embustero**. No se añade una dote adicional.


## Etapa 48 · completar Mirada intimidante

Se completa la equivalencia de **Mirada intimidante** con *Intimidating Glare* (PF2e ID `xQMz6eDgX75WX2ce`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e03x000000000026`), nivel y requisitos, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Intimidación.
- **Beneficio:** puedes realizar una amenaza mediante una mirada, una advertencia visual o una demostración silenciosa de fuerza. No necesitas compartir un idioma con el objetivo, siempre que pueda verte y comprenda que lo estás amenazando.
- **Límites:** la amenaza visual no transmite instrucciones ni palabras complejas, no impone la condición Asustado y no supera inmunidades al miedo. Si la interacción requiere explicar una amenaza compleja, el DM puede exigir comunicación comprensible.

La equivalencia conserva el uso de Intimidación basado en señales visuales de la fuente, adaptado al lenguaje de pruebas de D&D 5e. La ficha D&D existente ya expresa la ausencia de idioma común y los límites narrativos; la etapa registra el ID PF2e para evitar duplicados.


La equivalencia de *Intimidating Glare* (PF2e ID `xQMz6eDgX75WX2ce`) queda completada en la **etapa 48** mediante la ficha D&D existente **Mirada intimidante**. No se añade una dote adicional.


## Etapa 49 · completar Descenso amortiguado

Se completa la equivalencia de **Descenso amortiguado** con *Cat Fall* (PF2e ID `LQw0yIMDUJJkq1nD`). La dote D&D ya existía; conserva su ID de catálogo y Foundry (`e02x000000000001`), nivel y competencia requerida, sin crear una ficha duplicada.

- **Nivel y familia:** nivel 1, dote de habilidad existente.
- **Requisito:** competencia en Acrobacias.
- **Beneficio base:** trata cada caída como si su distancia fuera **10 pies menor** al calcular el daño.
- **Con Pericia:** la reducción es de **25 pies** en lugar de 10.
- **Uso:** beneficio pasivo; se aplica en cada caída, sin gastar Reacción ni usos por descanso.
- **Límites:** la distancia efectiva no baja de 0 pies. No evita la caída, no cambia la posición final ni elimina otras consecuencias adjudicadas por el DM. No se importan las escalas Maestro/Legendario de PF2e, que no tienen equivalencia directa en la progresión de competencia D&D 5e.

La conversión conserva la mecánica central de Cat Fall —acortar la distancia que cuenta para el daño— y traduce los grados de competencia a dos escalones D&D comprobables: competencia y Pericia en Acrobacias. Se registra el ID PF2e para ocultar la entrada fuente y evitar duplicados.


La equivalencia de *Cat Fall* (PF2e ID `LQw0yIMDUJJkq1nD`) queda completada en la **etapa 49** mediante la ficha D&D existente **Descenso amortiguado**. No se añade una dote adicional.


## Revisión de calidad · 22-12-2026

El inventario recibido contiene 2.874 opciones pendientes de validación individual y no debe aparecer como una lista aprobada por defecto. La búsqueda del selector trabaja sobre el índice completo, muestra un máximo de 120 resultados por render y permite filtrar por nombre, efecto, familia, clase, especie, etiquetas y requisitos.

La auditoría de nombres encontró 13 grupos con nombres repetidos; algunos son mecánicamente distintos (por ejemplo, Derribar marcial frente a Derribar mediante conjuro), por lo que no se fusionan automáticamente. Se excluye la opción que exige visión en la oscuridad y solo vuelve a conceder esa misma visión. Las mejoras de oscuridad mágica, sentidos temporales, sentidos de clase y progresiones expresamente escalonadas se mantienen separadas.

El catálogo jugable añade 21 dotes y clasifica las existentes por familias. Las nuevas fichas muestran únicamente requisitos y reglas de juego. La elegibilidad anatómica impide elegir presa múltiple sin brazos manipuladores y mantiene el vuelo condicionado a alas registradas.


La revisión anatómica añade Uhrak como especie multibrazo y excluye las extremidades secundarias no manipuladoras. Se elimina la inferencia automática de alas por Animal volador, ya que el rasgo puede representar planeo o descenso controlado en lugar de vuelo con alas.


## Actualización de cobertura · etapa 53 · 22-12-2026

- El catálogo original D&D pasa de **142 a 144 dotes**.
- **Avistador agreste** se reinterpreta como **Vigía agreste** (nivel 4), enlazado a Conocedor del terreno. Su terreno único habilita la sustitución de iniciativa y las pruebas de detección/desactivación de trampas naturales sencillas.
- **¡Eso no es natural!** se reinterpreta como **Instinto antinatural** (nivel 8), que continúa Vigía agreste y aporta vigilancia e interpretación de rastros contra aberraciones, hadas, muertos vivientes y criaturas de otros planos.
- Se descarta la parte de la dote fuente que modifica el uso de un ritual específico sin equivalencia general en D&D 5e. Tampoco se importan grados de competencia, bonificadores tipados ni selección repetible de terrenos.
- Los IDs PF2e quedan registrados en `scripts/dotes-catalogo.js` para que la fuente no se ofrezca además de las fichas D&D originales.
- La automatización queda limitada a la elegibilidad en el selector. Las pruebas y la resolución de iniciativa, Percepción o trampas son adjudicaciones manuales del DM descritas en las fichas; no se afirma que existan hooks automáticos.

La etapa no cierra la auditoría general: el inventario de investigación de 6.469 dotes sigue pendiente de revisión individual.

## Actualización de cobertura · etapa 54 · 22-12-2026

- El catálogo original D&D pasa de **144 a 145 dotes**.
- **Comentario oportuno** admite Persuasión o Interpretación mediante requisitos alternativos. La opción de Interpretación incorpora el concepto de **Interpretación de distracción** (`4UXyMtXLaOxuH6Js`) a la dote existente, sin duplicar su función de ayudar a un aliado a ocultarse o apartarse de la atención.
- **Burla incisiva** (`0GF2j54roPFIDmXf`, Comentario agudo / Bon Mot) crea una continuación de nivel 4 que sirve tanto en combate como en interacción social.
- **Poderío intimidante** (`XFJiGllNZp8Xebda`) permanece sin adaptar y sin mapear: no se oculta como duplicado, porque su bonificador pasivo y el efecto ligado al idioma no son equivalentes a **Presencia intimidante**.
- Los dos IDs fuente ya adaptados quedan asociados a sus dotes en `scripts/dotes-catalogo.js`; Poderío intimidante permanece visible hasta que tenga una conversión propia.
- Los requisitos de habilidades alternativas, la cadena y las fichas Foundry sincronizadas cuentan con pruebas nuevas. Las pruebas sociales y el efecto de combate se adjudican con reglas nativas; no se afirma automatización de estas tiradas.