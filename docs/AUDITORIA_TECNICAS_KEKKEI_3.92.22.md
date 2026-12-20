# Auditoría individual de técnicas Kekkei Genkai y Tōta

**Base:** catálogo generado por readCatalog() de la rama 3.92.22. Este documento se regenera en CI.

## Alcance y criterio

- Se recorre cada enlace de cada entrada Genkai y Tōta, incluyendo técnicas preexistentes reutilizadas. El mismo ID enlazado por más de una entrada se lista en cada contexto, pero se cuenta una sola vez para el total de IDs únicos.
- **Coste de aprender:** Trazos que figuran en la técnica. **Coste de uso:** Verbe base por grado en la tabla del catálogo; los ajustes de cultivo, infusión y afinidad se aplican después según las reglas del actor.
- **Acceso:** se informa de sangre, ojo/etapa, tradición, hito, artefacto, bestia o combinación elemental según los metadatos efectivos. Una técnica de Forma/Cuerpo con una naturaleza combinada queda gateada por el sistema de combinación; no se etiqueta falsamente como exclusiva de sangre.
- **Foundry:** se informa de Activity nativa, ActiveEffects, activación, alcance, duración y usos. Una Activity no significa que Foundry automatice posición, terreno, decisiones del DM o salvaciones repetidas.
- Esta es una auditoría estática y automatizada del catálogo y sus fichas. **No equivale a una prueba en partida real**. Los elementos marcados como resolución DM/manual siguen necesitando playtest de mesa.

## Resumen

- Genkai: 32
- Tōta: 1
- Mōra documentadas por separado: 9 (no se cuentan como linajes Genkai)
- Enlaces revisados: 147
- IDs de técnicas únicos: 134

## Técnicas por entrada

### Boil Release · Futton — `futton`

Linaje: `kg-futton` · procedencia: manga/anime · naturaleza fuente: fuego + agua

