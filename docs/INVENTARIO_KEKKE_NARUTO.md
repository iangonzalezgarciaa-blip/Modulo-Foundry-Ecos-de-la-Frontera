# Auditoría maestra · Kekkei Genkai y Kekkei Tōta de Naruto/Boruto

**Rama de trabajo:** `feature/full-kekkei-genkai-tota-coverage`  
**Base del addon:** `main`, v3.91.7.  
**Objetivo:** incluir cada entrada documentada de Kekkei Genkai y Kekkei Tōta de la franquicia, sin duplicar los linajes que el addon ya rebautizó con nombres de Nimerios. Los nombres de Nimerios se conservan y el nombre canónico se añade **entre paréntesis** para que se pueda identificar cada equivalencia.

## 1. Criterio de exhaustividad y clasificación

La categoría especializada de Narutopedia enumera **32 entradas** de Kekkei Genkai. La tabla de abajo conserva esas 32 entradas, incluidas las que solo aparecen en anime, película, novela o videojuego. No todas tienen la misma condición de canon ni todas describen una sangre de clan tradicional.

La única Kekkei Tōta conocida es **Jinton · Elemento Polvo**, combinación de Tierra, Viento y Fuego, empleada por Mū y Ōnoki. Mū y Ōnoki no se presentan como una familia consanguínea; el addon la tratará como dominio avanzado de tres naturalezas y concesión de maestro/DM, no como un clan obligatorio.

**No cuentan como entradas adicionales de las 32:**
- Mangekyō Sharingan y Mangekyō Sharingan Eterno son etapas del Sharingan, no tres linajes independientes. La categoría de referencia contabiliza Sharingan y Mangekyō Sharingan por separado; en el addon deben compartir la misma sangre y progresión ocular.
- Rinne Sharingan y las facultades propias de Kaguya pertenecen a **Kekkei Mōra**, categoría distinta. Se documentan aparte; no se etiquetan como Genkai ni Tōta.
- Los Hiden de clan (Nara, Akimichi, Yamanaka, Aburame, marionetas, arcilla explosiva, etc.) no se convierten en Kekkei Genkai por el hecho de ser secretos o familiares.
- Una técnica con un nombre de una serie no demuestra por sí sola que la herencia esté implementada. Hace falta una ficha de linaje/ojos, requisito, etapas, técnicas accesibles, y prueba de acceso.

## 2. Inventario completo de las 32 Kekkei Genkai

**Estado de implementación:** las 32 entradas están registradas. El addon añade 35 técnicas Kekkei Genkai y una técnica Kekkei Tōta (36 en total); cuando hay equivalencias reales de campaña se enlazan los IDs preexistentes, sin duplicarlos. Cada entrada tiene progresión de sangre de Ecos (Rastro, Débil, Media y Plena, más maestría trascendente) y referencia a la escala de grados/niveles 0–11. Mangekyō y Tenseigan comparten los ojos base Aster e Ikkra; Jinton se implementa como tradición avanzada no consanguínea. Las técnicas de Hiden y Kekkei Mōra se mantienen fuera del recuento Genkai/Tōta. La validación automatizada cubre acceso, etiquetas, rangos, preservación de IDs y exclusiones; el playtest dentro de Foundry sigue siendo independiente.

