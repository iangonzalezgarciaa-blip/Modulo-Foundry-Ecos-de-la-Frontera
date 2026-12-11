# Auditoría mecánica de legados de sangre · bloque 02
## Orun, Nerys, Ashka y Varro · base 3.92.34

## Alcance y criterio

Esta pasada continúa la auditoría de los 21 árboles de sangre y revisa **44 beneficios**: las cuatro Marcas, las 36 facultades de sus nueve ramas y los cuatro Destinos de **Orun, Nerys, Ashka y Varro**. La fuente de reglas examinada es `tools/nimerios/legados.mjs`; los requisitos y la expansión se definen en `tools/expand-legados.mjs`.

Los 44 beneficios de este bloque se reparten ahora en **39 de mesa, 3 automáticos y 2 parcialmente automáticos**. «Un latido antes» (Orun) aplica ventaja de iniciativa, «Manos de aprendiz» (Varro) concede las herramientas de artesano y «Alas» (Ashka) aplica vuelo igual al movimiento caminando; «Frío que canta» (Nerys) automatiza solo resistencia al frío; «Paso del vendaval» (Ashka) suma 3 m al movimiento caminando. El resto conserva su adjudicación manual.

No se alteran el texto de los beneficios, sus costes, frecuencia, duración ni canon. Las automatizaciones parciales solo aplican los componentes inequívocos: velocidad caminando de Paso del vendaval y resistencia al frío de Nerys; la exención de ataque de oportunidad sigue manual. La regla de trabajo es no inventar una CD, salvación, acción, alcance, radio, límite de objetivo, duración o coste de activación que el texto no haya aprobado.

## Orun · Legado de la Sangre que presiente · 10 manuales + 1 automática

### Marca

- **Saber antes.** La Marca dice que no te sorprenden y que una vez al día sabes si un camino es más seguro que otro. «No te sorprenden» debe distinguir inmunidad a la condición Sorprendido de ventaja en una prueba o de una advertencia narrativa. «Más seguro» necesita definir qué información entrega: comparación cualitativa, peligro conocido o certeza de que no hay peligro. No se debe convertir en una predicción infalible ni revelar amenazas que el personaje no podría conocer.

### Rama Estrellas

- **Mapa del cielo.** No perderse bajo cielo abierto y conocer la hora exacta es una facultad de orientación/percepción. Falta delimitar qué cuenta como cielo abierto y si la orientación sigue funcionando con fenómenos que ocultan el firmamento. La hora exacta puede resolverse narrativamente; no necesita una tirada automática.
- **Senda del firmamento.** Teletransporte de 9 m a un lugar visible, una vez por Descanso Corto. El texto no indica si es acción, acción adicional o parte del movimiento; tampoco aclara si atraviesa espacios ocupados, si exige un espacio libre para aparecer o si puede evitar terreno peligroso. No se asigna un tipo de acción por analogía con otros teletransportes.
- **Seis senderos.** Durante 1 minuto, una vez por Descanso Largo, las técnicas no necesitan línea de visión si se conoce la posición del blanco. Hay que precisar si solo elimina línea de visión o también cobertura total, si conserva el alcance normal de cada técnica y qué significa «saber dónde está» cuando el objetivo se mueve. No equivale por sí sola a conocer la ubicación de cualquier criatura.

### Rama Rutas

- **Pastor de caminos.** El grupo viaja al doble de velocidad sin cansarse. Falta definir qué ritmo de viaje se duplica (normal, rápido o lento), qué integrantes cuentan como grupo y si la ventaja afecta a monturas, vehículos, terreno difícil, clima y descansos. No debe traducirse a duplicar la velocidad de combate.
- **Ruta cerrada.** Una criatura no puede acercarse más a ti durante 1 minuto si falla la salvación de CAR; una vez por Descanso Corto. Falta indicar acción de activación, alcance inicial, línea de visión y qué ocurre con movimiento lateral, movimiento forzado o teletransporte. También debe definirse cómo se mide «acercarse más»: distancia directa al portador o una zona/ruta concreta. No se añade una CD ni una condición de mantenimiento.
- **Todas las rutas.** Permite repetir una tirada propia de ataque, prueba o salvación tantas veces como el bono de competencia por Descanso Largo, quedándose con el nuevo resultado. La elección debe ocurrir después de ver la primera tirada y antes de resolver sus consecuencias; falta determinar si puede repetirse una tirada con ventaja/desventaja y cómo interactúa con la Moneda Antigua y los efectos de 1/20 natural. No debe convertirse en repetición de tiradas de aliados ni en un recurso ilimitado por turno.