- **Niebla de ebullición** (`kg-futton-niebla`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 18 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Ebullición (Futton); Combinación: Vapor (fuego + agua)
  - Efecto y resolución: Exhalas una nube cáustica en una esfera de 6 m; las criaturas expuestas realizan una salvación de Constitución o reciben daño ácido. Límites: La niebla afecta también a aliados expuestos. El DM determina cómo la disipa el viento; no derrite cualquier material sin una tirada. Ablanda: si falla la salvación, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 6d6 acid, salvación con, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Presión hirviente** (`kg-futton-presion`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: bonus; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Ebullición (Futton); Combinación: Vapor (fuego + agua)
  - Efecto y resolución: Aumentas durante un asalto la presión del vapor que envuelve tu cuerpo; ganas velocidad y tus impactos cuerpo a cuerpo suman 1d6 de fuego. Límites: Una forma de refuerzo; no concede acciones adicionales ni aumenta el número de ataques.
  - Activity(s) dnd5e: utility; ActiveEffects: Presión hirviente: system.attributes.movement.walk=3, system.bonuses.mwak.damage=1d6[fire].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Aliento de vapor corrosivo** (`kg-futton-aliento`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Ebullición (Futton); Combinación: Vapor (fuego + agua)
  - Efecto y resolución: Descargas vapor a presión en un cono de 9 m; DES reduce a la mitad el daño de fuego. Límites: Afecta a todas las criaturas en el cono, incluidos aliados. No equivale a un aliento de dragón ni se mantiene después de la descarga. Ablanda: si falla la salvación, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 8d6 fire, salvación dex, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Byakugan — `byakugan`

Linaje: `ikkra` · procedencia: manga/anime

- **Abrir el Ojo de vidrio** (`mirada-ikkra-abrir`) — grado 0; aprender: 0 Trazos; uso base: 0 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: ikkra etapa 1; Requisito histórico: Ojo de vidrio, etapa 1; Incluida al despertar
  - Efecto y resolución: Abre el ojo con lo que da su etapa. Mantenerlo abierto cuesta 1 Verbe por minuto. Pide: Ojo de vidrio, etapa 1.
  - Activity(s) dnd5e: utility; ActiveEffects: Abrir el Ojo de vidrio.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Mirar lejos** (`mirada-ikkra-lejos`) — grado 2; aprender: 0 Trazos; uso base: 3 Verbe; activación: action; alcance: 1.5 km; duración: 10 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Requisito histórico: Ojo de vidrio abierto, etapa 2; Incluida al despertar
  - Efecto y resolución: Ves un lugar que conoces, o uno que ves a lo lejos, como si estuvieras ahí. No ves a través del metal ni de una Barrera. Pide: Ojo de vidrio abierto, etapa 2.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Cortar el flujo** (`mirada-ikkra-cortar`) — grado 3; aprender: 0 Trazos; uso base: 5 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Requisito histórico: Ojo de vidrio abierto, etapa 3; Incluida al despertar
  - Efecto y resolución: Tu próximo golpe cuerpo a cuerpo o con arma ligera que impacte suma 2d8 de fuerza, le quita 2d6 de Verbe y, si falla una CON, no usa técnicas ni conjuros hasta el final de su próximo turno. Sube: +1d8. Pide: Ojo de vidrio abierto, etapa 3.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..

### Crystal Release · Shōton — `shoton`

Linaje: `cristal` · procedencia: anime

- **Armadura del cristal vivo** (`sangre-cristal-armadura`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Cristal vivo
  - Efecto y resolución: Una coraza cristalina proporciona +2 a la CA durante un minuto. Límites: no se acumula con otra transformación de su grupo.
  - Activity(s) dnd5e: utility; ActiveEffects: Armadura del cristal vivo: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Prisión del cristal vivo** (`sangre-cristal-prision`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Cristal vivo
  - Efecto y resolución: CON: el cristal rodea a un blanco que falle y lo deja Apresado. Límites: Repite FUE cada turno; el cristal tiene 25 PG. No convierte irreversiblemente todos los órganos del objetivo en cristal.
  - Activity(s) dnd5e: save, salvación con, 1 efecto(s); ActiveEffects: Prisión del cristal vivo: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Dragón de cristal** (`sangre-cristal-dragon`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Cristal vivo
  - Efecto y resolución: Un dragón cristalino recorre una franja de 18 m; DES reduce a la mitad el daño perforante. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 8d6 piercing, salvación dex, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Laberinto de cristal** (`sangre-cristal-laberinto`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 36 m; duración: 10 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Cristal vivo
  - Efecto y resolución: Construyes un laberinto de hasta 18 m con muros cristalinos de CA 16 y 30 PG por tramo de 3 m. Límites: El DM dibuja rutas y muros; no aparece dentro de criaturas ni impide toda salida, excavación, rotura o teletransporte válido.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..

### Dark Release · Meiton — `meiton`

Linaje: `kg-meiton` · procedencia: película

- **Palma de absorción oscura** (`kg-meiton-absorber`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: reaction; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Oscuridad (Meiton); Hito DM: implante-quimera
  - Efecto y resolución: Preparas la palma marcada y absorbes una técnica de energía visible que te tenga como objetivo, si su naturaleza y grado son compatibles. La absorción deja una única carga oscura para devolverla o liberarla después. Límites: Solo una carga oscura a la vez. No reduce automáticamente el daño: el DM determina la parte absorbida y su precio. Mientras conserves la carga no puedes absorber otra; debes gastarla con Rebote de oscuridad o Descarga de energía robada.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM confirma que la técnica entrante es energía absorbible y que no supera el grado efectivo de esta guardia. La carga conserva ese grado máximo; no puede descargarse con una técnica de grado superior. La ficha registra una carga; la reducción/absorción concreta se adjudica en mesa. No absorbe taijutsu, materia, daño ya aplicado ni energía natural sin riesgo..
- **Rebote de oscuridad** (`kg-meiton-devolver`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Oscuridad (Meiton); Hito DM: implante-quimera
  - Efecto y resolución: Tras absorber energía válida, la devuelves en un rayo concentrado contra un objetivo visible. Límites: Consume la carga oscura almacenada. El DM limita el daño al valor de energía que realmente se absorbió; no duplica el daño de la técnica entrante ni devuelve una técnica completa automáticamente. Ablanda: si impacta, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 6d10 force, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Descarga de energía robada** (`kg-meiton-estallido`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Oscuridad (Meiton); Hito DM: implante-quimera
  - Efecto y resolución: Libera la energía almacenada en una explosión de 6 m; DES reduce a la mitad. Límites: Consume la carga oscura almacenada y termina la guardia. El DM limita el área y el daño al valor efectivamente absorbido; no absorbe ni devuelve una técnica ilimitada. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d6 force, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Explosion Release · Bakuton — `bakuton`

Linaje: `detonacion` · procedencia: manga/anime

- **Mina de la palma** (`sangre-detonacion-contacto`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 1.5 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Detonación
  - Efecto y resolución: Una carga de energía detona en un golpe de palma contra un blanco al contacto.
  - Activity(s) dnd5e: attack, 7d10 thunder; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Onda de mina terrestre** (`kg-bakuton-onda-suelo`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Detonación
  - Efecto y resolución: Golpeas el suelo y liberas una descarga explosiva que levanta tierra y escombros; las criaturas cercanas pueden perder el equilibrio. Límites: La onda es una descarga de equilibrio, no una explosión letal automática. Las criaturas en vuelo o sobre una superficie aislada no caen por este efecto.
  - Activity(s) dnd5e: save, salvación dex, 1 efecto(s); ActiveEffects: Onda de mina terrestre: prone: repite salvación DEX.
  - Resolución de DM/manual: El DM confirma que el objetivo toca el suelo dentro del área y desplaza los escombros. No atraviesa pisos, no derriba estructuras y no afecta a criaturas en vuelo..
- **Palmas de rechazo explosivo** (`kg-bakuton-palmas-defensa`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: reaction; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Detonación
  - Efecto y resolución: Concentras una detonación breve en las palmas para desviar un ataque a distancia o apartar una atadura antes de que te alcance. Límites: Una reacción, un ataque. No desvía conjuros, explosiones, áreas ni proyectiles que ya hayan impactado.
  - Activity(s) dnd5e: utility; ActiveEffects: Palmas de rechazo explosivo: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Se usa como una reacción defensiva contra un solo ataque de proyectil. El bono de CA representa la desviación; no devuelve automáticamente el proyectil ni destruye equipo protegido..

### Iburi Clan's Kekkei Genkai — `iburi`

Linaje: `humo` · procedencia: anime

- **Cuerpo de humo** (`sangre-humo-cuerpo`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Humo vivo
  - Efecto y resolución: Te conviertes en humo visible y ganas vuelo 9 m y resistencia al daño perforante. Límites: Viento fuerte dispersa la forma y obliga a una prueba de Control; no atraviesa sellos o recipientes herméticos ni concede inmunidad universal.
  - Activity(s) dnd5e: utility; ActiveEffects: Cuerpo de humo: system.attributes.movement.fly=9, system.traits.dr.value=piercing.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Infiltración del cuerpo de humo** (`kg-iburi-infiltracion`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 1.5 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Humo vivo
  - Efecto y resolución: Te deshaces en humo y tratas de entrar por una abertura natural en el cuerpo de una criatura para interferir brevemente en sus movimientos. Límites: No es posesión indefinida, no mata desde dentro y no permite controlar la ficha del objetivo. No atraviesa recipientes herméticos ni protecciones selladas.
  - Activity(s) dnd5e: save, salvación con, 1 efecto(s); ActiveEffects: Infiltración del cuerpo de humo: incapacitated: repite salvación CON.
  - Resolución de DM/manual: Requiere tener activa la forma de humo y una ruta física abierta. El objetivo realiza CON; si falla, queda Incapacitado hasta el final de su siguiente turno mientras el humo interfiere con su cuerpo. El usuario no elige movimientos suicidas ni acciones irreversibles. Si el huésped recibe daño, el usuario debe superar una prueba de Concentración o es expulsado; viento fuerte o sellos también lo expulsan..

### Ice Release · Hyōton — `hyoton`

Linaje: `kg-hyoton` · procedencia: manga/anime · naturaleza fuente: agua + viento

- **Espejos de hielo** (`escarcha-espejos`) — grado 5; aprender: 6 Trazos; uso base: 7 Verbe; activación: action; alcance: 9 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Combinación: Escarcha (agua + viento)
  - Efecto y resolución: Seis espejos de hielo rodean a una criatura. Puedes usar tus técnicas desde cualquiera de ellos, como si estuvieras ahí, y moverte entre ellos con 1,5 m de movimiento. Cada espejo tiene CA 13 y 10 PG.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Agujas de hielo** (`kg-hyoton-aguja`) — grado 2; aprender: 2 Trazos; uso base: 3 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hielo (Hyōton); Combinación: Escarcha (agua + viento)
  - Efecto y resolución: Proyectas una línea de agujas de hielo contra un blanco a distancia; el impacto causa daño perforante y frío. Límites: Una descarga de agujas; no inmoviliza automáticamente ni crea hielo permanente. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 2d10 piercing, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Prisión de hielo** (`kg-hyoton-prision`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hielo (Hyōton); Combinación: Escarcha (agua + viento)
  - Efecto y resolución: El hielo surge alrededor de una criatura a 18 m; salvación de DES o queda Apresada. Límites: Repite FUE al final de cada turno. El hielo tiene CA 15 y 20 PG; fuego intenso puede abrir una salida.
  - Activity(s) dnd5e: save, salvación dex, 1 efecto(s); ActiveEffects: Prisión de hielo: restrained: repite salvación STR.
  - Resolución de DM/manual: Al final de cada turno del objetivo, el DM pide una salvación de Fuerza (no Destreza) para romper el hielo. El bloque de hielo tiene CA 15 y 20 PG; fuego intenso puede abrir una salida. La ficha aplica Apresado, pero el DM controla los PG/CA del bloque y su destrucción..

### Jōgan — `jogan`

Linaje: `kg-jogan` · procedencia: anime Boruto; alcance en manga no resuelto

- **Abrir el Jōgan** (`kg-jogan-abrir`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: jogan etapa 1; Incluida al despertar
  - Efecto y resolución: Despiertas el Jōgan y percibes señales del flujo de Verbe y de alteraciones espaciales durante un minuto. Límites: Abrirlo no revela automáticamente portales, seres invisibles ni información fuera de tu percepción. Las facultades concretas se aprenden aparte.
  - Activity(s) dnd5e: utility; ActiveEffects: Abrir el Jōgan.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Lectura del flujo interior** (`kg-jogan-flujo`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: bonus; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: jogan etapa 1
  - Efecto y resolución: Abres el Jōgan para percibir durante un minuto los flujos de Verbe y las alteraciones visibles en una criatura o barrera cercana. Límites: Percepción cercana y durante un minuto. No abre portales, no predice el futuro y no sustituye la observación del Senrigan.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM describe flujos y alteraciones que estén dentro de la percepción del personaje. No revela todos los puntos vitales, no concede visión a través de cualquier barrera y no identifica automáticamente técnicas, recuerdos o intenciones..
- **Rastro de la ruptura dimensional** (`kg-jogan-rastro`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 36 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: jogan etapa 2
  - Efecto y resolución: Sigues el rastro residual de una brecha dimensional que haya estado abierta recientemente. Límites: Solo rastrea un portal o alteración reciente y detectable; no abre portales ni localiza cualquier persona a distancia.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..

### Jūgo's Clan's Kekkei Genkai — `jugo`

Linaje: `mutable` · procedencia: manga/anime

- **Mutación del huésped natural** (`sangre-mutable-despertar`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Cuerpo mutable
  - Efecto y resolución: La energía natural altera tu cuerpo: +1 a la CA y +3 m de velocidad. Límites: La inestabilidad exige interpretar el riesgo pactado con el DM; no concede reservas infinitas al permanecer al aire libre.
  - Activity(s) dnd5e: utility; ActiveEffects: Mutación del huésped natural: system.attributes.ac.bonus=1, system.attributes.movement.walk=3.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Propulsión orgánica** (`sangre-mutable-propulsion`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: bonus; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Cuerpo mutable
  - Efecto y resolución: Canalizas presión corporal para saltar y acelerar; +6 m a tu velocidad durante un asalto. Límites: No concede vuelo indefinido ni permite ignorar una pared sin paso libre.
  - Activity(s) dnd5e: utility; ActiveEffects: Propulsión orgánica: system.attributes.movement.walk=6.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Ketsuryūgan — `ketsuryugan`

Linaje: `carmesi` · procedencia: novela/anime

- **Abrir el Ojo carmesí** (`mirada-carmesi-abrir`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: carmesi etapa 1; Incluida al despertar
  - Efecto y resolución: Abres un ojo de percepción sanguínea y mental durante un minuto.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Reflejo del estanque carmesí** (`mirada-carmesi-ilusion`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: carmesi etapa 2
  - Efecto y resolución: SAB: el contacto ocular impone una ilusión de sangre y deja Asustada a una criatura. Límites: El objetivo repite la salvación al final de cada turno; el éxito termina el efecto. No impone conductas suicidas.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Reflejo del estanque carmesí: frightened: repite salvación WIS.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Lazo de la sangre expuesta** (`mirada-carmesi-sangre`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: carmesi etapa 2
  - Efecto y resolución: CON: manipulas sangre ya expuesta y sujetas a un blanco con heridas abiertas, dejándolo Apresado. Límites: No controla toda la sangre dentro de un cuerpo intacto ni causa muerte por detener el corazón. La víctima repite CON al final de su turno.
  - Activity(s) dnd5e: save, salvación con, 1 efecto(s); ActiveEffects: Lazo de la sangre expuesta: restrained: repite salvación CON.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Sangre que cambia el semblante** (`mirada-carmesi-transformacion`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: carmesi etapa 2
  - Efecto y resolución: CON: alteras temporalmente la distribución de sangre rica en hierro de una criatura, haciendo que su cuerpo aumente de volumen y resulte irreconocible. Límites: No destruye órganos, no controla el corazón y no provoca crecimiento permanente. Solo afecta sangre con hierro disponible; la liberación de sangre o el tratamiento termina la alteración.
  - Activity(s) dnd5e: save, salvación con; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El blanco puede resistir con Constitución. Si falla, el DM representa un cambio temporal de tamaño/apariencia que sirve para disfrazarlo, no para otorgar PG, alcance, daño ni espacio adicional. La criatura puede volver a su forma habitual expulsando la sangre expandida mediante un tratamiento/acción apropiada..
- **Ascenso del dragón de sangre** (`mirada-carmesi-dragon`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: carmesi etapa 3
  - Efecto y resolución: Concentras tu Verbe en sangre y líquidos ricos en hierro para alzar un dragón carmesí de varias cabezas que arremete contra una zona. Límites: No crea sangre ni hierro de la nada, no controla la sangre de todos los presentes y no produce varias oleadas autónomas. Un solo ataque de área; no es letal automáticamente. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 9d6 force, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Necesita una reserva real de sangre o líquido rico en hierro; el DM confirma el material y dibuja la trayectoria del dragón. El agua del Valle del Infierno amplifica el ejemplo novelístico, pero no se presupone en cualquier escenario..

### Kokugan — `kokugan`

Linaje: `kg-kokugan` · procedencia: manga/anime Boruto

- **Abrir el Kokugan** (`kg-kokugan-abrir`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: kokugan etapa 1; Incluida al despertar
  - Efecto y resolución: Despiertas el Kokugan durante un minuto y reconoces el espacio que puede afectar Sukunahikona. Límites: Abrirlo no concede Sukunahikona ni Daikokuten automáticamente; ambas facultades requieren aprendizaje y sus propios hitos.
  - Activity(s) dnd5e: utility; ActiveEffects: Abrir el Kokugan.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Sukunahikona · reducción** (`kg-kokugan-encoger`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: kokugan etapa 1
  - Efecto y resolución: Reduces un único objeto inanimado que estés tocando; permanece diminuto hasta que lo amplíes de nuevo. Límites: Un objeto por uso. Excluye criaturas, seres vivos y cualquier objeto vestido, equipado, sostenido, empuñado o transportado por una criatura. El DM decide tamaño, masa y almacenamiento; no concede espacio ilimitado.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM verifica que tocas un solo objeto inanimado, su tamaño y masa razonables y dónde queda guardado. No afecta criaturas ni seres vivos, ni objetos que cualquier criatura lleve puestos, vista, sostenga, empuñe, equipe o transporte. El objeto permanece reducido hasta que se amplíe de nuevo..
- **Daikokuten · depósito temporal** (`kg-kokugan-daikokuten`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: kokugan etapa 2; Hito DM: kokugan-daikokuten
  - Efecto y resolución: Almacenas o recuperas objetos no vivos previamente reducidos desde un espacio inaccesible al tiempo ordinario. Límites: No almacena criaturas vivas ni detiene el tiempo de una criatura. El DM controla el número de objetos y el espacio disponible.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..

### Kurama Clan's Kekkei Genkai — `kurama`

Linaje: `onirica` · procedencia: anime

- **Escenario del sueño pintado** (`kg-kurama-escenario-ilusorio`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Sueño corpóreo
  - Efecto y resolución: Proyectas un entorno ilusorio completo sobre la percepción de una criatura, como si la escena pintada se hubiera vuelto real para sus sentidos. Límites: Una víctima y una escena breve. No obliga a caminar hacia peligros, no impone suicidio y no sustituye la técnica de daño psíquico de grado alto.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Escenario del sueño pintado: frightened: repite salvación WIS.
  - Resolución de DM/manual: El DM describe una imagen y un estímulo sensorial concreto. Una salvación de SAB resiste la ilusión; no crea objetos ni altera el escenario real. El daño físico ilusorio corresponde a la técnica superior Ilusión de peso real, no a esta preparación..
- **Ilusión de peso real** (`velo-sueno-corporeo`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Sueño corpóreo
  - Efecto y resolución: SAB: una pesadilla hereditaria provoca daño psíquico y altera los sentidos de hasta tres víctimas, sin materializar objetos permanentes. Límites: Una descarga por uso; no convierte cualquier imaginación en realidad ni causa muerte automática. Las inmunidades a daño psíquico siguen funcionando. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias). Fuera de combate: puedes no hacer daño: la pesadilla se siente real y las víctimas creen lo que vieron hasta que superen una salvación de Sabiduría.
  - Activity(s) dnd5e: save, 3d4 psychic, salvación wis, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Lava Release · Yōton — `yoton`

Linaje: `kg-yoton` · procedencia: manga/anime · naturaleza fuente: fuego + tierra

- **Lodo del magma corrosivo** (`forma-magma-corrosivo`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Combinación: Magma (fuego + tierra)
  - Efecto y resolución: Una sustancia fundida cubre un cono de 12 m; DES mitad del daño ácido. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 6d6 acid, salvación dex, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Coraza de la roca fundida** (`cuerpo-magma-coraza`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Combinación: Magma (fuego + tierra)
  - Efecto y resolución: Una envoltura volcánica da +2 a la CA y resistencia al fuego durante un minuto. Límites: No causa daño pasivo ilimitado a quien se acerque ni permite atravesar cualquier materia.
  - Activity(s) dnd5e: utility; ActiveEffects: Coraza de la roca fundida: system.attributes.ac.bonus=2, system.traits.dr.value=fire.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Muro de lava** (`kg-yoton-muro`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Fusión (Yōton); Combinación: Magma (fuego + tierra)
  - Efecto y resolución: Levantas una barrera de roca fundida de 6 m de largo que obstruye el paso y da cobertura. Límites: El muro ocupa terreno y puede afectar aliados. El DM fija los espacios y su enfriamiento; no crea lava permanente.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM coloca manualmente el muro de 6 m, marca los espacios que ocupa y aplica cobertura/obstrucción según la escena. La Activity no crea terreno, paredes ni tokens automáticamente..
- **Oleada de fusión** (`kg-yoton-oleada`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Fusión (Yōton); Combinación: Magma (fuego + tierra)
  - Efecto y resolución: Una masa de lava barre una línea de 18 m; DES reduce a la mitad el daño de fuego. Límites: La lava no atraviesa barreras selladas y su persistencia se resuelve en mesa. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 8d6 fire, salvación dex, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Magnet Release · Jiton — `jiton`

Linaje: `magnetica` · procedencia: manga/anime/novela

- **Lluvia del hierro negro** (`sangre-magnetismo-lluvia`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Magnetismo
  - Efecto y resolución: Arena de hierro preparada cubre una franja de 18 m; DES mitad del daño perforante. Límites: Requiere material ferroso preparado; no crea toneladas de hierro ni controla el metal dentro de cuerpos. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 5d6 piercing, salvación dex, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Geometría del hierro negro** (`sangre-magnetismo-forma`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Magnetismo
  - Efecto y resolución: Agrupas hierro magnético en una lanza, prisma o maza y golpeas a un solo blanco a 18 m. Límites: Una forma y una tirada; el material se libera al terminar. No conserva armas mágicas permanentes. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 6d10 piercing, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Bosque del hierro negro** (`sangre-magnetismo-espinas`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Magnetismo
  - Efecto y resolución: Un entramado de hierro extiende espinas en 9 m; DES mitad. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d6 piercing, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Marea del polvo dorado** (`sangre-magnetismo-oro`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 36 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Magnetismo
  - Efecto y resolución: FUE: oro pulverizado preparado envuelve a hasta dos criaturas y las deja Apresadas. Límites: Repite FUE cada turno. Necesita oro ya existente y no lo crea ni lo transforma en moneda vendible.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Marea del polvo dorado: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Mangekyō Sharingan — `mangekyo`

Linaje: `aster` · procedencia: manga/anime · etapa ocular heredada

- **Luna de la pesadilla** (`mirada-aster-luna`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 18 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: SAB: el contacto ocular encierra a una víctima en una pesadilla subjetivamente extensa; queda Incapacitada durante un asalto real. Límites: El tiempo subjetivo no concede horas de acciones ni años de entrenamiento. No afecta a quien no vea el ojo y la víctima salva antes de sufrir el efecto.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Luna de la pesadilla: incapacitated: repite salvación WIS.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Llama negra del foco** (`mirada-aster-llama-negra`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: DES: una llama negra surge sobre un blanco visible y causa una descarga de fuego; no usa un proyectil físico. Límites: No ignora inmunidad al fuego ni prende a todos los blancos de la escena. Quitar la capa afectada o sellar el fuego es posible; daño posterior requiere una aplicación pagada nueva. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d10 fire, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Forma de la llama negra** (`mirada-aster-forma-llama`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: Moldeas una llama negra ya creada en una guardia de espinas; +2 a la CA durante un minuto. Límites: Requiere una llama negra existente. La guardia no causa además daño ilimitado a quienes te ataquen ni concede inmunidad a su fuego.
  - Activity(s) dnd5e: utility; ActiveEffects: Forma de la llama negra: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Voluntad que no se reconoce** (`mirada-aster-voluntad`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4; Hito DM: voluntad-sutil
  - Efecto y resolución: SAB: una sugestión excepcional inclina durante un minuto una decisión concreta del objetivo sin convertirlo en un títere absoluto. Límites: La orden debe describirse antes de salvar; nunca fuerza suicidio o una alteración de personalidad permanente. Repite SAB al final de cada turno y ante una contradicción grave.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Voluntad que no se reconoce: charmed: repite salvación WIS.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **El desenlace que se niega** (`mirada-aster-izanagi`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4; Hito DM: sacrificio-ocular
  - Efecto y resolución: Sacrificas un ojo para que el DM permita cambiar un desenlace recién ocurrido dentro de los límites pactados antes de activar la técnica. Límites: No rebobina el mundo, no resucita al grupo y no se activa después de haber perdido toda posibilidad de actuar. La pérdida del ojo es permanente salvo una historia nueva expresamente aprobada.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **El bucle de la elección** (`mirada-aster-izanami`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4; Hito DM: sacrificio-ocular
  - Efecto y resolución: Tras registrar dos secuencias sensoriales del adversario, sacrificas un ojo para intentar encerrarlo en un ciclo de percepción con una condición concreta de salida. Límites: Requiere preparación real, salvación y salida acordadas con el DM. El botón no impone encarcelamiento eterno ni elimina la voluntad de un personaje.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Costillas del guardián** (`mirada-aster-costillas`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: Un esqueleto de energía te envuelve y proporciona +2 a la CA mientras mantengas Concentración. Límites: no se acumula con otra transformación de su grupo.
  - Activity(s) dnd5e: utility; ActiveEffects: Costillas del guardián: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guardián humanoide** (`mirada-aster-guerrero`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: El avatar desarrolla brazos y refuerza tus golpes: +2 a la CA y +1d6 de fuerza a ataques cuerpo a cuerpo. Límites: El avatar comparte tus acciones y PG. Su alcance adicional, hasta 6 m, se mide en mesa; no añade un turno independiente.
  - Activity(s) dnd5e: utility; ActiveEffects: Guardián humanoide: system.attributes.ac.bonus=2, system.bonuses.mwak.damage=1d6[force].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guardián acorazado** (`mirada-aster-armadura`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: La armadura del avatar concede +3 a la CA y resistencia al daño contundente durante un minuto. Límites: no se acumula con otra transformación de su grupo.
  - Activity(s) dnd5e: utility; ActiveEffects: Guardián acorazado: system.attributes.ac.bonus=3, system.traits.dr.value=bludgeoning.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guardián perfecto** (`mirada-aster-perfecto`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 5; Hito DM: avatar-perfecto
  - Efecto y resolución: Un avatar completo te sostiene en vuelo 18 m y aporta +3 a la CA y +2d6 a impactos cuerpo a cuerpo. Límites: Tamaño y alcance del avatar se representan en mesa. Comparte tus PG, acción, reacción y concentración; no es una criatura invulnerable separada.
  - Activity(s) dnd5e: utility; ActiveEffects: Guardián perfecto: system.attributes.movement.fly=18, system.attributes.ac.bonus=3, system.bonuses.mwak.damage=2d6[force].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Joyas del guardián** (`mirada-aster-magatama`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 45 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: El avatar arroja una cadena de proyectiles de energía que estalla en 6 m; DES mitad. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d6 force, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Arco del guardián** (`mirada-aster-arco`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 90 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: Disparas una única flecha de energía desde el avatar hacia un objetivo visible a 90 m. Ablanda: si impacta, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 7d10 force, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Flecha del cielo de Arvem** (`mirada-aster-indra`) — grado 11; aprender: 11 Trazos; uso base: 18 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 5; Hito DM: chakra-nueve-bestias
  - Efecto y resolución: El avatar potenciado descarga una flecha de rayo sobre una franja de 150 m; DES reduce a la mitad. Límites: La energía de varias bestias es un requisito de historia, no reservas gratuitas acumuladas por invocar clones. Afecta a todo lo que cruce la franja, incluidos aliados. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 13d6 lightning, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Mud Release · Deiton — `deiton`

Linaje: `kg-deiton` · procedencia: novela · naturaleza fuente: tierra + agua

- **Pozo de barro sin fondo** (`kg-deiton-hoyo`) — grado 2; aprender: 2 Trazos; uso base: 3 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Barro (Deiton); Naturaleza: tierra
  - Efecto y resolución: El suelo se licua bajo una criatura a 18 m; salvación de FUE o cae Derribada y queda Apresada. Límites: No se forma sobre suelo completamente artificial o suspendido. Repite FUE al final de cada turno.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Pozo de barro sin fondo: prone, restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Deslizamiento de lodo** (`kg-deiton-deslizamiento`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Barro (Deiton); Naturaleza: tierra
  - Efecto y resolución: Una avalancha de barro recorre una franja de 18 m; DES reduce a la mitad el daño contundente. Límites: El lodo desplaza como máximo 3 m; no derriba edificios ni arrastra criaturas enormes automáticamente. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 5d6 bludgeoning, salvación dex, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Muro de barro endurecido** (`kg-deiton-muro`) — grado 1; aprender: 1 Trazos; uso base: 2 Verbe; activación: reaction; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Barro (Deiton)
  - Efecto y resolución: Endureces barro presente y levantas una placa que da media cobertura hasta el comienzo de tu siguiente turno. Límites: Requiere barro o tierra húmeda al alcance; una reacción para un ataque.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM confirma que hay barro o tierra húmeda, coloca la placa en un espacio adyacente y concede media cobertura (+2 CA y +2 a salvaciones de Destreza) hasta el comienzo de tu siguiente turno. La ficha no crea el obstáculo..
- **Muro de agua lodosa** (`kg-deiton-muddy-wall`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 18 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Barro (Deiton)
  - Efecto y resolución: Transformas el suelo húmedo en una ola de lodo que cae sobre un objetivo y se adhiere a su cuerpo mientras se endurece. Límites: Un objetivo y una descarga breve. El lodo se endurece y ralentiza; el objetivo puede liberarse con una prueba de Fuerza (CD de la técnica) o ayuda externa. No se forma sobre piedra sellada, metal ni suelo suspendido.
  - Activity(s) dnd5e: save, salvación dex, 1 efecto(s); ActiveEffects: Muro de agua lodosa: restrained: repite salvación STR.
  - Resolución de DM/manual: Requiere que ambas manos toquen suelo natural susceptible de convertirse en lodo. Una criatura realiza DES; si falla, queda Apresada hasta el final de su siguiente turno. El DM comprueba el material, la trayectoria de la ola y los espacios afectados. No llena pulmones ni causa ahogamiento automático..
- **Muñeco de lodo** (`kg-deiton-mud-doll`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Barro (Deiton)
  - Efecto y resolución: Moldeas una figura humanoide de barro que recibe órdenes breves y puede sujetar a un adversario mientras compartes su control. Límites: Una sola manifestación activa. El muñeco puede recomponerse de daños ordinarios según criterio del DM, pero no es inmortal: una fuente de calor, sellado o daño suficiente puede destruirlo. No concede turnos ni acciones independientes.
  - Activity(s) dnd5e: utility; ActiveEffects: Muñeco de lodo.
  - Resolución de DM/manual: El DM representa un solo muñeco de lodo con el perfil de apoyo genérico; no se crea un actor o token automático. Puedes dirigirlo con tu acción adicional y comparte una única acción ofensiva con el usuario. Puede intentar sujetar a una criatura adyacente; el ahogamiento descrito en la novela no se automatiza y requiere resolución manual con defensas y consecuencias propias..

### Ranmaru's Kekkei Genkai — `ranmaru`

Linaje: `brasa` · procedencia: anime

- **Abrir el Ojo de la brasa oculta** (`mirada-brasa-abrir`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: brasa etapa 1; Incluida al despertar
  - Efecto y resolución: Abres el ojo de percepción vital de la brasa durante un minuto.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Firma falsa de la brasa** (`rastro-sensor-carmesí`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: brasa etapa 1
  - Efecto y resolución: Con el ojo sensorial abierto distingues vida cercana y puedes proyectar una firma señuelo en un punto visible de 18 m. Límites: No imita recuerdos, técnicas ni anatomía del señuelo; un sensor que supere tu CD con Control lo reconoce.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Visión a través del velo** (`mirada-brasa-ver-tras-velo`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 36 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: brasa etapa 2
  - Efecto y resolución: Amplías la percepción visual y auditiva para observar una zona distante y distinguir detalles ocultos tras obstáculos ordinarios. Límites: Una zona y un minuto de observación. No permite atacar, hablar, actuar ni detectar todo lo que exista fuera de la escena.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM describe lo que puede verse u oírse dentro del alcance, incluso tras una obstrucción corriente. La visión no atraviesa sellos, barreras mágicas ni espacios herméticos, y no concede escucha de sonidos que no lleguen al punto observado..
- **Red de rutas vitales falsas** (`mirada-brasa-red-falsa`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: brasa etapa 3
  - Efecto y resolución: Proyectas polvo carmesí que oculta tu propia red de Verbe o fabrica una firma señuelo para confundir la percepción sensorial de un observador. Límites: Confunde una lectura concreta durante un minuto. No crea clones, no copia recuerdos y no impone una ilusión total sobre todos los sentidos.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM determina una firma falsa o un patrón de Verbe oculto. Un sensor o dōjutsu que supere la CD de tu técnica con Control reconoce la falsificación; el efecto no crea un cuerpo, una mente ni técnicas copiadas..
- **Luz que entrega la vida** (`mirada-brasa-luz-vital`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 1.5 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: brasa etapa 3; Hito DM: brasa-luz-compartida
  - Efecto y resolución: Transfieres parte de tu fuerza vital a una criatura al borde de la muerte y la estabilizas mediante el flujo que percibes con tu mirada. Límites: Cuesta 8 PG propios además del Verbe. Un solo paciente por uso; no convierte la transferencia de vida en una fuente de curación ilimitada.
  - Activity(s) dnd5e: heal; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Solo puede dirigirse a una criatura viva con 0 PG que aún conserve cuerpo y vida. El DM resuelve la recuperación y las secuelas; no devuelve a alguien muerto, no restaura órganos ausentes y no sustituye una resurrección..

### Rinha Clan's Kekkei Genkai — `rinha`

Linaje: `kg-rinha` · procedencia: videojuego

- **Reflejo espiritual** (`kg-rinha-reflejo`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 1.5 m; duración: 1440 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Kekkei Genkai del clan Rinha
  - Efecto y resolución: Absorbes una muestra de Verbe de una persona y reproduces su apariencia y recuerdos relevantes para la escena. Límites: El objetivo puede resistirse con CON. Solo registra un objetivo por uso. Copia apariencia y recuerdos que el DM determine accesibles; no copia nivel, atributos, habilidades, dotes, técnicas, equipo, permisos ni secretos no conocidos. El drenaje no genera Verbe ni permite superar la reserva máxima.
  - Activity(s) dnd5e: save, salvación con; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Rinnegan — `rinnegan`

Linaje: `orbe` · procedencia: manga/anime

- **Abrir el Ojo de las sendas del firmamento** (`mirada-orbe-abrir`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 1; Incluida al despertar
  - Efecto y resolución: Abres el ojo de las sendas del firmamento y reconoces flujos de energía visibles durante un minuto. Límites: No concede todas las técnicas del ojo: cada facultad exige su etapa, rango y aprendizaje. Abrir el ojo conserva el coste mínimo de apertura.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Mano de la atracción** (`mirada-orbe-atraer`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 1
  - Efecto y resolución: FUE: atraes hasta 9 m hacia un espacio libre a una criatura grande o menor, sin hacerla atravesar obstáculos. Límites: El movimiento no causa daño adicional por caída si el destino no era seguro; una criatura enorme exige elevar el grado con permiso del DM.
  - Activity(s) dnd5e: save, salvación str; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Círculo de repulsión** (`mirada-orbe-repeler`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 1
  - Efecto y resolución: FUE: una onda en 6 m causa daño contundente y empuja hasta 6 m a quienes fallen; éxito, mitad de daño y sin empuje. Límites: Una acción y una onda; no se activa simultáneamente como escudo perfecto contra todos los ataques. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 4d6 bludgeoning, salvación str, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Palmas del sendero hambriento** (`mirada-orbe-absorber`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: reaction; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2
  - Efecto y resolución: Preparas una guardia de absorción frente a una técnica de energía visible cuyo grado no supere el tuyo. Límites: El DM opone Control y reduce como máximo el daño de esa técnica; después puede transferir hasta 5 Verbe desde su creador si conserva energía positiva. No absorbe taijutsu físico, materia real o energía natural sin riesgo.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Cuerpo del sendero de guerra** (`mirada-orbe-asura`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2
  - Efecto y resolución: Manifestaciones mecánicas refuerzan un cuerpo: +1 a la CA y +1d6 a ataques cuerpo a cuerpo durante un minuto. Límites: Brazos adicionales no dan acciones, reacciones o ranuras de equipo nuevas.
  - Activity(s) dnd5e: utility; ActiveEffects: Cuerpo del sendero de guerra: system.attributes.ac.bonus=1, system.bonuses.mwak.damage=1d6[force].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Artillería del sendero de guerra** (`mirada-orbe-proyectiles`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 90 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2
  - Efecto y resolución: Proyectiles del cuerpo mecanizado cubren un radio de 6 m; DES reduce a la mitad el daño de fuerza. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d6 force, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Mano del sendero humano** (`mirada-orbe-humano`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 1.5 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2
  - Efecto y resolución: CAR: un contacto espiritual inflige daño psíquico y permite al DM revelar un recuerdo superficial si el objetivo falla. Límites: No extrae automáticamente un alma ni mata con independencia de los PG. La información es un recuerdo concreto, no la ficha o toda la vida del blanco. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 7d8 psychic, salvación cha, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Llamada de los ojos compartidos** (`mirada-orbe-animal`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2
  - Efecto y resolución: Una bestia con receptores de energía actúa como unidad de 40 PG, CA 15 y un ataque conjunto de 5d6. Límites: Una sola formación de invocaciones. Compartir visión requiere la técnica correspondiente; no se obtienen todas las especies y sus turnos a la vez.
  - Activity(s) dnd5e: utility; ActiveEffects: Llamada de los ojos compartidos.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Balanza del sendero infernal** (`mirada-orbe-naraka`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2
  - Efecto y resolución: Un juez espiritual interroga a un cautivo o restaura el recipiente artificial de un cuerpo vinculado. Límites: El DM fija una pregunta y una salvación o una reparación de recipiente. No fuerza verdad absoluta de cualquier personaje ni resucita una vida verdadera sin otro rito.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Receptores negros** (`mirada-orbe-receptores`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 1
  - Efecto y resolución: Una barra negra hiere y marca a un blanco para reconocer su firma; retirarla con una acción termina el vínculo. Límites: La marca no da control mental ni transmite un turno gratis. Responde a alcance, barreras y retirada física de la barra. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 5d6 piercing, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Seis recipientes del sendero** (`mirada-orbe-seis-cuerpos`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 2; Hito DM: seis-recipientes
  - Efecto y resolución: Controlas hasta seis recipientes preparados, con 90 PG compartidos y una acción ofensiva conjunta de 10d6 por turno. Límites: Todos los cuerpos usan una sola acción, reacción y reserva del controlador. Un cuerpo destruido pierde su función hasta repararse; no son seis personajes completos.
  - Activity(s) dnd5e: utility; ActiveEffects: Seis recipientes del sendero.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Núcleo de la luna cautiva** (`mirada-orbe-luna`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: action; alcance: 90 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 3
  - Efecto y resolución: FUE: un núcleo visible arrastra escombros de 18 m y puede dejar Apresadas a las criaturas que fallen. Límites: Repite FUE cada turno. El núcleo tiene CA 18 y 60 PG; destruirlo libera a los cautivos. No crea una luna permanente ni atrapa automáticamente entidades mayores.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Núcleo de la luna cautiva: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Retorno del sendero exterior** (`mirada-orbe-retorno`) — grado 11; aprender: 11 Trazos; uso base: 18 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 3; Hito DM: sacrificio-vital
  - Efecto y resolución: Un don excepcional devuelve auténticamente la vida a almas y cuerpos disponibles a costa de la vida o vitalidad extrema del oficiante. Límites: El DM autoriza cada lista de almas y su precio; no equivale a Llamada del barro impuro. La muerte del oficiante no la paga un clon ni se ignora con una curación normal.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Estatua del recipiente vacío** (`mirada-orbe-estatua`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 3; Hito DM: receptaculo-mayor
  - Efecto y resolución: Llamas a una estatua espiritual única vinculada a un receptáculo mayor de bestias. Límites: Requiere que la estatua exista y esté accesible por historia. No fabrica otra, no produce bestias y no concede todas sus almas al invocador.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Sombra del plano contiguo** (`mirada-orbe-limbo`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 3; Hito DM: limbo
  - Efecto y resolución: Una réplica paralela difícil de percibir actúa como una manifestación vinculada, con tu CA y 30 PG. Límites: Una acción conjunta con el original; no tiene reserva ni turnos adicionales. Estado de Quietud y ojos adecuados pueden detectarla; el DM aplica las defensas apropiadas.
  - Activity(s) dnd5e: utility; ActiveEffects: Sombra del plano contiguo.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Atadura ocular de las bestias** (`mirada-orbe-domar-bestia`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: action; alcance: 36 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: orbe etapa 3; Hito DM: seis-caminos
  - Efecto y resolución: SAB: intentas someter durante un asalto una manifestación de bestia visible. Límites: La bestia conserva resistencias legendarias y cooperación con su huésped. No cambia su dueño ni su vínculo permanentemente.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Atadura ocular de las bestias: charmed: repite salvación WIS.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Ryūzetsu's Kekkei Genkai — `ryuzetsu`

Linaje: `kg-ryuzetsu` · procedencia: película

- **Reencarnación del dragón de vida** (`kg-ryuzetsu-renacimiento`) — grado 11; aprender: 11 Trazos; uso base: 18 Verbe; activación: hour; alcance: 1.5 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Kekkei Genkai de Ryūzetsu; Hito DM: ryuzetsu-sacrificio
  - Efecto y resolución: Transfieres tu propia fuerza vital a una criatura muerta para devolverla a la vida y restaurar su cuerpo. Límites: El precio es la vida del usuario original y no puede pagarlo una réplica, un depósito, un aliado ni una reserva ajena. Requiere alma y cuerpo válidos y autorización del DM; no restaura a cualquiera ni revierte consecuencias de historia automáticamente.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..

### Sakon and Ukon's Kekkei Genkai — `sakonu`

Linaje: `gemela` · procedencia: manga/anime

- **Dos cuerpos en una piel** (`sangre-gemelo-fusion`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Gemelos de la misma carne
  - Efecto y resolución: Un gemelo compatible ya presente se integra en tu cuerpo y aporta resistencia al daño cortante. Límites: El gemelo deja de tener turno independiente; ambos conservan las heridas. No permite poseer y matar enemigos desde dentro sin una técnica y salvación aparte.
  - Activity(s) dnd5e: utility; ActiveEffects: Dos cuerpos en una piel: system.traits.dr.value=slashing.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Puños conectados del par** (`kg-sakon-punos-conectados`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 1.5 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Gemelos de la misma carne
  - Efecto y resolución: Mientras ambos comparten un cuerpo, Ukon manifiesta brazos desde las extremidades de Sakon y refuerza un único golpe coordinado. Límites: Requiere que ambos hermanos estén presentes y fusionados. No multiplica la economía de acciones.
  - Activity(s) dnd5e: attack, 6d10 bludgeoning; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Resuelve un solo ataque y una sola tirada de daño. Las extremidades adicionales no conceden ataques adicionales, agarrones gratuitos ni una acción separada para el gemelo..
- **Invasión celular del par** (`kg-sakon-invasion-celular`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 1.5 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Gemelos de la misma carne
  - Efecto y resolución: Te descompones a escala celular para introducirte en el cuerpo de un adversario y dificultar que controle sus propios movimientos. Límites: No causa muerte automática ni permite robar el cuerpo permanentemente. Requiere contacto, un cuerpo vivo y una tirada enfrentada/defensiva.
  - Activity(s) dnd5e: save, salvación con, 1 efecto(s); ActiveEffects: Invasión celular del par: restrained: repite salvación CON.
  - Resolución de DM/manual: El objetivo supera CON para impedir la entrada. Si falla, queda Apresado durante un asalto. El daño que sufra el huésped también amenaza al invasor; el DM permite una salida si el anfitrión se hiere voluntariamente. No se aplica desintegración celular letal en una sola activación..

### Scorch Release · Shakuton — `shakuton`

Linaje: `calorseco` · procedencia: manga/anime

- **Esferas del calor seco** (`sangre-calor-esferas`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Calor seco
  - Efecto y resolución: CON: tres esferas de calor extremo atraviesan una zona de 6 m y queman la humedad de los blancos. Límites: No deshidrata hasta la muerte automática ni elimina con una acción toda el agua de un organismo. Comparte el uso limitado con Gran explosión de calor seco. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 8d6 fire, salvación con, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Gran explosión de calor seco** (`kg-shakuton-oleada`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Calor seco
  - Efecto y resolución: Reúnes las esferas de calor en una sola masa ardiente que estalla sobre el terreno y amplía la zona abrasada. Límites: La explosión no evapora automáticamente el agua de todos los blancos ni mata por deshidratación instantánea. Comparte uso con la formación de esferas; no se encadena varias veces en el mismo descanso largo. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 9d6 fire, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Necesita que las esferas de calor estén creadas. El DM marca una zona de 9 m y resuelve el daño de fuego. El agua puede disipar o reducir el calor, como se muestra en la obra..

### Senrigan — `senrigan`

Linaje: `kg-senrigan` · procedencia: manga Boruto

- **Abrir el Senrigan** (`kg-senrigan-abrir`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: senrigan etapa 1; Incluida al despertar
  - Efecto y resolución: Despiertas el Senrigan durante un minuto y preparas la percepción remota de escenas. Límites: La apertura no revela escenas por sí sola. La observación presente y la lectura del pasado se aprenden como facultades independientes.
  - Activity(s) dnd5e: utility; ActiveEffects: Abrir el Senrigan.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Vigilia a distancia** (`kg-senrigan-presente`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: senrigan etapa 1
  - Efecto y resolución: Observas durante un minuto un lugar o suceso presente de la escena activa, siempre que tengas una referencia válida de ese lugar. No permite mirar otras escenas ni acontecimientos pasados. Límites: Solo permite observar la escena activa: no otras escenas ni el pasado (esa facultad es independiente). No permite actuar, hablar ni atacar. Barreras, cobertura u ocultación especial pueden impedir la visión.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM confirma que el punto observado pertenece a la escena activa y describe únicamente aquello que el personaje podría percibir desde allí. La visión no concede interacción, habla, ataques ni escucha sonidos que no lleguen realmente al punto observado..
- **Memoria de lo ocurrido** (`kg-senrigan-pasado`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: minute; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: senrigan etapa 2; Hito DM: senrigan-vision-pasada
  - Efecto y resolución: Observas un suceso pasado relacionado con un lugar o una persona cuya firma conozcas. Límites: La visión no altera el pasado y puede ser incompleta; el DM decide qué recuerdos o escenas son legibles.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..

### Sharingan — `sharingan`

Linaje: `aster` · procedencia: manga/anime

- **Abrir el Ojo que registra** (`mirada-aster-abrir`) — grado 0; aprender: 0 Trazos; uso base: 0 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 1; Requisito histórico: Ojo que registra, etapa 1; Incluida al despertar
  - Efecto y resolución: Abre el ojo con lo que da su etapa. Mantenerlo abierto cuesta 1 Verbe por minuto. Pide: Ojo que registra, etapa 1.
  - Activity(s) dnd5e: utility; ActiveEffects: Abrir el Ojo que registra.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Copiar** (`mirada-aster-copiar`) — grado 3; aprender: 0 Trazos; uso base: 5 Verbe; activación: reaction; alcance: 18 m; duración: spec; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Requisito histórico: Ojo que registra abierto, etapa 3; Incluida al despertar
  - Efecto y resolución: Cuando ves usar una técnica de un grado que puedas usar, la registras: hasta tu próximo Descanso Largo la usas una vez pagando su Verbe, aunque no tengas su rama ni su naturaleza. No copia las de linaje. Pide: Ojo que registra abierto, etapa 3.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Luna de la pesadilla** (`mirada-aster-luna`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 18 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: SAB: el contacto ocular encierra a una víctima en una pesadilla subjetivamente extensa; queda Incapacitada durante un asalto real. Límites: El tiempo subjetivo no concede horas de acciones ni años de entrenamiento. No afecta a quien no vea el ojo y la víctima salva antes de sufrir el efecto.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Luna de la pesadilla: incapacitated: repite salvación WIS.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Llama negra del foco** (`mirada-aster-llama-negra`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: DES: una llama negra surge sobre un blanco visible y causa una descarga de fuego; no usa un proyectil físico. Límites: No ignora inmunidad al fuego ni prende a todos los blancos de la escena. Quitar la capa afectada o sellar el fuego es posible; daño posterior requiere una aplicación pagada nueva. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d10 fire, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Forma de la llama negra** (`mirada-aster-forma-llama`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: Moldeas una llama negra ya creada en una guardia de espinas; +2 a la CA durante un minuto. Límites: Requiere una llama negra existente. La guardia no causa además daño ilimitado a quienes te ataquen ni concede inmunidad a su fuego.
  - Activity(s) dnd5e: utility; ActiveEffects: Forma de la llama negra: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Voluntad que no se reconoce** (`mirada-aster-voluntad`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4; Hito DM: voluntad-sutil
  - Efecto y resolución: SAB: una sugestión excepcional inclina durante un minuto una decisión concreta del objetivo sin convertirlo en un títere absoluto. Límites: La orden debe describirse antes de salvar; nunca fuerza suicidio o una alteración de personalidad permanente. Repite SAB al final de cada turno y ante una contradicción grave.
  - Activity(s) dnd5e: save, salvación wis, 1 efecto(s); ActiveEffects: Voluntad que no se reconoce: charmed: repite salvación WIS.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **El desenlace que se niega** (`mirada-aster-izanagi`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4; Hito DM: sacrificio-ocular
  - Efecto y resolución: Sacrificas un ojo para que el DM permita cambiar un desenlace recién ocurrido dentro de los límites pactados antes de activar la técnica. Límites: No rebobina el mundo, no resucita al grupo y no se activa después de haber perdido toda posibilidad de actuar. La pérdida del ojo es permanente salvo una historia nueva expresamente aprobada.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **El bucle de la elección** (`mirada-aster-izanami`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4; Hito DM: sacrificio-ocular
  - Efecto y resolución: Tras registrar dos secuencias sensoriales del adversario, sacrificas un ojo para intentar encerrarlo en un ciclo de percepción con una condición concreta de salida. Límites: Requiere preparación real, salvación y salida acordadas con el DM. El botón no impone encarcelamiento eterno ni elimina la voluntad de un personaje.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Costillas del guardián** (`mirada-aster-costillas`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: Un esqueleto de energía te envuelve y proporciona +2 a la CA mientras mantengas Concentración. Límites: no se acumula con otra transformación de su grupo.
  - Activity(s) dnd5e: utility; ActiveEffects: Costillas del guardián: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guardián humanoide** (`mirada-aster-guerrero`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: El avatar desarrolla brazos y refuerza tus golpes: +2 a la CA y +1d6 de fuerza a ataques cuerpo a cuerpo. Límites: El avatar comparte tus acciones y PG. Su alcance adicional, hasta 6 m, se mide en mesa; no añade un turno independiente.
  - Activity(s) dnd5e: utility; ActiveEffects: Guardián humanoide: system.attributes.ac.bonus=2, system.bonuses.mwak.damage=1d6[force].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guardián acorazado** (`mirada-aster-armadura`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: La armadura del avatar concede +3 a la CA y resistencia al daño contundente durante un minuto. Límites: no se acumula con otra transformación de su grupo.
  - Activity(s) dnd5e: utility; ActiveEffects: Guardián acorazado: system.attributes.ac.bonus=3, system.traits.dr.value=bludgeoning.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guardián perfecto** (`mirada-aster-perfecto`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 5; Hito DM: avatar-perfecto
  - Efecto y resolución: Un avatar completo te sostiene en vuelo 18 m y aporta +3 a la CA y +2d6 a impactos cuerpo a cuerpo. Límites: Tamaño y alcance del avatar se representan en mesa. Comparte tus PG, acción, reacción y concentración; no es una criatura invulnerable separada.
  - Activity(s) dnd5e: utility; ActiveEffects: Guardián perfecto: system.attributes.movement.fly=18, system.attributes.ac.bonus=3, system.bonuses.mwak.damage=2d6[force].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Joyas del guardián** (`mirada-aster-magatama`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 45 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: El avatar arroja una cadena de proyectiles de energía que estalla en 6 m; DES mitad. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d6 force, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Arco del guardián** (`mirada-aster-arco`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 90 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 4
  - Efecto y resolución: Disparas una única flecha de energía desde el avatar hacia un objetivo visible a 90 m. Ablanda: si impacta, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 7d10 force, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Flecha del cielo de Arvem** (`mirada-aster-indra`) — grado 11; aprender: 11 Trazos; uso base: 18 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: aster etapa 5; Hito DM: chakra-nueve-bestias
  - Efecto y resolución: El avatar potenciado descarga una flecha de rayo sobre una franja de 150 m; DES reduce a la mitad. Límites: La energía de varias bestias es un requisito de historia, no reservas gratuitas acumuladas por invocar clones. Afecta a todo lo que cruce la franja, incluidos aliados. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 13d6 lightning, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Shikotsumyaku — `shikotsumyaku`

Linaje: `kg-kaguya` · procedencia: manga/anime

- **Lluvia de astillas óseas** (`kg-kaguya-astillas`) — grado 2; aprender: 2 Trazos; uso base: 3 Verbe; activación: action; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Shikotsumyaku
  - Efecto y resolución: Extraes y disparas astillas de tu esqueleto contra un objetivo visible a 18 m. Límites: La extracción no daña al usuario ni fabrica huesos externos permanentes. La técnica no concede ataques adicionales. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 2d10 piercing, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Danza del sauce óseo** (`sangre-varro-sauce`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 1.5 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hueso vivo / Shikotsumyaku
  - Efecto y resolución: Huesos surgidos de articulaciones trazan una danza perforante contra un enemigo al alcance.
  - Activity(s) dnd5e: attack, 6d10 piercing; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Danza de la camelia** (`sangre-varro-camelia`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hueso vivo / Shikotsumyaku
  - Efecto y resolución: Extraes una espada de hueso que refuerza tus ataques cuerpo a cuerpo con 1d4 perforante. Límites: El arma vuelve al cuerpo al terminar. No crea equipo vendible ni permite producir hueso ilimitado para construir.
  - Activity(s) dnd5e: utility; ActiveEffects: Danza de la camelia: system.bonuses.mwak.damage=1d4[piercing].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Danza del alerce** (`sangre-varro-alerce`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hueso vivo / Shikotsumyaku
  - Efecto y resolución: Espinas óseas cubren tu torso y proporcionan +2 a la CA durante un minuto. Límites: Las espinas no causan daño automático cada vez que te atacan; usa una técnica ofensiva para golpearlas contra alguien.
  - Activity(s) dnd5e: utility; ActiveEffects: Danza del alerce: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Danza de la clemátide** (`sangre-varro-clematide`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 9 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hueso vivo / Shikotsumyaku
  - Efecto y resolución: FUE: una cadena de hueso envuelve a un blanco a 9 m y lo deja Apresado. Límites: Repite FUE cada turno. Usar la lanza perforante después exige otra acción y su técnica; la captura no incluye daño gratis.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Danza de la clemátide: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Bosque de huesos** (`sangre-varro-bosque`) — grado 5; aprender: 6 Trazos; uso base: 7 Verbe; activación: action; alcance: self; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Hueso vivo / Hueso vivo / Shikotsumyaku; Naturaleza: sangre:varro; Requisito histórico: Hueso vivo
  - Efecto y resolución: DES, mitad: 6d6 perforante. Púas de hueso salen del suelo; el área queda como terreno difícil 1 minuto. Sube: +1d6. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 6d6 piercing, salvación dex, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..

### Steel Release · Kōton — `koton`

Linaje: `kg-koton` · procedencia: película/novela/videojuego

- **Coraza de acero** (`kg-koton-coraza`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Acero (Kōton); Hito DM: implante-quimera
  - Efecto y resolución: Endureces la superficie de tu cuerpo con acero; obtienes +2 a la CA mientras mantengas Concentración. Límites: No vuelve intangible ni inmune al usuario; vulnerabilidades y salvaciones normales siguen vigentes.
  - Activity(s) dnd5e: utility; ActiveEffects: Coraza de acero: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Proyectil de acero** (`kg-koton-proyectil`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Acero (Kōton); Hito DM: implante-quimera; Combinación: Hierro (tierra + rayo)
  - Efecto y resolución: Modelas una punta de acero y la lanzas contra una criatura visible a 36 m. Límites: Una pieza de acero por uso; no crea munición o equipo permanente. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 4d10 piercing, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Escudo de acero** (`kg-koton-muro`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: reaction; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Acero (Kōton); Hito DM: implante-quimera
  - Efecto y resolución: Un escudo de acero refuerza tu guardia hasta el comienzo de tu siguiente turno. Límites: Una reacción para un ataque concreto; no se acumula con otras guardias.
  - Activity(s) dnd5e: utility; ActiveEffects: Escudo de acero: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Storm Release · Ranton — `ranton`

Linaje: `kg-ranton` · procedencia: manga/anime · naturaleza fuente: agua + rayo

- **Circo de rayos** (`kg-ranton-circus`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Tormenta (Ranton); Combinación: Tormenta (agua + rayo)
  - Efecto y resolución: Curvas rayos de luz y electricidad alrededor de obstáculos abiertos para alcanzar hasta dos blancos visibles. Límites: No dobla esquinas cerradas ni atraviesa paredes. Una tirada por blanco; no busca objetivos invisibles. Ablanda: si impacta, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 2d10 lightning, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Láser de tormenta** (`kg-ranton-laser`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 45 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Tormenta (Ranton); Combinación: Tormenta (agua + rayo)
  - Efecto y resolución: Concentras un rayo eléctrico de alta presión contra un objetivo visible a 45 m. Límites: Un único objetivo y una línea de visión; no atraviesa cobertura total. Ablanda: si impacta, deja Grieta (−2 a todas sus salvaciones durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 6d10 lightning, 1 efecto(s); ActiveEffects: Grieta: ecosGrieta: system.bonuses.abilities.save=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Red de luz tormentosa** (`kg-ranton-red`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Tormenta (Ranton); Combinación: Tormenta (agua + rayo)
  - Efecto y resolución: Una red de descargas ocupa una esfera de 6 m a 36 m; DES reduce a la mitad el daño eléctrico. Límites: Afecta también a aliados expuestos. El efecto no sigue a los objetivos fuera del área. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 8d6 lightning, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Swift Release · Jinton (迅遁) — `swift`

Linaje: `kg-swift` · procedencia: película

- **Impulso de velocidad** (`kg-hayaton-impulso`) — grado 2; aprender: 2 Trazos; uso base: 3 Verbe; activación: bonus; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Velocidad (Swift Release); Hito DM: implante-quimera
  - Efecto y resolución: Aceleras tu cuerpo con una ráfaga de movimiento; tu velocidad aumenta 6 m durante un asalto. Límites: No concede acciones, ataques ni turnos adicionales.
  - Activity(s) dnd5e: utility; ActiveEffects: Impulso de velocidad: system.attributes.movement.walk=6.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Golpe relámpago** (`kg-hayaton-impacto`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 9 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Velocidad (Swift Release); Hito DM: implante-quimera
  - Efecto y resolución: Atraviesas una distancia abierta y golpeas con velocidad explosiva; el ataque causa daño contundente. Límites: No atraviesa muros ni sustituye movimiento libre; se resuelve como un único ataque. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 4d10 bludgeoning, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: La Activity resuelve el ataque; el DM confirma una trayectoria libre y adjudica el desplazamiento de hasta 9 m antes del impacto. No teletransporta ni atraviesa criaturas o muros..

### Tenseigan — `tensigan`

Linaje: `ikkra` · procedencia: película/anime · etapa ocular heredada

- **Orbes de la búsqueda** (`kg-tensigan-orbe`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: ikkra etapa 4; Hito DM: tensigan-despertar
  - Efecto y resolución: Un conjunto de orbes de energía te rodea y puede protegerte mientras mantengas la concentración. Límites: Los orbes no añaden ataques ni reacciones automáticas; su uso ofensivo se resuelve mediante técnicas aprendidas.
  - Activity(s) dnd5e: utility; ActiveEffects: Orbes de la búsqueda: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Manto de Verbe celestial** (`kg-tensigan-capa`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Ojo: ikkra etapa 4; Hito DM: tensigan-despertar
  - Efecto y resolución: Una forma avanzada de Verbe envuelve tu cuerpo y te permite volar a 18 m mientras dure el Despertar. Límites: El vuelo termina al finalizar el efecto o perder Concentración. No concede otras técnicas ni una resurrección automática.
  - Activity(s) dnd5e: utility; ActiveEffects: Manto de Verbe celestial: system.attributes.movement.fly=18.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Typhoon Release — `taifuton`

Linaje: `kg-taifuton` · procedencia: anime

- **Vórtice de tifón** (`kg-taifuton-vortice`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Tifón (Typhoon Release); Naturaleza: viento
  - Efecto y resolución: Un torbellino encierra a una criatura a 18 m; salvación de FUE o queda Derribada y es empujada 3 m. Límites: No absorbe proyectiles ni desplaza criaturas enormes. El DM verifica si hay espacio libre para el empuje.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Vórtice de tifón: prone: repite salvación STR.
  - Resolución de DM/manual: La Activity resuelve la salvación y aplica Derribado; el DM desplaza manualmente al objetivo 3 m si falla, verificando espacios libres, tamaño y obstáculos..
- **Tormenta envolvente** (`kg-taifuton-tormenta`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Tifón (Typhoon Release); Naturaleza: viento
  - Efecto y resolución: Una columna de viento ocupa un radio de 6 m; FUE reduce a la mitad el daño contundente. Límites: La técnica afecta a todos en el área y no crea control climático permanente. Ablanda: si falla la salvación, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: save, 8d6 bludgeoning, salvación str, 1 efecto(s); ActiveEffects: Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Wood Release · Mokuton — `mokuton`

Linaje: `senju` · procedencia: manga/anime · naturaleza fuente: agua + tierra

- **Semilla del primer bosque** (`sangre-senju-semilla`) — grado 0; aprender: 1 Trazos; uso base: 0 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Haces brotar una planta leñosa pequeña desde tierra, una grieta o una superficie natural que toques. Puedes darle una forma sencilla —marca, vara, brote o cuña— y hacer que crezca hasta 30 cm. No crea madera comerciable, no daña criaturas y no atraviesa piedra trabajada. Límites: Creación menor y no ofensiva; el brote es materia ordinaria, frágil y no crece dentro de una criatura u objeto cerrado.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Muro de corteza fugaz** (`sangre-senju-muro-corteza`) — grado 1; aprender: 1 Trazos; uso base: 2 Verbe; activación: reaction; alcance: self; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Cuando un ataque que ves vaya a golpearte, haces surgir una placa de corteza delante de tu cuerpo. Obtienes +2 a la CA contra ese ataque hasta que se resuelva; no protege contra áreas ni salvaciones. Límites: Una reacción para un ataque concreto. No se acumula con otra defensa de reacción y termina al resolverse el ataque.
  - Activity(s) dnd5e: utility; ActiveEffects: Muro de corteza fugaz: system.attributes.ac.bonus=2.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Raíces de presa** (`sangre-senju-raices-presa`) — grado 2; aprender: 2 Trazos; uso base: 3 Verbe; activación: action; alcance: 9 m; duración: 1 round; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Raíces cortas brotan bajo una criatura que ves a 9 m. El objetivo salva FUE o queda Apresado durante un asalto. Límites: Una criatura; repite FUE al final de su turno. Cortar las raíces o romper el efecto libera al objetivo. No afecta a criaturas sin cuerpo.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Raíces de presa: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Lianas del guardabosque** (`sangre-senju-lianas`) — grado 4; aprender: 4 Trazos; uso base: 6 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Un conjunto de lianas invade una esfera de 3 m cuyo centro esté a 18 m. Las criaturas que fallen su salvación de DES quedan Apresadas mientras mantengas la Concentración, hasta un minuto. Límites: La vegetación ocupa el terreno y afecta también a aliados. Cada criatura repite DES al final de su turno; fuego intenso o cortar las lianas puede abrir una salida.
  - Activity(s) dnd5e: save, salvación dex, 1 efecto(s); ActiveEffects: Lianas del guardabosque: restrained: repite salvación DEX.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Bosque profundo de contención** (`sangre-senju-bosque-profundo`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: action; alcance: 45 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Levantas un bosque de raíces y troncos en una esfera de 12 m cuyo centro esté a 45 m. Las criaturas que fallen una salvación de FUE quedan Apresadas mientras mantengas la Concentración, hasta un minuto. Límites: Una utilización por Descanso Largo. No crea un bosque permanente ni destruye construcciones automáticamente; afecta a todas las criaturas expuestas, incluidos aliados.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Bosque profundo de contención: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Estacas** (`madera-estacas`) — grado 3; aprender: 4 Trazos; uso base: 5 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: 4 ataques: 2d6 perforante cada uno. Cuatro estacas de madera, un ataque por cada una. Sube: una estaca más. Ablanda: si impacta, deja Brecha (−2 a la CA durante 1 minuto; hasta 3 se acumulan).
  - Activity(s) dnd5e: attack, 2d6 piercing, 2 efecto(s); ActiveEffects: Estacas: embarrado \| Brecha: ecosBrecha: system.attributes.ac.bonus=-2.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Casa de madera** (`madera-casa`) — grado 3; aprender: 4 Trazos; uso base: 5 Verbe; activación: minute; alcance: 9 m; duración: 8 hour; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Crece una casa de madera para seis, seca y caliente, con una puerta que solo abren tú y quien digas.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Raíces que enlazan** (`sello-madera-raices`) — grado 3; aprender: 3 Trazos; uso base: 5 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: FUE: raíces de madera sujetan a un blanco al alcance y lo dejan Apresado. Límites: El objetivo repite la salvación al final de cada turno; el éxito termina el efecto. No impone conductas suicidas.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Raíces que enlazan: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Muro de troncos** (`madera-muro`) — grado 4; aprender: 5 Trazos; uso base: 6 Verbe; activación: action; alcance: 36 m; duración: 10 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Un muro de troncos de hasta 18 m de largo y 3 m de alto (CA 15, 40 PG por cada 3 m). Si sostienes los 10 minutos, queda para siempre.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida..
- **Casa de los cuatro pilares** (`sello-madera-prision`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: DES: una prisión de madera crece alrededor de una criatura y la deja Apresada. Límites: Repite FUE cada turno o rompe una pared de CA 15 y 30 PG; no es una prisión irrompible ni permanente.
  - Activity(s) dnd5e: save, salvación dex, 1 efecto(s); ActiveEffects: Casa de los cuatro pilares: restrained: repite salvación DEX.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Cuerpo de madera duplicada** (`forma-clon-madera`) — grado 5; aprender: 5 Trazos; uso base: 7 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Una copia de madera de 15 PG y CA 14 explora y mantiene una firma reconocible para su creador. Límites: Pide la combinación Madera. Comparte una acción ofensiva y energía realmente repartida; reunirse no cura al original ni duplica sus recuerdos como Trazos.
  - Activity(s) dnd5e: utility; ActiveEffects: Cuerpo de madera duplicada.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Dragón que sujeta el flujo** (`sello-madera-dragon`) — grado 6; aprender: 6 Trazos; uso base: 9 Verbe; activación: action; alcance: 36 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: FUE: un dragón de madera enlaza a una criatura y la deja Apresada, dificultando su desplazamiento. Límites: Repite FUE cada turno. El dragón tiene 40 PG; cualquier absorción posterior se limita a 3 Verbe existentes y la resuelve el DM.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Dragón que sujeta el flujo: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Bosque que despierta** (`sello-madera-bosque`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: hour; alcance: 18 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Savia en las venas / Senju; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Generas un bosque de campaña en una zona preparada que crea caminos difíciles, raíces y refugios temporales. Límites: El DM autoriza extensión y tiempo de persistencia. No destruye poblados, fabrica madera vendible ilimitada ni crea un ecosistema completo mediante una acción.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Quietud del bosque antiguo** (`quietud-modo-bosque`) — grado 7; aprender: 7 Trazos; uso base: 10 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Savia en las venas / Senju
  - Efecto y resolución: Tu equilibrio con la vegetación refuerza el cuerpo: +2 a la CA y resistencia al daño contundente mientras sostengas el estado. Límites: no se acumula con otra transformación de su grupo.
  - Activity(s) dnd5e: utility; ActiveEffects: Quietud del bosque antiguo: system.attributes.ac.bonus=2, system.traits.dr.value=bludgeoning.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Bosque de las flores dormidas** (`sello-madera-flores`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 45 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Savia en las venas / Senju; Combinación: Madera (agua + tierra)
  - Efecto y resolución: CON: polen dentro de un bosque preparado de 12 m deja Inconscientes a los que fallen mientras dure. Límites: Repite CON cada turno y el daño despierta. El viento dispersa polen; necesita vegetación presente y afecta a aliados expuestos.
  - Activity(s) dnd5e: save, salvación con, 1 efecto(s); ActiveEffects: Bosque de las flores dormidas: unconscious: repite salvación CON.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Guerrero de madera** (`hilo-madera-coloso`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas; Combinación: Madera (agua + tierra)
  - Efecto y resolución: Un coloso de madera de 60 PG y CA 17 actúa como unidad de 7d6 contundente por turno bajo tus órdenes. Límites: Comparte una única acción ofensiva y reacción de formación. No lleva un jugador completo encima con acciones extra ni regenera toda su vida al adoptar otra forma. Herramienta: Hilo de Verbe (rollo de 15 m). Con el rollo, llega 3 m más lejos y la CD para soltarse sube 1. Sin él funciona igual, con hilo de tu propio Verbe.
  - Activity(s) dnd5e: utility; ActiveEffects: Guerrero de madera.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..
- **Puertas que sujetan al coloso** (`quietud-puertas-dios`) — grado 8; aprender: 8 Trazos; uso base: 11 Verbe; activación: action; alcance: 90 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Senju / Savia en las venas
  - Efecto y resolución: FUE: tres enormes puertas rituales caen sobre una criatura de hasta tamaño Gargantuesco y la dejan Apresada si falla. Límites: Cada puerta no da una salvación ni daño separado. La víctima repite FUE al final de su turno; no funciona contra forma gaseosa o incorpórea.
  - Activity(s) dnd5e: save, salvación str, 1 efecto(s); ActiveEffects: Puertas que sujetan al coloso: restrained: repite salvación STR.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Monumento de mil brazos** (`quietud-mil-brazos`) — grado 10; aprender: 10 Trazos; uso base: 15 Verbe; activación: bonus; alcance: self; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Savia en las venas / Senju
  - Efecto y resolución: Modelas una figura colosal de madera como avatar de combate; tu espacio se trata como Gargantuesco y tus ataques cuerpo a cuerpo suman 2d6. Límites: El DM representa tamaño y alcance 9 m. No crea mil acciones, mil criaturas o cobertura invulnerable; comparte tus PG y concentración.
  - Activity(s) dnd5e: utility; ActiveEffects: Monumento de mil brazos: system.bonuses.mwak.damage=2d6[bludgeoning].
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..
- **Corona de los mil golpes** (`quietud-brazos-corona`) — grado 11; aprender: 11 Trazos; uso base: 18 Verbe; activación: action; alcance: 90 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Savia en las venas / Senju
  - Efecto y resolución: El monumento de brazos libera una sola descarga sobre una esfera de 18 m; DES reduce el daño a la mitad. Límites: Requiere el avatar de Mil brazos activo y usa tu acción; no añade un turno del avatar. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 13d6 bludgeoning, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

### Yanaru's Kekkei Genkai — `yanaru`

Linaje: `kg-yanaru` · procedencia: novela

- **Enlace mental de los clones** (`kg-yanaru-enlace`) — grado 2; aprender: 2 Trazos; uso base: 3 Verbe; activación: action; alcance: 18 m; duración: 1 minute; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Sangre: Kekkei Genkai de Yanaru
  - Efecto y resolución: Intercambias información mentalmente con tus propios clones de sombra: recibes la información que ellos reúnen y les transmites la tuya. Límites: Solo conecta clones creados por ti. No lee la mente de terceros, no permite coordinar clones ajenos y no concede acciones adicionales ni información que el original o sus clones no hayan obtenido.
  - Activity(s) dnd5e: utility; ActiveEffects: Sin ActiveEffects.
  - Resolución de DM/manual: El DM resuelve desplazamientos, información, cuerpos o preparativos; la tarjeta no crea tokens ni cambia el escenario automáticamente..

### Dust Release · Jinton (塵遁) — `jinton`

Linaje: `—` · procedencia: manga/anime · naturaleza fuente: tierra + viento + fuego

- **Prisma del polvo** (`kg-tota-jinton-prisma`) — grado 9; aprender: 9 Trazos; uso base: 13 Verbe; activación: action; alcance: 36 m; duración: inst; usos: sin límite nativo declarado.
  - Acceso/desbloqueo: Tradición: jinton; Hito DM: jinton-maestro; Naturalezas: tierra + viento + fuego
  - Efecto y resolución: Compones Tierra, Viento y Fuego en un prisma de polvo que descompone una pequeña zona al impactar. Límites: Una única descarga de alto coste, 3 m de cubo y salvación de Destreza. No mata automáticamente, no desintegra objetos o criaturas sin resolver daño y salvación, no atraviesa barreras cerradas y no ignora inmunidades. El alcance y el volumen los controla el DM. Ablanda: si falla la salvación, deja Quebrado (hasta el final de su próximo turno no cuenta su defensa y el daño ignora sus resistencias).
  - Activity(s) dnd5e: save, 10d6 force, salvación dex, 1 efecto(s); ActiveEffects: Quebrado: ecosQuebrado.
  - Resolución de DM/manual: Ataque/salvación y dados nativos; confirma los estados en los objetivos. Repeticiones de salvación, empujes y condiciones del terreno se resuelven con el DM..

## Facultades Mōra relacionadas (fuera del cómputo Genkai)

| ID | Facultad | Tratamiento |
|---|---|---|
| `all-killing-ash-bones` | All-Killing Ash Bones | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `amenominaka` | Amenominaka | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `divine-deep-forest-emergence` | Divine Deep Forest Emergence | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `eighty-gods-vacuum-attack` | Eighty Gods Vacuum Attack | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `expansive-truthseeker-orb` | Expansive Truthseeker Orb | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `infinite-tsukuyomi` | Infinite Tsukuyomi | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `rabbit-hair-needle` | Rabbit Hair Needle | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `rinne-sharingan` | Rinne Sharingan | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |
| `yomotsu-hirasaka` | Yomotsu Hirasaka | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |


## Pendiente de prueba en partida real

Las Activities, ActiveEffects y metadatos se verifican en CI. La mesa debe comprobar expresamente: tirada desde la ficha en Foundry 13/14 con dnd5e 5.2.5/6.0.6; cálculo de coste efectivo y devolución al cancelar; cobertura/objetivos/plantillas; repetición de salvaciones; duración/concentración/limpieza de efectos; recuperación de usos; y las adjudicaciones manuales descritas en cada técnica. No se afirma que estos casos hayan sido jugados en una partida real.
