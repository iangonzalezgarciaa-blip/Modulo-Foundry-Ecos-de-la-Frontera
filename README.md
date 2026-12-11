# Ecos de la frontera

**Ecos de la frontera** es un módulo para **Foundry VTT** que añade a tus partidas de **Dungeons & Dragons 5e** y **Pathfinder 2 ed** las reglas de la casa de la campaña del mismo nombre. Está en español.

No hace falta saber programar para usarlo. Se instala desde Foundry, como cualquier otro módulo, y se actualiza solo.

## Qué trae

- **Supervivencia con peso.** Morir de verdad cuesta, pero recuperarse también: santuarios, descansos que no lo curan todo, heridas que hay que tratar y secuelas.
- **El Verbe.** Un sistema de poderes propio con más de 900 técnicas, dotes, ramas, naturalezas (fuego, agua, viento, tierra, rayo, madera) y linajes. Al despertar se determina el talento innato de sus 13 ramas, incluidas las cerradas; afecta al entrenamiento y se muestra en el panel junto a un recordatorio del maestro sobre Ningyo, Shinobi y las reglas del Verbe. Cada jugador lo maneja desde un panel con filtros, favoritas y un «así se resuelve, paso a paso» con los números de su ficha. Las técnicas de Cuerpo usan Fuerza, Destreza o Constitución según la maniobra.
- **Lo que cualquiera puede intentar.** Todas las hojas traen Golpe sin armas y acciones para las seis características. El menú de Acciones adapta sus botones y textos al ancho disponible, tanto en combate como en descansos y actividades fuera de combate:
  - Fuerza: Presa, Empujón.
  - Destreza: Zancadilla, Desarmar, Esquivar, Esconderse, Interponerse.
  - Constitución: Aguantar, Sacudirse.
  - Inteligencia: Evaluar al enemigo, Planear.
  - Sabiduría: Buscar, Leer al rival.
  - Carisma: Fintar, Intimidar, Distraer, Arengar.

  Las dificultades salen de tus propias estadísticas. Las actividades de uso delegan en D&D 5e el consumo de munición y recursos; una verificación posterior corrige solo si el descuento nativo faltó. Se amplía el repertorio con maniobras físicas, equilibrio, auxilio a quien cae, identificar conjuros, advertencias, orientación, desescalada y otras opciones comunes.
- **Conjuros.** Una lupa en cada nivel del libro de conjuros busca en tu lista de clase, con los de D&D y, si conviertes los de Pathfinder 2e con la herramienta de `tools/pf2e` (necesita PF2e instalado), también esos. El mago aprende y copia al libro como dice el Manual. Con el Verbe despierto, los conjuros afines a tu naturaleza o a tu rama ganan +1.
- **El 20 y el 1.** El 20 natural sigue siendo el crítico de D&D, y además el 20 y el 1 traen consecuencias con sabor en ataques, salvaciones y pruebas, para todos por igual. Un gato anime animado acompaña los festejos con expresiones burlonas, tristes, temerosas o alegres.
- **Defensas y Brecha.** Todas las fichas de PJ y PNJ tienen Coraza (+4 a +7 CA), Fortaleza (+4 a +7 a salvaciones) y Cuerpo sordo (resistencia a daño contundente, perforante y cortante) como interruptores independientes en **Efectos**. Los tres empiezan apagados: no conceden beneficios hasta que alguien con permiso de edición los active; ningún PJ recibe una defensa activa automáticamente. Además, PJ y PNJ reciben una plantilla de Brecha apagada que solo el DM puede activar: impone −2 CA hasta el siguiente daño (máximo 3 acumulaciones); únicamente una dote que lo diga expresamente prolonga la abertura.
- **Reacciones y combate táctico.** Un selector reúne las reacciones disponibles de las actividades nativas de D&D 5e y del Verbe. Las reacciones de clase siguen siendo las originales: el módulo no las sustituye ni reescribe sus costes. Los ataques de oportunidad también pueden elegirse desde la ventana. El balance del encuentro pregunta al colocar cada token si es aliado, neutral o enemigo y guarda esa clasificación: los aliados PNJ aportan al presupuesto, los enemigos suman XP y los neutrales no cuentan como amenaza.
- **PG al subir de nivel.** Junto al bloque de PG máximos aparece **Repetir dado de PG** cuando hay resultados de subida guardados. Puedes elegir la clase y el nivel exactos; repetir cuesta 1 Moneda Antigua y reemplaza el resultado anterior, ajustando los PG actuales por la diferencia, incluido Constitución. Si el guardado falla, la moneda se devuelve. El DM puede corregir manualmente el resultado; los jugadores no ven esa opción. No cambia los Dados de Golpe usados en descansos.
- **Trabajo y economía.** Oficios por horas, encargos, prestigio, un mercadillo con tiendas y la Moneda Antigua (que también se cambia por Trazos o en el mercader extraño).
- **Mesa Ecos.** Herramientas del Director de Juego en una sola ventana: estado del grupo, tablas, taller de PNJ, diagnóstico y música de YouTube sincronizada para todos.
- **Diarios.** Guías para los jugadores y compendios para el Director, que el módulo crea y mantiene al día. Lo que es secreto solo lo ve el Director.