### Rama Tiempo

- **Un latido antes (automatización integrada).** La dote concede ventaja en iniciativa. El runtime consulta las dotes activas, filtradas por linaje admitido, fuerza de sangre, nivel, prerrequisitos de rama y concesión del DM; por tanto, solo aplica mientras el personaje siga cumpliendo los requisitos del legado. El selector individual la premarca y el menú del DM la propone también al tirar todas las iniciativas. Una desventaja conserva su indicador y cancela la ventaja conforme a las reglas normales de D&D; no se acumulan ventajas ni se añade un uso, acción o coste de activación.
- **Tiempo prestado.** Una vez por Descanso Largo, al final de la ronda permite moverse hasta la velocidad sin provocar ataques de oportunidad y realizar Esquivar, Desengancharse o Ayudar. Falta precisar quién elige el momento y cómo se comunica el uso al jugador, si el movimiento y la acción son ambos gratuitos, si el usuario puede elegir no moverse y qué ocurre si el orden de iniciativa vuelve a cambiar durante esa ventana. La implementación exige una ventana de activación al cierre de ronda y un consumo inequívoco.
- **Fragmento del cielo anterior.** Una vez por Descanso Largo, deshace lo ocurrido en el último asalto para una criatura y el DM narra el precio. Es una reversión temporal, no un simple Deshacer de una tirada. Antes de automatizarla deben definirse los estados que se revierten (PG, posición, recursos, efectos, acciones, daño a terceros, muertes y decisiones), la información que conserva cada participante y el precio narrativo concreto aprobado antes de activar el Destino. No se ejecuta como rollback genérico de Foundry.

### Destino

- **Semilla del regreso.** Reunir los fragmentos dispersos del dios cosechado podría devolverlo al cielo a lo largo de una campaña. Es un hito de historia condicionado por el mundo y el DM, no una resurrección automática al comprar la dote ni un poder numérico que deba activarse desde la ficha.

## Nerys · Legado de la Sangre de aurora · 10 manuales + 1 parcial

### Marca

- **Frío que canta (automatización parcial).** La Marca concede resistencia al daño frío mediante el efecto pasivo agregado de dotes. Solo se aplica cuando la dote está activa: el linaje debe ser Nerys, la fuerza debe alcanzar Rastro y la Marca debe haber sido concedida por el DM. El efecto se retira al perder esos requisitos y no altera efectos de otras fuentes. La otra parte —oír el hielo y saber si sostiene— continúa siendo información contextual y se resuelve en la mesa; el módulo no la automatiza ni afirma resolver toda la Marca.

### Rama Hielo

- **Escarcha del juramento.** Las técnicas de Agua pueden congelar y dejan Helado en vez de Empapado. Falta establecer si el reemplazo es absoluto o si la técnica puede elegir; cómo se trata una técnica que normalmente aplica Empapado a varios objetivos; y qué pasa con objetivos inmunes/resistentes al frío o que ya tienen Helado/Empapado. Se necesita una correspondencia aprobada entre las dos condiciones de campaña. No se sustituye el estado sin revisar cada ruta que aplica Empapado.
- **Hielo que canta.** Un canto, una vez por Descanso Corto, deja Helados a los enemigos a 6 m que fallen CON. No se especifica acción, si los 6 m son radio o distancia desde el portador, duración de Helado, repetición de salvación ni si los aliados quedan excluidos por bando o simplemente no son objetivos. El runtime no debe añadir un área, duración ni CD por su cuenta.
- **Glaciar.** Una vez por Descanso Largo, crea un muro de hielo de 9 m con CA 15 y 50 PG hasta que lo rompan. Falta forma (línea, arco o volumen), altura, grosor, orientación, colocación, tamaño de casillas, interacción con criaturas que ya ocupan el espacio y si se puede crear en el aire o sobre terreno no sólido. CA y PG no bastan para construir un objeto de escena con dimensiones no definidas.

### Rama Juramento

