# Implementación de clanes, Hiden y facultades personales · Nimerios

**Estado:** PR #188 fusionada en `main`; este seguimiento continúa en PR #194. El bloque añade los enlaces Hiden y el Compendio DM; completa Akimichi y Aburame y amplía la progresión de las Kekkei Genkai incompletas. CI debe confirmar la última revisión; la prueba manual en Foundry v13 sigue pendiente.  
**Fuente reproducible:** \`tools/shinobi/clanes.mjs\` + \`tools/expand-shinobi.mjs\`.  
**Consulta en Foundry:** Diario del Verbe · Compendio solo DM.

## Principios de adaptación

1. La pertenencia a un clan no crea por sí sola una Kekkei Genkai.
2. Las tradiciones Hiden se conceden por el DM como aprendizaje, maestro, pergamino o vínculo. Después se compran técnicas con Trazos.
3. Un apellido o una aldea no abre todos los poderes de sus personajes famosos.
4. Las Genkai que ya están implementadas conservan sus IDs, progresión y patronazgo; el nuevo catálogo las referencia y no crea una segunda sangre.
5. Las familias sin una capacidad propia documentada se registran para el DM, pero no reciben un árbol inventado.
6. Ninguna técnica produce acciones, turnos, recursos, criaturas o equipo ilimitados. Las formaciones comparten la economía de acciones del usuario.

## Compendio DM y relatos divinos

El generador incorpora al Compendio del DM las **50 fichas de linaje y herencia que tienen relato divino**, con nombre de campaña, deidad, tipo de vínculo, referencia reservada y texto de lore. También muestra el motivo de patronazgo de las 52 familias registradas. La página de jugadores no incluye estos relatos ni las referencias canónicas.

Los diez registros Hiden del inventario formal están enlazados a tradiciones del módulo: `sombra`, `mente`, `expansion`, `enjambre`, `colmillo`, `puño-suave`, `uzumaki-fuinjutsu` y `hozukis-agua`. Las cadenas Uzumaki y la Hidratación Hōzuki reutilizan la tradición de su árbol; no crean árboles ni sangres duplicados.

## Patronazgos de Nimerios

Se usan los dioses ya presentes en el panteón. **No fue necesario inventar una deidad nueva**: sus dominios cubren vida, bestias, alimento, memoria, oficio, sombra, agua, vigilancia, deuda, medicina, sellos, umbrales y viaje. El patronazgo es un eco cultural o afinidad temática; no afirma que el dios creara el clan ni que sus miembros desciendan de él.

| Deidad existente | Clanes y tradiciones a los que se asocia | Motivo de adaptación |
|---|---|---|
| Maethra | Aburame, Inuzuka, Senju, Uzumaki, Funato, Onikuma, Jūgo (eco de Ahn-Kree separado) | Vida, simbiosis, bestias, raíces y fuerza vital. |
| Cendra | Akimichi, Iburi, Kohaku, familia Wasabi | Hogar, alimento, fuego que permanece y comunidad. |
| Thalos | Hōzuki, Hoshigaki, Karatachi, Funato | Mareas, presión, agua y criaturas marinas. |
| Ikkra | Hyūga, Taketori | Vidrio, libélulas, vigilancia y reflejos. |
| Nocta | Nara, clan Kurama, Shiin | Sombra, descanso, sueños y sigilo. |
| Aster | Uchiha, Yamanaka, Kedōin, Rinha | Memoria, testimonio, identidad observada y comunicación. |
| Varro | Kaguya, Fūma, Shirogane, Kakuzu | Hueso, mecanismos, oficio, costura y medida. |
| Moneta | Chinoike, familia Kazekage, Wagarashi, Hidan | Sangre, deuda, intercambio y juramento. |
| Ennia | Hōki, Kagetsu, Kodon, Kabuto | Medicina, cuidado, remedios y conocimiento del cuerpo. |
| Dhoren | Hirasaka, Tsuchigumo | Umbrales, cierres, barreras y refugios sellados. |
| Ignis | Sarutobi, Kumanoi, Deidara | Forja, fuego preparado, química y transformación material. |
| Ashka | Hatake, Konan | Viento, mensajes, aves, rutas y papel. |
| Orun | Hagoromo, Ōtsutsuki, Minato | Rutas, intervalos, tiempo y cielos. |
| Nerys | Yuki | Hielo, aurora y juramentos. |
| Bastio | Familia Lee, Shimura, Might Duy/Guy/Lee | Resistencia, guardia, disciplina y aguante. |
| Lethria | Yoimura | Viajeros, despedidas y tránsito. |
| Vhaeros | Ryū | Alba escamada y guardianes. |
| Ahn-Kree | Clan de Jūgo, Yota, Orochimaru | Cuerpo cambiante y retorno; no es sangre común. |

Los clanes familiares sin técnica propia reconocida aparecen también en la tabla de 52 entradas de \`CLANES_NARUTO\`. Su existencia no basta para crear una habilidad hereditaria: se evita inventar poderes para Hatake, Karatachi, Hōki, Shimura, Yotsuki y otras familias donde no hay evidencia suficiente.

## Árboles Hiden implementados

El registro añade 15 árboles de tradición. Los árboles reutilizan los IDs de las técnicas históricas cuando existen; las incorporaciones nuevas reciben IDs propios y fichas nativas construidas por \`construirShinobi\`.

| Árbol | Acceso | Qué representa |
|---|---|---|
| Senda de las Sombras · Nara | Tradición \`sombra\` | Ataduras, extensiones, red de sombra y control táctico. |
| Senda del Testigo Interior · Yamanaka | Tradición \`mente\` | Enlace mental, interferencia, lectura limitada y comunicaciones voluntarias. |
| Senda del Cuerpo Compartido · Akimichi | Tradición \`expansion\` | Expansión parcial, embestida, forma gigante y transformación de mariposa. |
| Senda de la Colonia Oculta · Aburame | Tradición \`enjambre\` | Rastreo, protección y captura con una colonia coordinada. |
| Senda del Rastro y la Garra · Inuzuka | Tradición \`colmillo\` y compañero | Ninken, Gatsūga, Sōtōrō y Garōga; el compañero conserva su ficha y voluntad. |
| Senda del Puño Suave · Hyūga | Tradición \`puño-suave\` + Byakugan Ikkra | Cierre de tenketsu, Sesenta y Cuatro Palmas, Kaiten y Jūho Sōshiken. |
| Senda de la Espiral Sellada · Uzumaki | Tradición \`uzumaki-fuinjutsu\` | Marcas, barreras, cadenas y prisiones rituales. Las cadenas requieren manifestación personal concedida por DM. |
| Senda del Cuerpo Fluyente · Hōzuki | Cuerpo fluyente + tradición \`hozukis-agua\` | Hidratación, técnicas de presión y transformaciones corporales; vulnerabilidad al Raiton. |
| Senda del Panal Errante · Kamizuru | Contrato/Tradición \`abeja\` | Mensajería, cera, enjambre y aguijones; no se fusiona con Aburame. |
| Senda de la Máscara Prestada · Kedōin | Tradición \`kedoin-copia\` | Disfraces preparados que imitan apariencia y voz, no las capacidades de la persona. |
| Senda del Hilo Giratorio · Fūma | Tradición \`fuma-armas\` | Hilos y shuriken; las dos familias Fūma quedan separadas por continuidad. |
| Senda de la Furia Sellada · Tsuchigumo | Tradición \`tsuchigumo\` + hito | Kinjutsu de preparación y apertura gradual, con control DM. |
| Senda del Guardián Encarnado · Onikuma | Tradición y pacto \`onikuma-posesion\` | Invocación y posesión arriesgada; no crea segundo turno. |
| Senda del Dragón Marino · Funato | Tradición corporal de continuidad anime \`funato-mar\` | Adaptación de respiración acuática, ola y presión; no se eleva a Genkai formal. |
| Senda de la Manada Gris · Tenrō | Tradición y pacto de videojuego \`tenro-manada\` | Transformación lupina y manada compartida; no crea criaturas con turnos individuales. |

### Subbloque Akimichi · tres píldoras

El árbol ahora contiene tres actividades separadas y encadenadas. La Píldora Verde (grado 3) es el primer paso; la Amarilla (grado 6) solo se habilita mientras la Verde siga activa; la Roja (grado 9) exige la Amarilla activa y el hito extraordinario `pildora-chile-rojo`, que concede el DM. Cada color tiene su propio uso por Descanso Largo, de modo que la progresión completa puede hacerse una vez por ciclo y no se pueden repetir o saltar etapas.

Cada píldora sustituye el modo anterior del grupo `akimichi-mariposa`; sus bonificaciones no se acumulan. Las tres tienen coste de PG y duración breve. La Roja aplica el precio al terminar o ser retirada: 0 PG y +2 Agotamiento, sin que el cambio a otra transformación permita eludirlo. La Mariposa Carmesí entrenada es una vía aparte: requiere su propio hito, paga PG y no se puede activar mientras la Roja siga activa. No se regalan los hitos ni se automatiza la pérdida de peso/calorías de una forma que la ficha no pueda medir de manera fiable; ese detalle narrativo y sus consecuencias adicionales siguen bajo supervisión del DM.

### Subbloque Aburame · castas, marcaje y reconocimiento

El árbol ya no trata a todos los insectos como una única colonia indiferenciada. El compendio del DM separa siete entradas conocidas y conserva su medio de procedencia:

- **Kikaichū:** colonia simbiótica base; proporciona la lógica ordinaria de la tradición. No actúa como una criatura con iniciativa, turno o reserva propia.
- **Hembra rastreadora:** deja una marca de feromonas que la colonia sigue. Requiere contacto y una colocación que el DM considere posible.
- **Shōkaichū:** exploradores que excavan y detectan firmas de chakra bajo el terreno; su señal es aproximada y depende de que exista suelo conectado.
- **Kidaichū:** parásitos de crecimiento voraz. La técnica existente ahora exige el hito `kidaichu-seleccionado`, inoculación previa y límite de una activación por Descanso Largo.
- **Rinkaichū:** colonia microscópica venenosa de portadores excepcionales. La técnica existente exige el hito `colonia-microscopica` y limita el pulso; no se propaga como epidemia.
- **Bikōchū:** especie rara de rastreo por olor, marcada como anime. Su técnica requiere misión, muestra de olor e hito `bikochu-raro`; no se entrega por el apellido.
- **Kōchū:** referencia de novela a una casta paralizante. Se registra para el DM, pero no se crea una técnica jugable hasta precisar fuente, condiciones y tratamiento.

Se incorpora además el **Velo de Interferencia de la Colonia** (Mushi Jamming), una utilidad de apoyo para confundir observación y sensores bajo condiciones de cobertura. No concede Invisibilidad ni niega visión ordinaria de forma automática; la interacción se resuelve según los sensores y el terreno de la escena.

El compendio de jugadores no revela las castas ni las referencias canónicas. La tradición sigue siendo común, pero las variantes excepcionales necesitan los hitos que concede el DM.

**Fuentes de contraste:** [inventario de castas y usos Aburame](https://narutowiki.org/es/clans/aburame) y [canal oficial de Naruto/Boruto · Shino Aburame](https://www.youtube.com/watch?v=lE33yvmAwUo). Las entradas de anime y novela permanecen etiquetadas por continuidad.

### Progresión

La escala sigue los grados del Verbe y los niveles del módulo:

| Grado | Nivel mínimo | Rango de acceso de referencia |
|---:|---:|---|
| 0–1 | 1 | Despertar / Academia |
| 2 | 3 | Aprendizaje inicial |
| 3 | 5 | Chūnin |
| 4 | 7 | Chūnin avanzado |
| 5 | 9 | Jōnin |
| 6 | 11 | Jōnin élite |
| 7 | 13 | Jōnin élite avanzado |
| 8 | 16 | Sannin |
| 9 | 18 | Maestría superior |
| 10 | 19 | Maestría excepcional |
| 11 | 20 | Trascendencia / hito extraordinario |

Cada técnica conserva coste de Verbe por grado, Trazos de aprendizaje, tipo de actividad Foundry, acción/acción adicional/reacción, alcance, área, dados, tipo de daño, salvación, duración, concentración, usos y límites. Los grados altos mantienen su uso por descanso largo cuando corresponde. Los Hiden no se regalan al adquirir el árbol: se desbloquea la tradición y cada técnica se aprende de manera independiente.

## Facultades personales y técnicas excepcionales

Los siguientes nombres de consulta pertenecen a Nimerios. Las referencias a los personajes y técnicas de origen se conservan solo en el compendio del DM. Estas facultades no crean clanes ni sangre hereditaria.

| Facultad de Nimerios | Referencia de procedencia (solo DM) | Clasificación | Adaptación de acceso |
|---|---|---|---|
| Voto de la Deuda Carmesí | Hidan · culto de Jashin | Culto y voto de deuda vital | Tradición DM \`voto-de-moneta\`; el ritual no da inmortalidad por sí solo. La inmortalidad es un rasgo individual que el DM debe conceder y limitar. |
| Costura de los Cinco Corazones | Kakuzu · Jiongu de Takigakure | Kinjutsu de Takigakure | Tradición DM \`jiongu-kinjutsu\`; fibras, cinco corazones, máscaras elementales, extracción y sincronía. El DM registra cada corazón, dueño, naturaleza, estado, pérdida y reposición. |
| Escultura de Arcilla Forjada | Deidara · arcilla explosiva de Iwagakure | Kinjutsu y arte explosivo robado de Iwa | Tradición \`arcilla\`; C1, C2, C3, C4 y C0 ya existentes se enlazan sin convertirlo en Bakuton. |
| Arsenal de Marionetas de Hilo | Sasori · marionetas humanas | Marionetismo y experimentación | Tradición \`marioneta\`; marionetas múltiples, humanas y cuerpo artificial. El material, venenos y núcleo se conceden por historia. |
| Danza de las Hojas Blancas | Konan · Shikigami no Mai | Arte del papel | Tradición \`papel\`; papel, réplica y trampa existentes más una adaptación de lluvia cortante. No es sangre hereditaria. |
| Muda de la Serpiente Blanca | Orochimaru · Fushi Tensei | Kinjutsu, laboratorio y transferencia corporal | Tradición DM \`laboratorio-serpiente\`; transferencia y muda con recipiente, oposición, tiempo y consecuencias. |
| Sutura de la Serpiente | Kabuto · medicina, injertos y modo sabio de serpiente | Medicina y modificación experimental | Tradición \`medicina-avanzada\`; enlaza el desorden nervioso y el Modo Sabio de serpiente. Sus injertos no prueban un clan Kabuto. |
| Maestría del Sapo Ancestral | Jiraiya · invocación y Senjutsu de sapos | Pacto y maestría sabia de sapos | Tradición/pacto \`sabio-sapo\`; enlaza invocaciones de sapo, estómago del sapo, Kata, golpe y Modo Sabio. No es herencia familiar. |
| Fórmula del Umbral Relámpago | Minato · Hiraishin no Jutsu | Técnica espacio-temporal | Enlaza fórmula, marca, salto y alcance extendido; requiere marcas preparadas y destinos válidos, no sangre Namikaze. |
| Disciplina de los Ocho Cerrojos | Might Duy · Might Guy · Rock Lee · Hachimon | Disciplina marcial | Enlaza los lotos y las formas superiores de taijutsu. El coste corporal y el riesgo no se convierten en una Genkai Lee. |

## Vitalidad de la Espiral · Clan Uzumaki

**Clasificación:** herencia complementaria mortal; no es una Kekkei Genkai formal ni sangre divina. En Nimerios, Maethra es patrona cultural y espiritual del clan, no antepasada.

- **Fuerza vital heredada:** rasgo narrativo de resistencia y longevidad; no añade PG máximos, inmunidad ni regeneración automática.
| Nivel mínimo | Grado | Escalón | Requisitos de aprendizaje |
|---:|---:|---|---|
| 1 | 0 | Fuerza vital heredada. | Ascendencia Uzumaki confirmada por el DM; rasgo narrativo, sin PG extra ni regeneración. |
| 7 | 4 | Cadenas de la Espiral. | Herencia + tradición `uzumaki-fuinjutsu` + hito DM `cadenas-uzumaki-despertar`. |
| 11 | 6 | Pulso de la Espiral. | Herencia + hito `vitalidad-uzumaki-despertar`; cura 2d8 PG propios una vez por Descanso Largo. |
| 18 | 9 | Prisión de la Espiral Adamantina. | Herencia + tradición `uzumaki-fuinjutsu` + hito DM `cadenas-uzumaki-despertar`; es la maestría avanzada de Cadenas. |

Los niveles 7, 11 y 18 se derivan de los grados 4, 6 y 9 del catálogo. Cadenas y Prisión se aprenden aparte y no se conceden al escoger el linaje; el despertar de Cadenas es excepcional y el DM controla su concesión. El hito de aprendizaje no bloquea después el uso de una técnica ya comprada.

- **Pulso de la Espiral:** no cura a terceros, no resucita ni restaura Verbe. Una compra histórica no vuelve a comprobar el hito al usarse.
- **Cadenas y Prisión:** ambas requieren herencia, tradición Hiden y el despertar individual. La Prisión, por ser grado 9 y nivel mínimo 18, queda como dominio avanzado; no aumenta por sí sola la cantidad de acciones ni concede control automático sobre cualquier objetivo.
- **Regla general de adquisición:** `acceso.hitoAprendizaje` exige un hito al aprender; `acceso.hitos` exige cumplir todos los hitos enumerados. Ninguno revoca técnicas que ya se hayan comprado. Los requisitos permanentes `acceso.hito`, de herencia, tradición y etapa ocular siguen aplicándose en sus propios ámbitos.
- La mordida curativa de Karin no se generaliza a todos los Uzumaki. Las fórmulas de sellado comunes siguen siendo enseñanzas Hiden independientes de la autocuración.
- El ID histórico `sello-cadenas-adamantinas` se conserva por compatibilidad. Su aprendizaje nuevo exige `cadenas-uzumaki-despertar`; el requisito se comprueba al aprender y no bloquea una técnica que ya estuviera comprada en una ficha.

## Cuerpo fluyente · Clan Hōzuki

**Clasificación:** herencia complementaria corporal y tradición Hiden; no se suma a las 32 Kekkei Genkai formales. Thalos es patrono cultural del clan en Nimerios, no antepasado de sus portadores.

| Nivel mínimo | Grado | Aprendizaje | Vía de acceso |
|---:|---:|---|---|
| 1 | 0 | Cuerpo fluyente latente: confirma la herencia y habilita el aprendizaje; no da una técnica gratuita. | Herencia Cuerpo fluyente |
| 5 | 3 | Bala del dedo de agua. | Herencia Cuerpo fluyente |
| 5 | 3 | Manguera de Presión. | Herencia + Hiden `hozukis-agua` |
| 7 | 4 | Cuerpo de la corriente viva. | Herencia Cuerpo fluyente |
| 11 | 6 | Manto de Agua Viva. | Herencia + Hiden `hozukis-agua` |
| 13 | 7 | Doble del vapor aceitoso. | Herencia Cuerpo fluyente |

Los mínimos se derivan de la escala de grados del catálogo (grado 0: nivel 1; 3: nivel 5; 4: nivel 7; 6: nivel 11; 7: nivel 13). El registro no entrega técnicas automáticamente: cada una se aprende por separado. Las artes Hiden de Presión y Manto exigen la tradición de clan además de la herencia; no se desbloquean solo por sangre.

**Límites mecánicos:** la hidratación/agua disponible es relevante; Raiton sigue siendo una vulnerabilidad. El cuerpo fluyente no concede intangibilidad general, inmunidad a estados ni resistencia a todo daño. La forma completa da resistencia a contundente y nado de 18 m; el Manto es una transformación parcial y breve con nado de 12 m, no una mejora superior ni una inmunidad nueva. El Doble de vapor aceitoso conserva su límite: una explosión por turno, 5d6 de fuego en 3 m, DES mitad; enfriarlo impide la siguiente explosión.

## Senda del Puño Suave · Clan Hyūga

**Clasificación:** Hiden de clan. Byakugan permanece como la facultad ocular de la única línea Ikkra; el árbol no crea una segunda sangre ni concede la mirada al aprender sus técnicas. Todos los escalones exigen la tradición `puño-suave` y el nivel ocular indicado.

| Nivel mínimo | Grado | Aprendizaje | Requisito ocular |
|---:|---:|---|---|
| 3 | 2 | Palma de los Tenketsu. | Ikkra etapa 1 |
| 5 | 3 | Rotación Celeste (registro legado). | Ikkra etapa 2 |
| 7 | 4 | Guardia de los Sesenta y Cuatro. | Ikkra etapa 2 |
| 9 | 5 | Sesenta y Cuatro Palmas. | Ikkra etapa 2 |
| 13 | 7 | Paso Protector de Ocho Trigramas: forma defensiva avanzada. | Ikkra etapa 2 |
| 16 | 8 | Puños Gemelos del León: maestría ofensiva. | Ikkra etapa 2 |

Los niveles mínimos se calculan a partir de la tabla general de grados, no de una lista manual duplicada. El árbol ordena las seis técnicas y conserva sus requisitos reales de acceso; aprender una técnica no despierta ni aumenta Ikkra. Las etapas oculares se obtienen por la progresión propia de la Mirada y los hitos del DM.

**Compatibilidad histórica:** se conserva `cuerpo-leones-gemelos` (grado 5, utilidad) sin cambiar sus datos ni reasignar compras. La entrada `cuerpo-clan-hyuga-leones` (grado 8, ataque) representa la maestría ofensiva, con una sola tirada y sin ataques extra por usar ambas manos. También se conservan las entradas previas de Rotación Celeste y Guardia; la nueva ruta no migra personajes ni elimina técnicas existentes.

## Hiden Hōzuki separado de Cuerpo fluyente

El árbol `hozuki` contiene solo **Manguera de Presión** y **Manto de Agua Viva**, que exigen la tradición `hozukis-agua` además de la herencia complementaria. **Bala del dedo de agua**, **Cuerpo de la corriente viva** y **Doble del vapor aceitoso** permanecen en la progresión de Cuerpo fluyente y no se etiquetan como Hiden: su aprendizaje depende de la herencia, no de la tradición acuática.

## Senda del Rastro y la Garra · Clan Inuzuka

**Clasificación:** Hiden y entrenamiento de clan, no Kekkei Genkai. El ninken es un compañero de nacimiento ligado al Inuzuka; el DM lo registra una sola vez, le asigna nombre y crea una ficha NPC persistente. No se obtiene con el sorteo d100 de Pacto, no concede la rama Pacto ni habilita Modo Sabio.

### Crecimiento del ninken

El perfil se actualiza con el nivel del Inuzuka. Los cinco hitos de vínculo se alcanzan en los niveles 1, 5, 9, 13 y 17:

| Nivel del Inuzuka | Hito | Competencia | PG base | CA base | Ataque base | Daño natural base |
|---:|---|---:|---:|---:|---:|---|
| 1–4 | Confianza | +2 | 5 + 4 × nivel + 2 × PB | 12 + PB | PB + 3 | 1d6 + PB |
| 5–8 | Coordinación | +3 | misma fórmula | misma fórmula | misma fórmula | 1d8 + PB |
| 9–12 | Resonancia | +4 | misma fórmula | misma fórmula | misma fórmula | 1d10 + PB |
| 13–16 | Armonía | +5 | misma fórmula | misma fórmula | misma fórmula | 2d6 + PB |
| 17–20 | Pacto de manada | +6 | misma fórmula | misma fórmula | misma fórmula | 2d8 + PB |

La fórmula de PG base es (5 + 4 	imes nivel + 2 	imes PB). Las cifras se calculan automáticamente; no se vuelven a tirar al subir de nivel. Al sincronizar la ficha se conservan las heridas ya sufridas. El perfil no crea un segundo actor de jugador: la ficha NPC y su token pertenecen al DM; el Inuzuka dispone de permiso Observer.

### Cuatro adiestramientos

| Técnica | Efecto permanente |
|---|---|
| Adiestramiento ninken: vigor | Añade PG máximos iguales al nivel del Inuzuka. |
| Adiestramiento ninken: guardia | +1 CA. |
| Adiestramiento ninken: instinto | +1 ataque y +1 a salvaciones/CD del perfil. |
| Adiestramiento ninken: fuerza | +1d4 al daño del ataque natural básico. |

Cada adiestramiento se aprende por separado. Su bonificación no se acumula consigo misma por repetir el entrenamiento y desaparece si la técnica se retira.

### Economía de acciones y técnicas conjuntas

El ninken comparte la iniciativa del Inuzuka y dispone de **una sola acción por ronda**. Gatsūga, Sōtōrō y Garōga consumen ese mismo presupuesto compartido: no conceden acciones adicionales, reacciones propias, multiataque ni turno independiente. La ficha no da experiencia ni botín por sí misma.

**Validación pendiente de mesa:** la progresión, el control de acceso, el constructor NPC y la economía de acciones tienen pruebas automatizadas. Falta que el DM pruebe en una escena real el registro, sincronización, conservación de heridas, permisos y colocación del token en Foundry.

## No se convierten en un árbol de clan

- Hatake, Hōki, Karatachi, Shimura, Yotsuki, Izuno, Yoimura, Kagetsu, Wagarashi y Wasabi: familia identificada, pero no una facultad de clan confirmada.
- Funato, Hoshigaki, Tenrō, Shirogane y otras líneas de anime/videojuego: se mantiene su continuidad y no se mezclan con el manga.
- Kisame es Hoshigaki; Nagato es Uzumaki; Kimimaro es Kaguya; Haku es Yuki; Yakumo es Kurama. No se duplican como nuevos clanes.
- Las unidades Akatsuki, Raíz, Siete Espadachines, Doce Guardianes, Cuarteto del Sonido y Kara siguen siendo organizaciones o escuelas, no linajes.
- Sharingan trasplantado, prótesis, implantes, cuerpos de marioneta y corazones de Kakuzu no se transforman en sangre familiar.

## Verificación pendiente

PR #188 ya incorporó el catálogo de 52 clanes/familias, 15 árboles de aprendizaje, 58 técnicas nuevas de clan y 10 facultades personales. Este seguimiento actualiza cinco enlaces de tradición Hiden, incorpora el lore divino al Compendio DM y añade pruebas de integridad y privacidad.

La rama debe completar `catalog:expand`, pruebas unitarias, compatibilidad PF2e, chequeo, documentación, balance, vista previa, auditorías y empaquetado. No se considera validada hasta que los workflows confirmen el cambio. La compilación y las pruebas automáticas no sustituyen una comprobación en Foundry v13 con dnd5e y Midi-QOL reales; esa prueba queda pendiente en una partida real.
