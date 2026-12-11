# Auditoría de lectura y ampliación · 3.92.47

## Catálogos

- 987 técnicas con lectura guiada, de las cuales 82 son utilidades originales nuevas.
- 510 dotes y 78 reliquias.
- 32 Kekkei Genkai, 1 Kekkei Tōta confirmada y 33 técnicas asociadas, separadas de Kekkei Mōra y Hiden.
- La nueva huella incluye intencionadamente las fichas Kekkei, sus requisitos y etiquetas de equivalencia; los identificadores y nombres históricos de Nimerios se conservan.
- Nombres visibles, alias y referencias de técnicas y reliquias usan Nimerios. Los ID de compatibilidad se conservan.
- Las 778 técnicas de 3.2.1 conservan su huella individual de potencia: costes, nivel, dados, efectos y requisitos estructurados; la prueba compara datos y excluye nombres y textos.

## Funciones nuevas

- Tablas del d20: 64 filas, cuatro contextos, dos extremos y ocho alternativas. Escala por nivel, primer d20 por turno, límites fuera de combate y aprobación del GM principal. Las salvaciones y habilidades no obtienen éxito o fracaso automático.
- Solo CA y velocidad se aplican como efectos temporales. Los ajustes puntuales a pruebas y resultados narrativos se resuelven en mesa. Se conservan resultados normales, vida, Verbe y equipo.
- Mesa de campaña: lista de acciones, accesos, tiradas nativas, notas, creación por pasos, consulta y dirección.
- Plutonium: abre su API pública de importación existente; no modifica configuración ni fuentes.
- NPC: vista previa, copia privada por defecto, proporción de PG, unidades de movimiento, rutina alternativa y reversión de la última actualización. Conserva las acciones importadas: sus capacidades especiales requieren revisión del DM.
- Buscador local por palabras: filtra permisos de diarios, páginas, actores, objetos y compendios. Un jugador no recibe el catálogo completo del DM ni las reliquias privadas.

## Preparación de mesa 3.4

- Revisión de personaje con avances nativos, aprobación por configuración y concesiones de Ecos/Verbe separadas.
- Intenciones con requisitos y precios de la ficha; fuentes relacionadas por coincidencias, sin inventar vínculos de canon.
- Recibos de gasto, defensas, choque y revisión de mesa; corrección limitada al gasto simple verificable.
- Inspección de capacidades de NPC, plantillas y calculadora de presión con hipótesis visibles.
- Memoria de Nimerios con 174 entradas editables y propuestas que no reemplazan lore.
- Diagnóstico exportable sin datos privados y quince casos reales que el autor registrará en un diario privado.
- Noventa y seis secuencias de recursos en seis niveles y cuatro planes, con linajes de distinta jerarquía.

## Correcciones y control 3.5

- Validador de técnicas: 987 revisadas; 99 corregidas a propósito (áreas que alcanzaban o elegían a quien las usa, áreas sin plantilla y «tu próximo golpe» que dañaba al lanzador). Sus cambios de potencia están listados con motivo en tools/nimerios/correcciones-3.5.0.json; las demás técnicas de 3.2.1 conservan su huella.
- Reglas que cambian en la mesa: el Descanso Corto solo gasta Dados de Golpe; la naturaleza de nacimiento cuesta 1 Verbe menos (mínimo 1); las defensas fuera de combate no agotan la reacción.
- Control del jugador: ventana de ventaja en cada ataque, pregunta antes de aplicar estados, pausa para la Moneda Antigua y devolución de Verbe del DM con registro. Cada una con su ajuste.
- Ediciones del DM guardadas como diferencias en el mundo, con restauración del original.

## Reglas núcleo 3.6

- Etapas del Verbe abiertas por el DM cuando hay quien enseñe; las fichas anteriores quedan sin límite de etapa.
- Naturaleza oculta que se descubre entrenando (días, prueba de Control y Trazos); técnica «Cambiar naturaleza del Verbe».
- Recargo de ramas (+1 desde la tercera, +2 desde la quinta), reserva por dados con modo promedio para las fichas anteriores y una sola sangre por personaje.
- Oponentes impredecibles (datos ocultos, NPC variables, lectura por tramos) y curación con reposo y Verbe médico.

