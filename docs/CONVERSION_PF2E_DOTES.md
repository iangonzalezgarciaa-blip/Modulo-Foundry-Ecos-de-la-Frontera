# Dotes, especies y objetos de PF2e a D&D (3.90)

## Adaptación de la categoría de especie/linaje a D&D (3.93 · en revisión)
## Firbolg de D&D y ascendencias PF2e

Firbolg se incorpora como correspondencia exacta del identificador/nombre de especie D&D `firbolg`. El compendio PF2e estándar usado por el conversor no aporta una ascendencia Firbolg propia; por eso no se inventa una raza, una lista de herencias ni dotes nuevas, y tampoco se equipara Firbolg con Goliat (`jotunborn`) o Leshy. El selector solo podrá ofrecer dotes de ascendencia con el rasgo/slug personalizado `firbolg` si el catálogo local del DM las contiene. Las opciones especiales de campaña también pueden añadirse mediante el control manual «Compatibilidad de especie/linaje» de la ficha. El conversor omite una raza Firbolg duplicada si aparece en un compendio D&D instalado.


La categoría interna PF2e `ancestry` se presenta en D&D como **dote de especie/linaje**. No se muestra al jugador como una categoría nativa de D&D. Se conservan los identificadores y metadatos PF2e para que los compendios ya importados sigan siendo compatibles.

El selector usa correspondencias explícitas entre el identificador o nombre exacto de una especie D&D y los rasgos de ascendencia PF2e. No concede dotes por una coincidencia parcial dentro de IDs personalizados. Las especies sin una equivalencia razonable no reciben automáticamente dotes de otra especie. Las herencias versátiles tampoco se ofrecen a cualquier personaje por defecto: requieren una correspondencia de especie o compatibilidad concedida por el DM.

Correspondencias incluidas: Aasimar/Tiefling → Nephilim; Dracónido → Dragonblood; Goliat → Jotunborn; Semielfo → Humano/Elfo/Aiuvarin; Semiorco → Humano/Orco/Dromaar; Tabaxi → Catfolk; Kenku → Tengu; Forjado de guerra → Autómata; Tritón → Azarketi; Owlin/Aarakocra → Strix; Shifter → Beastkin; Hada → Sprite. Genasi se resuelve por subtipo elemental, nunca como si todos los elementos fueran la misma herencia. Las correspondencias temáticas deben revisarse con el DM cuando el concepto no sea idéntico.

La importación también consulta los compendios D&D instalados para evitar crear una segunda especie que ya exista en el sistema. El informe detallado de la adaptación individual y sus pendientes está en `docs/auditorias/PENDIENTES_DOTES_PF2E_DND5E.md`.

Pedido del autor (12-nov-2026): traer de PF2e lo **nuevo** (lo que D&D ya tiene no), **nivelado y adaptado a D&D**.

> **Importante — revisión de compatibilidad D&D (adaptador v3):** los totales siguientes son del catálogo histórico de la versión 1 y no se han recalculado con los packs PF2e instalados en el equipo del autor. No deben tomarse como conteos verificados de la nueva conversión.

| Qué | Cuánto (histórico v1) | Notas |
|---|---:|---|
| Dotes menores | 2 874 | Generales (32), de habilidad (227), de especie/linaje de origen PF2e (1 613) y de clase (1 002). Sin arquetipos ni dedicaciones. Las de clase solo de las clases con equivalente en D&D: Bárbaro, Bardo, Campeón → Paladín, Clérigo, Druida, Guerrero, Monje, Explorador, Pícaro, Hechicero, Mago, Bruja → Brujo. |
| Especies | 45 | Las de D&D (Aasimar, Dracónido, Enano, Elfo, Gnomo, Goliat, Mediano, Humano, Orco, Tiflin) se omiten. |
| Linajes (herencias PF2e) | 334 | De especie y versátiles; se filtran por compatibilidad D&D, no como elección universal. |
| Objetos | 5 723 | Venenos por etapas, alquímicos, pociones y elixires, consumibles, armas, armaduras y escudos, equipo y objetos mágicos, tesoros y contenedores. Se omiten 190 que D&D ya tiene. |

**Nivelación de dotes — adaptador v3:** una activación de 1 acción PF2e solo se registra como Acción de D&D a modo de punto de partida y queda sujeta a validación individual. Las activaciones de 2 o 3 acciones pasan a «Acción especial» y no se convierten en una Acción ni en Acción adicional: el DM debe rediseñar su coste. Las reacciones conservan el tipo Reacción, pero su desencadenante debe reescribirse para D&D. Las activaciones gratuitas quedan como acción especial pendiente de definición. «Maestro» y «legendario» de PF2e se interpretan, como máximo, como Pericia de D&D, sin inventar umbrales de nivel 7 o 15. Diplomacy se aproxima a Persuasión, pero se marca para confirmación del DM. Las habilidades sin equivalencia clara (Lore, Society, Occultism, Thievery y Crafting) quedan para confirmación del DM, no se asignan silenciosamente a otra habilidad.

