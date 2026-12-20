# Ecos de la Frontera · Programa de tareas

*Plan del 1 de noviembre de 2026, preparado para Ian (autor del módulo). Está escrito para que cualquier IA o persona lo retome sin más contexto.*

## Estado actualizado · 10-dic-2026

- La rama D&D es el foco activo; `main` publicó v3.91.6 el 10-dic-2026 mediante PR #14. El manifiesto, el ZIP y los informes versionados quedaron sincronizados.
- La compatibilidad nativa PF2e está **pausada por decisión del autor desde el 10-nov-2026**. Solo se mantienen los conjuros PF2e importados a D&D y las correcciones del importador D&D. Las tareas 5.2c–5.2e y la publicación 4.0.0 quedan en espera y no deben tratarse como trabajo autorizado mientras siga vigente esa decisión. La fuente de verdad es `docs/PF2E_ADAPTADOR.md`.
- Las dotes PF2e importadas siguen requiriendo revisión individual en el entorno local; no se sube al repositorio el texto de Paizo ni los JSON locales derivados de sus packs.

## Estado de 3.91.6 · 10-dic-2026

- Integración cerrada en `main` y publicada como v3.91.6: facultades Irrefutables Aster con precios obligatorios, conservación de las tres técnicas Imparables preexistentes y choque para controles hostiles vinculados a efectos, incluso sin daño.
- Se añaden ejemplos de aplicación táctica para 106 técnicas y límites documentales para los legados finales de Dhoren y Cazador; no se inventan activaciones ni se conceden dotes automáticamente.
- La CI de PR #14 completó **661 pruebas Node y 27 del adaptador PF2e**, ambas suites sin fallos, junto con las auditorías de texto, equilibrio y uso de escena y el empaquetado. La validación posterior de `push` falló únicamente porque el publicador regeneró los dos informes de versión después de la comparación; el workflow de release publicó y versionó esos informes correctamente. No equivale a una prueba en un mundo Foundry real.
- El test de integridad de texto requiere conservar la huella actual del catálogo: SHA-256 `69fb958ab1c8ca0dfbd4843ae6e5be512d1cf9aa14052a64c0eb0f610c33a032`. La referencia se conserva como baseline estructurada para 3.91.6; la huella sigue siendo idéntica a la aprobada en 3.91.5.

## 0. Cómo usar este documento

- Haz las fases en orden (0 a 5). Cada tarea cabe en una sesión corta. Revisa su campo **Dep.**: si depende de otra tarea, esa debe estar hecha.

- No hace falta leer la conversación original. Todo lo necesario está en las secciones 1 a 3 y en la propia tarea.

- Al terminar una tarea, marca \[x\] y anota la versión. Conviene guardar este archivo en el repo como docs/PLAN_TAREAS.md para que el estado quede a la vista.

- Tamaños: **S** = menos de una sesión, **M** = una sesión. Lo grande ya viene partido en a, b, c.

- Lo marcado **(a verificar)** no se comprobó. Compruébalo antes de usarlo. Si el código real contradice este documento, manda el código: anótalo en «Decisiones abiertas» (al final) y sigue.

- No hagas nada fuera de la tarea que tienes delante. No cambies la visibilidad del repositorio.

## 1. Contexto del proyecto

- **Módulo:** «Ecos de la frontera · Reglas de la casa», id `ecos-frontera`, v3.91.6 (10-dic-2026), para Foundry VTT v13–14 y dnd5e 5.2.5 o superior. Repo: https://github.com/iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera (rama main; público desde el 3-nov-2026, con actualización nativa de Foundry desde 3.9.1).

- **Mundo de uso:** «Fantasy and Agony» (D&D 5e). Existe otro mundo, «Esperanza Oculta», de Pathfinder 2e, para una campaña futura. Módulos presentes en el mundo: midi-qol, Chris's Premades, Plutonium, Active Auras, JB2A, entre otros.

- **Qué es el Verbe:** sistema de poder propio de la campaña (inspirado en anime shinobi). Se gasta como maná: la **reserva de Verbe**. Las **técnicas** se compran con **Trazos** (puntos de progreso: 4 por nivel). Cada técnica tiene **grado** 0 a 11 (como el nivel de un conjuro). Se agrupan en **ramas**: Forma, Velo, Cuerpo, Mirada, Sello, Pacto, Pulso, Hilo, Quietud, Rastro, Sangre, Umbral, Vasija. Cada rama tiene **rango** (Novato, Entrenado, Experto, Maestro, Legendario, Mítico) que limita el grado. La **naturaleza** es el elemento del personaje (Fuego, Agua, Viento, Tierra, Rayo y combinadas). El **Control del Verbe** es una habilidad de Sabiduría. Un **choque** es el enfrentamiento de dos técnicas. **Sustitución** es una defensa que gasta reacción. Los **Ocho Cerrojos** son un estado de la rama Cuerpo. **Mesa Ecos** es la herramienta del DM dentro del módulo.

- **Reglas escritas para jugadores:** en el mundo, diario «Reglas de la casa», página «10 · El Verbe · guía revisada». También README.md y docs/ del repo.

- **Datos actuales (v3.91.4):** 958 técnicas, 510 dotes y 78 reliquias. Validación automatizada de la rama principal: 661 pruebas Node y 27 del adaptador PF2e (pruebas de código; no sustituyen el playtest real).

### Mapa de código (verificado el 1-nov-2026)

| Tema                                                                | Dónde                                                                                                                                                                    |
|---------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Lógica principal del Verbe: panel, compras, choques, texto de ayuda | scripts/verbe.js (~3.900 líneas)                                                                                                                                         |
| Choques                                                             | scripts/verbe-clash.js (17 líneas) y scripts/verbe.js (función enfrentamientoAutomatico, enganchada a midi-qol.preCheckHits, preCheckSaves y preDamageRoll, ~línea 3819) |
| «Probar» naturaleza (hoy gratis)                                    | scripts/verbe.js ~línea 1476                                                                                                                                             |
| Coste de rangos (+1 Trazo desde la tercera rama)                    | scripts/verbe.js ~línea 309                                                                                                                                              |
| Plantillas de área                                                  | scripts/verbe.js (buscar template, ~líneas 684, 1675, 3529)                                                                                                              |
| Efectos y estados (incluye el estado «Cargado» del Rayo)            | scripts/verbe-effects.js                                                                                                                                                 |
| Progresión, entrenamiento, medicina, descansos                      | verbe-progression.js, verbe-training.js, verbe-medicina.js, rest-core.js                                                                                                 |
| Mesa Ecos (herramienta del DM), diagnóstico, NPC, recibos           | scripts/mesa\*.js y scripts/main.js (~10.000 líneas: no leer entero, usar grep)                                                                                          |
| Resultados 1 y 20 naturales                                         | scripts/azar\*.js                                                                                                                                                        |
| Catálogo de técnicas                                                | data/verbe.txt (parece codificado; **no editar a mano**; se genera con tools/\*.mjs, ver tarea 0.3)                                                                      |
| Pruebas y auditorías                                                | tests/\*.test.mjs y tools/\*.mjs                                                                                                                                         |

### Reglas del repositorio (de AGENTS.md)

- Cada versión terminada exige: misma versión en module.json y package.json, entrada en CHANGELOG.md, pruebas y empaquetado ejecutados, y un **GitHub Release** (tag vX.Y.Z, ZIP ecos-frontera-X.Y.Z.zip y module.json). No sobrescribir versiones ya publicadas. El flujo .github/workflows/release.yml publica al cambiar la versión en main.

- package.json declara ecosUpdateMode: private (actualizador local con GitHub CLI). No incrustar tokens en el módulo.

- Comandos: npm test (node --test), npm run check, npm run catalog:audit, npm run balance, npm run audit:text, npm run audit:balance, npm run package.

- El repo documenta que la comprobación dentro de un Foundry real sigue pendiente. No afirmes «probado en Foundry» si no lo probaste.

## 2. Decisiones del autor (obligatorias, no reabrir)

- **D1 · Naturalezas ocultas.** La naturaleza primaria **y** la secundaria quedan ocultas. Descubrirlas cuesta Trazos y pasa por entrenamiento: prueba de dados y días correctos. El DM decide caso a caso si el descubrimiento es secreto o lo elige el jugador, pero siempre debe existir la opción secreta. No se desbloquean técnicas elementales hasta completarlo. Quien no quiera naturaleza elemental necesita formas **no elementales**.

- **D2 · Clones.** Deben existir clones de sombra y elementales, con mejoras y dotes. Son **caros**. Al disiparse, el usuario recibe los **recuerdos, experiencias sensoriales y aprendizajes** del clon (**no XP**). Con dotes se abaratan hasta el nivel del Tajū Kage Bunshin de Naruto.

- **D3 · Reserva por dados.** El máximo de Verbe por nivel se gana con dados desde que se despierta, como los PG. Debe quedar cerca de la tabla actual (167 al nivel 20) pero con variación. **Sin mínimo garantizado**: si a alguien no le alcanza, lo compensa con dotes o con Trazos que dé el DM por rol. Meta de diseño: los oponentes deben ser **impredecibles**. Nadie debe deducir PG o CA desde el VD, salvo con dotes de lectura del Verbe o información dada por rol.