## Combate 3.7

- Choque en cualquier rama (sin ventaja elemental, Control del Verbe más el grado) y reacciones defensivas tomadas del catálogo por su disparador.
- Contratécnicas sin elemento, técnicas cargadas con el estado Canalizando y clones con ficha propia, recuerdos y sin experiencia.
- Alcance y plantillas de las fichas en pies cuando el mundo mide en pies, para que midi-qol mida bien los golpes cuerpo a cuerpo.

## Contenido 3.8

- Conjuros de D&D en el choque con el mapa de daño a naturaleza; veinte formas sin elemento; diez plantillas de NPC nuevas.
- Iconos del sistema dnd5e para técnicas y dotes; reglas de conversión de PF2e y macro de exportación, a la espera de los datos del autor.

## Música y PF2e 3.9

- Música de YouTube sincronizada desde la Mesa Ecos con el reproductor oficial incrustado: cola, paso automático y volumen por equipo; no se descarga audio.
- Inventario de acoplamiento a dnd5e y midi-qol para la futura compatibilidad con PF2e; el adaptador espera la aprobación del autor.

## Foundry 14 y dnd5e 6 · 3.10

- Lectura de los mensajes del chat de dnd5e 6 y de los anteriores; modos de mensaje, cambios de efectos y borrado de claves en el formato de Foundry 14, con respaldo para Foundry 13.
- Estados del Verbe registrados en la configuración de dnd5e; taller de NPC con la CA y la velocidad de dnd5e 6.
- Mis técnicas: filtros por tipo, favoritas y resolución paso a paso con las cifras de la ficha; repetir canción en la música de YouTube.

## Linajes y beneficios nativos · 3.92.47

- «Frío que canta» (Nerys) automatiza solo la resistencia al daño frío con la Marca activa; oír el hielo y reconocer si sostiene peso sigue siendo contextual.
- «Alas» (Ashka) concede vuelo igual al movimiento caminando actual: dnd5e 5.x referencia `@attributes.movement.walk`, y dnd5e 6.x `@attributes.movement.speed`. El efecto Upgrade conserva un vuelo mayor de otra fuente. Exige Aves III, nivel 13, Plena y los escalones previos.
- «Manos de aprendiz» (Varro) concede competencia normal con 17 herramientas de artesano; no concede pericia ni instrumentos, vehículos o juegos. Upgrade conserva pericias/competencias superiores ajenas y admite Magnetismo como sublinaje declarado.
- Los Active Effects se regeneran al variar linaje, fuerza, dotes o nivel. Al perder requisitos se retiran los beneficios de vuelo y herramientas, sin borrar otras fuentes.
- Pruebas: vuelo en ambas rutas del sistema, bloqueo antes del tercer escalón, retirada tras cambio de sangre y competencia en las 17 herramientas.

## Conservación y límites

Las reliquias solo actualizan nombres o descripciones generados reconocidos por huella; las ediciones del DM se conservan. Cargas, equipo y autorizaciones no se reinician. Las notas privadas se guardan en diarios con permisos, no en ajustes públicos. Se añaden páginas de revisión sin reemplazar lore escrito.

La vista previa utiliza el HTML real con personajes ficticios. La verificación estática, los casos automatizados y las simulaciones de técnicas no sustituyen una partida dentro de Foundry 13 con dnd5e 5.2.5, Plutonium y la versión instalada de Midi-QOL. Las macros sin metadatos de tirada dnd5e no disparan automáticamente la tabla del d20.

Huella estructurada de esta revisión: SHA-256 `4c861441f996dbcc1fe708175a638f8fb68269976660e692e664dd0d9860f941`. La huella histórica 3.2.0 y las huellas de texto anteriores se conservan para migración y trazabilidad.