| # | Nombre canónico | Tipo | Clan/usuarios o composición conocida | Medio y estado de canon | Equivalencia localizada en Ecos |
|---:|---|---|---|---|---|
| 1 | **Boil Release · Futton** (Ebullición/Vapor) | Naturaleza | Fuego + Agua; Mei Terumī y otros usuarios con formas distintas | Manga/anime | **Pendiente de linaje propio**. «Fuerza de la presión hirviente» no basta para dar por completo Futton. | **Integrada:** Ebullición (Futton), herencia propia y 3 técnicas: Niebla (G3), Presión (G4) y Aliento corrosivo (G6). |
| 2 | **Byakugan** | Dōjutsu | Ōtsutsuki; asociado a Hyūga | Manga/anime | **Ojo de vidrio (Byakugan · adaptación Ikkra)**. Existe apertura/visión; falta completar la progresión ocular. | **Integrada en Ikkra:** conserva la sangre y el ojo de campaña; etiqueta Byakugan entre paréntesis y comparte la progresión ocular. No crea una segunda sangre. |
| 3 | **Crystal Release · Shōton** (Cristal) | Naturaleza | Guren | Anime | **Cristal vivo (Shōton)**. Ya existen técnicas de cristal; auditar progresión y accesos. | **Integrada en Cristal vivo:** etiqueta Shōton y enlaza las 3 técnicas de cristal existentes. |
| 4 | **Dark Release · Meiton** (Oscuridad) | Naturaleza | Hiruko; absorción y redirección de chakra | Película *The Will of Fire* | **Pendiente**. No confundir con una simple técnica defensiva ni con absorción genérica. | **Integrada:** Oscuridad (Meiton), herencia propia y 3 técnicas de absorción, devolución y descarga (G3, G5 y G7), con límites a lo que puede absorberse. |
| 5 | **Explosion Release · Bakuton** (Explosión) | Naturaleza | Gari; chakra explosivo. La composición Tierra + Rayo se describe como sugerida | Manga/anime | **Detonación (Bakuton)**. Ya existe herencia y técnicas. La arcilla explosiva de Deidara se separa como tradición/Hiden: no concede Bakuton por sí sola. | **Integrada en Detonación:** herencia y técnica preexistentes enlazadas. La arcilla de Deidara permanece Hiden/tradición y no concede Bakuton por sí sola; prueba negativa específica. |
| 6 | **Iburi Clan's Kekkei Genkai** (Humo) | Corporal | Clan Iburi; convertir el cuerpo en humo, con riesgo de dispersión | Anime | **Humo vivo (Iburi · anime)**. Ya existe; verificar límites y progreso. | **Integrada en Humo vivo:** linaje existente y técnica corporal enlazada; no concede inmunidad universal. |
| 7 | **Ice Release · Hyōton** (Hielo) | Naturaleza | Agua + Viento; clan Yuki; Haku | Manga/anime | **Pendiente de linaje Yuki**. Ya está Makyō Hyōshō (espejos de hielo); falta el acceso hereditario y más técnicas. | **Integrada:** Hielo (Hyōton), herencia propia, vínculo de Espejos de hielo y 2 técnicas nuevas (G2 y G4). |
| 8 | **Jōgan** | Dōjutsu | Boruto | Anime de Boruto; el alcance/clasificación exactos no están completamente aclarados en el manga | **Pendiente**. Incluir como ojo separado con su medio de origen explícito y poderes no sobreinterpretados. | **Integrada como ojo independiente:** linaje/progresión propios y 2 facultades de percepción y rastreo (G3 y G5). Se conserva la incertidumbre del canon; no abre portales. |
| 9 | **Jūgo's Clan's Kekkei Genkai** (Transformación del sabio) | Corporal | Clan de Jūgo; absorción instintiva de energía natural y transformación corporal | Manga/anime | **Cuerpo mutable (Jūgo · transformación hereditaria)**. Ya existe; revisar su progresión y riesgos. | **Integrada en Cuerpo mutable:** herencia existente del clan de Jūgo y 2 técnicas previas enlazadas. |
| 10 | **Ketsuryūgan** (Ojo de sangre) | Dōjutsu | Clan Chinoike; control de sangre expuesta, ilusiones y otras facultades | Novela *Sasuke Shinden* y anime | **Ojo carmesí (Ketsuryūgan · Chinoike)**. Ya hay mirada y técnicas; completar y etiquetar medio. | **Integrada en Ojo carmesí:** herencia, mirada, medio identificado y 3 facultades existentes enlazadas. |
| 11 | **Kokugan** (Ojo negro) | Dōjutsu | Isshiki Ōtsutsuki/Kawaki; Sukunahikona y Daikokuten | Manga/anime de Boruto | **Pendiente**. No confundir con el Rinnegan ni con el Rinne Sharingan. | **Integrada como ojo independiente:** progresión propia, 2 técnicas de reducción/depósito (G6 y G8) e hito DM para Daikokuten. |
| 12 | **Kurama Clan's Kekkei Genkai** | Genjutsu hereditario | Clan Kurama; ilusiones de potencia extraordinaria | Anime | **Sueño corpóreo (Clan Kurama · anime)**. Ya existe como herencia y técnica; falta documentar y cerrar la progresión. | **Integrada en Sueño corpóreo:** herencia existente y técnica de ilusión enlazada; origen anime señalado. |
| 13 | **Lava Release · Yōton** (Lava/Fusión) | Naturaleza | Combinación de naturalezas; varios usuarios y formas | Manga/anime | **Técnicas de magma existentes; linaje Yōton pendiente**. No convertir toda técnica de fuego/ácido en Yōton. | **Integrada:** Fusión (Yōton), herencia propia, 2 técnicas nuevas (G3 y G6) y enlaces a técnicas previas. |
| 14 | **Magnet Release · Jiton** (Imán/Magnetismo) | Naturaleza | Viento + Tierra, combinación descrita como sugerida; varias líneas de usuarios | Manga/anime y novelas | **Magnetismo (Jiton)**. Ya hay herencia y técnicas; debe separarse de la rama de Imán de Varro, que es una adaptación propia. | **Integrada en Magnetismo:** herencia preexistente y 4 técnicas enlazadas; separada de la adaptación Varro. La composición se marca como sugerida, no universal. |
| 15 | **Mangekyō Sharingan** | Dōjutsu/etapa | Evolución del Sharingan Uchiha; facultades distintas según portador | Manga/anime | **Ojo que registra (Mangekyō Sharingan)**. Está en Aster; usar etapas del mismo ojo, no un segundo linaje. | **Integrada como cuarta etapa de Aster/Sharingan:** exige etapa previa e hito DM; no crea una segunda sangre. |
| 16 | **Mud Release · Deiton** (Barro) | Naturaleza | Tierra + Agua; Ameyuki | Novela *Akatsuki Hiden: Evil Flowers in Full Bloom* | **Pendiente**. Entrada propia de novela; no es Mokuton aunque use las mismas dos naturalezas. | **Integrada:** Barro (Deiton), herencia propia y 3 técnicas nuevas (G1, G2 y G4). No se confunde con Mokuton. |
| 17 | **Ranmaru's Kekkei Genkai** | Dōjutsu | Ranmaru; percepción vital, firmas señuelo y capacidades visuales | Anime | **Ojo de la brasa oculta (Dōjutsu de Ranmaru · anime)**. Ya existe como mirada/técnicas; no confundir con Kekkei Genkai de fuego de campaña. | **Integrada en Ojo de la brasa oculta:** mirada y facultades existentes enlazadas; origen anime identificado. |
| 18 | **Rinha Clan's Kekkei Genkai** | Corporal/absorción | Clan Rinha; absorbe chakra y copia apariencia/recuerdos de una persona | Videojuego *Naruto Shippūden 3D: The New Era* | **Pendiente**. Contenido de videojuego; debe mostrar ese origen. | **Integrada como herencia independiente:** una técnica de absorción/copia (G6), con límites: no copia técnicas, nivel, voluntad ni recuerdos inaccesibles. Origen videojuego indicado. |
| 19 | **Rinnegan** | Dōjutsu | Linaje de Hagoromo/Ōtsutsuki y despertares derivados; Seis Caminos | Manga/anime | **Ojo de los umbrales (Rinnegan · adaptación Orbe)**. Ya existe amplia base de técnicas y etapas; auditar faltantes y límites. | **Integrada en Ojo de los umbrales:** mantiene las etapas y repertorio de Seis Caminos existentes; etiquetas canónicas en el mismo linaje Orbe. |
| 20 | **Ryūzetsu's Kekkei Genkai** | Corporal/ritual | Habilidad sin nombre; permite usar Reencarnación de la Vida del Dragón | Película *Blood Prison* | **Pendiente**. Conservar el nombre «Kekkei Genkai de Ryūzetsu»; no inventar un nombre japonés que no se revela. | **Integrada como herencia independiente:** se conserva el nombre no revelado; ritual de Reencarnación (G9), solo DM, con autorización expresa y precio vital. |
| 21 | **Sakon and Ukon's Kekkei Genkai** | Corporal | Fusionan/separan sus cuerpos y pueden introducirse en otro organismo | Manga/anime | **Gemelos de la misma carne (Sakon y Ukon)**. Ya existe; completar técnicas, requisitos y progresión. | **Integrada en Gemelos de la misma carne:** herencia existente y técnica de fusión corporal enlazada. |
| 22 | **Scorch Release · Shakuton** (Quemar/Calor) | Naturaleza | Fuego + Viento, combinación descrita como sugerida; Pakura | Manga/anime | **Calor seco (Shakuton)**. Ya existe como herencia y técnicas; etiquetar origen y no confundir con calor ordinario. | **Integrada en Calor seco:** herencia preexistente y técnica de esferas térmicas enlazada; origen manga/anime indicado. |
| 23 | **Senrigan** | Dōjutsu | Ada; observación remota de sucesos pasados y presentes | Manga de Boruto | **Pendiente**. Debe ser una rama de percepción/visión, no un ataque inventado. | **Integrada como ojo independiente:** progresión propia y 2 técnicas de visión remota presente/lectura limitada del pasado (G4 y G7), con hito DM. |
| 24 | **Sharingan** | Dōjutsu | Uchiha/Ōtsutsuki; lectura de movimientos y copia con límites | Manga/anime | **Ojo que registra (Sharingan · adaptación Aster)**. Ya existe; Mangekyō queda como etapa superior. | **Integrada en Ojo que registra (Aster):** una sola herencia ocular; técnica de copia enlazada y Mangekyō como cuarta etapa, nunca un segundo linaje. |
| 25 | **Shikotsumyaku** (Pulso de Hueso Muerto) | Corporal | Clan Kaguya; manipulación y crecimiento de huesos | Manga/anime | **Hueso vivo (Shikotsumyaku · adaptación Varro)**. Ya hay una rama de hueso; preservar Varro y añadir el requisito/herencia Kaguya explícito. | **Integrada como herencia Kaguya separada:** enlaza 4 técnicas óseas de Varro y añade Astillas (G2); preserva el legado Varro e IDs guardados. |
| 26 | **Steel Release · Kōton** (Acero) | Naturaleza/corporal | Hiruko y Metoro Konjiki | Película *The Will of Fire*, novela *Gaara Hiden* y videojuego | **Pendiente**. No confundir con armadura normal o control de hierro de Jiton. | **Integrada como linaje independiente:** Acero (Kōton), 3 técnicas de coraza, proyectil y escudo (G3–G5); no se mezcla con Jiton. |
| 27 | **Storm Release · Ranton** (Tormenta) | Naturaleza | Agua + Rayo; Darui | Manga/anime | **Combinación Tormenta ya existe (Agua + Rayo)**; falta linaje, etiquetas y técnicas Ranton específicas. | **Integrada como Tormenta (Ranton):** herencia y 3 técnicas propias (G3, G5 y G7); mantiene Agua + Rayo como composición. |
| 28 | **Swift Release · Hayaton** (Velocidad) | Corporal | Hiruko | Película *The Will of Fire* | **Pendiente**. No es simplemente una dote de velocidad: es la facultad hereditaria de la película. | **Integrada como Velocidad (Hayaton):** herencia independiente y 2 técnicas (G2 y G4); no concede acciones ni ataques extra. |
| 29 | **Tenseigan** | Dōjutsu | Ōtsutsuki/Hamura; requiere el Byakugan y condiciones especiales de chakra/linaje | Película *The Last* y material de anime | **Ojo del Alba Interior (Tenseigan)**. El nombre de campaña ya está en el vocabulario; falta la mirada/progresión funcional. | **Integrada como cuarta etapa de Ikkra/Byakugan:** requiere etapa 3 e hito DM; suma 2 técnicas (G7 y G9), sin segunda sangre. |
| 30 | **Typhoon Release** (Tifón) | Naturaleza | Transformación de naturaleza mostrada en material anime | Anime | **Pendiente**. Etiquetar como anime y no inventar composición elemental si la fuente no la confirma. | **Integrada como Tifón (Typhoon Release):** herencia propia y 2 técnicas de control/área (G3 y G6); no se inventa composición elemental. |
| 31 | **Wood Release · Mokuton** (Madera) | Naturaleza | Agua + Tierra; Hashirama/Senju y otros usuarios | Manga/anime | **Sangre Senju (Mokuton)**. Ya existe progresión de grados 0–11; Savia en las venas sigue siendo una herencia Nimerios independiente. | **Integrada en Sangre Senju:** conserva la progresión y las técnicas de Madera ya existentes; «Savia en las venas» permanece independiente. |
| 32 | **Yanaru's Kekkei Genkai** | Sensorial/mental | Comunicación mental con sus clones de sombra | Videojuego *Naruto Shippūden: Ultimate Ninja Blazing* | **Pendiente**. Contenido de videojuego; no convertirlo en una tradición Nara/Hiden. | **Integrada como herencia independiente:** enlace mental con clones propios (G2); no permite leer mentes ajenas ni concede acciones extra. |