- **D4 · Costes.** Cuantas más ramas tenga un personaje, más caro es avanzar en las demás (incremental). Evita que alguien lo gaste todo en ser bueno en todo.

- **D5 · Sangre = familia = herencia.** Son lo mismo. Solo **una** por nacimiento. Si el personaje ignora su legado, es secreto y el DM lo decide al crear el personaje o al despertar el Verbe. Un botón activa las técnicas familiares cuando se descubren por rol. La pestaña de Verbe de la hoja muestra al DM, con claridad, qué puede aprender el jugador. Debe servir a un DM novato y enviarlo a los diarios. Supuesto a confirmar: una Mirada heredada cuenta dentro de esa única sangre; el Pacto sigue aparte (se gana en la historia).

- **D6 · Control en dados.** Aplica a **todos** los ataques del mundo (integración completa con midi-qol), no solo a las técnicas del módulo. Siempre preguntar: normal, ventaja o desventaja; si se detecta ventaja o desventaja, avisar y preguntar si la usa. Al meter estados (prone, stunned, Ardiendo, Empapado…), preguntar si lo aplica. Cuando ataca un NPC, la pregunta le llega al **jugador que defiende**. Debe haber margen para usar recursos (por ejemplo una «soul coin») que cambien el resultado.

- **D7 · Pathfinder 2e, dos proyectos.** (A) Traer los hechizos de PF2e a esta campaña D&D. (B) Dejar el módulo compatible con PF2e para la campaña de «Esperanza Oculta».

- **D8 · Edición dentro de Foundry.** Eliminar «Getsuga Tenshō» (técnica creada por el autor, no está en el repo). El DM debe poder **editar directamente en Foundry** cualquier técnica, hechizo o característica del módulo, sin ir al código. Los errores de configuración no deben llegar a la mesa (ejemplo: «Aliento de brasa» dañó al propio lanzador y no dejó colocar el cono).

- **D9 · Devolver Verbe gastado.** Botón **solo para el DM**.

- **D10 · Técnicas cargadas.** Más potentes, pero dejan al usuario vulnerable y estático. Criterio libre del implementador, con al menos 1 o 2 por forma, herencia y rama. Nombre del estado: «Canalizando» (no «Cargado», que ya usa el Rayo).

- **D11 · Biblioteca PF2e.** La **mayor cantidad posible**, sin redundar con lo que ya hay en D&D (ejemplo: bola de fuego ya existe). Única, rara, poco común o común: se tratan igual, salvo en el coste.

- **D12 · Repositorio.** Público por ahora. No cambiar su visibilidad sin orden expresa del autor.

## 3. Protocolo de cada tarea

1.  git clone https://github.com/iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera y leer AGENTS.md.

2.  Ejecutar npm test y anotar el estado de partida.

3.  Hacer **solo** la tarea. Para saber dónde tocar, usar grep; no leer archivos enteros.

4.  Añadir o actualizar pruebas en tests/. Si cambia una regla, actualizar también el texto de ayuda del panel (está dentro de verbe.js) y los docs/.

5.  Ejecutar npm test y npm run check. Si falla algo que ya fallaba antes, anótalo; no lo ocultes.

6.  Añadir una línea al CHANGELOG.md bajo la versión en curso. Solo las tareas marcadas **R** publican versión.

7.  Marcar la tarea \[x\]. No tocar datos del mundo salvo en tareas con «Mundo».

8.  Tareas «Mundo»: se hacen dentro de Foundry (con un conector de Foundry si lo hay, o con macros que ejecuta el autor desde el juego).

## Fase 0 · Preparación

- [x] **0.1 · Mapa de código** (hecha en v3.4.1: docs/MAPA_CODIGO.md) (S · Dep.: —). Crear docs/MAPA_CODIGO.md: para cada tema de la tabla de la sección 1 indicar archivo, funciones y líneas reales (con grep). Añadir dónde está la tabla de reserva de Verbe por nivel (el número 167 no aparece en scripts/, hay que buscarla), dónde se definen los estados y dónde se aplican las técnicas. Listo cuando cada fila tiene función y línea.

- [x] **0.2 · Línea base** (hecha: docs/LINEA_BASE_3.4.md) (S · Dep.: —). Ejecutar npm test, npm run check, npm run catalog:audit y npm run balance. Guardar la salida resumida en docs/LINEA_BASE_3.4.md (cuántas pasan, cuáles fallan). Listo cuando hay un punto de partida para comparar.

- [x] **0.3 · Cómo se edita el catálogo** (hecha: docs/CATALOGO_COMO_EDITAR.md) (S · Dep.: —). data/verbe.txt parece codificado. Leer tools/catalog.mjs, tools/expand-\*.mjs, tools/evolve-catalog.mjs y el script catalog:expand de package.json. Documentar en docs/CATALOGO_COMO_EDITAR.md: cómo añadir una técnica, cómo modificarla y cómo regenerar el archivo. Desbloquea todas las tareas que crean o cambian técnicas.

## Fase 1 · Correcciones y control del jugador (publica v3.5.0)

- [x] **1.1 · Validador de técnicas mal configuradas** (hecha: scripts/verbe-validate.js, tools/validate-techniques.mjs, sección en Diagnóstico) (M · Dep.: 0.3). Crear tools/validate-techniques.mjs y una vista en el Diagnóstico de Mesa Ecos (scripts/mesa-diagnostico.js). Reglas mínimas: texto o ficha que habla de cono, línea, esfera, cubo, cilindro o área pero sin plantilla (target.template.type) es un error; técnica de daño con objetivo «uno mismo» sin ser autodaño intencional es un aviso; sin acción, alcance o duración es un aviso. Salida: informe con id de técnica y problema. Antes, revisar si tools/audit-catalog.mjs ya cubre parte. Listo cuando el informe corre sobre las 860 técnicas y hay pruebas.

- [x] **1.2 · Arreglar «Aliento de brasa» y lo que marque el validador** (hecha: tools/repair-plantillas.mjs, 79 técnicas, 0 errores y 0 avisos; conversión m→pies en escena) (M · Dep.: 1.1). Que el cono se pueda colocar y que el daño no recaiga en el lanzador. Corregir las demás técnicas señaladas (si son muchas, partir por rama). Listo cuando el validador devuelve 0 errores de plantilla.

- [ ] **1.3 · Eliminar «Getsuga Tenshō»** (preparada en 3.5.0: está en el ajuste capaVExtra, id propia-cK45Tfiv, y en ninguna ficha de personaje; el autor la borra en Mesa Ecos → Dirección → Editar técnicas → Técnicas adicionales → Borrar) (S · Dep.: —). Tarea de Mundo. No está en el repo: vive en el ajuste del mundo capaVExtra o en las técnicas propias de algún actor (ver docs/AUDITORIA_MECANICAS.md, línea ~46). Buscar «getsuga» en actores y en ese ajuste (a verificar el nombre exacto del ajuste) y borrarla con confirmación del autor. Listo cuando ya no aparece en ninguna ficha ni en el catálogo del mundo.

- [x] **1.4a · Editor del DM: técnicas propias** (hecha: Taller del DM ampliado, botón en Dirección) (M · Dep.: 1.1). Botón «Editar técnicas» en Mesa Ecos, solo DM, reutilizando «Inventar una técnica» (scripts/verbe-authoring.js) para listar, abrir y editar técnicas propias o extra. Campos: nombre, rama, grado, coste de Verbe, acción, alcance, área, duración, daño, salvación y texto. Al guardar corre el validador. Listo cuando el DM edita y guarda una técnica sin tocar código.

- [x] **1.4b · Editor del DM: capa de ediciones sobre el catálogo base** (hecha: ajuste capaVEdiciones, scripts/verbe-ediciones.js) (M · Dep.: 1.4a). Permitir cambiar cualquier técnica del catálogo base guardando solo las diferencias en el mundo (revisar cómo funciona capaVExtra), sin tocar los archivos del módulo, para que las actualizaciones no las borren. Botón «Restaurar original». Listo cuando una edición sobrevive a reinstalar el módulo.

- [x] **1.4c · Editor del DM: dotes, reliquias y hechizos** (hecha: dotes en la capa de ediciones; reliquias y hechizos con su editor nativo) (M · Dep.: 1.4b). Lo mismo para las 219 dotes y las 78 reliquias (compendio world.ecos-reliquias). Para hechizos, enlazar al editor nativo de ítems de dnd5e.

- [x] **1.5 · Preguntar ventaja o desventaja** (hecha en código: scripts/mesa-control.js; prueba real pendiente, caso «ventaja35») (M · Dep.: 0.1). Ámbito: todos los ataques del mundo. Primero revisar si las opciones propias de midi-qol (tirada rápida o preguntar) lo logran; solo si no alcanzan, programar un diálogo en un hook de midi-qol (ya se usan midi-qol.preCheckHits en main.js ~2173 y verbe.js ~3819; verificar el nombre del hook de la tirada de ataque en la versión instalada). Comportamiento: siempre preguntar normal, ventaja o desventaja; si el sistema detecta ventaja o desventaja, avisar y preguntar «¿la usas?». La pregunta va a quien controla al atacante. Ajuste de mundo para activarlo o apagarlo. Listo cuando se prueba con un ataque de jugador y otro de NPC.

