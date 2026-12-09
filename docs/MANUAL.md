# Ecos de la frontera · Manual completo

*Referencia detallada de todas las reglas, ajustes, API y datos del módulo. Para empezar, lee el [README](../README.md).*

**Novedades de 3.89.0:**
- **Auditoría de técnicas de grado 0 y 1:** se revisaron las 235 técnicas existentes; las fichas de elección muestran ahora efectos completos, límites, escalado, requisitos y disparadores de reacción.
- **Cuatro reacciones nuevas:** Sello de resguardo, Pulso amortiguador, Paso fugaz y Manto del huésped completan la cobertura de Sello, Pulso, Umbral y Vasija.
- **Entrenamiento más exigente:** cada nueva técnica exige 3 + 2 × grado días buenos y CD 13 + grado (máximo 20). Un fallo consume el día, un 20 natural suma dos días y un 1 natural resta un día de progreso.
- Informe: [Auditoría de técnicas de grado 0 y 1](AUDITORIA_TECNICAS_GRADO_0_1.md).

**Novedades de 3.11:**
- **Compendios del Verbe en los diarios:** uno para jugadores (ramas, naturalezas y todas las dotes, sin secretos) y otro solo para el DM. Inventario de diarios en docs/DIARIOS_INVENTARIO.md.
- **Panteón:** Seyra y Dhoren ya son canon; vuelve a decir «Sangre Antigua» donde salía el nombre de una técnica.
- **adv-reminder** deja de dar error en las pruebas de habilidad con dnd5e 6.
- **PF2e:** diseño del adaptador para aprobar en docs/PF2E_ADAPTADOR.md.

**Novedades de 3.10:**
- **Foundry 14 y dnd5e 6:** compatibilidad revisada con el mundo abierto; estado de cada módulo en docs/COMPATIBILIDAD_14.md.
- **Mis técnicas:** filtros por tipo, favoritas y «Así se resuelve, paso a paso» con los números de tu ficha.
- **Música:** botón para repetir la canción.

**Instalar o actualizar:** en la pantalla de inicio de Foundry, Módulos → Instalar módulo y pega este manifiesto:

```
https://github.com/iangonzalezgarciaa-blip/Modulo-Foundry-Ecos-de-la-Frontera/releases/latest/download/module.json
```

Desde ahí Foundry avisa y actualiza solo (Módulos → Buscar actualizaciones). [Más detalle](ACTUALIZACIONES.md).

**Novedades de 3.9:**
- **Música:** el DM pega un enlace de YouTube en la Mesa Ecos y suena para todos a la vez, con cola y volumen propio de cada jugador. Usa el reproductor oficial de YouTube.
- **PF2e:** inventario de lo que ata el módulo a dnd5e, con estimación y preguntas para el autor (PF2E_ACOPLAMIENTO.md).

**Novedades de 3.8:**
- **Conjuros:** los conjuros de D&D también chocan con las técnicas.
- **Técnicas:** 20 formas sin elemento.
- **NPC:** 10 plantillas nuevas.
- **Iconos:** iconos claros para técnicas y dotes.
- **PF2e:** reglas para convertir hechizos y macro para exportarlos.

**Novedades de 3.7:**
- **Choques y defensas:**
  - el choque vale en cualquier rama;
  - las defensas salen del catálogo;
  - hay 18 contratécnicas sin elemento.
- **Técnicas cargadas:** se usan con el estado Canalizando.
- **Clones:** cada clon tiene ficha propia y deja recuerdos.
- **Correcciones:**
  - los golpes de Cuerpo vuelven a tirar (el alcance pasa a pies);
  - salen ventanas que explican qué pasó;
  - los enemigos ya no muestran su nombre ni su vida.

**Novedades de 3.6:**
- **El Verbe se aprende por etapas:** el DM abre la siguiente cuando el personaje encuentra quién le enseñe.
- **Naturaleza oculta:** se descubre entrenando. Hay técnica nueva, «Cambiar naturaleza del Verbe».
- **Ramas más caras:** desde la tercera rama, cada rango cuesta más Trazos.
- **Reserva por dados:** el Verbe máximo puede salir de dados, con el promedio como alternativa.
- **Una sola sangre por personaje:** el DM tiene un bloque que se lo explica.
- **Oponentes impredecibles:**
  - datos ocultos de los enemigos;
  - NPC con variación;
  - lectura del Verbe por tramos.
- **Curación:**
  - la Medicina y el Verbe médico pesan más;
  - las heridas graves piden reposo.

**Novedades de 3.5:**
- **Técnicas revisadas:** el validador revisa las 953 técnicas del catálogo actual; 79 quedaron corregidas en aquella revisión, como «Aliento de brasa», que ya no daña a quien la usa y se coloca bien en escenas en pies.
- **Control en la tirada:**
  - ventana de ventaja en cada ataque;
  - pregunta antes de aplicar un estado;
  - pausa para gastar una Moneda Antigua al fallar.
- **Herramientas del DM:**
  - editor de técnicas y dotes que guarda solo tus cambios y deja restaurar el original;
  - botón para devolver Verbe con registro.
- **Reglas:**
  - el Descanso Corto solo sirve para gastar Dados de Golpe;
  - la naturaleza de nacimiento cuesta 1 Verbe menos.
- **Pruebas en Foundry:** hay ocho casos nuevos en Diagnóstico.

**Preparada para tus pruebas de mesa:** abre **Mesa Ecos → Diagnóstico y pruebas**. Encontrarás versiones, avisos de integración, informe técnico sin datos privados y treinta y dos casos para registrar en un cuaderno privado. Ninguna prueba real se declara superada por las comprobaciones de código. [Recorrido de pruebas](PRUEBAS_REALES_3.4.md) · [Guía de funciones 3.4](MESA_3.4.md).

**Creación verificada:** detecta elecciones repetidas, niveles o valores incoherentes y avances nativos pendientes. El DM aprueba la configuración y decide si activa Ecos. Despertar el Verbe es una concesión independiente. **Qué quiero hacer** propone técnicas por intención, con requisitos y costes, y abre el Verbe filtrado por la opción elegida.

**Resolución clara:** las tarjetas muestran recibos de gasto y pasos de defensa o choque confirmados. Los resultados manuales permanecen señalados; el DM puede registrar su revisión. La corrección automática restaura solo el Verbe de usos simples verificables, con bloqueo frente a cambios posteriores. No deshace daño, efectos, posiciones o acciones.

**NPC y encuentros:** revisión de capacidades importadas, siete plantillas narrativas, copias privadas, vista previa y reversión de la última adaptación. El calculador de presión permite ajustar rutina, ataque y blancos de área con hipótesis visibles. El daño basado en salvaciones puede introducirse ya ajustado. No certifica la dificultad oficial ni reemplaza revisar poderes especiales.

**Identidad de Nimerios:** 174 entradas para revisar ramas, tradiciones, entidades, panteón, artefactos y reliquias. El panteón de referencia se conserva; los relatos nuevos pueden adoptarse, editarse o descartarse en un cuaderno privado. Las páginas del autor no se reemplazan. [Memoria propuesta](MEMORIA_NIMERIOS_3.4.md).

**Base conservada:** 860 técnicas, 219 dotes y 78 reliquias; nombres visibles de Nimerios; códigos de compatibilidad, compras y usos conservados. Las 778 técnicas anteriores mantienen su huella individual de potencia. Además de revisar cada técnica a veinte niveles y dos perfiles, se ensayan 96 secuencias de recursos con compras, consumo, contratécnicas y descansos del adaptador. [Ensayos](ENSAYO_SESIONES_3.4.md) · [Auditoría](AUDITORIA_TEXTUAL_3.4.0.md).

**Acceso:** Mesa Ecos en la ficha, Ajustes o **Ctrl + M**. [Vista de la mesa](preview/mesa.html) · [Vista del Verbe](preview/interfaz.html). Las vistas son HTML real con datos ficticios; queda por comprobar el recorrido dentro del Foundry instalado.