- **Palabra que ata.** Permite saber cuándo alguien rompe una promesa hecha al portador. Debe definirse qué constituye una promesa vinculante, si el portador debe conocer la ruptura, si recibe una alerta inmediata y qué cuenta como romperla (incumplimiento voluntario, imposibilidad o cambio de circunstancias). No equivale a detectar cualquier mentira.
- **Juramentado.** Un aliado que hizo un juramento con el portador suma 1d4 a sus tiradas mientras lo cumpla. «Sus tiradas» abarca ataques, pruebas y salvaciones, pero necesita confirmar si también incluye iniciativa, daño, recuperación y tiradas enfrentadas; debe definirse quién valida el juramento, cuándo empieza/termina y si varios juramentos o fuentes se acumulan. Por su amplitud no se aplica como bono global sin esa delimitación.
- **Lo que se jura se cumple.** Una vez por Descanso Largo, quien rompe una promesa hecha ante el portador recibe 6d8 de frío y queda Quebrado. Faltan distancia efectiva de «ante ti», criterio de ruptura, momento en que el efecto se dispara y si hay salvación. Tampoco se debe interpretar que Quebrado ignora resistencias, inmunidades u otras defensas más allá de lo que ya define la condición de campaña.

### Rama Aurora

- **Luz del norte.** Emite luz tenue a voluntad; los no muertos tienen desventaja «contra ti». La luz puede tener una traducción visual, pero falta definir qué tiradas de los no muertos reciben desventaja: ataques contra el portador, pruebas para percibirlo, salvaciones contra sus facultades u otra cosa. No se extiende a todos los no muertos de una escena ni a todas sus tiradas.
- **Velo de aurora.** Una vez por Descanso Corto, una aurora alrededor del portador otorga PG temporales iguales al nivel a aliados a 9 m. Falta precisar si 9 m es radio, cuánto dura la aurora, si los aliados reciben PG temporales una sola vez o cada vez que entran, si el efecto se activa al lanzarla o al inicio de turno y cómo se resuelve la regla normal de no acumular PG temporales.
- **Aurora del juramento.** Las técnicas de aurora dejan Grieta adicional a quienes fallen. Debe identificarse qué técnicas pertenecen exactamente a «aurora», qué salvación o prueba determina el fallo y si Grieta se aplica por cada objetivo o una sola vez por uso. No se aplica a cualquier técnica de Agua/Hielo por compartir estética.

### Destino

- **Eco de la cosechada.** La sangre conserva el eco de una diosa cosechada y podría volver a cantar con sus juramentados. Es un disparador de campaña y no concede por sí solo un conjuro, invocación o resurrección.

## Ashka · Legado de la Sangre de vendaval · 9 manuales + 1 automática + 1 parcial

### Marca

- **Última voz.** La voz alcanza a cualquiera que el portador vea, sin importar la distancia y sin gritar. Falta fijar si es comunicación unidireccional o conversación, si el receptor debe entender el idioma y si obstáculos, ilusiones o visión indirecta cuentan para «ver». No se crea telepatía bidireccional ni transmisión a objetivos que no se puedan percibir.

### Rama Viento

- **Paso del vendaval (automatización parcial).** El módulo suma los 3 m a la velocidad caminando mediante un Active Effect aditivo; convierte la cantidad a 10 ft si la ficha usa unidades imperiales y lo retira al dejar de cumplir los requisitos de la dote. La otra parte permanece manual: evitar el ataque de oportunidad de la criatura atacada ese turno exige relacionar un ataque concreto con el movimiento posterior. No activa Desenganchado global ni concede inmunidad a ataques de oportunidad de otras criaturas.
- **Tormenta en la mano.** Las técnicas de Viento y Rayo dejan además Desequilibrado. Falta determinar si se aplica al impactar, al causar daño o al fallar una salvación; si afecta a todos los objetivos o solo a uno; y si tiene límite por turno. No se amplía a otras naturalezas ni a toda técnica que produzca daño eléctrico por otro medio.
- **Respuesta de la tormenta.** Una vez por Descanso Largo, una tormenta de 18 m sigue al portador durante 1 minuto, hace terreno difícil y causa 2d8 de relámpago a enemigos dentro al empezar su turno. Falta definir si 18 m es radio, diámetro o tamaño, si el daño se aplica en cada inicio de turno, si requiere salvación, si puede afectar a aliados neutrales o solo enemigos de otro bando, y cómo se mueve/termina la tormenta. Esas decisiones cambian sustancialmente el balance.

### Rama Mensaje