- [x] **1.6 · Preguntar al aplicar estados** (hecha en código: scripts/mesa-control.js; prueba real pendiente, caso «estados35») (M · Dep.: 1.5). Cuando un ataque, salvación o técnica va a aplicar un estado (prone, stunned, Ardiendo, Empapado…), mostrar al atacante «¿Aplicar \[estado\]? \[qué provoca\]» con Sí o No. Si ataca un NPC, el aviso llega también al jugador que defiende. Listo cuando ningún estado se aplica sin pregunta (con ajuste para apagarlo).

- [x] **1.7 · Pausa para cambiar un resultado** (hecha: Moneda Antigua al fallar; ajuste pausaMoneda; caso «moneda35») (M · Dep.: 1.5). Después de tirar y antes de aplicar el efecto, abrir una pausa para que el jugador gaste un recurso que cambie el resultado. El autor mencionó una «soul coin»; probablemente sea la Moneda Antigua del módulo (confirmar en «Decisiones abiertas»). Listo cuando se puede gastar un recurso en esa pausa y queda en el recibo.

- [x] **1.8 · Botón devolver Verbe (solo DM)** (hecha: Dirección y tarjeta, con registro) (S · Dep.: —). Desde v3.4.0 existe una corrección parcial (scripts/mesa-resolucion.js: solo usos simples, solo GM principal, solo el último uso). Auditar su alcance, ponerla visible en Mesa Ecos y en el recibo del chat, y permitir una cantidad manual con registro para recursos complejos. Listo cuando el DM devuelve Verbe desde un botón visible, con registro.

- [x] **1.9 · R · Publicar v3.5.0** (publicada el 3-nov-2026: Release v3.5.0 con ZIP, module.json y actualizador) (S · Dep.: 1.1 a 1.8). Versión, CHANGELOG, pruebas, empaquetado y GitHub Release según AGENTS.md.

## Fase 2 · Reglas núcleo (publica v3.6.0)

- [x] **2.1a · Naturaleza oculta: estado** (hecha: natModo, oc1; las elementales no se ven ni se compran hasta descubrirla) (M · Dep.: 0.1). Guardar la naturaleza primaria y la secundaria como dato oculto (flags) que el jugador no ve ni usa hasta descubrirla. Mientras tanto, las técnicas elementales quedan bloqueadas. Listo cuando un personaje con naturaleza oculta no ve ni compra técnicas elementales.

- [x] **2.1b · Naturaleza oculta: descubrimiento pagado** (hecha: scripts/verbe-etapas.js; primera 3 días, CD 12, 2 Trazos; segunda 5 días, CD 14, 3 Trazos; técnica «Cambiar naturaleza del Verbe» 3 Trazos, 7 días, CD 15; etapas del Verbe con botón del DM) (M · Dep.: 2.1a). Cambiar «Probar» (verbe.js ~1476, hoy gratis): ahora paga Trazos y exige entrenamiento con prueba de dados (Control del Verbe, CD a definir y documentar) y días (usar el sistema de verbe-training.js). Resultado: descubre o no. Listo cuando el flujo completo funciona y tiene pruebas.

- [x] **2.1c · Naturaleza oculta: control del DM** (hecha: Herramientas del DM → Naturaleza secreta y Etapa del Verbe) (S · Dep.: 2.1b). Panel para que el DM fije la naturaleza en secreto, la revele, o deje elegir al jugador, caso a caso. Listo cuando el DM puede ocultar, revelar y cambiar el modo por personaje.

- [x] **2.2a · Reserva por dados: modelo** (hecha: scripts/verbe-reserva.js; 1d10, 1d10+4, 1d12, 2d10+1 por tramos; simulación en docs/ESCENARIOS_BALANCE.md) (M · Dep.: 0.1). Diseñar la tirada de Verbe por nivel desde el despertar, como los PG: dado por nivel con promedio cercano al incremento de la tabla actual y SIN mínimo (D3). Ubicar la tabla actual (tarea 0.1). Guardar las tiradas por actor. Opción por personaje: tirar o usar promedio (decide el DM). Documentar la fórmula. Listo cuando una simulación en tools/balance.mjs da totales cercanos a la tabla en promedio.

- [x] **2.2b · Reserva por dados: tirada al despertar y al subir de nivel** (hecha: tirada del DM con mensaje y registro) (M · Dep.: 2.2a). Interfaz y flujo: tirar al despertar y en cada nivel, con el resultado visible al DM y registro. Respetar las reglas de Sangre que calculan porcentajes sobre la tabla de nivel (ver diario «Ecos · Panteón y sangre divina (solo DM)»).

- [x] **2.2c · Reserva por dados: migración** (hecha: las fichas anteriores quedan en «promedio» = la tabla; al pasar a dados, lo ya ganado queda fijo) (S · Dep.: 2.2b). Los personajes existentes conservan su reserva actual como valor fijo. Pruebas de no regresión.

- [x] **2.3a · Oponentes impredecibles: ocultar datos exactos** (hecha: scripts/mesa-oponentes.js, botón en Diagnóstico, docs/OPONENTES_IMPREDECIBLES.md) (M · Dep.: —). Revisar qué ven los jugadores de un enemigo (barra de PG, CA, ficha) y qué ajustes de Foundry o midi-qol lo ocultan (a verificar). Aplicar los ajustes y documentarlos. Listo cuando un jugador no puede leer PG ni CA exactos de un enemigo.

- [x] **2.3b · Oponentes impredecibles: variación en NPC con Verbe** (hecha: «Verbe variable» en el Taller de NPC) (M · Dep.: 2.2a). En el Taller de NPC (scripts/mesa\*.js) añadir una opción «Verbe variable»: PG, CA, daño y reserva con variación acotada según rangos y ramas del NPC. Listo cuando dos NPC iguales salen distintos dentro de límites.

- [x] **2.3c · Oponentes impredecibles: lectura del Verbe por tramos** (hecha: scripts/verbe-lectura.js y botón «Leer el Verbe de los marcados») (S · Dep.: 2.3a). Revisar lo que ya dan Rastro (por ejemplo «Rastro fino») y las dotes informativas. Hacer que revelen información por tramos (lleno, a medias, poco; rango aproximado) y no cifras exactas. Documentar para el DM.

- [x] **2.4 · Costes incrementales por rama** (hecha: RECARGO_RAMAS +1 desde la 3.ª, +2 desde la 5.ª) (S · Dep.: —). Hoy: +1 Trazo por rango desde la tercera rama (verbe.js ~309; textos en ~2487, ~3040 y ~3060). Nuevo: el coste extra crece con cada rama adicional (propuesta: +1 desde la tercera, +2 desde la quinta; dejar la fórmula en una constante). Opcional: aplicarlo también al aprender técnicas de ramas no principales. Actualizar tablas y ayuda, y probar. Listo cuando el panel muestra el coste correcto con 1, 3 y 5 ramas.

- [x] **2.5a · Sangre única: unificar** (hecha: sangreDe/conflictoSangre; Mirada heredada = su sangre, trasplante no; aviso al DM de fichas con dos) (M · Dep.: 0.1). Unificar nombres y datos: sangre, familia y herencia son lo mismo (D5). Una sola por personaje. Revisar verbe-divinity.js y la rama Sangre; validar y migrar. Listo cuando no se pueden tener dos linajes.

- [x] **2.5b · Sangre única: panel del DM** (hecha: bloque «Sangre de …» en Inicio del panel, solo DM, con enlaces a los diarios) (M · Dep.: 2.5a). En la pestaña Verbe de la hoja, un bloque **visible solo para el DM** que diga en lenguaje simple: qué linaje tiene el personaje (o «secreto»), qué puede aprender ahora y qué sigue bloqueado, con frases como «este jugador puede comenzar a aprender técnicas de sangre, reliquias o legado». Con enlaces a los diarios del mundo («Mundo 10 · El Verbe por dentro», «Reglas ocultas de la Sangre» dentro de «2 · Tramas y secretos», y «Manual del DM del módulo»). Listo cuando un DM nuevo entiende el estado sin leer reglas.

- [x] **2.5c · Sangre única: botón de activación** (hecha: «Activar técnicas familiares» con nota y registro) (S · Dep.: 2.5a). Botón del DM «Activar técnicas familiares» para cuando el jugador las descubra por rol. Si el legado es desconocido, queda oculto hasta entonces. Listo cuando el botón cambia el estado y deja registro.

- [x] **2.6a · Curación y heridas: auditoría** (hecha: docs/AUDITORIA_CURACION.md) (S · Dep.: —). Revisar cómo se enlazan las dotes de medicina (verbe-medicina.js, 19 líneas; «Médico del Verbe», «Cirujano del Verbe», técnicas de Pulso) con las heridas de la casa («Herida No Tratada»; diario «Reglas de la casa», página «1 · Santuarios, descanso y heridas»; rest-core.js). Entregar docs/AUDITORIA_CURACION.md con los huecos.