**Actualizaciones:** desde 3.9.1 las hace Foundry con su propio actualizador (manifiesto público). El actualizador de Windows de las versiones anteriores ya no hace falta: detenlo con su BAT. [Instrucciones](ACTUALIZACIONES.md).

Módulo de Foundry VTT v13 para dnd5e 5.x hecho para la campaña **Ecos de la frontera** (mundo *Fantasy and Agony*). Automatiza las reglas de supervivencia, el trabajo de los PJ, la economía del Valle de Arcegris y el Mercadillo.

Las reglas de juego están en los diarios del mundo:

- **Libro VI · Reglas de la casa** (público): 1 heridas y descanso, 4 oficios, 7 cómo usar el módulo, 8 mercadillo y precios.
- **Libro IV · 14 · Manual del DM del módulo**, **IV · 15 · Hilos y misiones del pueblo**, **IV · 16 · Peligros dentro de la Barrera** y **IV · 17 · Quién es quién** (solo DM).

Este README es la referencia técnica. Lo que es solo para el DM (secretos, mercado negro) está en el Libro IV, no aquí: la carpeta del módulo la puede abrir cualquiera desde el navegador.

---

[Cambios y uso de la revisión 2.10](REVISION_2.10.md) · [Calibración de niveles y Trazos](PROGRESION_2.10.md).

## 1. Requisitos e instalación

| | |
|---|---|
| Foundry | v13 |
| Sistema | dnd5e 5.2.5 como base de integración (reglas modernas 2024) |
| Necesario para el Mercadillo | **Item Piles** + *Item Piles: D&D 5e* |
| Opcionales | Sequencer + JB2A (efectos visuales), Dice So Nice (dados 3D), Seasons & Stars (horarios y estaciones por calendario) |

Carpeta: `Data/modules/ecos-frontera`. Si cambian los archivos, basta con recargar (F5). La primera vez que el DM entra al mundo después de una actualización, el módulo **migra los datos** y le susurra un resumen.

Archivos:

```
module.json
scripts/main.js        supervivencia, oficios, economía e integración de campaña
scripts/verbe.js       panel, progresión, compras y adaptador de técnicas
scripts/verbe-core.js  reglas puras de gasto, recuperación, choques y creación
scripts/verbe-effects.js estados y tiradas
scripts/verbe-medicina.js enlace entre Pulso y heridas
scripts/verbe-ui.js     presentación, primeros pasos y avisos para el jugador
scripts/rest-core.js    presupuestos y resultado nativo de recuperación
scripts/verbe-training.js compatibilidad y costes del cultivo
scripts/verbe-authoring.js validación del taller del DM
scripts/verbe-shinobi.js requisitos y reparto de energía del repertorio
scripts/verbe-progression.js sendas, escalado y presupuestos de poder
scripts/catalogo.js    catálogo de las tiendas del Mercadillo
scripts/calendario.js  calendario de campaña
data/verbe.txt         catálogo del Verbe codificado
data/contenido.txt     contenido de la versión (cifrado; lo aplica el DM una vez)
data/archivo-1.7.2.txt biografías, fichas, PNJ y páginas de la v1.7.2 (cifrado; solo si hay que reaplicarlo)
styles/ecos.css        tarjetas, ventanas, mercadillo y panel de Prestigio
icons/                 estados, oficio, soul coin
README.md              este archivo
```

Desarrollo: Node 22 o superior y Python 3, sin dependencias de npm. `npm test` ejecuta regresiones con documentos simulados; `npm run check` valida scripts, JSON y catálogo; `npm run docs:catalog` y `npm run balance` regeneran los informes; `npm run ui:preview` genera la vista previa sin Foundry; `npm run package` crea el ZIP de ejecución. `tools/repair-catalog.mjs` es una reparación puntual e idempotente, no se ejecuta al iniciar el mundo.

## 2. Quién usa las reglas

Las reglas de PJ se activan hoja por hoja mediante la bandera `ecos-frontera.pj`, para personajes o NPC. Una ficha nueva empieza apagada. El DM las activa desde Ecos en la cabecera o desde la aprobación de creación de Mesa Ecos. La carpeta solo se usó en una migración antigua. La API ofrece `api.marcarPJ(actor, true|false)`. Activar esas reglas no despierta el Verbe.

El resto del mundo (PNJ, monstruos) juega con las reglas normales de dnd5e.

## 3. Supervivencia (Libro VI · 1)

- **Acechado por la Muerte** a 0 PG: consciente y derribado; salvaciones de muerte automáticas al inicio de su turno; 3 fallos dan una **Secuela** (−1 FUE/DES/CON), no la muerte. Un PJ muere con Agotamiento 6, con FUE, DES o CON en 0, o por daño masivo.
- Volver de 0 PG cuesta +1 Agotamiento, +1 **Herida No Tratada** y **Malherido**.
- **Golpe brutal** (la mitad o más de los PG máximos en un golpe): Malherido.
- **Estabilizar** (botón en el chat: Medicina CD 10 o kit de sanador) y despertar solo a las 1d4 horas de juego.
- **Santuario** (botón del DM en los controles de Tokens): el Descanso Largo es completo y recupera la mitad del nivel en Dados de Golpe. A la intemperie cuenta como corto, y los heridos graves tiran CON al final de la noche.
- **Tratamiento** después de cada Descanso Largo en Santuario (el DM tira la Medicina del sanador).
- **Agotamiento**: −1 por nivel a las tiradas d20.
- Magia que cura heridas (Restauración Menor, Sanar, Imposición de Manos, Keoghtom, Piedad con los moribundos) detectada al lanzarla con objetivo.
- Página **Estado de los PJ** (Libro VI · 6) que se reescribe sola.

## 4. Oficios: trabajo por horas (Libro VI · 4)

### Botones

- **Trabajar** en la cabecera de la hoja del PJ (y el martillo de los controles de Tokens).
- **Seguir trabajando** en cada tarjeta de trabajo del chat.

### Cómo funciona un encargo

Un encargo es una **parcela de trabajo medida en horas** de un trabajador normal, con un **plazo en días**. El PJ decide cuántas horas trabaja cada día y a qué ritmo; la tirada decide cuánto avanza por hora. Se cobra **a destajo** cada día por lo avanzado, y al **entregar** se cobra el resto (paga de entrega).

| Encargo | CD | Horas de trabajo | Plazo | Tarifa base por hora | Prestigio mínimo | Riesgo |
|---|---|---|---|---|---|---|
| Sencillo | 10 | 16 | 3 días | 1,25 c | 0 | normal |
| Normal | 13 | 24 | 4 días | 2 c | 3 | normal |
| Exigente | 16 | 32 | 5 días | 3 c | 8 | +1 complicación |
| Maestro | 19 | 40 | 6 días | 4,5 c | 15 | +2 complicación |

La tarifa se multiplica por el **valor del oficio** (de ×0,8 para la capilla o la actuación a ×1,4 para el trabajo arcano y la alquimia; tala = ×1) y por el rango de Prestigio Socio (×1,25).

### El día de trabajo

- **El día termina con el Descanso Largo.** No hace falta calendario: cada Descanso Largo (en Santuario o a la intemperie) empieza un día nuevo, vence los plazos y entrega los pedidos de las tiendas.
- **Máximo 16 horas de trabajo por día.** Para seguir, hay que dormir.
- Hasta 8 h es un día normal. Desde la hora 9, al terminar cada turno: **salvación de CON** con CD 10 + horas extra (+1 más por cada hora pasadas las 12), +2 por cada día largo seguido y ±2 por el ritmo. Si falla: +1 Agotamiento.
- **Sin pausa:** más de 8 horas seguidas sin un Descanso Corto dan −2 a la prueba. El Descanso Corto (la pausa del almuerzo) corta la cuenta.
- Con Agotamiento 3 o más, el día cuenta como trabajo pesado (no suma a Malherido ni al tratamiento). A 0 PG o con Agotamiento 5 no se trabaja.

### Ritmo

| Ritmo | Rinde | Prueba | Complicaciones | Fatiga |
|---|---|---|---|---|
| Tranquilo | ×0,8 | +2 | −1 | CD −2 |
| Normal | ×1 | — | — | — |
| Apurado | ×1,25 | −2 | +1 | CD +2 |