## 3. Kekkei Tōta

| Nombre | Naturalezas | Usuarios | Origen | Estado en Ecos |
|---|---|---|---|---|
| **Dust Release · Jinton (Elemento Polvo)** | Tierra + Viento + Fuego | Mū y Ōnoki; otros usuarios de anime | Manga, anime y adaptaciones | **Integrado como Dominio Tōta no consanguíneo:** tradición Jinton, hito de maestría, tres naturalezas y Prisma de desintegración (G9) con salvación y límites de área/cobertura. |

**Regla de acceso del addon para Jinton:** es una tradición/dominio avanzado que concede el DM después de comprobar el dominio de las tres naturalezas y el hito de maestría. No sustituirá el linaje de nacimiento ni obligará a pertenecer a un clan. El jutsu no será un impacto automático: conservará sus salvaciones, límites de área y posibilidad de interrumpir/prevenir la activación según las defensas normales.

El llamado «pseudo-Kekkei Tōta» que combina Lava y Steel en una técnica de *Gaara Hiden* no se añadirá como un linaje Tōta nuevo: es una combinación puntual de dos facultades, no una nueva herencia Tōta independiente.

## 4. Kekkei Mōra y técnicas relacionadas, fuera del recuento

- **Rinne Sharingan**: registrar como Kekkei Mōra, no como otra sangre Sharingan ni como la Tōta Jinton.
- **All-Killing Ash Bones, Amenominaka, Eighty Gods Vacuum Attack y otras facultades de Kaguya**: catalogar como Mōra/técnicas de Kaguya cuando corresponda, no aumentar el recuento Genkai/Tōta.
- **Hiden**: sombra, expansión corporal, cambio de mente, insectos, marionetas y arcilla explosiva mantienen su categoría de tradición/arte enseñable; no conceden una sangre biológica automáticamente.
- **Cuerpo fluyente (Hōzuki · Suika no Jutsu)**: se mantiene como rasgo de clan/capacidad corporal ya presente en el addon, pero no se cuenta como una de las 32 entradas de la categoría de Kekkei Genkai.