- [x] **2.6b · Curación y heridas: cambios** (hecha: Pulso y Médico del Verbe en Medicina, cura excelente, magia con reposo; ajuste «Heridas graves piden reposo») (M · Dep.: 2.6a). Que la prueba de Medicina sea valiosa y que el Verbe médico pese (bonos o ventaja según la rama Pulso). Que las heridas graves exijan reposo en cama por días aunque haya curación mágica. Listo cuando el flujo está implementado y probado.

- [x] **2.7 · R · Publicar v3.6.0** (publicada el 3-nov-2026) (S · Dep.: 2.1 a 2.6).

## Fase 3 · Combate (publica v3.7.0)

- [x] **3.1a · Choque en cualquier rama: regla escrita** (hecha: docs/CHOQUE_4.md) (M · Dep.: 0.1). Hoy el choque solo acepta técnicas ofensivas «elementales o de Forma» (diario «10 · El Verbe · guía revisada»; código en verbe-clash.js y verbe.js). Regla nueva: cualquier técnica ofensiva (Cuerpo, Velo, Umbral, mentales, Hilo, etc.) puede chocar. Resolución: se compara la potencia; si hay ventaja elemental, suma 2 grados (regla actual); si **no** hay ventaja elemental, se decide con un dado (Control del Verbe de ambos). Escribirla primero en docs/CHOQUE_4.md con ejemplos (patada contra Rayo, teletransporte contra Fuego, mental contra física).

- [x] **3.1b · Choque en cualquier rama: código** (hecha: tecnicaChocable sin límite de rama; sin ventaja elemental, Control + grado) (M · Dep.: 3.1a). Implementarla en verbe-clash.js y enfrentamientoAutomatico. Actualizar tests/clash.test.mjs y la explicación de cinco pasos del panel.

- [x] **3.1c · Reacciones: romper el monopolio de Sustitución** (hecha: reaccionDefensiva por disparador del catálogo) (S · Dep.: 3.1b). La ventana de defensa debe ofrecer cualquier reacción o contratécnica válida del personaje, no solo Sustitución (hoy también hay Cortina de agua, Escudo de piedra, Paso falso y Leer el golpe). Listo cuando la lista se arma desde el catálogo por etiqueta de reacción.

- [x] **3.2a · Contratécnicas no elementales: Cuerpo e Hilo** (hecha: tools/nimerios/contra.mjs) (M · Dep.: 0.3, 3.1b). Crear técnicas de reacción o choque con el proceso de 0.3: patadas, golpes, armas suspendidas. Mínimo 2 por rama, grados 0 a 5, con costes.

- [x] **3.2b · Contratécnicas no elementales: Velo, Sello y Rastro** (hecha) (M · Dep.: 3.2a). Mentales, barreras y lectura del golpe. Mismos mínimos.

- [x] **3.2c · Contratécnicas no elementales: Umbral, Quietud, Vasija y Pacto** (hecha) (M · Dep.: 3.2a). Teletransporte, entorno, bestias. Mismos mínimos.

- [x] **3.3 · Estado «Canalizando» y regla de técnicas cargadas** (hecha: scripts/verbe-canalizar.js, Canalizar/Liberar en el panel, ayuda) (M · Dep.: 0.1). Definir en verbe-effects.js el estado «Canalizando»: el usuario no puede reaccionar ni chocar y queda estático (velocidad 0) mientras prepara. La preparación dura 2 o más turnos y cada turno sube potencia, fiabilidad, precisión o coste. Se interrumpe por daño (salvación de CON, CD 10 o la mitad del daño, la mayor), por incapacitación o por movimiento forzado. Explicarlo en la ficha de cada técnica y en la ayuda del panel. Listo cuando una técnica de prueba carga, se interrumpe y se libera. Nota: «Cargado» ya lo usa el Rayo; no reutilizar ese nombre.

- [x] **3.4a · Auditar candidatas a cargadas** (hecha: docs/AUDITORIA_CARGADAS.md) (S · Dep.: 3.3). Listar las técnicas existentes que deberían ser cargadas (Rasengan y Chidori, ver docs/REPERTORIO_SHINOBI.json, y otras de gran potencia). Informe en docs/AUDITORIA_CARGADAS.md.

- [x] **3.4b · Convertir las existentes en cargadas** (hecha: 16 en CARGADAS) (M · Dep.: 3.4a).

- [x] **3.4c · Crear 1 o 2 cargadas nuevas por forma, herencia y rama** (hecha: 11 nuevas; Mirada sin cargada propia, ver auditoría) (M, en dos lotes · Dep.: 3.4b).

- [x] **3.5a · Clones: diseño** (hecha: docs/CLONES.md) (S · Dep.: 3.3). Escribir docs/CLONES.md. Ya existen clones como técnicas: Forma «forma-clon-agua», «forma-clon-tierra», «forma-clon-madera», «forma-clon-rayo», «forma-clon-cuervos» (grados 3 a 5), Hilo «Kami Bunshin» (g3) y Pacto «Mushi Bunshin» (g3); ver docs/REPERTORIO_SHINOBI.json. Diseñar el coste alto (propuesta: el clon se lleva una parte de la reserva y de los PG del usuario, además del Verbe de la técnica), duración, límites y cómo se disipa.

- [x] **3.5b · Clones: crear el clon** (hecha: ventana de copias y Verbe, fichas «Clon de…» con 1 PG) (M · Dep.: 3.5a). Mecánica de aparición y coste.

- [x] **3.5c · Clones: recuerdos al disiparse** (hecha: tarjeta del DM con lo vivido; desde 3.39, el entrenamiento del clon acredita días a su creador con tope diario) (M · Dep.: 3.5b). D2: sin XP. Al disiparse se genera una «tarjeta de recuerdos» para el usuario con lo que el clon vio, oyó, sintió y aprendió; el DM la redacta o aprueba. Decidido el 11-nov-2026 y hecho en 3.39: el entrenamiento hecho por el clon acredita días (8 h = 1 día) con un tope diario igual a la competencia del Verbe.

- [x] **3.5d · Clones: dotes de abaratamiento y clones masivos** (hecha: Clones económicos → Clones múltiples → Legión; técnica Legión de sombras) (M · Dep.: 3.5c). Cadena de dotes que baja el coste hasta el nivel del Tajū Kage Bunshin.

- [x] **3.5e · Clones: adaptar los existentes** (hecha: cuerpos elementales al sistema nuevo; réplicas y señuelo sin cambios) (S · Dep.: 3.5b). Mover las técnicas actuales al nuevo sistema o retirarlas.

- [x] **3.6 · R · Publicar v3.7.0** (publicada el 3-nov-2026) (S · Dep.: 3.1 a 3.5).

## Fase 4 · Contenido (publica v3.8.0)

- [x] **4.1a · Magia estándar: lore** (aprobado el 3-nov-2026 con el ajuste «mismo origen»; escrito en «Mundo 6 · 1 · Cómo funciona la magia») (M · Dep.: —). Tarea de Mundo. Escribir, para aprobación del autor, por qué la magia de D&D es de aprendizaje común en este mundo y cómo convive con el Verbe. Propuesta: ampliar el diario «Mundo 6 · Magia y misterios», página «1 · Cómo funciona la magia».

- [x] **4.1b · Magia estándar: mapa de elementos** (hecha: docs/MAGIA_ESTANDAR.md; falta la aprobación del autor) (S · Dep.: 4.1a). Tabla «escuela o tipo de daño de D&D → naturaleza del Verbe» en docs/MAGIA_ESTANDAR.md. Aprobación del autor.

- [x] **4.1c · Magia estándar: entra al choque** (hecha: conjuroChocable y naturalezaConjuro) (M · Dep.: 3.1b, 4.1b). Los conjuros participan en el choque con potencia igual al nivel del espacio y el elemento del mapa.

- [x] **4.2a · Hechizos PF2e: exportar** (hecha el 3-nov-2026 leyendo el compendio del sistema PF2e 8.6.1 del disco, sin mundo PF2e: 2.017 hechizos en Data/ecos-pf2e/hechizos-pf2e.json del PC del autor; herramienta tools/pf2e/exportar_hechizos.py)

- [x] **4.2b · Hechizos PF2e: filtro de redundancia** (hecha: 1.386 únicos y 631 redundantes en Data/ecos-pf2e/filtro-pf2e.json; tools/pf2e/filtrar_redundantes.py) (M · Dep.: 4.2a).

- [x] **4.2c · Hechizos PF2e: reglas de conversión** (hecha: docs/CONVERSION_PF2E.md; licencia por hechizo según el campo de la exportación) (S · Dep.: —). Escribir docs/CONVERSION_PF2E.md: acciones de PF2e (1, 2 y 3 acciones, reacción) a acción, acción adicional, reacción o 1 minuto; rango a nivel de conjuro (truco = nivel 0); intensificar a niveles superiores; CD y salvaciones; condiciones; rasgos a tipos de daño; rareza a coste (D11). Licencia: PF2e Remaster usa ORC y el material anterior OGL (a verificar); como el repo es público, comprobarlo antes de subir texto convertido.