Las frecuencias diarias se registran con Descanso Largo y las que son por turno con recuperación por turno. Las ventanas de minutos u horas no se convierten en Descanso Corto: Foundry lleva el gasto, pero la recuperación es manual. Las condiciones PF2e con valor numérico (Torpe, Debilitado, Indispuesto, Ralentizado, Drenado, etc.) conservan su identidad y escala en el texto; no se convierten automáticamente en Desventaja, Envenenado, Agotamiento o Aturdido de D&D. También se elimina la regla general de éxito/fallo crítico por ±10; D&D usa sus propias reglas de pruebas, salvaciones y críticos. «Alzar un escudo» no suma otro +2 a la CA porque el escudo de D&D ya concede su bonificador mientras se lleva.

**Motor de adaptación en Foundry (runtime v21):** el importador aplica las recetas de compatibilidad incluidas en el código del módulo sobre `reglasFuente` conservadas en cada JSON local. Soporta `FlatModifier` pasivos, numéricos, sin predicados y sin tipo PF2e para habilidades con equivalencia directa, salvaciones, CA, iniciativa y velocidades; aumento de PG por nivel cuando la regla fuente es exactamente `@actor.level`; `ActiveEffectLike` de competencia/pericia en habilidades con equivalencia directa; velocidades estáticas de `BaseSpeed` y vuelo igual a la velocidad a pie; visión en la oscuridad con alcance explícito o con adaptación estándar de 60 pies, marcada como parcial cuando PF2e no da una cifra; tamaño fijo; inmunidades a condiciones con equivalencia exacta; y `Strike` pasivos que sean ataques desarmados cuerpo a cuerpo con dados, tipo de daño y rasgos simples estáticos, convertidos a actividades de ataque D&D. Los `Strike` con Finesse, Agarre, alcance, opciones, predicados o rasgos adicionales permanecen manuales para no falsear sus reglas. Diplomacia, Sociedad, Ocultismo y Latrocinio permanecen manuales: sus habilidades D&D más cercanas no son equivalencias suficientemente fieles para automatizarlas. Las rutas se contrastaron con el código fuente oficial de dnd5e `release-6.0.6`: desde dnd5e 6.0 se usan `skills.<id>.roll.bonus`, `rolls.ability.*.roll.bonus`, `init.roll.bonus`, `movement.speeds.<tipo>` y `senses.ranges.<sentido>`. En dnd5e 5.2.x se conservan las rutas antiguas `bonuses.check`, `bonuses.save`, `init.bonus`, `movement.<tipo>` y `senses.<sentido>`. La versión 6.1+ mantiene el esquema moderno. Cuando una dote pasiva sin Rule Elements declara expresamente visión en la oscuridad permanente, el motor aplica la adaptación estándar de 60 pies de D&D 5e y la marca como parcial porque el texto PF2e no define un alcance numérico; no se aplica a visión mayor, temporal ni condicionada. También se aplica una receta específica a Trepador de árboles (Goblin): velocidad de trepar de 10 pies. La sinergia con Trepador de cueva (velocidad terrestre al trepar árboles) permanece pendiente porque depende de que ambas dotes estén presentes. Los modificadores tipados, reglas condicionadas, sentidos especiales, debilidades con excepciones o condiciones, grados de éxito y reglas contextuales continúan pendientes cuando no existe una traducción fiel. El runtime v21 aplica resistencia plana pasiva cuando el valor es estático, el tipo de daño tiene equivalencia directa y no existen excepciones, condiciones, doble daño ni retirada. Cada entrada tipada de daño de dnd5e se trata como una instancia: aplica la resistencia plana más alta de ese tipo a esa entrada, sin convertirla en resistencia a mitad de daño. Consulta las dotes actuales en cada aplicación, por lo que retirar la dote elimina el beneficio. El runtime v21 adapta debilidades planas pasivas con valor estático y tipo de daño equivalente: aplica la debilidad más alta de ese tipo a cada entrada tipada antes de la resistencia. No suma fuentes solapadas y se actualiza al adquirir o retirar la dote. applyOnce, excepciones, condiciones, definiciones personalizadas, materiales y tipos sin equivalencia quedan pendientes. El runtime v21 incorpora inmunidades pasivas directas a estados D&D ya mapeados y a tipos de daño D&D equivalentes, incluidas las categorías físicas o todo el daño cuando el tipo fuente lo especifica. Se evalúan por entrada tipada antes de debilidad y resistencia; excepciones, predicados, críticos, precisión, materiales y efectos de veneno no representados por daño siguen pendientes. `FastHealing` pasivo, numérico, entero y positivo se aplica al inicio del turno del combatiente mediante el evento `combatTurnChange` de Foundry, solo si conserva al menos 1 PG, sin superar su máximo y bajo autoridad del DM activo. `Improvisación no entrenada` (`9jGaBxLUtevZYcZO`) interpreta la regla remaster como nivel−2, nivel−1 desde nivel 5 y nivel completo desde nivel 7. El importador marca el beneficio en metadatos; en cada `dnd5e.preRollSkill` / `dnd5e.preRollSkillV2` añade el bono a la configuración de la tirada solo si la skill no tiene competencia, conserva cualquier bono adicional ya existente y evita duplicarlo cuando se llaman ambos hooks. No modifica de forma persistente las skills: el cálculo se actualiza con el nivel y deja de aplicarse al retirar la dote. Las dotes `GrantItem` que la conceden heredan ese bono; sus permisos adicionales para acciones entrenadas PF2e se mantienen pendientes de revisión por acción. El resumen del importador cuenta esas dotes por separado. En «Cuerpo dorado», la curación rápida 20 se automatiza, pero la alteración `deadly-d12` de ataques desarmados permanece pendiente, por lo que la dote queda parcial. Cambios de tamaño que también alteran alcance o equipo dejan ese componente pendiente. Esos beneficios se crean como Active Effects transferibles en el propio objeto, para que se apliquen al llevar la dote en la ficha y desaparezcan al quitarla. Bonificadores tipados, condicionados, dinámicos, reglas especiales y modificadores de dotes activas no se aplican como si fueran pasivos: la dote se marca **Automatización parcial** o **Efecto manual**, y su descripción explica qué debe resolver el DM. El conversor también inspecciona la redacción buscando grados de éxito, resistencias/debilidades planas, estados graduados, puntos de foco, Alzar un escudo, Mantener un conjuro, MAP/penalizador por ataques múltiples, actividades de exploración, Puntos de Héroe, Moribundo/Herido/Condenado, Desprevenido, daño persistente, ocultación y habilidades sin equivalencia. Los requisitos no reconocidos también quedan pendientes, aunque haya otros bonificadores pasivos automatizables. Las actividades de dotes activas registran su coste y consumo, pero no simulan por sí solas el efecto.