## 5. Cruce con lo ya implementado y etiquetas solicitadas

La siguiente tabla define cómo se identificará cada adaptación sin cambiar su nombre de Nimerios:

| Identificador existente | Etiqueta que debe mostrarse | Alcance real de la equivalencia |
|---|---|---|
| `senju` | Sangre Senju (Mokuton) | Herencia Senju con técnicas de Madera ya implementadas |
| `aster` / mirada Aster | Ojo que registra (Sharingan · Mangekyō Sharingan) | Adaptación ocular; Sharingan y Mangekyō comparten la misma sangre/etapas |
| `ikkra` / mirada Ikkra | Ojo de vidrio (Byakugan · adaptación Ikkra) | Adaptación de Byakugan; no cambia el canon de Ikkra |
| `orbe` / mirada Orbe | Ojo de los umbrales (Rinnegan) | Dōjutsu con repertorio de Seis Caminos existente |
| `carmesi` / mirada Carmesí | Ojo carmesí (Ketsuryūgan · Chinoike) | Mirada y técnicas ya creadas; fuente/etapas pendientes de auditoría |
| `brasa` / mirada Brasa | Ojo de la brasa oculta (Dōjutsu de Ranmaru · anime) | Mirada sensorial existente |
| `fluyente` | Cuerpo fluyente (Hōzuki · Suika no Jutsu; rasgo de clan) | Relacionado, no se cuenta como una de las 32 Kekkei Genkai |
| `mutable` | Cuerpo mutable (Kekkei Genkai del clan de Jūgo) | Herencia corporal existente |
| `gemela` | Gemelos de la misma carne (Kekkei Genkai de Sakon y Ukon) | Herencia corporal existente |
| `humo` | Humo vivo (Kekkei Genkai del clan Iburi · anime) | Herencia corporal existente |
| `detonacion` | Detonación (Bakuton · Explosión) | Herencia elemental existente; separar la arcilla de Deidara como Hiden |
| `calorseco` | Calor seco (Shakuton · Quemar) | Herencia elemental existente |
| `magnetica` | Magnetismo (Jiton · Imán) | Herencia elemental existente; no fusionar con Varro |
| `cristal` | Cristal vivo (Shōton · anime) | Herencia elemental existente |
| `onirica` | Sueño corpóreo (Kekkei Genkai del clan Kurama · anime) | Herencia de genjutsu existente |
| rama «Hueso vivo» del legado Varro | Hueso vivo (Shikotsumyaku · adaptación Nimerios) | Reutilizar como equivalente parcial, pero añadir acceso explícito al clan Kaguya sin reemplazar el legado Varro |
| `forma-escarcha-espejos`/referencia Makyō Hyōshō | Espejos de hielo (Hyōton) | Técnica ya existente; falta el linaje Yuki |
| `forma-magma-corrosivo` | Magma corrosivo (Yōton) | Técnica ya existente; falta el linaje Yōton |
| `sangre-ignis-cubo` / alias Genkai Hakuri no Jutsu | Cubo de desintegración (referencia a Jinton) | Técnica actual de Nimerios; no acredita por sí sola que la Tōta esté implementada |
| combo `tormenta` | Tormenta (Ranton) | La combinación Agua + Rayo está; faltan su herencia y repertorio propio |