- [x] **4.2d · Hechizos PF2e: conversión por lotes** (hecha el 4-nov-2026 en 3.15: los 1.386 de una vez con tools/pf2e/convertir_conjuros.py; compendio world.ecos-conjuros-pf2e y listas de clase en world.ecos-listas-pf2e; registro en docs/CONVERSION_PF2E_LOTES.md) (S por lote · Dep.: 4.2b, 4.2c). Crear lotes de ~10 ítems de conjuro dnd5e (con actividades) en un compendio de mundo nuevo (propuesta: world.ecos-conjuros-pf2e). Registrar cada lote en docs/CONVERSION_PF2E_LOTES.md. Repetir hasta agotar los «únicos».

- [x] **4.2e · Hechizos PF2e: biblioteca** (hecha el 4-nov-2026 en 3.18: una página por nivel en world.ecos-listas-pf2e, por escuela y tipo, con enlaces) (S · Dep.: 4.2d). Diario índice por escuela, nivel y tipo.

- [x] **4.3 · Formas no elementales** (hecha: 20 técnicas, tools/nimerios/forma-pura.mjs) (M · Dep.: 0.3, 2.1a). Crear 20 a 30 técnicas de Forma sin elemento (proyectiles, armas de Verbe, escudos, impulsos), grados 0 a 5, para quien no tenga naturaleza elemental.

- [x] **4.4a · Lore del panteón: «Mundo 1 · Dioses y planos»** (hecha el 4-nov-2026 por el puente de Foundry: jerarquía en «1 · Índice de los dioses», Nerys y Ashka completadas en «7», páginas nuevas «25 · Seyra» y «26 · Dhoren» como dioses menores jóvenes, por decisión del autor) (M · Dep.: —). Tarea de Mundo. Fuente: diario «Ecos · Panteón y sangre divina (solo DM)», página «Pendiente · actualizar panteón…», y docs/PANTEON_3.2.md. Incorporar jerarquía, completar Nerys y Ashka y, si el autor lo decide, Seyra y Dhoren. Conservar las páginas escritas y los permisos.

- [x] **4.4b · Lore del panteón: «Mundo 10 · El Verbe por dentro»** (hecha: seis herencias nuevas en «1 · Herencias»; crecimiento primigenio, técnicas, los dos hitos y la diferencia entre sangre, Mirada, tradición y culto en «0 · Qué hay aquí») (M · Dep.: 4.4a). Añadir herencias nuevas, crecimiento primigenio, técnicas y los dos hitos. Separar sangre, Mirada, tradición y culto.

- [x] **4.4c · Lore del panteón: «Tramas · Los portadores y sus dones»** (hecha: cada etapa con su técnica, nivel mínimo y el techo de cada portador según su sangre, sin revelaciones nuevas; la nota del panteón queda como «Hecho») (S · Dep.: 4.4a). Enlazar la progresión de Maethra (Eco, Paso, Voz, Señorío) sin adelantar revelaciones. Revisar las versiones para jugadores antes de revelar nombres verdaderos.

- [x] **4.5a · Diarios y compendios: inventario y permisos** (hecha: docs/DIARIOS_INVENTARIO.md, 56 diarios, sin fugas en lo que ven los jugadores) (S · Dep.: —). Tarea de Mundo. Informe de qué diarios existen, qué ven los jugadores y qué falta por rama, dote, reliquia y naturaleza.

- [x] **4.5b · Diarios para jugadores** (3.11: «11 · Compendio del Verbe», generado por scripts/verbe-compendio.js) (M · Dep.: 4.5a). Ampliar, sin secretos, el compendio de cada cosa.

- [x] **4.5c · Diarios solo para el DM** (3.11: «Ecos · Compendio del Verbe (solo DM)») (M · Dep.: 4.5a). Lo mismo, con notas de uso y secretos.

- [x] **4.5d · Aplicar permisos** (S · Dep.: 4.5b, 4.5c). Los permisos se cambian desde la interfaz de Foundry o con una macro; un conector de Foundry puede no poder hacerlo (verificado: el conector no puede). *3.11: los pone el propio módulo al crear los compendios (el de jugadores, como la guía; el del DM, cerrado).*

- [x] **4.6a · Plantillas de NPC: inventario** (hecha: faltaban comercio, contrabando, autoridad imperial, cazadores, culto, desertores, bandidos, portadores, resonantes del bosque y vigías) (S · Dep.: —). Hoy hay 7 plantillas narrativas en el Taller de NPC y 23 plantillas de combate en el diario «4 · Plantillas de combate». Listar huecos según el ambiente de la campaña (Arcegris, la frontera, el Vorrh).

- [x] **4.6b · Plantillas de NPC: crear ~10 nuevas** (hecha: 10 nuevas, 17 en total) (M · Dep.: 4.6a).

- [x] **4.7a · Iconos: estrategia** (hecha: docs/ICONOS.md, solo iconos de dnd5e) (S · Dep.: 0.3). Mapa «rama + elemento → icono». Fuentes permitidas: iconos del núcleo de Foundry, del sistema dnd5e y los 14 SVG de icons/. Fuentes externas solo con licencia libre, registrando la atribución en docs/CREDITOS_ICONOS.md (por ejemplo game-icons.net, que a mi entender exige atribución CC BY 3.0: a verificar).

- [x] **4.7b · Iconos de técnicas** (hecha: al armar la ficha) (M, por lotes de ramas · Dep.: 4.7a). Aplicar vía el proceso de 0.3.

- [x] **4.7c · Iconos de dotes** (hecha: por categoría) (M · Dep.: 4.7a).

- [x] **4.7d · Iconos de reliquias** (revisada: conservan sus iconos propios) (S · Dep.: 4.7a).

- [x] **4.8 · R · Publicar v3.8.0** (S · Dep.: 4.1 a 4.7). *Publicada el 3-nov-2026; quedan 4.1a (aprobar lore), 4.2a/b/d/e (datos del mundo PF2e), 4.4 (Seyra y Dhoren) y 4.5 (diarios, con Foundry conectado).*

## Fase 5 · Proyectos grandes (publica v4.0.0)

- [x] **5.1a · Música de YouTube: investigación** (3.9.0, docs/MUSICA_YOUTUBE.md) (S · Dep.: —). Buscar módulos existentes que reproduzcan YouTube sincronizado en Foundry (a verificar que existan). Límites: usar solo el reproductor oficial incrustado; no extraer ni descargar audio (contraviene los términos de YouTube). Entregar un informe con recomendación.

- [x] **5.1b · Música de YouTube: prototipo** (3.9.0, scripts/mesa-musica.js; sin probar en Foundry) (M · Dep.: 5.1a). Panel del DM: pegar enlace, reproducir, pausar y volumen; cada jugador lo oye en su cliente, sincronizado por socket.

- [x] **5.1c · Música de YouTube: cola y ajustes** (S · Dep.: 5.1b). (3.9.0: cola de 50, paso automático, volumen por equipo)

- [x] **5.2a · Compatibilidad PF2e: inventario de acoplamiento** (3.9.0, docs/PF2E_ACOPLAMIENTO.md: 18 a 26 sesiones y siete decisiones del autor) (M · Dep.: 0.1). Hoy el repo no menciona Pathfinder en absoluto (verificado). Listar todo lo atado a dnd5e: campos system.\*, actividades, uso de midi-qol, descansos. Punto de partida: grep -n "dnd5e\\system\\\\midi-qol" scripts/\*.js. Entregar docs/PF2E_ACOPLAMIENTO.md con una estimación del esfuerzo.

- [x] **5.2b · Compatibilidad PF2e: diseño del adaptador** (M · Dep.: 5.2a). Interfaz común para tiradas, recursos, descansos, actividades, estados y plantillas. **Pausa:** el autor aprueba el diseño antes de seguir. *Diseño escrito el 4-nov-2026 (docs/PF2E_ADAPTADOR.md); el autor aprobó las propuestas A a H ese mismo día, con matices en E, F y G.*

- [ ] **5.2c · Compatibilidad PF2e: refactor del lado dnd5e** **(PAUSADA — no ejecutar hasta que el autor reactive PF2e)** (empezada el 4-nov-2026 en 3.19: capa scripts/sistema/ y mercader.js y combate-tactico.js ya pasan por ella; en 3.20, verbe.js y las heridas y los descansos de main.js; en 3.21, el resto de main.js; en 3.22, la Mesa, el azar, las reliquias y el combate táctico, con lo que todas las lecturas simples pasan por la capa; en 3.23, los ganchos dnd5e.* con nombres de Ecos; faltan las traducciones de la tabla (cambiosDeEfecto, datosTecnica, areaDeTecnica, muerte); avance en docs/PF2E_ADAPTADOR.md) (M, repetir por archivo · Dep.: 5.2b). Mover lo específico de dnd5e detrás del adaptador sin cambiar el comportamiento; las pruebas deben seguir en verde.

- [ ] **5.2d · Compatibilidad PF2e: adaptador PF2e** **(PAUSADA — no ejecutar hasta que el autor reactive PF2e)** (M, repetir por área · Dep.: 5.2c). Reserva de Verbe como recurso propio, técnicas como acciones o hechizos de PF2e, estados y tiradas.

- [ ] **5.2e · Compatibilidad PF2e: prueba en «Esperanza Oculta»** **(PAUSADA — tarea del mundo; no ejecutar hasta que el autor reactive PF2e)** (S · Dep.: 5.2d). Tarea de Mundo.