### La tirada y el rendimiento

Cada turno se tira la **mejor prueba** del PJ para ese oficio (habilidad, herramienta o característica; 19 oficios, más oficios a medida). El resultado da el ritmo de avance:

| Tirada | Resultado | Avance por hora |
|---|---|---|
| CD +10 o 20 natural | Excepcional (+1 Prestigio, +1 Pericia) | ×1,5 |
| CD +5 | Buena jornada | ×1,25 |
| CD | Buen ritmo | ×1 |
| CD −4, o 1 natural | A medias | ×0,75 |
| Menos | Mala jornada | ×0,5 |

Avance = horas × resultado × rango de Pericia × ritmo.

### Dados de suceso

Por cada tramo de hasta 4 horas se tira 1d20 de suceso:

| d20 | Suceso |
|---|---|
| 1 (más con riesgo, Novato o ritmo apurado) | **Complicación** según el tipo de trabajo (herramienta, accidente, fatiga, contagio, trabajo perdido, pérdida de dinero, Prestigio, escena) |
| los 2 siguientes | **Contratiempo**: −1 h de avance |
| 17–18 | **Buena racha**: +1 h de avance (en trato con gente, +1d4 c de propina) |
| 19 | **Evento del bosque** (tala, caza, recolección) o **escena** del DM |
| 20 | **Oportunidad**: propina, recomendación (+1 Prestigio), truco del oficio (+2 Pericia), contacto, algo antiguo (Moneda Antigua con 1–2 en 1d6) o encargo especial (ventaja) |

Un accidente de trabajo nunca deja a 0 PG. Los Maestros que trabajan bien convierten las complicaciones en contratiempos.

### Herramientas

- **Estado:** buena → **mellada** (−1; afilar 3 c) → **rota** (−3; reparar 8 c). Se arreglan antes de trabajar (casilla de la ventana) o comprando el servicio en la herrería, la posada o el taller de Kurt.
- **Herramientas de calidad** de las tiendas (hacha de Marta, sierra de Kurt, arco de Petra, lentes de Miria…): +1 a las jornadas de ese oficio mientras estén en el inventario.
- **Ayudante** (solo Maestros): ventaja, cuesta 4 c.

### Entrega, plazo y Prestigio

- **Entregar:** paga de entrega del 20 % del total, +10 % si es antes del plazo y +10 % si la mitad o más de los días salieron bien o mejor. Prestigio: +1, +1 si es antes, +1 por calidad, +1 en Exigente y Maestro, +1 con la especialidad Buen nombre.
- **Plazo vencido** (al despertar después del último día): lo trabajado ya está cobrado, sin paga de entrega, −2 Prestigio.
- **Abandonar:** −3 Prestigio.
- **Vetado** (Prestigio negativo): solo una jornada de prueba sin paga; si sale bien, vuelve a 0.

### Pericia (por oficio)

| Pericia (jornadas de 8 h) | Rango | Efecto |
|---|---|---|
| 0–9 | Novato | −2, rinde ×0,8, más complicaciones |
| 10–29 | Aprendiz | normal |
| 30–59 | Oficial | +1, ×1,1, elige especialidad |
| 60–99 | Experto | +2, ×1,25, repite el primer día fallido de cada encargo |
| 100+ | Maestro | +3, ×1,4, complicaciones solo si sale mal, ayudante |

Especialidades: **Manos rápidas** (+25 % de paga en los días buenos), **Cuidadoso** (complicaciones solo con 1 y la herramienta no se daña), **Buen nombre** (+1 Prestigio por entrega a tiempo).

### Prestigio (por patrón)

| Prestigio | Rango | Encargos | En su tienda |
|---|---|---|---|
| < 0 | Vetado | ninguno | +20 % |
| 0–2 | Conocido | Sencillos | — |
| 3–7 | Confiable | + Normales | — |
| 8–14 | Respetado | + Exigentes | −5 % |
| 15–24 | Imprescindible | + Maestro | −10 % |
| 25+ | Socio | paga ×1,25 | −15 % |

El Prestigio aparece en la **barra lateral de la hoja del PJ**. El DM lo sube o baja con − / + o escribiendo el número, y puede añadir un patrón nuevo. El módulo lo mueve solo con cada día y cada entrega.

### Cifras de referencia

PJ con +3 en su prueba, tala, 8 h por día a ritmo normal (simulación de 400 encargos por casilla):

| Rango | Sencillo | Normal | Exigente | Maestro |
|---|---|---|---|---|
| Novato | 2,9 días · 8 c/día · 66 % a tiempo | 4 días · 11 c/día · 25 % | — | — |
| Aprendiz | 2,4 · 11 · 96 % | 3,7 · 15 · 76 % | 4,9 · 20 · 41 % | — |
| Oficial | 2,3 · 12 · 94 % | 3,4 · 18 · 90 % | 4,8 · 23 · 63 % | 5,9 · 29 · 29 % |
| Experto | 2,1 · 13 · 97 % | 2,9 · 22 · 97 % | 4,0 · 31 · 92 % | 5,5 · 37 · 69 % |
| Maestro | 1,8 · 15 · 99 % | 2,5 · 26 · 99 % | 3,7 · 34 · 97 % | 5,1 · 44 · 87 % |

Lo que falta para llegar a tiempo se consigue con horas extra (y riesgo de Agotamiento). Agotamiento medio ganado en un día con CON +2: 12 h ≈ 0,55 niveles; 16 h ≈ 1–1,5 niveles.

### Registro en la hoja

Cada oficio aparece como un rasgo **Oficio · nombre (rango)** con la Pericia, la prueba, el Prestigio, el estado de la herramienta, el encargo en curso, los totales y las últimas 10 jornadas. Se reescribe solo.

## 5. Economía y Mercadillo (Libro VI · 8)

### Precios del valle

- 10 c = 1 plata · 100 c = 1 oro. Comida, bebida y servicios según el Libro II · 6.
- **Todo objeto que venga de un compendio** (sistema o módulos, también Plutonium) vale **1/10 del manual** (ajuste *Precios del valle*: manual, ÷5 o ÷10). Se aplica a lo que ya hay en el mundo (migración) y a todo lo nuevo. El precio original queda guardado y el ajuste es reversible. Los objetos hechos a mano no se tocan.
- El catálogo de las tiendas tiene precios propios: manual ÷10, metal ×1,2 (el hierro viene por la Ruta Occidental), madera y cuero del valle ×0,8, lujos importados ×1,5.
- **No hay costo de vida automático.** Cada PJ compra su cama y su comida. Las noches de El Último Roble dan un bono al trabajo del día siguiente: habitación sencilla o privada +1, la mejor habitación +2.

### Las tiendas (19 del Mercadillo)

| Tienda | Atiende | Horario | Compra | Descuento por Prestigio con |
|---|---|---|---|---|
| Herrería Martillo Gris | Marta Drekken | 7–19 | armas, equipo, herramientas | Martillo Gris |
| El yunque de Kunno | Kunno Drekken (barato, mucho stock) | 6–20 | armas, herramientas | Martillo Gris |
| La forja de Sera | Sera Drekken (caro, calidad) | 8–17 | armas, herramientas | Martillo Gris |
| Panadería de Hessa | Hessa Brin | 6–13 | no | Hessa |
| El Último Roble | Garrick, Morris, Mona, Finn | 6–24 | no | la posada |
| Puesto de Irma Salt | Irma Salt | 8–18 | casi todo | — |
| Taller de Kurt | Kurt y Dessa | 7–18 | armas, equipo, herramientas, recipientes, botín | Kurt |
| Telar de Lena | Lena | 8–18 | equipo, botín | Lena |
| Clínica de Nessa | Nessa | siempre | consumibles, botín | Nessa |
| Curtiduría de Corvin | Corvin | 6–16 | botín, equipo | — |
| Gremio de cazadores | Petra Vane | 5–9 y 17–21 | botín, armas, consumibles | el gremio |
| Capilla de la Llama Serena | hermana Elira | 6–21 | no | la capilla |
| Gabinete de Miria | Miria Henner | 10–17 | botín, consumibles, equipo | Miria |
| Establo y carretería de Hilde | Hilde Brask | 6–20 | equipo, botín | — |
| Barbería y sacamuelas de Tibbald | Tibbald Crane | 8–18 | no | — |
| Ahumadero del río | Brida y Corrie Tarn | 5–12 | botín | — |
| Escribanía de Alwen Marr | Alwen Marr | 9–16 | botín | — |
| Cerería de Yselde | Yselde Morrow | 7–17 | botín | — |
| Huerta de los Cole | Duna Cole | 6–14 | no | — |

