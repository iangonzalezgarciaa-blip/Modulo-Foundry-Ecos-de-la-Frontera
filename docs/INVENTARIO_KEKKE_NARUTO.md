# Inventario maestro · Kekkei Genkai y Kekkei Tōta

**Módulo:** Ecos de la Frontera · inventario auditado y sincronizado con la versión 3.92.17.  
**Inventario formal integrado:** 32 categorías Kekkei Genkai, una Kekkei Tōta y nueve facultades Kekkei Mōra relacionadas separadas.  
**Alcance del canon:** el índice reúne apariciones de manga, anime, películas, novelas y videojuegos. No se presenta como «32 manga-canon» ni como transcripción exhaustiva de toda variación de la franquicia.

La ventana de consulta del DM (`ventanaLinaje`) muestra esta progresión en una tabla con nivel mínimo, grado, nombre/ID de técnica y requisitos heredados. La tabla es informativa: no otorga compras ni hitos por abrir la ficha del linaje.

## Progresión general por linaje

Cada Genkai no ocular enlaza sus técnicas a una progresión de aprendizaje derivada del grado real del catálogo. La escala aplicada es:

| Grado | Nivel mínimo |
|---:|---:|
| 0–1 | 1 |
| 2 | 3 |
| 3 | 5 |
| 4 | 7 |
| 5 | 9 |
| 6 | 11 |
| 7 | 13 |
| 8 | 16 |
| 9 | 18 |
| 10 | 19 |
| 11 | 20 |

El registro se genera en cada linaje como `progresionGenkai` e incluye técnica, grado, nivel mínimo y requisitos de acceso que ya tenía. Es una guía de elegibilidad: **no concede la técnica ni el hito automáticamente**. Las vías especiales —implante, trasplante, ritual o condición de obtención— permanecen vigentes.

Las miradas oculares y sus evoluciones (Aster/Sharingan, Ikkra/Byakugan, Orbe/Rinnegan, Mangekyō y Tenseigan, entre otras) quedan fuera de la progresión genérica; conservan su propio registro de etapas en `D.miradas`. Así se evita duplicar raíces oculares como nuevas sangres.

## Criterio

Los 32 registros se contrastan con la categoría de Kekkei Genkai, y cada fila conserva el medio señalado en el registro fuente. **No son 32 linajes independientes:** el índice tiene 30 raíces de linaje y dos evoluciones oculares que reutilizan Aster (Mangekyō) e Ikkra (Tenseigan). Las equivalencias internas de Nimerios se añaden sin renombrar IDs, sin duplicar Aster/Ikkra/Orbe/Senju/Varro y sin convertir tradiciones Hiden en sangre hereditaria. Mei Terumī aparece legítimamente en dos entradas distintas: Ebullición (Futton) y Lava (Yōton); son dos Kekkei Genkai diferentes, no una duplicación de una misma línea. Las entradas con `sinHerencia` son etapas oculares vinculadas a una sangre existente: no crean un segundo registro de herencia.

Las composiciones elementales solo se hacen requisito cuando están confirmadas por la fuente. En particular, Bakuton, Jiton y Shakuton no reciben como requisito combinaciones elementales que solo se han propuesto en wikis o inferido a partir de personajes.

## Kekkei Genkai · 32 entradas