Los nombres entre paréntesis son etiquetas de identificación, no reemplazan los nombres de la campaña, sus IDs guardados ni los 21 legados originales de Nimerios.

## 6. Rangos y niveles: dos escalas que no deben mezclarse

**Rangos de las artes de Naruto:** E, D, C, B, A y S son rangos de técnicas concretas, no una categoría universal que todas las Kekkei Genkai tengan como linaje. Solo se mostrará un rango canónico por jutsu cuando esté documentado; no se inventará un rango para una sangre completa.

**Rangos de sangre del addon:** se conservarán los rangos existentes de Ecos: Rastro, Débil, Media y Plena. Una herencia no entrega todas sus técnicas al seleccionarla; el DM concede/descubre la sangre, y cada técnica se aprende con Trazos y sus requisitos. Las entradas nuevas tendrán la misma progresión de fuerza de sangre y acceso que las existentes.

**Grados de técnica de Ecos:** 0–11 son la escala de Verbe, no la escala E–S de Naruto. Los niveles de desbloqueo de grado del addon son: grado 0–1 nivel 1; grado 2 nivel 3; grado 3 nivel 5; grado 4 nivel 7; grado 5 nivel 9; grado 6 nivel 11; grado 7 nivel 13; grado 8 nivel 16; grado 9 nivel 18; grado 10 nivel 19; grado 11 nivel 20. Los grados 6+ respetan las sendas, y los grados 9–11 respetan Leyenda y las ascensiones aprobadas por el DM.