Kunno y Sera, los hijos de Marta, compiten por los clientes: **El yunque de Kunno** cobra un 15 % menos, tiene más existencias y abre más horas (afilar 2 c, reparar 6 c); **La forja de Sera** es más cara pero vende herramientas de calidad con bono al trabajo y piezas finas por encargo (afilar 4 c, reparar 10 c, grabar 5 c). Marta se queda con lo pesado: armaduras, armas grandes, herraduras y encargos.


Cada tienda es un **mercader de Item Piles** (carpeta de actores *Mercadillo de Arcegris*) con retrato del PNJ si existe, descripción, saludos y una escena *Mercadillo de Arcegris* con un puesto por tienda.

- **Comprar:** botón **Mercado** en la hoja del PJ, el botón de la tienda en los controles de Tokens, o doble clic en el puesto de la escena. Se elige cantidad y *Comprar*; se descuenta solo de la bolsa (lo procesa el cliente del DM, que tiene que estar conectado).
- **Vender botín:** a la mitad del precio, solo lo que es del rubro de la tienda.
- **Stock limitado** que se repone cada X días (cuenta el día más avanzado de los PJ, o el reloj del mundo si se usa).
- **Encargos:** las piezas grandes (mandoble, armaduras pesadas…) se pagan al pedirlas y llegan solas al despertar el día en que están listas.
- **Servicios** (comida, bebida, baño, afilar, reparar, recados, rumores, noches de posada): se pagan y no entran al inventario; los que arreglan herramientas o dan alojamiento tienen efecto automático.
- **Temporada:** algunos productos solo existen en su estación (ajuste *Estación del año*, o automática con Seasons & Stars).
- **Horarios:** por defecto *a mano* (el DM abre y cierra cada tienda con la puerta de la ventana del Mercadillo). También: según la hora del juego, todas abiertas o todas cerradas.
- **Descuentos por Prestigio** con el patrón de la tienda (tabla de arriba), automáticos.
- Cada compra o venta deja una tarjeta en el chat con el saludo del tendero.

### Monedas Antiguas (antes Soul coins)

**v2.0:** las Soul coins y las Monedas Antiguas son la misma moneda. Vive en `system.currency.soul` (la clave no cambia para no romper nada), se muestra como *Monedas Antiguas* (MA) en la bolsa y en Item Piles, y sirve para todo lo que sigue y para repetir salvaciones de muerte fallidas. La migración 10 pasa a la bolsa los objetos «Moneda Antigua» (si había de las dos, queda el número mayor) y reescribe los precios del mercado negro.

Una moneda más en la pestaña de inventario de la hoja, junto al platino, el oro, el electro, la plata y el cobre (icono morado). Se edita a mano como las demás. No se convierte en otras monedas (el botón de convertir la ignora) y no se acepta en las tiendas del pueblo.

**Repetir tiradas de trabajo (v1.6).** Si el PJ tiene al menos una Soul coin y una tirada de la jornada sale mal, a su dueño le aparece *¿Usar una Soul coin? Sí / No*. Cuenta como mal: la prueba de trabajo en *a medias* o *mala jornada*, el dado de suceso que trae una complicación (salvo las que solo cuentan si la jornada falla y la jornada salió bien) y las salvaciones de Constitución falladas por sobreesfuerzo o por contagio. *Sí* resta 1 Soul coin y repite la tirada (vale la nueva); se puede encadenar mientras queden monedas. La tarjeta del día anota cada repetición.

**Cualquier 1 natural (v1.7).** Cualquier d20 con 1 natural de un PJ (ataque, salvación, prueba, iniciativa) abre el mismo aviso en el cliente de su jugador (o del DM si el jugador no está). La repetición se publica como tirada nueva (`flags.ecos-frontera.soulDe`); la iniciativa se corrige sola. **Con midi-qol (v1.8.1)** el 1 natural de un ataque se ofrece en `midi-qol.preCheckHits` y el de una salvación pedida por un workflow dentro de `Workflow#processTargetSaveResult` (envuelto), antes de resolver: la tirada nueva es la que usa midi. Si el que tira no es el dueño del PJ, la pregunta le llega por socket (`preguntaSoul`/`respuestaSoul`, 60 s). Las tiradas ya ofrecidas llevan `options.ecos-frontera.soulVisto`. Las salvaciones de muerte con 1 natural lo ofrecen en la tarjeta de Acechado (botón *Soul coin* y aviso); las tiradas internas del módulo (tratamiento, intemperie, estabilizar, jornada) lo gestionan ellas mismas (`flags.ecos-frontera.sinSoul`). Al gastarse, la moneda vibra: el módulo susurra al jugador y al DM una visión al azar (`api.visionSoul(actor)`).


## 5 bis. Sustitución y objetos señuelo

Sustitución no permite elegir una casilla vacía: intercambia tu token con un token de escenografía que el DM haya marcado como señuelo.

### Preparación del DM

1. En la escena, selecciona un único token que represente un objeto de escenografía.
2. En la barra de controles de Tokens, pulsa **«Marcar/desmarcar objeto señuelo para Sustitución»** (icono de árbol).
3. El token necesita una ficha de tipo NPC, sin propietario jugador y con puntos de golpe. No puede ser un personaje ni estar incorporado al combate.
4. Para quitar la marca, selecciona el mismo token y vuelve a pulsar el botón.

No se marcan Tiles, dibujos ni imágenes del fondo: el objeto debe tener un token y una ficha con PG para poder recibir el impacto de dnd5e.

### Alcance y uso

- La técnica base admite un señuelo hasta **10 ft (aprox. 3 m)**.
- El entrenamiento permite como máximo **dos** mejoras `sust-distancia`: cada una añade **5 ft**, por lo que el alcance llega de 10 ft base a **20 ft (unos 6 m)**.
- La dote **Sustitución lejana** fija el alcance en **30 ft (unos 9 m)**. Las mejoras de distancia no se acumulan por encima de ese máximo.
- `sust-control` reduce el recargo de Verbe por diferencia de grado; no aumenta el alcance.
- Para usarla, el personaje debe tener la reacción Verbe disponible y el token señuelo debe estar en la misma escena, dentro del alcance, ser de tamaño igual o menor y permitir un intercambio sin superposición ni salida del mapa.

### Contra áreas

La dote **Sustitución amplia** permite responder a un área dañina si el señuelo queda completamente fuera de la plantilla. El coste añade 2 Verbe. Si cualquier parte de la huella del señuelo sigue dentro del área, no aparecerá como opción válida. El señuelo pasa a ser el objetivo del lanzamiento y recibe el efecto solo si el tipo de efecto puede afectarlo.

**Sustitución con trampa** (nivel 5, 3 Trazos) se puede preparar al elegir el señuelo contra un ataque directo. En el flujo con Midi-QOL, si ese ataque impacta al señuelo y el atacante está a 5 ft o menos, la trampa se dispara: salvación de Destreza contra la CD del Verbe del defensor; recibe 2d6 de fuerza, mitad si tiene éxito, y queda Derribado hasta el final de su próximo turno si falla. Solo afecta al atacante, nunca a los demás objetivos. El uso se consume al dispararse y se renueva con un Descanso Corto; si el ataque falla o el atacante está fuera del radio, no se consume. El flujo nativo de dnd5e sin Midi-QOL no ofrece el selector automático: el DM aplica la misma regla manualmente y registra el uso.


## 5 ter. Técnicas irrefutables y sacrificios