Cada documento incluye `flags.ecos-frontera.pf2e.adaptacion` con estado, efectos automáticos y pendientes, además del tipo de activación, frecuencia y `reglasFuente` originales como metadatos de auditoría. `reglasFuente` no se ejecuta en D&D: se conserva para identificar qué mecánica concreta de PF2e falta rediseñar. La pestaña de Dotes muestra ese estado en el selector y el objeto explica la conversión. El importador distingue el **formato local de datos v3** de la **versión del motor runtime**. Al cambiar las reglas de adaptación en GitHub, se incrementa únicamente `VERSION_IMPORTADOR_PF2E`; el importador y la configuración de importación leen esa misma constante. La versión 10 corrige además el paso explícito de `game.system.version` al motor para que el selector de rutas de Active Effects no reciba accidentalmente el índice de `Array.map`. La siguiente versión publicada del módulo fuerza la reimportación y recalcula los Active Effects sobre los JSON locales existentes, sin editarlos ni regenerarlos. Al recalcular `Strike`, el motor retira además la alerta genérica heredada del conversor v3; si el ataque natural se convierte sin otras incidencias, la dote no queda marcada falsamente como parcial. El runtime v17 registra también en la configuración del mundo un resumen de la importación de dotes (automáticas, parciales, manuales, sin marca, Active Effects transferibles y ataques naturales adaptados), lo muestra al DM en una notificación y lo imprime en la consola. Así se puede ver el resultado real del motor tras cada reimportación sin ejecutar una macro aparte. Solo hay que volver a ejecutar el conversor cuando cambien los compendios instalados o el formato de exportación. Cada dote incluye `compatibilidadDnd: no-verificada` y `revisionIndividual: pendiente`: «Efecto automático» describe únicamente el Active Effect ejecutable, no certifica que toda la dote esté equilibrada y adaptada como regla D&D.