## 7. Implementación realizada y criterios de cierre

- [x] Añadir etiquetas canónicas entre paréntesis a los registros existentes: sin cambiar IDs, nombres propios de Nimerios, permisos ni compras.
- [x] Crear registros independientes para las entradas faltantes, separando naturaleza, dōjutsu, herencia corporal y Tōta.
- [x] Reutilizar técnicas existentes cuando su equivalencia sea real; registrar como parcial cuando el efecto solo se inspire en la facultad canónica.
- [x] Separar arcilla explosiva (Hiden/tradición) de Bakuton; separar Shikotsumyaku de la rama ósea de Varro; separar Jinton Tōta de la técnica de cubo de Nimerios.
- [x] Para cada entrada, comprobar acceso correcto, bloqueo de personajes que no cumplen, etapas y grados, ausencia de duplicados y preservación de personajes existentes.
- [x] Añadir pruebas automatizadas, pasar validadores y pruebas del catálogo. El playtest dentro de Foundry se registra por separado y no queda aprobado por CI.

## 8. Fuentes de investigación

- [Narutopedia · categoría Kekkei Genkai (32 entradas)](https://naruto.fandom.com/wiki/Category:Kekkei_Genkai)
- [Narutopedia · lista de Kekkei Genkai y descripciones](https://naruto.fandom.com/wiki/Kekkei_Genkai)
- [Narutopedia · Kekkei Tōta / Jinton](https://naruto.fandom.com/wiki/Kekkei_T%C5%8Dta)
- [Narutopedia · transformación de naturaleza y composición de las fusiones](https://naruto.fandom.com/wiki/Nature_Transformation)
- [Naruto Wiki en español · inventario ampliado y separación de material por medios](https://narutowiki.org/es/kekkei-genkai)
- [Naruto Wiki · Barro / Deiton (novela)](https://narutowiki.org/es/kekkei-genkai/mud-release)
- [Naruto Wiki · Kekkei Genkai de Ryūzetsu (película)](https://narutowiki.org/es/kekkei-genkai/ryuzetsus-kekkei-genkai)
- [Narutopedia · Steel Release / Kōton (película, novela y juego)](https://naruto.fandom.com/wiki/Steel_Release)
- [Narutopedia · Dust Release: Detachment of the Primitive World Technique](https://naruto.fandom.com/wiki/Dust_Release:_Detachment_of_the_Primitive_World_Technique)

Las wikis se usan como índice de clasificación y de medios de aparición. El rango exacto de cada técnica debe cotejarse individualmente en su ficha de jutsu antes de grabarlo como rango canónico.