Una técnica marcada **Irrefutable** no puede cancelarse mediante un choque de técnicas y no puede elegirse como contratécnica. Eso no la convierte en un impacto automático ni en una garantía de afectar a todos los objetivos.

### Qué todavía puede evitarla

Primero se ofrecen las defensas previas que correspondan. Siguen importando el alcance, línea de efecto, cobertura, inmunidades pertinentes, interrupción previa, posición y geometría del área. Sustitución amplia puede sacar al personaje de un área si el señuelo válido queda completamente fuera. Un objetivo fuera del alcance o de la zona afectada no recibe el efecto.

### Qué cuesta

La ficha debe declarar un precio obligatorio antes de que pueda considerarse Irrefutable. El precio se cobra al liberar la técnica, en la misma actualización que consume Verbe y antes de resolver ataques o salvaciones. Por tanto, también se paga si el objetivo esquiva, resiste, está fuera de la zona o evita legítimamente el efecto después de que la técnica haya sido liberada.

El módulo admite tres clases de precio:
- **PG actuales:** resta directamente PG actuales. No usa daño de dnd5e, por lo que no lo absorben los PG temporales, las resistencias ni las reducciones de daño. Por defecto no permite quedar a 0 PG; la ficha debe declarar expresamente si puede ser letal.
- **Agotamiento:** añade directamente los niveles indicados. Para alcanzar Agotamiento 6, la ficha debe declarar que el sacrificio puede ser letal.
- **Sacrificio ocular:** registra la pérdida persistente del ojo indicado. Requiere que la misma técnica declare ese ojo como sacrificado; no puede pagarse con clones y solo una intervención de historia del DM restaura la pérdida.

El precio obligatorio no se reduce mediante dotes de reducción de PG, no se paga desde un clon y no se omite con el modo de consumo del DM. El recibo de la técnica registra el sacrificio aparte del coste de Verbe.

**Primera facultad designada:** **Voluntad que no se reconoce** (Aster, `mirada-aster-voluntad`). No puede anularse mediante choque, pero el objetivo conserva la salvación de Sabiduría, la duración limitada y las repeticiones de su ficha. Se paga sacrificando permanentemente un ojo Aster al liberar la técnica, aunque el objetivo resista. Comparte el límite de una vez por Descanso Largo con las otras ilusiones oculares supremas; como máximo podrás pagar dos usos en toda la vida, uno por cada ojo. Un ojo perdido no se recupera con descanso, curación, reducción de costes o mediante un clon. Solo una intervención de historia aprobada por el DM puede restaurarlo.

El módulo aplica esta regla tanto al catálogo base en memoria como a una ficha antigua ya aprendida; no depende de que el jugador vuelva a aprender la técnica. No se ha extendido la categoría a todas las técnicas de Aster ni a todas las herencias. No se marca un poder solo por tener grado alto, rareza o mucho daño.


## 5 quater. Aplicación táctica de las técnicas de vida y oficio

Las técnicas de viaje, cuidados, vigilancia, comunicación, cocina, reparación y logística muestran una nota **[APLICACIÓN TÁCTICA]** cuando tienen un uso razonable en una escena peligrosa. Las 82 técnicas de vida muestran además un apartado **Fuera de combate** con su aplicación cotidiana y sus límites. Es una sugerencia sobre cómo aprovechar la misma facultad en una retirada, rescate, guardia, infiltración, reparación de campo o protección de suministros.

La nota no crea una regla adicional. No concede daño, CA, movimiento, acciones, ventaja, objetos ni información que la técnica no ofrezca ya. Se mantienen exactamente su activación, coste de Verbe, alcance, duración, tirada, materiales, concentración y límites.

Por ejemplo, Baliza del campamento puede servir como punto de reunión tras una retirada porque ya permite reconocer la dirección de una marca; no revela amenazas ni ofrece una ruta segura. Guardia de la camilla ayuda a trasladar a un herido porque ya coordina el transporte; no cura ni reduce heridas. Mesa desplegada puede ayudar a improvisar un obstáculo, pero solo concede cobertura si el DM confirma que la pieza y su posición cumplen las reglas de cobertura.

La aplicación táctica tampoco permite forzar a un voluntario, saltarse una prueba de oficio, alterar un objeto más allá de lo que describe la técnica o resolver automáticamente una tarea compleja. Cuando la situación no cumple las condiciones descritas, se usa la técnica con su funcionamiento normal o no resulta aplicable.


La misma nota también aparece en **87 técnicas ofensivas y de control** cuya actividad se resuelve por ataque o salvación sin un efecto persistente declarado. Allí el ejemplo se limita a la materia, criatura, situación o blanco que la técnica realmente permite afectar: práctica con blancos de entrenamiento, corte de materiales expuestos, contención, vigilancia, señales o despeje de obstáculos. No transforma una actividad de criatura en una actividad universal contra objetos ni permite atravesar paredes, sellos o inmunidades.
## 5 quinquies. Clones de sombra

La técnica **Clon de sombra** comienza como una sombra efímera: 1 PG, CA muy baja, un único ataque con arma y desaparición al resolverse la tirada de ataque, impacte o falle. La disipación automática funciona con Midi-QOL y con el evento nativo de ataque de D&D5e; se solicita al DM que elimine la ficha del clon. Un ataque cancelado antes de resolverse no consume ese único ataque ni disipa al clon. No hereda técnicas de Verbe ni rasgos de clase en esa etapa.

La progresión se compra con dotes y exige nivel y rango de Forma:
- Nivel 12, Maestro: **Cuerpo de sombra**, aguanta hasta el final de la ronda.
- Nivel 13, Maestro: **Canalizador umbrío**, usa Verbe hasta grado 2.
- Nivel 15, Maestro: **Combatiente de sombra**, usa Verbe hasta grado 4.
- Nivel 16, Maestro: **Veterano de sombra**, usa Verbe hasta grado 8.
- Nivel 18, Legendario: **Clon verdadero**, cuerpo autónomo que puede usar rasgos de clase y técnicas de Verbe.
- Nivel 20, Mítico: **Clon trascendente**, alcanza el 90 % de los PG del creador y puede usar técnicas hasta grado 11.

La dote **Legión** permite hasta tres clones desde el escalón Legendario. No elimina el coste de Verbe ni duplica los recursos de clase. Los espacios de conjuro, recursos de clase, activaciones de dotes, cargas y cantidades de consumibles se sincronizan entre el creador y los clones verdaderos: gastar desde cualquier cuerpo reduce el saldo compartido. El descanso del creador es el único que repone el presupuesto común. El dinero no se duplica.

**Economía de acciones en combate:** el creador y todos sus clones verdaderos comparten por ronda una Acción, una Acción adicional y una Reacción. Gastar cualquiera de ellas desde un cuerpo impide volver a gastarla desde los demás durante esa misma ronda. Cada cuerpo conserva su propio movimiento; fuera del combate no se aplica este límite. Así, una tercera ficha no se convierte en un turno de acciones gratis.

**Equipo:** el inventario del clon es utilizable por ese cuerpo, pero cada objeto queda vinculado a la ficha que lo contiene. Foundry bloquea su traslado a otra ficha por hoja o arrastre; moverlo duplicaría el equipo porque la copia ya existe en el actor del clon.

En la tarjeta de las técnicas de clon de sombra aparece **«Ver mejoras del clon y requisitos»**. Abre la categoría «Clones del Verbe», donde se muestran tanto las dotes disponibles como las bloqueadas y los requisitos que faltan. La tabla completa de PG, CA, grado y duración está en `docs/PROGRESION_CLONES.md`.
 
## 5 sexies. Guía contextual y mejora de las técnicas

Cada técnica del catálogo puede abrir su ficha ampliada. La ficha separa **Qué es**, **Aspecto**, **Qué hace**, **Cómo se usa**, **Cómo se resuelve** y **Qué cuesta**, para que el nombre o una referencia a otra técnica no sustituyan la explicación de su efecto.