- **Mensajero.** Un ave lleva una vez al día un mensaje a alguien conocido. Falta establecer si el ave debe estar presente y disponible, cuánto tarda, distancia máxima, longitud del mensaje y qué pasa si no encuentra al destinatario. No se presupone que el ave pueda atravesar cualquier frontera o peligro.
- **Voz que manda.** Una vez por Descanso Corto, da una orden de una palabra a una criatura que la oye, con salvación de SAB. El efecto de la orden no está definido: no debe importarse automáticamente el conjuro Orden imperiosa ni suponerse una duración, acción, alcance o repertorio de órdenes. Es necesario fijar qué palabras son válidas y qué ocurre con órdenes imposibles o autodestructivas.
- **Lo que el viento oye.** Permite oír lo que se dice en cualquier lugar donde sople el viento y que el portador conozca. Tal como está, puede convertirse en escucha remota de escala ilimitada. Debe delimitarse el lugar conocido, la fuerza/continuidad del viento, la distancia, la duración de escucha y la cantidad de información; de lo contrario puede equivaler a omnisciencia.

### Rama Aves

- **Ojos de pájaro.** El portador ve por los ojos de un ave a 1,5 km. Falta si debe ser un ave aliada/visible, si la distancia se mide entre ave y portador, si se comparte también oído, cuánto dura la conexión y qué ocurre si el ave se aleja o queda incapacitada. No se vincula automáticamente a cualquier ave del mapa.
- **Bandada.** Una vez por Descanso Corto, una bandada ciega a criaturas en 6 m con salvación de CON durante un asalto. Faltan acción, radio exacto, si se elige un conjunto de objetivos, si los aliados pueden excluirse y si la bandada ocupa o bloquea espacios. La condición Cegado debe aplicarse solo a quienes fallen la salvación.
- **Alas (automatizada).** Añade `system.attributes.movement.fly` mediante Active Effect Upgrade (modo 4) con la fórmula nativa `@attributes.movement.walk`. Así el vuelo sigue la velocidad caminando vigente, incluidos los cambios dinámicos, y no reduce una velocidad de vuelo superior de otra fuente. Solo funciona cuando la dote está activa: nivel 13, sangre Plena, linaje Ashka, Marca y dos escalones previos de Aves, con concesión del DM. Al perder esos requisitos, el agregador retira el vuelo hereditario. No concede hover, vuelo estacionario, armadura de vuelo ni otras capacidades no descritas.

### Destino

- **La voz que queda.** El personaje forma parte de la última voz de una diosa cosechada; reunirla quizá permita que el viento vuelva a hablar. Es un hito narrativo de campaña, no un efecto automático ni una invocación.

## Varro · Legado de la Sangre de hueso · 10 manuales + 1 automática

### Marca

- **Medida justa.** Saber el peso, la distancia y la resistencia de lo que observa requiere precisar si se conoce un valor exacto o una estimación, el margen de error, qué significa «resistencia» (material, resistencia a daño o dureza) y si debe poder ver el objeto completo. No revela propiedades ocultas ni estadísticas de criaturas sin una regla explícita.

### Rama Oficio

- **Manos de aprendiz (automatizada).** Concede competencia en las 17 herramientas de artesano de D&D 5e 5.2: alchemist, brewer, calligrapher, carpenter, cartographer, cobbler, cook, glassblower, jeweler, leatherworker, mason, painter, potter, smith, tinker, weaver y woodcarver. Se implementa con `system.tools.<id>.value` en modo Upgrade (4), valor 1: activa competencia si el valor era 0 y no reemplaza un grado superior, como pericia. No incluye instrumentos musicales, juegos, kits generales, herramientas de ladrón ni vehículos. Solo se aplica si la dote está concedida y el personaje cumple el linaje Varro o Magnetismo y la cadena de sangre; al dejar de cumplir requisitos el agregador retira el efecto sin tocar otras fuentes.
- **Obra maestra.** Una vez por semana mejora un arma o armadura en +1 hasta el próximo Descanso Largo. El texto mezcla un límite semanal con una duración hasta el siguiente Descanso Largo y no especifica si +1 significa ataque/daño de arma o CA de armadura, si el objeto debe ser no mágico, si el bono se acumula con mejoras existentes, ni cómo se elige/retira el objeto. No se crea una mejora de objeto hasta que estén fijados esos límites.
- **Primer aprendiz.** Las técnicas de Sello cuestan 1 Verbe menos y duran el doble. Falta establecer coste mínimo, qué se considera técnica de Sello (rama, etiqueta, escuela o acceso), si afecta a costes de mantenimiento y a duraciones instantáneas/permanentes, y cómo interactúa con descuentos de otras fuentes. No se multiplica una duración sin límite.