**Regenerar los JSON locales (obligatorio):** ejecutar desde la carpeta del repositorio, apuntando a la carpeta `Data` de la instalación de Foundry:
```bash
python tools/pf2e/convertir_dotes.py "RUTA_A_TU_FOUNDRY/Data"
```
Esto vuelve a generar `Data/ecos-pf2e/dotes-dnd5e.json`, `razas-dnd5e.json`, `objetos-dnd5e.json` y `auditoria-dotes-dnd5e.json`. El informe de auditoría no incluye descripciones de Paizo: enumera cada dote, su estado de automatización, las mecánicas detectadas y los pendientes, y sirve para priorizar la revisión manual. Luego inicia Foundry y deja que el DM los importe, o pulsa el importador PF2e en el Menú del DM. Los JSON anteriores no sirven con el importador v3.

**Pruebas del repositorio:**
```bash
npm test
npm run test:pf2e
npm run check
```
`npm run test:pf2e` prueba el conversor Python y el motor runtime JavaScript con casos sintéticos; no necesita incluir ni publicar el texto de Paizo. Los tests generales de Foundry siguen siendo pruebas de código, no sustituyen la comprobación final en una hoja real.

**Auditoría individual fuera de Foundry:** abre `Data/ecos-pf2e/auditoria-dotes-dnd5e.json` y comparte ese archivo para revisar la distribución y los problemas detectados. Para reescribir mecánicamente las dotes una por una, también necesitaremos el JSON local `dotes-dnd5e.json`: contiene las descripciones que se obtuvieron de tus packs instalados y no se publica en este repositorio. La revisión final debe producir una adaptación D&D específica para cada dote, no una simple sustitución de palabras.

**Comprobación en Foundry (consola del DM):** después de regenerar e importar:
```js
const pack = game.packs.get("world.ecos-dotes-pf2e");
if (!pack) throw new Error("No existe world.ecos-dotes-pf2e");
const docs = await pack.getDocuments();
const cuenta = { total: docs.length, automatica: 0, parcial: 0, manual: 0, sinMarca: 0, efectosTransferibles: 0 };
for (const d of docs) {
  const a = d.flags?.["ecos-frontera"]?.pf2e?.adaptacion;
  if (a?.estado === "automatica") cuenta.automatica++;
  else if (a?.estado === "parcial") cuenta.parcial++;
  else if (a?.estado === "manual") cuenta.manual++;
  else cuenta.sinMarca++;
  cuenta.efectosTransferibles += d.effects?.filter(e => e.transfer && !e.disabled).length ?? 0;
}
console.table(cuenta);
```
Guarda el resultado de `console.table` y pégamelo para auditar cuántas dotes quedaron realmente automatizadas, parciales y manuales en el catálogo de tu instalación.

Objetos: el resto de la conversión de armas, armaduras, precios y venenos mantiene sus reglas anteriores; esta revisión v3 se centra en dotes.

**Dónde viven**: los archivos convertidos están en `Data/ecos-pf2e/` del PC del autor y en tres compendios del mundo («Dotes de PF2e (Ecos)», «Especies y herencias de PF2e (Ecos)», «Objetos de PF2e (Ecos)»). El texto es de Paizo (ORC u OGL, citado en cada documento): **no** está en este repositorio.

## Dotes menores por nivel (3.53)

`scripts/dotes-nivel.js`. Pestaña **Dotes** en las hojas de PJ (registrada en la hoja de personaje de dnd5e) con un hueco en cada nivel sin Mejora de característica:

| Nivel | 2 | 3 | 5 | 6 | 7 | 9 | 10 | 11 | 13 | 14 | 15 | 17 | 18 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Hueco | Clase | General | Especie/linaje | Clase | Habilidad | Especie/linaje | Clase | General | Especie/linaje | Clase | Habilidad | Especie/linaje | Clase | Habilidad |

- **Elegibles**: dotes de esa categoría (el hueco general admite también de habilidad), de nivel ≤ al del hueco; las de clase, de una clase del PJ y de nivel ≤ a sus niveles en ella; las de especie/linaje, de una especie D&D compatible (las correspondencias explícitas se detallan arriba) o de un linaje que el DM haya habilitado. Requisitos comprobados: competencia/pericia, característica, dotes previas; lo demás «Lo confirma el DM». Poco comunes y raras, con permiso (ajuste del mundo).
- **Sin dotes de PF2e** para su clase o su especie: ese hueco admite generales o de habilidad (o el DM elige de dónde salen).
- **Linaje** (nivel 1): solo linajes compatibles con la especie D&D del personaje o habilitados por el DM.
- **Revertir**: × del hueco, «Deshacer» del chat, ajuste «Dotes menores por nivel» del mundo. **A mano (DM)**: «Sin filtros», «Asignar una dote a mano», clase/especie/linaje para las dotes de cada PJ.
- **Aviso** al subir de nivel con botón a la pestaña. PNJ: Rasgos → «Sumar dotes de PF2e».