Cuando el personaje no puede aprender o acceder a una técnica, la ficha y su tarjeta muestran todos los bloqueos que el sistema puede detectar, no solo el primero: nivel, etapa, rama y rango, naturaleza o combinación, técnica previa, Trazos, senda, ascensión, herencia, pacto y requisitos especiales. Cada bloqueo explica qué falta y cómo conseguirlo. Los requisitos de linaje, historia, hito, maestro o decisión del DM se identifican como tales; no se presentan como mejoras comprables por el jugador.

Todas las tarjetas, incluso las de técnicas sin una dote exclusiva asociada, ofrecen **Explorar dotes y mejoras personales**; abre la pestaña de Dotes para revisar el conjunto de opciones del personaje. Las técnicas ya aprendidas ofrecen accesos directos a **Entrenar o mejorar esta técnica**, **Subir su rama** y, cuando la técnica está vinculada explícitamente a dotes en los datos, **Ver dotes relacionadas**. La ficha también muestra las mejoras de cultivo que sí son compatibles con las actividades y propiedades de la técnica, sus costes en Trazos y las que no aplican o ya alcanzaron su límite. Esto evita sugerir que una mejora puede conseguirse con una dote cuando la técnica no tiene un ataque, área, duración u otra propiedad que admita esa mejora.

El informe `docs/AUDITORIA_REDACCION_TECNICAS.md` procesa una fila por cada técnica del catálogo y señala referencias vagas, cantidades imprecisas, expresiones abiertas, reacciones sin disparador, actividades que no se explican y datos estructurados incompletos. Es una auditoría automática de cobertura total: «sin alerta heurística» no equivale a aprobación editorial humana ni sustituye una prueba de mesa. Las alertas sirven para priorizar las correcciones sin cambiar mecánicas por intuición.
 
## 6. Ajustes del módulo

| Ajuste | Por defecto | Qué hace |
|---|---|---|
| Reloj de la Barrera | 3 | Solo DM (Libro IV · 13). |
| Contar el daño escrito en la hoja | no | Bajar PG a mano cuenta como golpe. |
| Efectos visuales | sí | Sequencer + JB2A. |
| Salvaciones de muerte automáticas | sí | |
| Horarios de las tiendas | a mano | a mano / según la hora / todas abiertas / todas cerradas |
| Estación del año | automática | para los productos de temporada |
| Precios del valle | ÷10 | manual / ÷5 / ÷10 |
| Carpeta de los PJ | Nimerios/Player | |

## 7. API y macros

```js
const api = game.modules.get("ecos-frontera").api;
const actor = game.actors.getName("Odonata");
```

| Para | Línea |
|---|---|
| Abrir la jornada de un PJ | `api.abrirJornada(actor)` |
| Fijar Prestigio con un patrón | `api.fijarPrestigio(actor, "holt", 10)` |
| Fijar Pericia | `api.fijarPericia(actor, "serreria", 12)` |
| Fijar deuda | `api.fijarDeuda(actor, 0)` |
| Estado de una herramienta (0 buena, 1 mellada, 2 rota) | `api.fijarHerramienta(actor, "tala", 0)` |
| Cancelar el encargo sin penalización | `api.cancelarEncargo(actor)` |
| Forzar un nuevo día de trabajo | `api.nuevoDia(actor)` |
| Abrir el mercadillo / una tienda | `api.mercadillo()` · `api.abrirTienda("martillo", actor)` |
| Montar o poner al día las tiendas | `api.montarMercadillo()` |
| Reponer todo el stock | `api.reponerTiendas()` |
| Recalcular los precios del mundo | `api.escalarPrecios()` |
| Claves de oficios, patrones y tiendas | `api.oficios()`, `api.patrones()`, `api.tiendas()` |
| Reglas de PJ / resistente | `api.marcarPJ(actor, true)`, `api.marcarResistente(actor)` |
| Heridas | `api.setHNT(actor, nivel, dia)`, `api.aplicarMalherido(actor)`, `api.modificarSecuela(actor, {con: 1})` |
| Reloj y Eco (solo DM) | `api.sumarReloj(1)`, `api.eco(actor)` |
| Rehacer la página de Estado | `api.actualizarEstado()` |
| Volver a aplicar el contenido | `api.aplicarContenido()` · el de la v1.7.2: `api.aplicarContenido(true, "archivo-1.7.2")` |
| Bajar a disco los tokens que apuntan a 5etools | `api.localizarTokens()` |
| Monedas Antiguas de un actor | `api.monedas(actor)` (también `api.soulCoins`) |
| Dar Monedas Antiguas | `api.darMonedas(actor, n)` |
| Revelar u ocultar una tienda oculta | `api.revelarTienda(id, true)` |
| Visión de una Moneda Antigua | `api.visionSoul(actor)` |

Claves de patrones: `holt`, `martillo`, `kurt`, `lena`, `hessa`, `nessa`, `miria`, `capilla`, `gremio`, `piet`, `lysa`, `posada`, `concejo`, `guardia`.
Claves de tiendas: `martillo`, `kunno`, `sera`, `panaderia`, `roble`, `irma`, `kurt`, `lena`, `nessa`, `corvin`, `gremio`, `capilla`, `miria`, `establo`, `barberia`, `ahumadero`, `escribania`, `cereria`, `huerta`.

## 7 bis. Contenido del valle (`data/contenido.txt`)

Archivo de datos que el cliente del DM aplica una vez por versión al cargar el mundo (ajuste interno `contenido` = versión aplicada) y resume por susurro:

- **actores**: por `id` (existentes) o por `clave` (nuevos, `flags.ecos-frontera.clave`). Campos: `nombre`, `carpeta` (ruta de carpetas; se crean si faltan), `img`/`token`, `disposicion`, `plantilla` (token sin vincular), `base` (id de `dnd5e.actors24`: a un PNJ existente le reemplaza atributos, pericias, rasgos y objetos del bloque, sin tocar objetos de oficio, Monedas Antiguas ni botín), `clases` (`dnd5e.classes24`, con nivel y subclase: concede rasgos, vida, salvaciones y competencias), `especie` (`dnd5e.origins24`), `objetos` y `conjuros` (compendios del sistema), `sistema` (claves con punto bajo `system`) y `bio` (biografía privada).
- También: `renombrar` (nombre nuevo del actor, de su ficha de token y de sus tokens vinculados con el nombre viejo), `quitarObjetos` (por nombre) y `especie.reemplazar` (quita la especie vieja y sus rasgos). En la raíz, `limpiarCarpetas` borra las carpetas vacías bajo una ruta.
- **paginas**: crear o reemplazar (`clave`/`nombre`), `anexar` una sección al final o `editar` trozos (`cambios`: buscar → poner); anexar y editar se hacen una vez, por `marca`.
- **retratos** (v1.8): `[{clave|id, tokens: ["XMM/Commoner", …]}]`. Solo a PNJ que existen y siguen con la silueta gris: usa el primer token de 5etools que esté en `assets/srd5e/img/bestiary/tokens/` o que se pueda bajar de la CDN (se sube a esa carpeta, como hace Plutonium). **localizarTokens**: pasa a archivo local todo token de actor o de escena que apunte a la CDN de 5etools.
- El archivo va cifrado (gzip, xor con la clave del módulo y base64) para que no se lea abriéndolo en el navegador. Si falta el `.txt`, el módulo lee `contenido.json` en claro (para pruebas). Se genera con `npc/gen/build18.py`.
- Los PNJ nuevos se crean sin permisos para los jugadores. `api.aplicarContenido()` lo fuerza otra vez (reescribe biografías y bloques).

## 8. Datos que guarda

Todo en flags del actor (`flags.ecos-frontera`): `oficio` (prestigio, pericia, especialidad, stats, herramienta, otros, encargo, registro, pedidos, deuda, día, horas de hoy, alojamiento), estados de heridas en sus efectos, `huboCombate`, `trabajoPesado`, `despertar`. En los objetos: `precioOriginal` y `escala` (precios del valle), `cat` (artículo del mercadillo), `herramienta` (herramienta de calidad). Ajustes de mundo: `mercado` (día de mercado), `migracion`, `contenido` (versión de `data/contenido.json` aplicada). En los PNJ: `clave` (PNJ creado por el contenido) y `contenido` (versión que lo puso al día).

