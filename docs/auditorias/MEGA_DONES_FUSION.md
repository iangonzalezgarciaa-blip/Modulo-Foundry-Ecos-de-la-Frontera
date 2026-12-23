# Auditoría de fusión: D&D + Pathfinder 2e → Mega-dones

## Decisión de diseño

La fusión no consiste en importar miles de fichas y cambiarles el nombre. Consiste en convertir sus **fantasías de personaje, funciones y patrones de juego** en una progresión propia de D&D 5e: un mega-don por hueco, con una elección excluyente entre Oficios, Fuera de combate y Dentro de combate.

La redacción y los efectos son nuevos. No se trasladan literalmente los textos, grados de éxito, acciones de tres acciones, rasgos de sistema ni escalados específicos de PF2e. Se conserva la intención jugable cuando puede expresarse con las reglas de D&D 5e.

## Inventario de fuentes revisadas

| Fuente | Entradas | Distribución registrada | Uso en la fusión |
|---|---:|---|---|
| Dotes propias de D&D de Ecos | 145 | 14 de clase, 117 de habilidad y 14 generales | Se reutilizan los efectos que encajan y se conserva el resto como legado para el DM. |
| Dotes auditadas de Pathfinder 2e | 6.469 | 4.386 de clase, 1.696 de especie/linaje, 347 de habilidad y 40 generales | Se agrupan por fantasía y función; no se convierten como 6.469 entradas separadas. |
| Compendios nativos D&D 5e | Dinámico | Según los compendios 2014/2024 que tenga instalados cada mundo | Referencia de compatibilidad; el selector de mega-dones no copia sus fichas automáticamente. |

Los dos registros anteriores se mantienen en el repositorio como fuente, archivo y material de auditoría. El catálogo activo de progresión está en `data/mega-dones.json`.

## Cómo se absorben las cuatro familias de Pathfinder

| Familia PF2e | Intención que se conserva | Destino habitual |
|---|---|---|
| Clase | Identidad marcial, recursos, maniobras, especialización y estilo de cada clase | Dentro de combate; también inspira apoyo, liderazgo o utilidad cuando el concepto no es ofensivo. |
| Especie/linaje | Fisonomía, sentidos, adaptación ambiental, cultura, rasgos innatos y dones singulares | Se convierte en una opción útil de combate o fuera de combate si es apropiada para cualquier criatura; solo conserva un requisito de especie cuando depende realmente de anatomía o fisiología. |
| Habilidad | Competencia aplicada, investigación, exploración, interacción, artesanía y saber profesional | Oficios o Fuera de combate, según el uso principal del talento. |
| General | Resistencia, iniciativa, movilidad, defensa, percepción y versatilidad | Dentro o Fuera de combate, según su función real; no se convierte en un bono universal a todas las pruebas. |

## Cómo se absorben las dotes de D&D

Las 145 dotes propias existentes no desaparecen. Se identificaron funciones concretas que podían formar parte de un mega-don mayor sin duplicar reglas ni permitir que el mismo personaje obtenga dos veces el mismo efecto. Los enlaces se guardan como alias en el propio mega-don, para que el runtime existente siga reconociendo esas capacidades.

**35 IDs anteriores distintos tienen enlace explícito**, repartidos en 37 enlaces, porque dos capacidades forman parte tanto del mega-don raíz como de su mejora encadenada. Entre ellos:

| Dote anterior | Mega-don que la absorbe |
|---|---|
| Especialidad artesana | Aprendiz de las Mil Manos / Oficial del Gremio |
| Rastreador persistente, Rastros del entorno, Explorador de rutas | Hijo de los Senderos |
| Desvío instintivo | Duelista de Ojos Abiertos |
| Reparador de campo, Remiendo provisional, Auxiliar de armaduras | Herrero del Yunque Errante / Maestro de Especialidad |
| Voz serena | Voz que Desarma Tormentas |
| Cartógrafo de rutas | Cartógrafo de Fronteras |
| Investigador de indicios, Examen forense | Ojo del Investigador |
| Refugio compartido | Baluarte del Santuario |
| Primeros auxilios tácticos, Tratamiento coordinado, Triaje de descanso | Cirujano de Campaña |
| Guía del horizonte, Conocedor del terreno, Vigía agreste | Guía del Desfiladero |
| Marca del rastro | Ojo del Cazador |
| Presa de coloso, Dominio de colosos | Cazador de Titanes |
| Impresión colectiva, Intimidación colectiva | Voz de la Asamblea |
| Deslizamiento de sombra | Paso de la Cuchilla |
| Protocolo antitóxico, Resistencia antitóxica, Lectura de toxicidad, Inoculación de campaña | Maestro de Venenos y Antídotos |
| Orden de vanguardia | Comandante de Vanguardia |
| Muro de la compañía | Táctico de Compañía |
| Bastión de última hora | Héroe de Primera Línea |
| Facsímil de campo | Maestro de Maestros |
| Vanguardia alerta | Maestro de Información |
| Baluarte inamovible | Bastión Viviente |