## Qué necesitas

| | |
|---|---|
| Foundry VTT | versión 13 o 14 |
| Sistema | D&D 5e (dnd5e) 5.2.5 o más nuevo, probado con 6.0.6 |
| Recomendados, no obligatorios | Item Piles y su complemento para D&D 5e (para las tiendas), Sequencer y JB2A (efectos visuales), Dice So Nice (dados 3D) |

## Instalar

1. Abre Foundry y, en la pantalla de inicio, entra en **Módulos complementarios → Instalar módulo**.
2. Abajo, en **URL del manifiesto**, pega esta dirección y pulsa **Instalar**:

   ```
   https://github.com/iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera/releases/latest/download/module.json
   ```

3. Entra en tu mundo como Director de Juego. Ve a **Configuración → Gestionar módulos**, activa **Ecos de la frontera** y guarda.
4. Recarga la página. La primera vez, el módulo prepara el mundo: crea sus diarios y pone las acciones en las hojas.

**Para actualizar:** en la pantalla de inicio, **Módulos complementarios → Buscar actualizaciones**. Foundry avisa cuando hay una versión nueva.

**Si prefieres descargarlo a mano:** cada versión está en [Releases](https://github.com/iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera/releases). El archivo `ecos-frontera-X.Y.Z.zip` es el módulo completo; se descomprime en la carpeta `Data/modules` de Foundry.

## Primeros pasos

- **Mesa Ecos:** pulsa **Ctrl + M**, o el botón Ecos en la ficha, o búscala en Ajustes del módulo. Ahí está casi todo.
- **Cada hoja enciende lo suyo:** con el botón **Ecos** arriba de cada ficha eliges qué reglas usa ese personaje (supervivencia, descansos, Verbe). Una hoja nueva nace con todo apagado, salvo las acciones de cualquiera.
- **El Verbe:** el Director lo despierta en la ficha de cada personaje y elige su linaje. Desde ahí el jugador tiene su panel.
- **Reglas para todos:** en el diario «Reglas de la casa» están, en lenguaje de mesa, todas las reglas nuevas, incluidas «12 · Lo que cualquiera puede intentar» y «13 · El 20 y el 1».
- **Ajustes:** cada regla grande se puede apagar en **Configuración → Ajustes del módulo → Ecos de la frontera**.

## Qué descargas y qué no hace

- El módulo son archivos de código, estilos, iconos y datos. No instala programas ni pide contraseñas.
- No envía nada de tu mundo a ningún sitio. La única conexión externa es el reproductor de YouTube, y solo cuando el Director pone música.
- Los catálogos (técnicas, reliquias, contenido de la campaña) van empaquetados para que los jugadores no lean secretos por accidente. No es un candado: el repositorio es público.

## Para saber más

- [Manual completo](docs/MANUAL.md): todas las reglas, ajustes, macros y datos, con detalle.
- [Historial de cambios](CHANGELOG.md): qué trae cada versión.
- [Compatibilidad con Foundry 14 y dnd5e 6](docs/COMPATIBILIDAD_14.md), con el estado de otros módulos.
- ¿Algo no funciona? Abre un aviso en [Issues](https://github.com/iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera/issues) y cuenta qué hiciste y qué viste. En Mesa Ecos → Diagnóstico hay pruebas guiadas que ayudan a encontrarlo.