## 9. Problemas frecuentes

- **F12 → consola:** los mensajes del módulo empiezan con `ecos-frontera |`.
- Un botón de jugador no hace nada: el DM tiene que estar conectado (aplica los cambios y procesa las compras).
- No aparecen las tiendas: activa Item Piles y usa *Montar / actualizar* en la ventana del Mercadillo.
- No aparece el botón Trabajar o el panel de Prestigio: el actor no está en la carpeta de PJ, no tiene nivel, o el usuario no es su dueño (los botones solo los ve el dueño; el panel lo ve todo el que puede ver la hoja).
- Repetir la migración de la v1.5: `game.settings.set("ecos-frontera", "migracion", "4")` y F5.
- Repetir la de la v1.6 (tiendas nuevas): `game.settings.set("ecos-frontera", "migracion", "5")` y F5.
- La v1.7 deja Monk's TokenBar en «solo enemigos derrotados» para la XP y sin cofres de botín en el mapa; se cambia en la configuración de Monk's TokenBar.
- Volver a aplicar biografías y fichas: `game.modules.get("ecos-frontera").api.aplicarContenido()` (reescribe lo que hayas cambiado a mano en esas hojas).
- Un PNJ nuevo no aparece: mira el susurro del contenido; si dice "No se pudo con…", el detalle está en la consola.

## 10. Calendario de Arcegris (v1.8.1)

`scripts/calendario.js` registra el calendario `arcegris` en Seasons & Stars (hook `seasons-stars:registerExternalCalendars`) y la migración 8 lo deja activo. No se toca el reloj del mundo: `worldTime.interpretation: "real-time-based"` con `epochYear 19 / currentYear 1` desplaza 18 años, de modo que el día 29280 del reloj es el martes 22 de marzo del 62 DF (Día 1). Años de 365 días, sin bisiestos; estaciones Invierno 1/11–20/3, Primavera 21/3–20/6, Verano 21/6–31/8, Otoño 1/9–31/10 (la estación de las tiendas sale de ahí). Una luna de 29,53 días (luna nueva el 4/4/62).

- **Aviso de cada día** (ajuste `anunciarDia`): al cambiar el día, el DM activo publica la fecha, el Día de la campaña, la estación, la luna, las fiestas y lo de mañana; y se susurra las notas (fechas `gm-only`, lunas, inicio de cada Mes del IV · 12). Los detalles con secreto están en el Libro IV · 18, no en el código. `ultimoDia` guarda el último día avisado; si el reloj retrocede no se avisa.
- API: `api.calendario`, `api.activarCalendario()`, `api.anunciarDia()` (vuelve a avisar hoy).
- Páginas: Libro II · 9 · El año en Arcegris (jugadores) y Libro IV · 18 · Calendario del DM.

## 11. midi-qol (v1.8.1)

La migración 8 fija en `midi-qol.ConfigSettings` los presets de automatización completa de midi (`AJUSTES_MIDI` en `main.js`): ataque y daño automáticos, aciertos y salvaciones comprobados, salvaciones de PJ con Monk's TokenBar (60 s), daño aplicado con tarjeta de deshacer, reacciones, concentración, y enemigos a 0 PG muertos y derrotados (`addDead: overlay`, `markNonPlayerDefeated`). A los PJ no los marca (sin condición de inconsciente: Acechado sigue mandando). Apaga Ready Set Roll (incompatible con midi) y Chat Images (repetido con Chat Media) y pide recargar el mundo.

## 12. Tiradas ocultas, nombres públicos y clima (v1.8.2)

- Hook `dnd5e.preRollV2`: si el DM tira una prueba, salvación, iniciativa o concentración de un PNJ (sin dueño jugador) en modo público, pasa a `gmroll`. Ajuste `tiradasOcultasPNJ`. Dice So Nice `showGhostDice = "1"` muestra a los jugadores un dado sin números.
- midi-qol: `hideRollDetails: "d20Only"`, `autoCheckSaves: "allNoRoll"`, `useTokenNames: true`. Combat Tracker Dock: `hideEnemyInitiative`.
- `nombrePublico(actor)` limpia el nombre del token: quita `CR … · ` y los paréntesis de DM (`plantilla`, `el intermediario`, `prisionero/a`, `uthodurn`, `mercado negro`); `ninguno` → «Fat Renno», `cambista` → «Hombre del farol azul», tienda `cambista` → «La barcaza del farol azul». La migración 9 lo aplica a las fichas y a los tokens que tenían el nombre viejo; `renombrarActor` lo usa. API: `api.nombresPublicos()`, `api.nombrePublico(actor)`.
- Simple Weather (ajuste `climaDiario`): al cambiar el día se fija su estación (0 primavera … 3 invierno) y se regenera el clima (`regenerateWeather` de su ventana o su atajo `simple-weather.regenerate`). La migración pone °C, chat público, clima templado / humedad media y `useFX` = `fxmaster` si está activo o `core`; si FXMaster se instala después, el módulo cambia a `fxmaster` y pide recargar. API: `api.climaDelDia()`.

## 13. Vestuario, panel de estados y arte (v1.8.3)

- **Vestuario:** botón (camisa) en el HUD del token para quien es dueño. `flags.ecos-frontera.vestuario = [{id, nombre, token, img}]` en el actor; el token guarda `flags.ecos-frontera.ropa`. Clic abre la ventana (el DM puede guardar el aspecto actual, añadir imágenes con el explorador o quitar); clic derecho pasa al siguiente. Con token vinculado también cambia `prototypeToken.texture.src` y, si el aspecto tiene retrato, `img`. API: `api.vestuario(actor)`, `api.anadirRopa(actor, {nombre, token, img})`, `api.abrirVestuario(tokenDoc)`.
- **Panel de estados** (ajuste de cliente `panelEstados`): efectos aplicados del token controlado o del personaje del jugador, con `duration.label` y la descripción en el tooltip. Reemplaza a Visual Active Effects, cuyo servidor (git.gay) no responde desde Foundry.
- **Arte desde el contenido:** `retratos: [{clave|id|nombre, token, img, tokens, anillo, escala, forzar, vestuario}]`. Fuentes: `"XMM/Nombre"` (token de 5etools), `"arte:XMM/Nombre"` (ilustración), una URL `https://…` (se baja a `assets/ecos-frontera/arte/`) o una ruta de Data. `anillo` activa el anillo dinámico de Foundry. API: `api.arte(actor, datos)`, `api.resolverArte(fuente)`.
- **Herramienta de Claude:** `tools/arte5e.py` (en el espacio de trabajo de Claude) indexa los 4.500 bestiarios de 5etools y baja tokens e ilustraciones desde GitHub para subirlos a `assets/srd5e/img/bestiary/` antes de usarlos, sin depender de que el navegador llegue a la CDN.
- Al cargar, el DM ve el aviso «Ecos de la frontera vX lista (migración N, contenido V)». Si no aparece, el módulo no cargó.

## 14. Configuración de los demás módulos (v1.9.0)