- [ ] **5.3 · R · Publicar v4.0.0** (S · Dep.: 5.1 y 5.2).

## Decisiones abiertas

Respuestas del autor del 3 de noviembre de 2026 (ya no están abiertas):

1.  «Soul coin» = la **Moneda Antigua** del módulo (`system.currency.soul`; se unificaron en la v1.x). (1.7)

2.  **Sí:** una Mirada heredada es la única sangre del personaje. El Pacto va aparte (se gana en la historia). Un ojo trasplantado no cuenta como sangre. (2.5a)

3.  **Clones:** al usar la técnica se pregunta cuánto Verbe se le transfiere y cuántas copias se crean (muy opcional). Cada copia aparece como una ficha nueva «clon de <nombre>» en el campo, con **1 PG** y el Verbe transferido; puede usar técnicas. Si la destruyen, ese Verbe se pierde. Clones sólidos: se pueden infundir con una naturaleza; el de sombras es Verbe puro (técnica rara, como el pergamino prohibido). (3.5)

4.  Estados cuando ataca un NPC: se mantiene el supuesto (decide el DM; el jugador que defiende recibe aviso y puede usar reacciones o recursos). (1.6)

5.  Seyra y Dhoren: **sí, como dioses menores jóvenes** (respuesta del 3-nov-2026). (4.4)

6.  Licencias de PF2e: el contenido de PF2e importado de su mundo **queda en su mundo** y no se sube al repositorio público (respuesta del 3-nov-2026). (4.2, 5.2)

7.  **Naturaleza:** se descubre como en la serie, desde un nivel equivalente a *chunin* (nivel 5) o a un *genin* muy entrenado (nivel 3 con rango Entrenado en Forma). «3 Trazos, 7 días, CD 15» es el precio de una técnica aparte: **Cambiar naturaleza del Verbe**. Además, el Verbe se aprende **por etapas**: nadie lo usa al empezar, y si conocen a un maestro o a un aprendiz por rol, el DM pulsa un botón que les abre la siguiente etapa y más ramas. Debe quedar muy claro para el DM. (2.1)

8.  **Ramas:** +1 Trazo por rango desde la 3.ª rama y +2 desde la 5.ª. (2.4)

9.  **PF2e (5.2b):** agotamiento → Fatigado y Drenado; descanso corto → Tratar heridas y Reenfocar, con recuperaciones más largas que en PF2e (la muerte definitiva es más difícil a cambio); heridas → Moribundo y Herido más las reglas de la casa; Moneda Antigua → Puntos de Héroe; técnicas → acciones con coste en Verbe; un solo módulo. (respuestas del 3-nov-2026)

10. **Lore 4.1a:** aprobado, con el matiz de que la magia y el Verbe tienen el mismo origen: una moldea la realidad, la otra usa la energía interna, y no existe una sin la otra. (respuesta del 3-nov-2026)

## Registro de progreso