### Rama Hueso

- **Hueso vivo.** La CA natural es 13 + DES y los puños hacen 1d6. Debe decidirse si el cálculo de CA sustituye armadura/escudo o permite elegir la mejor fórmula, y cómo interactúa con efectos que ya conceden CA natural. El daño de puños necesita confirmar tipo de daño y si reemplaza el ataque desarmado normal o se acumula con otras mejoras.
- **Púas de hueso.** Una vez por Descanso Corto, las púas causan 3d6 perforante a quien sujete al portador o lo golpee cuerpo a cuerpo durante 1 minuto. Falta aclarar si el daño se dispara una vez por criatura, una vez por turno o en cada golpe; si el agresor hace una salvación; si se activa al agarrar; si el portador puede apagar las púas y si daña a aliados que lo golpean de forma accidental. No se añade una reacción inexistente.
- **Esqueleto de hierro.** Reduce el daño contundente, cortante y perforante recibido en el bono de competencia. Falta decidir si la reducción se aplica por impacto o por cada instancia de daño, antes o después de resistencia/vulnerabilidad, y cuál es el mínimo. También debe comprobarse que solo reduce esos tres tipos y no daños mixtos sin componente físico. Es un candidato a lógica de reducción de daño, pero requiere esas reglas antes del hook.

### Rama Imán

- **Atracción.** Atrae un objeto metálico suelto a 9 m. Falta definir tamaño/peso máximo, si debe estar a la vista, la trayectoria, distancia que recorre y acción necesaria; «atraer» no determina que el objeto llegue automáticamente a la mano ni que atraviese paredes o criaturas.
- **Campo de hierro.** Una vez por Descanso Corto, armas de metal que atacan al portador tienen desventaja durante 1 minuto. Falta determinar si cubre ataques cuerpo a cuerpo y a distancia, armas naturales con implantes metálicos, proyectiles ya disparados y ataques contra el portador por varios enemigos; también la acción de activación y si requiere mantener concentración. No modifica ataques de conjuro.
- **Puente de hierro.** Permite moverse por cualquier superficie metálica como si se caminara y arrancar el metal de una armadura (Brecha ×2). Se debe aclarar si caminar incluye paredes/techos, cómo se resuelve la gravedad, qué superficies/materiales cuentan y cómo se aplica la extracción de metal: prueba, tiempo, alcance, defensa del portador, tamaño de pieza y consecuencia real de Brecha ×2. No se interpreta como desarmar automáticamente ni como retirar la armadura completa.

### Destino

- **El primer puente.** La sangre sabe tender puentes entre lo separado; el hito futuro es unir dos orillas. Es una dirección narrativa del DM, no un poder de teletransporte, portal o creación de puentes.

## Resultado del bloque 02

- **44/44 beneficios revisados**: las 4 Marcas, 36 escalones de rama y 4 Destinos tienen una observación concreta de reglas o una clasificación narrativa.
- **39/44 permanecen manuales, 3/44 son automáticas y 2/44 son parcialmente automáticas.** «Un latido antes» (Orun) se aplica a la iniciativa; «Manos de aprendiz» (Varro) añade las 17 herramientas de artesano; «Alas» (Ashka) concede velocidad de vuelo igual al movimiento caminando; «Frío que canta» (Nerys) aplica solo resistencia al frío; «Paso del vendaval» (Ashka) suma 3 m al movimiento caminando y deja manual la exención de ataque de oportunidad por criatura.
- La parte aún pendiente de implementar en este bloque es la exención puntual de ataque de oportunidad de **Paso del vendaval**. Requiere enlazar el movimiento con la criatura atacada en ese turno; no se activa como Desenganchado global.
- Los restantes efectos requieren decisiones expresas sobre alcance, activación, objetivos, tiradas, duración, stacking o consecuencias. No se han inventado valores ni reducido el poder descrito.
- Ningún Destino de este bloque debe concederse por alcanzar nivel 17 sin la intervención narrativa del DM.

Esta auditoría es una revisión de catálogo y código, no una certificación de prueba visual en una mesa real de Foundry. La prueba real de cada futura automatización debe registrarse en el panel de diagnóstico antes de marcarla como comprobada.