- **Recetas por módulo** (`CONFIG_MODULOS` en `main.js`): al entrar el DM, cada módulo activo recibe su configuración una sola vez por versión de receta (`ecos-frontera.modulosConfigurados = {id: versión}`). Si un módulo se activa después, se configura en ese momento. Antes de poner un valor se comprueba que el ajuste exista y que el valor esté entre sus `choices`; los que piden recarga la piden al final.
- **Qué se configura:** midi-qol (lo que pide Chris's Premades: `autoCEEffects: "itempri"`, macros de uso, sin confirmación, `waitForDamageApplication`, `autoCompleteWorkflow`; y reglas opcionales RAW 2024: invisibilidad/oculto, enemigo adyacente, alcance largo, incapacitado avisa, altura), Chris's Premades (maestrías de armas de los PJ, Inspiración heroica, efectos de estados, acciones legendarias, invocaciones, `hideNames`, descripciones de efectos solo de PJ), Token Magic (sin plantillas automáticas, lo pide CPR), Automated Animations (también al fallar), Monk's Bloodsplats (visible para todos al 35 %, constructos y plantas), Health Estimate (tablas en español: base, PJ con `actor.hasPlayerOwner`, no muertos, constructos, vehículos), Torch (`data/torch-es.json`: antorchas, velas, lámparas, faroles, Luz, Luces danzantes y Crear llama en español), Polyglot (Entender idiomas, Don de lenguas), Simple Weather (templado, °C, chat público, FXMaster), Seasons & Stars (copia del calendario activo para los clientes) y GM Screen (pestaña «Ecos · DM»).
- **Ajustes de cliente** (`CONFIG_CLIENTE`, una vez por navegador): Chat Portrait usa la imagen y el nombre del token (respeta Vestuario y nombres públicos).
- **Incompatibles** (`INCOMPATIBLES`): Ready Set Roll (choca con midi-qol), Combat Focus (v10, falla en v13), Chat Images (repite Chat Media). Al entrar, el DM elige apagarlos o no volver a preguntar (`conflictosIgnorados`).
- **API:** `api.reconfigurar(id)` vuelve a aplicar una receta (sin id, todas); `api.recetas()` las lista; `api.pantallaDM()` crea la pestaña de la Pantalla del DM si falta.

## 15. Panel del DM, noches sin dormir, rumores y encuentros (v1.9.1)

- **Panel del DM** (`PanelDM`, ApplicationV2): botón de la montaña en el grupo Tokens (solo DM) o `api.panelDM()`. Estado arriba (fecha, hora, Santuario, Barrera, quién no durmió) y botones con tooltip: Día siguiente, Día/Noche, Luz según la hora, +1 hora, Santuario, Estado de los PJ, Pedir tirada y Repartir XP (`game.MonksTokenBar`), Rumor, Encuentro, Clima nuevo, Anunciar el día, Jornada, Mercadillo, Pantalla del DM (`gm-screen` api) y Guía de la barra. Se refresca con `updateWorldTime` y con los ajustes `santuario`/`relojBarrera`.
- **Unidades de combate:** pestaña «Combate» del Menú del DM o botón de grupo en los controles Tokens. En la tarjeta de Acciones de un PNJ, «Asignar escuadra» crea o selecciona una unidad de la escena. La pertenencia se guarda por UUID del TokenDocument, no por Actor, para separar copias del mismo NPC. El gestor permite añadir la selección, elegir líder, quitar integrantes y disolver la escuadra. Un token solo pertenece a una unidad; al borrarlo se retira de la lista.
- **Iniciativa compartida de PNJ:** desde la escuadra se tira una vez con el procedimiento nativo de Foundry para su líder y se copia ese total a los combatientes integrantes que ya estén en el encuentro. Los Combatant originales no se sustituyen ni se eliminan; sus turnos siguen siendo individuales, pero consecutivos por tener la misma iniciativa. Los PJ quedan fuera hasta implementar su incorporación con aceptación voluntaria.
- **Cerrar turno de escuadra:** atajo opcional del DM en el gestor y en el Combat Tracker. Solo se habilita al inicio del bloque contiguo de la escuadra, cuando todos sus miembros ya gastaron su Acción o están incapacitados, y existe un combatiente ajeno inmediatamente después. Pide confirmación y avanza al siguiente combatiente sin saltarse turnos de terceros. Al usarlo se renuncia al movimiento, acción adicional e interacción que quedaran a los integrantes. Si hay criaturas intercaladas o la escuadra está al final del orden, se usan los controles nativos de Foundry.
- **Ataque colectivo:** en el primer turno de la escuadra, el DM marca exactamente un objetivo y pulsa «Ataque colectivo» en el gestor o el Combat Tracker. Elige una actividad de ataque común a dos o más integrantes. Cada PNJ elegible hace su propia tirada nativa con sus modificadores, daño, efectos y munición; el daño se aplica al objetivo de forma individualizada y los integrantes gastan su Acción. Una misma escuadra solo puede dar esta orden una vez por ronda. Los turnos no se fusionan: cada integrante conserva su movimiento, acción adicional, reacción y fila nativa.
- **Límites de la primera resolución colectiva:** solo PNJ sin incapacitación, con una actividad de ataque del mismo nombre y tipo de objeto, contra un único objetivo. No agrupa Multiataque, conjuros, áreas, curaciones ni actividades distintas; esas acciones siguen resolviéndose por las vías normales. Los PJ no se añaden automáticamente.
- **Deshacer el ataque colectivo:** la tarjeta única devuelve el daño, elimina los efectos creados, reembolsa los consumos de actividad y restaura munición/armas arrojadizas y las Acciones de los integrantes. La reversión conserva cambios ajenos de otras escuadras y no reemplaza todo el estado del combate.
- **Combat Tracker:** resume las escuadras presentes y su iniciativa; cada fila nativa conserva además una marca con el nombre de su unidad. Los tokens invocados por otros addons pueden añadirse a la escuadra desde su tarjeta después de incorporarse al combate.
- **Noches sin dormir:** `flags.ecos-frontera.vigilia = {dias, durmio}`. Cualquier nuevo día de trabajo (Descanso Largo en Santuario o noche a la intemperie, `nuevoDiaPJ`) marca `durmio`. «Día siguiente» confirma, publica a cada PJ con dueño jugador que no durmió una tarjeta con el botón `vigilia` (CD 10 + 5 por noche seguida, Xanathar), lleva el reloj a las 7:00 y pone la escena de día. El dueño tira (`rollSavingThrow`) y el DM aplica +1 Agotamiento si falla (`resolverVigilia`, una vez por tarjeta). Sin bandera previa no se penaliza. API: `api.diaSiguiente(confirmar)`, `api.sinDormir()`.
- **Luz:** día de 7 a 19 (0), 6 y 19–20 penumbra (0,5), noche 0,85; `animateDarkness` 4 s.
- **Tablas** (`C.tablas` del contenido → `aplicarTablas`): carpeta «Ecos · Tablas del valle». `rumores` (d20, situación del Día 7), `habladurias-{estación}` (d8), `encuentro-{pueblo|campos|rio|bosque|noroeste|noreste}` (d8, Libro IV·16) y `camino-{estación}` (d6). Cada resultado trae una nota para el DM. `{A:Nombre del actor|texto}` se convierte en `@UUID`. Se sacan con `rollMode` privado; con la Barrera ≥ 5 los encuentros por zona tiran `min(1d8 + 1, 8)`. Si cambia la versión del contenido, las tablas se rehacen. API: `api.rumor()`, `api.encuentro(zona)`.
- **El año en Arcegris para los jugadores:** diario aparte (Observador) junto a las reglas, copia de II·9 (`flags.ecos-frontera.clave = "anio-jugadores"`).
- **Guía de la barra:** lista cada grupo y herramienta de `ui.controls.controls` con su explicación y deja ocultarlos en ese navegador (ajuste de cliente `barraOculta`; el hook `getSceneControlButtons` se engancha en `ready` para ir después de los demás módulos). Nunca se oculta el grupo Tokens ni los botones de Ecos.

## 16. Contenido v2.0: Guía de la campaña, idiomas y orden

- **Operaciones nuevas del contenido** (`data/contenido.txt`): `diarios` (diarios nuevos por clave; se crean una vez), páginas con `diario: "clave:…"`, `editar` con `{ todas: true }` o `{ regex, flags }`, actores con `bioCambios`, `bioAnexo` (una vez, por marca) e `idiomas` (se suman), y `orden` (carpetas: renombrar, mover, ordenar; documentos a otra carpeta; escenas fuera o dentro de la barra de navegación).
- **Enlaces:** `{A:clave o nombre|texto}`, `{P:clave de página|texto}` y `{J:clave de diario|texto}` se convierten en `@UUID`. Lo que no existe todavía se resuelve al final (`rematarEnlaces`).
- **Ilvarn:** se agrega a `CONFIG.DND5E.languages.exotic.children` en `init`; la receta de Polyglot (v2) le pone su alfabeto.
- **Libro VII · Guía de la campaña [DM]:** diario con clave `guia` y páginas `VII·0` a `VII·10`. Para actualizarlo tras cada sesión, la versión siguiente del contenido reemplaza esas páginas por clave.