| Nombre canónico | Medio indicado | Equivalencia interna | Composición elemental registrada | Integración |
|---|---|---|---|---|
| Boil Release · Futton | manga/anime | Ebullición (`kg-futton`) | fuego + agua | Linaje nuevo |
| Byakugan | manga/anime | Ojo de vidrio (`ikkra`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Crystal Release · Shōton | anime | Cristal vivo (`cristal`) | No confirmada / no fijada | Linaje existente |
| Dark Release · Meiton | película | Oscuridad (`kg-meiton`) | No confirmada / no fijada | Linaje nuevo |
| Explosion Release · Bakuton | manga/anime | Detonación (`detonacion`) | No confirmada / no fijada | Linaje existente |
| Iburi Clan's Kekkei Genkai | anime | Humo vivo (`humo`) | No confirmada / no fijada | Linaje existente |
| Ice Release · Hyōton | manga/anime | Hielo (`kg-hyoton`) | agua + viento | Linaje nuevo |
| Jōgan | anime Boruto; alcance en manga no resuelto | Ojo de la pureza (`kg-jogan`) | No confirmada / no fijada | Linaje nuevo |
| Jūgo's Clan's Kekkei Genkai | manga/anime | Cuerpo mutable (`mutable`) | No confirmada / no fijada | Linaje existente |
| Ketsuryūgan | novela/anime | Ojo carmesí (`carmesi`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Kokugan | manga/anime Boruto | Ojo negro (`kg-kokugan`) | No confirmada / no fijada | Linaje nuevo |
| Kurama Clan's Kekkei Genkai | anime | Sueño corpóreo (`onirica`) | No confirmada / no fijada | Linaje existente |
| Lava Release · Yōton | manga/anime | Magma corrosivo (`kg-yoton`) | fuego + tierra | Linaje nuevo |
| Magnet Release · Jiton | manga/anime/novela | Magnetismo (`magnetica`) | No confirmada / no fijada | Linaje existente |
| Mangekyō Sharingan | manga/anime | Ojo que registra (`aster`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Mud Release · Deiton | novela | Barro (`kg-deiton`) | tierra + agua | Linaje nuevo |
| Ranmaru's Kekkei Genkai | anime | Ojo de la brasa oculta (`brasa`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Rinha Clan's Kekkei Genkai | videojuego | Rastro de Rinha (`kg-rinha`) | No confirmada / no fijada | Linaje nuevo |
| Rinnegan | manga/anime | Ojo de los umbrales (`orbe`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Ryūzetsu's Kekkei Genkai | película | Reencarnación del dragón (`kg-ryuzetsu`) | No confirmada / no fijada | Linaje nuevo |
| Sakon and Ukon's Kekkei Genkai | manga/anime | Gemelos de la misma carne (`gemela`) | No confirmada / no fijada | Linaje existente |
| Scorch Release · Shakuton | manga/anime | Calor seco (`calorseco`) | No confirmada / no fijada | Linaje existente |
| Senrigan | manga Boruto | Ojo de la visión distante (`kg-senrigan`) | No confirmada / no fijada | Linaje nuevo |
| Sharingan | manga/anime | Ojo que registra (`aster`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Shikotsumyaku | manga/anime | Hueso vivo (`kg-kaguya`) | No confirmada / no fijada | Linaje nuevo |
| Steel Release · Kōton | película/novela/videojuego | Acero (`kg-koton`) | No confirmada / no fijada | Linaje nuevo |
| Storm Release · Ranton | manga/anime | Tormenta (`kg-ranton`) | agua + rayo | Linaje nuevo |
| Swift Release · Jinton (迅遁) | película | Velocidad (`kg-swift`) | No confirmada / no fijada | Linaje nuevo |
| Tenseigan | película/anime | Ojo del Alba Interior (`ikkra`) | No confirmada / no fijada | Etapa ocular en linaje existente |
| Typhoon Release | anime | Tifón (`kg-taifuton`) | No confirmada / no fijada | Linaje nuevo |
| Wood Release · Mokuton | manga/anime | Sangre Senju (`senju`) | agua + tierra | Linaje existente |
| Yanaru's Kekkei Genkai | videojuego | Enlace de los clones (`kg-yanaru`) | No confirmada / no fijada | Linaje nuevo |

## Kekkei Tōta · separado de Genkai

| Nombre canónico | Naturalezas requeridas | Acceso |
|---|---|---|
| Dust Release · Jinton (塵遁) | Tierra + Viento + Fuego | Tradición concedida por DM y hito de maestría; no se cuenta entre las 32 Genkai. |

## Kekkei Mōra · nueve facultades, fuera de ambos conteos

| Nombre canónico | Usuario/fuente | Tratamiento |
|---|---|---|
| All-Killing Ash Bones | Kaguya Ōtsutsuki | Facultad Mōra; no crea una línea de sangre Genkai. |
| Amenominaka | Kaguya Ōtsutsuki | Facultad espacio-dimensional Mōra. |
| Divine Deep Forest Emergence | Kaguya Ōtsutsuki | Técnica Mōra de madera/raíces; no se suma como Mokuton Genkai. |
| Eighty Gods Vacuum Attack | Kaguya Ōtsutsuki | Facultad de combate Mōra. |
| Expansive Truthseeker Orb | Kaguya Ōtsutsuki | Orbe Mōra; no es una progresión Genkai. |
| Infinite Tsukuyomi | Kaguya Ōtsutsuki | Dōjutsu/facultad Mōra. |
| Rabbit Hair Needle | Kaguya Ōtsutsuki | Facultad Mōra basada en el cabello. |
| Rinne Sharingan | Kaguya Ōtsutsuki | Dōjutsu Mōra. |
| Yomotsu Hirasaka | Kaguya Ōtsutsuki | Facultad espacio-dimensional Mōra. |

Estas nueve entradas se mantienen fuera del conteo de 32 Genkai y de la Tōta; documentan poderes asociados a Mōra, no nuevos linajes ni accesos hereditarios para personajes jugadores.

## Progresión de Ecos de la Frontera

Los rangos de fuerza y los grados de cada técnica son escalas distintas. Los rangos respetan las etapas del mundo (Academia, Chūnin, Jōnin élite y Sannin) y los techos se ajustan al desbloqueo real de grados:

| Rango de fuerza | Nivel mínimo | Grado máximo |
|---|---:|---:|
| Rastro | 1 | 1 |
| Débil | 5 | 3 |
| Media | 11 | 5 |
| Plena · Sannin | 16 | 8 |
| Plena · maestría trascendente | 20 + hito DM | 11 |

Los grados 0–11 tienen su propio umbral de nivel. Tener la sangre no concede automáticamente todas sus técnicas. Se mantienen los costes, acciones, usos y requisitos individuales. Mangekyō y Tenseigan son etapas de los ojos existentes y exigen etapa anterior e hito narrativo del DM.

## Dos entradas llamadas Jinton: escritura distinta

- **Swift Release · Jinton (迅遁):** entrada corporal/velocidad, procedente de película. Se mantiene como Genkai y no se confunde con Elemento Polvo.
- **Dust Release · Jinton (塵遁):** la única Tōta de este inventario. Los kanji difieren; compartir romanización no los convierte en la misma técnica.

## Herencias de clan complementarias (no son Genkai formales)

| Clan | Rasgo | Qué debe conservarse separado |
|---|---|---|
| Uzumaki | Fuerza vital excepcional, recuperación y longevidad. | Las cadenas adamantinas son una manifestación especial de algunas portadoras (sobre todo Kushina y, en menor medida, Karin), no un don universal de todo miembro. La mordida curativa pertenece a Karin. |
| Hōzuki | Cuerpo fluyente / hidratación corporal, ya registrado como herencia complementaria. | Su licuefacción no se cuenta en las 32 Genkai formales; las técnicas acuáticas secretas son enseñanzas de clan distintas. |

La vitalidad Uzumaki debe registrarse como rasgo hereditario complementario, no elevarse artificialmente a Kekkei Genkai. Las cadenas adamantinas pueden tener acceso individual o por hito; no se conceden por defecto a todo personaje Uzumaki. Las artes de sellado del clan se enseñan como Hiden y no se heredan automáticamente por sangre.

## Hiden · tradiciones secretas, no mutaciones

| Tradición / técnica | Clan | Tratamiento |
|---|---|---|
| Artes de sombra | Nara | Hiden enseñado; no Genkai. |
| Transferencia mental | Yamanaka | Hiden enseñado; no Genkai. |
| Expansión corporal | Akimichi | Hiden enseñado; no Genkai. |
| Simbiosis con insectos | Aburame | Hiden enseñado; no Genkai. |
| Cooperación con ninken | Inuzuka | Hiden enseñado; no Genkai. |
| Técnicas avanzadas del Puño Suave | Hyūga | Las técnicas avanzadas son Hiden; el Byakugan es la Genkai y no se duplica. |
| Artes de sellado de la Espiral | Uzumaki | Fūinjutsu de clan transmitido por enseñanza. |
| Cadenas de Sellado Adamantinas | Uzumaki | Hiden de Fūinjutsu; Kushina y Karin (manifestación incompleta). No universal. |
| Técnica de Hidratación (Suika no Jutsu) | Hōzuki | Hiden corporal; queda como Cuerpo fluyente complementario, no Genkai formal. |
| Técnicas acuáticas secretas / Water Gun | Hōzuki | Hiden derivado de la hidratación corporal. |

## Kekkei Tōta formal y pseudo-Tōta

- **Formal:** Dust Release · Jinton (塵遁), la única Tōta confirmada en el inventario.
- **Pseudo-Tōta:** Gaara Hiden: A Sandstorm Mirage describe combinar Lava Release (Yōton) y Steel Release (Kōton) en un ataque. Se registra como ejemplo de combinación pseudo-Tōta, no como nueva Tōta formal ni como nueva línea de sangre.

## Shinjutsu · facultades divinas de Boruto

El Shinjutsu es una categoría aparte vinculada principalmente a los Ōtsutsuki. No debe mezclarse con Kekkei Genkai, Kekkei Tōta o Kekkei Mōra. El registro de DM incorpora Kāma, Sukunahikona, Daikokuten, Omnipotencia, Prescience/Diez Direcciones (una sola facultad), Senrigan, Marcas de Garras y Reflexión. La transferencia de Kāma o de células de Shibai explica algunos portadores humanos; no convierte esos poderes en herencias familiares comunes. Senrigan figura en dos clasificaciones (ojo/Genkai y Shinjutsu), pero sigue enlazado a una sola entrada de linaje. La visión fragmentaria del futuro de Momoshiki no se suma como Shinjutsu: el sitio oficial la distingue de Prescience y limita su alcance.

## Hiden y herencia

La arcilla explosiva de Deidara sigue siendo una tradición Hiden; no otorga Bakuton automáticamente. Magnetismo permanece en la categoría de Kekkei Genkai y fuera del listado público de tradiciones Hiden. Hōzuki/Suika no Jutsu se registra como Hiden corporal complementario (Técnica de Hidratación), no como una Genkai formal adicional. Shikotsumyaku se etiqueta junto a las técnicas óseas de Varro sin reemplazar el linaje de Varro.

## Fuentes y límites

- [Narutopedia · categoría Kekkei Genkai](https://naruto.fandom.com/wiki/Category:Kekkei_Genkai)
- [Sitio oficial · Shinjutsu](https://naruto-official.com/es/news/01_1682)
- [Sitio oficial · Sukunahikona](https://naruto-official.com/es/news/01_1713)
- [Sitio oficial · Daikokuten](https://naruto-official.com/es/news/01_1712)
- [Sitio oficial · Omnipotencia](https://naruto-official.com/es/news/01_1691)
- [Sitio oficial · Prescience](https://naruto-official.com/es/news/01_2243)
- [Narutopedia · Kekkei Tōta](https://naruto.fandom.com/wiki/Kekkei_T%C5%8Dta)
- [Narutopedia · Nature Transformation](https://naruto.fandom.com/wiki/Nature_Transformation)

Las wikis sirven como índice de descubrimiento y clasificación, no como fuente primaria. Los medios anotados son una indicación de aparición, no una declaración de canon universal. La lista captura las 32 entradas de la categoría elegida en el momento de la auditoría; no afirma que la franquicia no pueda contener otras técnicas o etiquetas relacionadas.

## Verificación de implementación · 3.92.17

- Las 32 entradas de Kekkei Genkai del inventario están registradas con ID, procedencia y equivalencia de linaje; sus nombres canónicos se conservan como etiquetas entre paréntesis en el alias visible.
- Las etapas oculares derivadas reutilizan las identidades de campaña Aster (Sharingan/Mangekyō), Ikkra (Byakugan/Tenseigan) y Orbe (Rinnegan), sin crear linajes duplicados.
- Shikotsumyaku se incorpora como etiqueta compatible con Varro y con el registro óseo, sin reemplazar sus IDs históricos.
- Dust Release · Jinton (塵遁) figura como la única Kekkei Tōta del inventario, separada de Swift Release · Jinton (迅遁).
- Las nueve facultades Kekkei Mōra se documentan por separado y no se conceden como nuevos linajes Genkai.