## Venenos por etapas y taller (3.55)

**Venenos** (`scripts/venenos.js`): el convertidor deja en cada veneno `flags.ecos-frontera.pf2e.veneno` = CD de D&D (11 + ½ nivel), incubación, duración máxima y, por etapa, el texto en español, el intervalo, el daño escalado (dados ×0,65 hacia arriba: los PG de PF2e son ~1,5 veces los de D&D) y los estados de D&D (Indispuesto → Envenenado, Inconsciente, Paralizado, Cegado, Ensordecido, Asustado, Aturdido, Apresado, Agarrado, Derribado, Petrificado). Reglas de PF2e: exposición (éxito nada, fallo etapa 1, fallo crítico etapa 2), salvación en cada intervalo (±1 o ±2), otra dosis (+1/+2), etapa 0 o duración máxima = curado. Corre con el tiempo del mundo; daño automático con «Deshacer daño»; el DM baja, sube o cura (chat y Menú del DM → «Venenos activos»). Desde el objeto: «Usar veneno» (untar arma: el próximo golpe con daño lo inyecta; o exponer a los objetivos).

**Taller** (`scripts/taller.js`): Manual 2024 con la escala de Ecos. Herramienta según el objeto, materiales = ½ precio, días = precio ÷ 10 (mín. 2) o por rareza (5/10/50/125/250; consumibles la mitad), CD por nivel de PF2e (12 + ½ nivel), rareza (12/15/18/21/25) o precio. Tirada al empezar: crítico ½ días, éxito igual, fallo ×2, fallo crítico ×2 y −½ materiales; ayudantes dividen. «+1 día» por jornada; «Cancelar» devuelve materiales; el DM termina o autoriza sin competencia/fórmula; «Deshacer» quita lo fabricado.

La pestaña de Dotes conserva el sistema de huecos por nivel de Ecos (3.53); esta revisión no cambia su progresión, sino cómo se representa y aplica cada dote importada.


### Runtime v20 · Bonificadores PF2e tipados en habilidades

El motor v20 adapta `FlatModifier` pasivos, estáticos y sin predicados de tipo circunstancia, estado u objeto cuando el selector es `skill-check` o una habilidad PF2e con equivalencia D&D directa. En cada tirada calcula el bono por tipo: los positivos del mismo tipo no se suman entre sí (se conserva el mayor), las penalizaciones del mismo tipo tampoco (se conserva la más negativa), y tipos diferentes sí se acumulan. El resultado se combina con el bono que ya llevaba la tirada y no se guarda como efecto permanente, por lo que adquirir o retirar dotes cambia el resultado inmediatamente. Competencia, potencia, modificador de característica, selectores de ataque/daño/CD y habilidades sin equivalencia directa siguen pendientes.


### Runtime v21 · Notes de habilidad

Las Notes pasivas, sin predicados, sin restricción de visibilidad ni grados de éxito, y con texto literal estático, se muestran en el mensaje de las pruebas de habilidad correspondientes. Se admiten `skill-check` y habilidades PF2e con equivalencia directa en dnd5e. Se vuelven a leer desde las dotes activas en cada tirada, por lo que desaparecen al retirar la dote. No se muestran automáticamente Notes condicionadas, con outcomes concretos, localización PF2e, HTML o referencias dinámicas.


### Runtime v22 · DamageDice

Los dados adicionales simples se aplican mediante los hooks previos al daño de dnd5e 5.2/6.x. Se admiten reglas pasivas sin predicados, con selectores `strike-damage`, `melee-strike-damage` o `ranged-strike-damage`, cantidad fija y tamaño d4/d6/d8/d10/d12. Si PF2e omite `dieSize` o `damageType`, se hereda el tamaño y el tipo del daño base del ataque cuando pueden identificarse. Los dados forman una entrada de daño separada y se resuelven en cada ataque, sin Active Effect persistente sobre el arma.

Se respetan también `critical: true` (solo en crítico, sin duplicarse) y `critical: false` (en todo impacto, sin duplicarse en crítico). Las fórmulas dinámicas, predicados, `override`, tags, daño persistente/splash y selectores ajenos a esos tres siguen pendientes. La categoría `precision` se marca parcial porque D&D no conserva una categoría de precisión independiente ni sus inmunidades.