| Fecha | Tarea | IA o persona | Resultado | Versión |
|-------|-------|--------------|-----------|---------|
| 3-nov-2026 | 0.2, 0.3 | Claude | Línea base y guía del catálogo; decisiones 1–4, 7 y 8 respondidas | 3.4.1 (sin versión nueva) |
| 3-nov-2026 | 1.1, 1.2 | Claude | Validador (860 técnicas, 0 errores, 0 avisos tras corregir 79) y plantillas convertidas a la escena | Sin publicar (3.5.0) |
| 3-nov-2026 | 1.3–1.8 y pendientes de 2.7 | Claude | Editor del DM y capa de ediciones; ventaja, estados, moneda, devolver Verbe; descanso corto, naturaleza −1, defensas fuera de combate. Getsuga localizada (la borra el autor) | Sin publicar (3.5.0) |
| 3-nov-2026 | 1.9 | Claude | Release v3.5.0 publicado por el flujo (ZIP, module.json, Ecos-Actualizar.ps1, .bat) | 3.5.0 |
| 3-nov-2026 | 2.1–2.7 | Claude | Etapas, naturaleza oculta, ramas, reserva por dados, sangre única, oponentes, curación. Release v3.6.0 | 3.6.0 |
| 3-nov-2026 | 3.1–3.6 | Claude | Choque en cualquier rama, defensas del catálogo, 18 contratécnicas, Canalizando y 27 cargadas, clones con ficha; corrección del alcance en pies (Cuerpo), ventanas y nombres ocultos. Release v3.7.0 | 3.7.0 |
| 3-nov-2026 | 4.1–4.8 | Claude | Conjuros en el choque, 20 formas puras, 10 plantillas de NPC, iconos, reglas y macro de PF2e; borrador de lore 4.1a para aprobar. Release v3.8.0 | 3.8.0 |
| 3-nov-2026 | 5.1a–c, 5.2a | Claude | Música de YouTube sincronizada con el reproductor oficial (cola, volumen por equipo); inventario de acoplamiento a dnd5e. 5.2b espera la aprobación del autor. Release v3.9.0 | 3.9.0 |
| 3-nov-2026 | Actualizaciones | Claude | El autor hizo público el repositorio: manifiesto y descarga nativos de Foundry; se retira el actualizador de Windows. Release v3.9.1 | 3.9.1 |
| 3-nov-2026 | Compatibilidad | Claude | Foundry 14.370 y dnd5e 6.0.6 revisados con el mundo abierto: mensajes del chat, modos, efectos, estados, taller de NPC; panel del Verbe con filtros, favoritas y paso a paso; repetir canción. Release v3.10.0 | 3.10.0 |
| 4-nov-2026 | 4.1a, 4.2a–b, 4.4, 4.5, 5.2b | Claude | Lore de la magia aprobado y escrito; 2 017 conjuros de PF2e exportados y 1 386 únicos tras el filtro (en el mundo del autor); panteón en los diarios; inventario de diarios y compendios del Verbe; diseño del adaptador PF2e; prueba en vivo de 3.10; alias para adv-reminder; limpieza del actualizador de Windows. Release v3.11.0 | 3.11.0 |
| 4-nov-2026 | Pedidos del autor | Claude | Acciones de cualquiera en todas las hojas; el 20 ya no duplica el daño y el 20 y el 1 traen efectos; técnicas con arma, manos libres y preparación; choque solo con Verbe; Monedas por Trazos y mercader extraño; sangre que responde = Sangre Antigua; nombres de tu mundo; README para usuarios. 5.2b aprobada. Propuestas tácticas y de lore PF2e esperando al autor (docs/COMBATE_TACTICO.md). Release v3.12.0 | 3.12.0 |
| 4-nov-2026 | Pedidos del autor | Claude | Las diez reglas de combate táctico aprobadas, con bandos e interruptor global en la Mesa; Interponerse; diarios del DM ordenados; borrador de deidades PF2e en el mundo del autor. Release v3.13.0 | 3.13.0 |
| 4-nov-2026 | Pedido del autor | Claude | D&D primero: vuelve el crítico del Manual; las acciones del Manual se resuelven como en el Manual y las de Ecos usan la pericia; Ponerse a cubierto sube la cobertura; Rodear cede al flanqueo de la Guía del DM. Release v3.14.0 | 3.14.0 |
| 4-nov-2026 | 4.2d y pedidos del autor | Claude | 1.386 conjuros de PF2e al compendio del mundo con listas de clase; lupa de conjuros en las hojas (mago según el Manual); dote Resonancia del Verbe. Release v3.15.0 | 3.15.0 |
| 4-nov-2026 | Pedido del autor | Claude | Resonancia del Verbe: curación afín +1 PG por dado (Agua o Pulso); elementos de PF2e para los conjuros sin daño. Release v3.16.0 | 3.16.0 |
| 4-nov-2026 | Corrección | Claude | Monedas por Trazos con la regla de la guía (1 por 1, 2 por nivel). Release v3.17.0 | 3.17.0 |
| 4-nov-2026 | 4.2e | Claude | Biblioteca de conjuros de PF2e por nivel, escuela y tipo. Página «Monedas Antiguas» del mundo al día; borrador de pueblos en PF2e (Mundo 4 · 7). Release v3.18.0 | 3.18.0 |
| 4-nov-2026 | 5.2c (inicio) | Claude | Capa del sistema (dnd5e y lecturas de PF2e) con pruebas; mercader y combate táctico pasan por ella sin cambiar nada en la mesa. Release v3.19.0 | 3.19.0 |
| 4-nov-2026 | 5.2c (segundo paso) | Claude | verbe.js y las heridas y los descansos de main.js pasan por la capa; corregido el botón «Cambiar Monedas» del panel del Verbe (1 Moneda = 1 Trazo). Release v3.20.0 | 3.20.0 |
| 5-nov-2026 | 5.2c (tercer paso) | Claude | El resto de main.js pasa por la capa (Estabilizar, Eco, Estado de los PJ, Oficios, Monedas en las tiradas, Vorrh, Golpes que cuentan, vigilia, tope de Malherido). Release v3.21.0 | 3.21.0 |
| 5-nov-2026 | 5.2c (cuarto paso) | Claude | Mesa, azar, reliquias y combate táctico pasan por la capa; todas las lecturas simples de la ficha quedan detrás de ella. Release v3.22.0 | 3.22.0 |
| 5-nov-2026 | 5.2c (quinto paso) | Claude | Los 33 ganchos dnd5e.* pasan por sistema.gancho con nombres de Ecos; textos de Secuela, 3 fallos y CD de las acciones más claros. Release v3.23.0 | 3.23.0 |
| 10-nov-2026 | Corrección | Claude | Nombres genéricos de token tras la migración a dnd5e 6 (93 tokens, 21 fichas): arreglo al cargar y ganchos para que no vuelva. Release v3.24.0 | 3.24.0 |
| 10-nov-2026 | Mejora | Claude | Reproductor de música de YouTube: se mueve, cambia de tamaño (esquina, − y +, doble clic) y recuerda su lugar en cada equipo; nunca menor que 200 × 200. Release v3.25.0 | 3.25.0 |
| 10-nov-2026 | Mejora | Claude | Ventana del diario de cada sangre al elegir linaje u ojo; la sangre del ojo de vidrio sostiene ante el daño masivo sin tocar la Barrera; el pase del DM antes de que una acción afecte a otra criatura; botón «Aprender conjuros» y guía para jugadores; PF2e en pausa salvo los conjuros. Release v3.26.0 | 3.26.0 |
| 10-nov-2026 | Corrección | Claude | La ventana del linaje del ojo de vidrio dice que su sangre sostiene ante el daño masivo, sin Barrera ni Eco (comprobado en el mundo: ventana, diario y botón de conjuros). Release v3.26.1 | 3.26.1 |
| 10-nov-2026 | Mantenimiento | Claude | La 3.27.1, hecha e instalada fuera del repositorio, entra al repo con pruebas al día y nuevas; descarga corregida. Release v3.27.2 | 3.27.2 |
| 11-nov-2026 | Mejora | Claude | Ruptura: defensas de la campaña (Coraza, Fortaleza, Cuerpo sordo), Brecha, Grieta y Quebrado, sinergias de elementos, 24 técnicas y 15 dotes de ruptura, técnicas pesadas, dos acciones de cualquiera, defensa a pedido y recuperación con más Constitución. Release v3.28.0 | 3.28.0 |
| 11-nov-2026 | Mejora | Claude | Lo que deja un choque: explosión, terreno vivo y contragolpe (Mano rota). Release v3.29.0 | 3.29.0 |
| 11-nov-2026 | Mejora | Claude | Re-nivelado táctico: 218 técnicas con −30 % de dados y su ruptura por lógica de elementos. Release v3.30.0 | 3.30.0 |
| 11-nov-2026 | Mejora | Claude | Legados de las 21 sangres con árboles y destinos; familias fundidas en su dios; Despertador y Maestro del Verbe; cada desplegable y cada etapa explicados; la rama antes que las técnicas. Release v3.31.0 | 3.31.0 |
| 11-nov-2026 | Mejora | Claude | Lo propio es tuyo (sin pase ni efecto en el marcado), Recuperar el control, estados explicados, «Caído» a 0 PG, Estabilizar para otros, Descanso Largo sin PG gratis, scroll del panel y títulos más grandes. Release v3.32.0 | 3.32.0 |
| 11-nov-2026 | Mejora | Claude | Turno a la vista: movimiento restante y acciones (D&D y Verbe), ataques de oportunidad con menú de desenganche, levantarse, Correr, Esquivar e iniciativa con ventaja. Release v3.33.0 | 3.33.0 |
| 11-nov-2026 | Mejora | Claude | Forzarse con aviso, grado 0 a negativo y daño cuesta ≥1, manos/movimiento ocupados al canalizar, Sustitución y Sombra que mueven, 13 escapes, Moneda al Verbe, efectos al ganar choques y arreglo de defensas duplicadas. Release v3.34.0 | 3.34.0 |
| 11-nov-2026 | Mejora | Claude | A 0 PG con acciones básicas y sin reacciones, salvación extra con la acción, precio de volver con CON (20 natural: −1 Agotamiento y actúa), descansos a la intemperie más duros. Release v3.35.0 | 3.35.0 |
| 11-nov-2026 | Mejora | Claude | Acción estándar en cada hoja, daño de caída e indirecto, +2 de CD por clase, acciones de cualquiera de un turno y volumen de YouTube para todos. Release v3.36.0 | 3.36.0 |
| 11-nov-2026 | Mejora | Claude | Almacén de reliquias por etapas en Objetos, aprender y quitar conjuros (también PNJ), conjuros PF2e nivelados a D&D y subir de nivel guiado. Release v3.37.0 | 3.37.0 |
| 11-nov-2026 | Mejora | Claude | Tutorial del Verbe, Choca/No choca, dotes de elemento ocultas, Control explicado, auditoría de dotes automáticas y fama con proezas. Release v3.38.0 | 3.38.0 |
| 11-nov-2026 | Mejora | Claude | Clones que entrenan, arreglos de la barra del turno y de la salvación a 0 PG, nivelado de legados y auditoría. Release v3.39.0 | 3.39.0 |
| 11-nov-2026 | Mejora | Claude | Arreglo del estado «Muerto» duplicado y auditoría con los registros de Foundry. Release v3.40.0 | 3.40.0 |
| 11-nov-2026 | Mejora | Claude | Capas del Abismo con su cobro automático y traducir fichas al español. Release v3.41.0 | 3.41.0 |
| 11-nov-2026 | Mejora | Claude | Suceso del día automático y botones Deshacer en lo automático. Release v3.42.0 | 3.42.0 |
| 11-nov-2026 | Mejora | Claude | Relojes de facción, defensa a la vista, tokens a silueta y viajes por zonas. Release v3.43.0 | 3.43.0 |
| 11-nov-2026 | Mejora | Claude | Balance del encuentro al arrastrar criaturas, con recomendación interesante, trivial y alta. Release v3.44.0 | 3.44.0 |
| 11-nov-2026 | Mejora | Claude | Panel de acciones a la izquierda, ventanas redimensionables con rueda, reliquias en dos carpetas y arreglos. Release v3.45.0 | 3.45.0 |
| 12-nov-2026 | Mejora | Claude | Ventaja por estados, Ayudar/Esconderse, reacciones del Verbe en alcance, botón de acciones y reliquias con aspecto. Release v3.46.0 | 3.46.0 |
| 12-nov-2026 | Mejora | Claude | Festejo del 20 natural a pantalla completa (propio). Release v3.47.0 | 3.47.0 |
| 12-nov-2026 | Mejora | Claude | Relojes: el conteo por días parte del valor inicial. Release v3.48.0 | 3.48.0 |
| 12-nov-2026 | Mejora | Claude | Festejo del 20 al estilo anime de acción, con fuente propia. Release v3.49.0 | 3.49.0 |
| 12-nov-2026 | Mejora | Claude | Las 10 propuestas de D&D: cobertura, terreno, saltar, interacción, un conjuro por turno, preparar, influir, inspiración y arrastre. Release v3.50.0 | 3.50.0 |
| 12-nov-2026 | Mejora | Claude | Estilos de hoja (cinco para PJ, Tinta para PNJ) y traducción solo de lo que sigue en inglés, con Deshacer. Release v3.51.0 | 3.51.0 |
| 12-nov-2026 | Mejora | Claude | PF2e a D&D fase 1: dotes, especies, herencias y objetos nivelados. Release v3.52.0 | 3.52.0 |
| 12-nov-2026 | Mejora | Claude | Dotes menores por nivel: pestaña con huecos, lista de elegibles, herencia, PNJ. Release v3.53.0 | 3.53.0 |
| 12-nov-2026 | Mejora | Claude | Conjuros por huecos (trucos, preparados, libro del mago) con buscador D&D+PF2e. Release v3.54.0 | 3.54.0 |
| 12-nov-2026 | Mejora | Claude | Venenos por etapas automáticos y Taller de fabricación. Release v3.55.0 | 3.55.0 |
| 12-nov-2026 | Mejora | Claude | Arreglos: acción gastada en dnd5e 6, actitud por token, scroll de diálogos, iniciativa con ventaja. Release v3.56.0 | 3.56.0 |
| 12-nov-2026 | Mejora | Claude | Menú de acciones con pestañas, barra del turno movible, movimiento en vivo y bloqueo, Sorpresa. Release v3.57.0 | 3.57.0 |
| 12-nov-2026 | Mejora | Claude | Festejo del enemigo: terror con su 20, burla con su 1. Release v3.58.0 | 3.58.0 |
| 12-nov-2026 | Mejora | Claude | Asistente de combate: escenario por escena, bandos, balance con aliados y sucesos por turno. Release v3.59.0 | 3.59.0 |
| 12-nov-2026 | Mejora | Claude | Estilos de hoja oscuros con textura y filigrana. Release v3.60.0 | 3.60.0 |
| 12-nov-2026 | Mejora | Claude | Información oculta, Escuchar el cuerpo y estados enlazados al diario. Release v3.61.0 | 3.61.0 |
| 12-nov-2026 | Mejora | Claude | Reliquias en etapa 0 con Estudiar e historias secretas; Nivel PNJ. Release v3.62.0 | 3.62.0 |
| 12-nov-2026 | Mejora | Claude | Armas legendarias con etapas, reliquias menores y objetos del Verbe. Release v3.63.0 | 3.63.0 |
| 12-nov-2026 | Mejora | Claude | Dado de control, dotes entrenadas, pestaña Entrenando, crecer en Trazos, Guardia de Verbe y plan del sensei. Release v3.64.0 | 3.64.0 |
| 12-nov-2026 | Mejora | Claude | Familia = linaje, naturaleza por dado, Control con INT y dotes de instinto/presencia, ramas cerradas, árbol de Control. Release v3.65.0 | 3.65.0 |
| 12-nov-2026 | Mejora | Claude | Rangos y Control se entrenan, técnicas mundanas retiradas, Papel que estalla, Liberar el Velo, mejoras de 0 Verbe. Release v3.66.0 | 3.66.0 |
| 12-nov-2026 | Mejora | Claude | Auditoría de técnicas (Qué es/Aspecto, Sello sin choques, Velo doble uso, Quietud, Hilo con herramientas). Release v3.67.0 | 3.67.0 |
| 12-nov-2026 | Mejora | Claude | Estilos de rama: 36 dotes (estilo, estilo mayor y oficio por rama). Release v3.68.0 | 3.68.0 |
| 12-nov-2026 | Mejora | Claude | Hilo: la herramienta se busca solo en el inventario. Release v3.69.0 | 3.69.0 |
| 12-nov-2026 | Mejora | Claude | Resolución automática de técnicas con Deshacer y A mano. Release v3.70.0 | 3.70.0 |
| 12-nov-2026 | Mejora | Claude | Arreglos de la prueba de uso: golpe siguiente, identificadores, estados repetidos, Deshacer por suma. Release v3.71.0 | 3.71.0 |
| 12-nov-2026 | Mejora | Claude | Arreglos de la segunda prueba de uso en el mundo (efectos de 31 técnicas en Foundry 14 y Deshacer). Release v3.72.0 | 3.72.0 |
| 13-nov-2026 | Mejora | Claude | Estilos de combate automáticos con Deshacer y A mano. Release v3.73.0 | 3.73.0 |
| 13-nov-2026 | Mejora | Claude | Aspecto propio por técnica y dotes con «Qué es» y «Cómo se usa». Release v3.74.0 | 3.74.0 |
| 13-nov-2026 | Mejora | Claude | Reacciones de estilo con aviso: Leer el golpe, Contragolpe y Cambio de lugar. Release v3.75.0 | 3.75.0 |
| 13-nov-2026 | Mejora | Claude | Tarjeta clara en cada acción del menú y lista alineada. Release v3.76.0 | 3.76.0 |
| 13-nov-2026 | Mejora | Claude | Arreglo del aviso de reacciones de alcance (pies) tras la prueba con jugadores. Release v3.77.0 | 3.77.0 |
| 13-nov-2026 | Mejora | Claude | Arreglos de la prueba combinada: estados dobles, notas repetidas y aviso de ascensión. Release v3.78.0 | 3.78.0 |
| 13-nov-2026 | Mejora | Claude | Derroche según el Control del Verbe y Ejercicio de control. Release v3.79.0 | 3.79.0 |
| 13-nov-2026 | Mejora | Claude | Icono de las reliquias corregido; prueba combinada 450 de 450. Release v3.80.0 | 3.80.0 |