El resto de las dotes previas permanece en el catálogo histórico y puede asignarse a mano. No se le asigna un alias solo por tener un nombre parecido: eso podría activar una automatización que no corresponde. Los 145 registros originales siguen preservados; no se borran ni migran automáticamente de las fichas de los jugadores.

## Resultado activo

| Medida | Resultado |
|---|---:|
| Mega-dones activos | 264 |
| Solitarios | 122 (40 por clasificación más dos rasgos de preservación en combate) |
| Encadenados | 42 (14 por clasificación) |
| Opciones solitarias por nivel | 2 por clasificación en niveles 2–20; 2 opciones adicionales de combate en nivel 1 |
| Niveles cubiertos en el catálogo | 1–20 |
| Huecos de personaje | 15 (14 históricos + el nuevo nivel 1) |
| Clases de D&D con especialidad propia de combate | 13 |

En los niveles 2–20 se mantienen dos mega-dones solitarios por clasificación. El nivel 1 incorpora dos opciones de Oficio, dos Fuera de combate y cuatro de combate (incluye Coloso Polímata y Guardiana del Brezal, que preservan las elecciones históricas de Claudia y Odonata). En los 14 huecos originales de progresión existen tres eslabones encadenados, uno por clasificación.

## Criterios de calidad aplicados

1. **Identidad:** título con fantasía clara y una utilidad que permita recordar qué hace el personaje.
2. **Especialidad:** no se conceden bonificadores genéricos que compitan con todo el sistema de habilidades.
3. **Nivel:** el requisito del mega-don no supera el hueco que lo ofrece; las opciones de clase requieren niveles reales de esa clase.
4. **Cadena:** cada eslabón exige el ID estable del anterior; no se puede saltar un paso por coincidencia de nombre.
5. **Economía de acciones:** cada regla especifica cuándo usa acción, acción adicional, reacción, turno, descanso o carga.
6. **Límites mundanos:** un oficio necesita herramientas, materiales, tiempo y coste. No crea riqueza, consumibles ni magia de forma gratuita.
7. **Compatibilidad:** los efectos antiguos se reutilizan solo con alias expresos y las elecciones ya guardadas no se eliminan.

## Alcance de automatización

El selector, los huecos, la búsqueda, la validación de nivel/clase y las cadenas se integran en Foundry. Las capacidades heredadas conectadas por alias mantienen sus comprobaciones de runtime existentes. Las reglas nuevas cuyo efecto no tenía automatización anterior se incorporan como texto de Item y se resuelven con la ficha y las reglas de la mesa; no se afirma que 162 reglas tengan macros automáticas individuales.

## Validación

El validador `tools/validate-mega-dones.mjs` comprueba IDs, títulos, distribución por nivel, requisitos, cadenas, categorías y cobertura de las trece clases. Las pruebas se ejecutan con `npm test` y `npm run check`.


## Mega-dones de preservación de nivel 1

**Coloso Polímata** reúne Aptitud versátil (medio bonificador de competencia en habilidades no entrenadas) y Agarre de coloso (apresar o empujar objetivos de mayor tamaño, con progresión por competencia y Pericia en Atletismo). Añade Palanca poderosa como utilidad física.

**Guardiana del Brezal** reúne Paso del junco (+2 CA contra un único ataque mediante Reacción) y Herbolaria de campaña (Naturaleza para tratamiento de heridas). Añade Cataplasma experto (+2 una vez por día) y, con Pericia en Naturaleza, tratamiento conjunto de dos pacientes.

La migración asigna ambos Items al espacio de nivel 1, conserva los cuatro beneficios anteriores y deja el hueco de nivel 3 libre. Los textos jugables son originales y están escritos como reglas D&D 5e; las referencias antiguas se conservan únicamente como identificadores internos para migrar fichas sin perder capacidades.