## Pedidos futuros del autor · 6-dic-2026 (registrados; no iniciados)

Estas tareas quedan en cola y **no forman parte de la implementación actual de Unidades de combate**. No cambiar reglas del Verbe ni crear dotes hasta abordar esta sección en una tarea propia.

- [x] **FUT-V1 · Auditar los dones y acciones al Despertar el Verbe.** Auditoría corregida: los cinco dones (innato-sentido, innato-cuerpo, innato-aliento, innato-paso y moneda-al-verbe) figuran en D.innatos después de expandir el catálogo. Los cuatro primeros ya estaban en el catálogo base y tools/expand-334.mjs añade Moneda al Verbe. Se corrige la ayuda y se añade una prueba de regresión que contrasta el catálogo y los cinco nombres visibles. No se cambian concesiones ni reglas. Informe: docs/AUDITORIA_DESPERTAR_VERBE_3.92.6.md.

- [ ] **FUT-V2 · Recuperación primitiva de Verbe fuera de combate.** Diseñar una acción disponible fuera de combate para recuperar una cantidad modesta de Verbe mediante una actividad deliberada y muy lenta que consuma una parte importante del día de campaña. Debe ser una opción básica disponible sin feats; no debe competir con un Descanso Largo ni convertirse en recuperación instantánea o repetible sin límite. Definir duración, cantidad, interrupciones, agotamiento y condiciones de Santuario/intemperie antes de programarla. Integrarla con el tiempo de mundo y el historial de recursos.

- [ ] **FUT-V3 · Feats que mejoran la recuperación de Verbe.** Crear una progresión de feats que mejore gradualmente la recuperación primitiva (por ejemplo, tiempo necesario, eficiencia o cantidad, según el balance que se apruebe). Los feats deben tener requisitos y niveles mínimos acordes a la progresión del personaje; no todos deben estar disponibles al despertar. Incorporarlos al catálogo de dotes del Verbe y a los flujos existentes de entrenamiento/compra con Trazos, sin concederlos automáticamente por nivel.

- [ ] **FUT-V4 · Colocar los feats en la progresión de nivel y entrenamiento.** Revisar los huecos de dotes menores de `scripts/dotes-nivel.js`, la progresión de entrenamiento de `scripts/verbe-entreno.js` y `scripts/plan-sensei.js`. Asignar los nuevos feats a niveles y requisitos apropiados; mostrar cuándo se habilitan y qué entrenamiento necesitan. No alterar los huecos generales de dotes ni la progresión actual hasta tener la propuesta aprobada.

### Criterios de aceptación de FUT-V2–V4

- La recuperación primitiva consume tiempo real de la jornada y deja un resultado visible en la hoja y en el historial.
- El presupuesto breve actual compartido por Respiro, Aliento y la recuperación a la intemperie sigue aplicándose, salvo que el autor apruebe cambiarlo.
- Los pagos de deuda de Verbe (2 puntos de recuperación por cada punto de deuda, conservando el crédito impar) siguen siendo correctos.
- Los feats respetan nivel, requisitos, Trazos y entrenamiento; no se duplican por subir de nivel ni crean recuperación infinita.
- Pruebas cubren niveles bajos, intermedios y altos, y personajes con/sin cada feat.
- Actualizar la explicación del panel y la guía para jugadores; probar el flujo dentro de Foundry antes de darlo por terminado.



## Proyecto nuevo · Cobertura completa de herencias Naruto/Boruto

- [x] **NARUTO-KG · Progresión común de las Genkai no oculares.** Cada linaje expone sus técnicas enlazadas, nivel mínimo derivado del grado y acceso conservado; las miradas mantienen su progresión propia y el sistema no otorga técnicas automáticamente.
- [x] **NARUTO-KG · Clasificación y catálogo maestro.** El registro distingue 32 entradas Genkai correspondientes a 30 linajes independientes (dos son etapas oculares), una Kekkei Tōta formal (Dust Release/Jinton), nueve facultades Mōra, la pseudo-Tōta Lava + Acero, diez entradas Hiden, ocho Shinjutsu y dos herencias complementarias de clan. Mei Terumī conserva dos entradas porque posee Futton y Yōton; se aclaran las etiquetas para evitar que parezca un duplicado. Fuente: `docs/INVENTARIO_KEKKE_NARUTO.md`. Esta tarea documenta y clasifica; no declara jugables automáticamente las facultades que aún no tienen implementación mecánica.
- [ ] **NARUTO-KG-PLAY · Completar las herencias complementarias y facultades únicas pendientes.** Mantener requisitos, progresión, coste, límites, acceso por linaje/hito y compatibilidad con Foundry. Hiden, Shinjutsu, Mōra y pseudo-Tōta siguen fuera del conteo Genkai/Tōta formal. No alterar los 21 legados originales ni reasignar compras existentes sin migración y pruebas.
  - [x] Vitalidad Uzumaki: cuatro escalones (niveles 1, 7, 11 y 18), grados 4/6/9 para Cadenas, Pulso y Prisión; hitos separados y tradición Hiden sin concesiones automáticas.
  - [x] Cuerpo fluyente Hōzuki: seis escalones registrados, cinco técnicas enlazadas y distinción entre técnicas hereditarias y dos enseñanzas Hiden.
  - [x] Hiden Hyūga: seis escalones derivados del grado real; Puño Suave exige tradición e Ikkra (etapa 1 para Tenketsu y etapa 2 para las demás), sin duplicar el Byakugan ni migrar compras históricas.
  - [x] Inuzuka: ninken único asignado por el DM, progresión automática en cinco hitos, cuatro adiestramientos, ficha NPC Observer y acción compartida; queda playtest manual en Foundry.
  - [ ] Decidir qué Shinjutsu se admitirán como facultades jugables y diseñar sus costes, recipientes y límites antes de activarlos.
