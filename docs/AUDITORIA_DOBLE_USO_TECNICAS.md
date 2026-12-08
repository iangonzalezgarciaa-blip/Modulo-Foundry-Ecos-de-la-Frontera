# Auditoría del doble uso de las técnicas

## Objetivo y método

Criterio de diseño: una técnica debe ofrecer una decisión valiosa en un encuentro hostil y también fuera de él. «Uso en combate» no significa que todas deban causar daño ni activarse como reacción dentro de un turno: también cuenta preparar una posición, reconocer una amenaza, asegurar una retirada, evacuar heridos, entregar suministros, comunicar órdenes o mantener una línea de vigilancia.

Una aplicación táctica no debe inventar una bonificación numérica. Puede ser una aplicación contextual de un efecto ya escrito, con sus mismas acciones, duración, componentes, coste y límites. No se convierte automáticamente en ventaja, daño, CA, movimiento adicional ni éxito de una prueba.

## Línea de base del catálogo 3.89.0

El inventario actual tiene **953 técnicas** en 13 ramas. La cobertura estática clasifica **409** como actividad de utilidad sin ActiveEffects declarados. Esa cifra es un filtro para leerlas, no una lista de 409 defectos: contiene teletransporte, ocultación, control del campo, defensas, exploración, invocaciones, curación y otras técnicas cuyo efecto se resuelve por actividad o en mesa.

De esas 409, **82** tienen identificador `vida-` y proceden de `tools/nimerios/vida.mjs`. Son las candidatas más claras para comprobar que una sesión centrada en encuentros hostiles no las convierta en elecciones inútiles. Este documento revisa esas 82 de forma individual y alimenta sus tarjetas con un uso cotidiano explícito. La aplicación táctica se muestra junto a la descripción mediante la etiqueta `[APLICACIÓN TÁCTICA]`; el uso cotidiano aparece separado bajo «Fuera de combate». No se cambian cifras, costes, duraciones ni requisitos. La tabla es la fuente de ambos campos: al editarla se regenera el catálogo con `npm run catalog:expand`.

| Rama | Candidatas utilidad sin efectos | Técnicas `vida-` |
|---|---:|---:|
| Forma | 47 | 0 |
| Velo | 25 | 4 |
| Cuerpo | 25 | 2 |
| Mirada | 31 | 4 |
| Sello | 43 | 2 |
| Pacto | 33 | 4 |
| Pulso | 31 | 12 |
| Hilo | 17 | 4 |
| Quietud | 29 | 12 |
| Rastro | 46 | 14 |
| Sangre | 32 | 0 |
| Umbral | 30 | 16 |
| Vasija | 20 | 8 |
| **Total** | **409** | **82** |

---

## Revisión individual de las 82 técnicas de vida

### Umbral · 16

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Bolsillo mensajero | Preubicar una llave, una carta o un componente en un recipiente abierto del punto de reunión antes de una operación; facilita la logística de una entrada o retirada | Tras un minuto mueve un objeto suelto de hasta 1 kg entre manos y recipiente visible; no atraviesa paredes, cierres, criaturas ni equipo llevado |
| Maleta ordenada | En una misión larga permite saber dónde está el botiquín, la cuerda o el mapa guardado en tu propio recipiente cuando el grupo se detiene bajo presión | Recuerda la posición de hasta veinte objetos durante diez minutos; encontrarlos conserva la interacción normal y no reduce peso o volumen |
| Puente de bultos | Facilita la evacuación de equipo, munición, suministros o una camilla sobre suelo firme después de abrir una ruta | Hace que una carga de hasta 50 kg pueda arrastrarse como si tuviera ruedas; no levanta criaturas ni salva precipicios, y exige mano y acción por turno |
| Regreso de la herramienta | Recupera una herramienta propia que cayó fuera de alcance durante una reparación de campo o una evacuación | Solo herramienta propia, desatendida, visible y de hasta 2 kg por camino libre; no desarma, ataca ni activa mecanismos |
| Baliza del campamento | Marca un punto de reunión o una referencia de retirada conocida para que el grupo pueda reagruparse si se dispersa | Indica dirección aproximada dentro de 1 km durante ocho horas y en el mismo plano; no da distancia exacta, amenazas ni ruta transitable |
| Sillón del rescate | Reposiciona hasta 3 m a un aliado voluntario y consciente hacia una posición de cobertura o extracción si hay paso libre | No teletransporta, no atraviesa paredes ni agarres, no saca de una presa y no evita ataques de oportunidad por sí solo |
| Mesa desplegada | Puede desplegar un mueble articulado que ya se posea para convertirlo en obstáculo físico o posible cobertura improvisada si su forma y colocación lo permiten | Solo pliega/despliega el mueble propio de hasta 20 kg; el DM determina si la pieza ofrece cobertura real. No concede CA por sí sola, no repara ni crea piezas |
| Senda del porteador | Ayuda a evacuar a un herido o mover una carga por un tramo ya explorado sin deteriorarla | Señala apoyos seguros en una ruta de hasta 100 m; un portador obtiene ventaja en la prueba de Supervivencia para mover la carga sin dañarla. No aumenta capacidad de carga |
| Paso del tendido | Permite preparar una cuerda de rescate, una línea de ascenso o un paso asegurado antes de mover al grupo | Guía el extremo de una cuerda propia por una ruta visible de hasta 6 m hacia un apoyo; el nudo sigue siendo normal y no se ancla al aire |
| Ventana del reparto | Mueve un paquete propio a una superficie visible cercana al médico, explorador o punto de suministro sin que alguien tenga que cruzar el espacio expuesto | Intercambia dos paquetes propios visibles de hasta 5 kg sobre superficies firmes a 18 m o menos; no afecta seres vivos, equipo puesto ni recipientes cerrados ajenos |
| Marca del inventario | Permite comprobar antes o después de una emboscada si falta algún bulto de un depósito propio | Reconoce cuál de hasta diez bultos marcados falta durante ocho horas; no localiza al ladrón ni revela el contenido |
| Umbral de evacuación | Señala una salida real que el grupo ya haya recorrido para organizar una retirada o extracción conjunta | Ilumina esa salida durante un minuto hasta 9 m; no abre puertas, despeja obstáculos ni concede movimiento adicional |
| Bandeja distante | Puede llevar un botiquín pequeño, vendas o suministros ligeros a un aliado sin cruzar físicamente la ruta | Sostiene una bandeja de hasta 2 kg a 3 m y la mueve 1,5 m por acción; no ataca, activa objetos mágicos ni carga criaturas |
| Junta del carpintero | Mantiene alineadas dos piezas para montar una barricada, reforzar un tablón o reparar una estructura ordinaria antes de que avance el peligro | Da ventaja a una prueba de carpintería con materiales y herramientas apropiados; no crea una unión permanente por sí sola |
| Caja seca | Protege mapas, vendas, papel o suministros sensibles de lluvia ligera durante una operación en terreno húmedo | Protege del goteo ordinario el interior de una caja propia cerrada durante una hora; no resiste inmersión ni daño |
| Correo del vado | Permite hacer llegar una orden escrita breve a un aliado visible para coordinar una maniobra o una retirada | Pasa una carta propia de hasta 100 g a una mano voluntaria visible a 12 m por ruta libre; no atraviesa barreras ni transporta criaturas |

### Rastro · 14

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Mapa de los olores | Compara muestras para decidir si dos rastros comparten el mismo olor dominante y descartar una pista señuelo | No identifica personas infaliblemente ni descubre venenos o magia |
| Huella de la carreta | Permite seguir la ruta de un carro de suministros o localizar por dónde entró una carga al campo | Resalta marcas de ruedas visibles durante diez minutos y da ventaja en Supervivencia para seguirlas; lluvia, suelo y antigüedad siguen importando |
| Cuenta de los pasos | Registra la aproximación y los cambios de dirección para poder repetir una ruta o regresar por el camino conocido | Recuerda hasta mil pasos propios durante una hora; no crea un mapa perfecto ni detecta desplazamientos no percibidos |
| Lectura del polvo | Puede advertir que una superficie o un objeto fue manipulado antes de atravesar una sala o usar una cobertura | Revela zonas de polvo removido en 1 m² durante un minuto; no fecha el hecho, identifica al autor ni prueba culpabilidad |
| Agua vecina | Localiza agua corriente antes de elegir dónde evacuar, apagar un fuego ordinario o evitar un paso inundable | Da la dirección del agua audible hasta 18 m tras un minuto de escucha; piedra gruesa y ruido pueden impedirlo y no confirma potabilidad |
| Ficha de la ruta | Permite compartir con el grupo cinco señales y giros ya recorridos para regresar por un itinerario conocido | Registra signos propios en una ficha durante un día; el lector debe conocerlos y no revela caminos ocultos |
| Lupa del taller | Ayuda a inspeccionar una puerta, puente, cobertura u objeto no mágico para encontrar grietas superficiales antes de forzarlo o apoyarse en él | Da ventaja en Investigación para revisar grietas visibles de un objeto de hasta 1 m; no detecta interiores, maldiciones ni trampas automáticamente |
| Eco de la caverna | Ayuda a decidir si avanzar por un paso visible conduce a una estancia amplia donde podría haber una emboscada | Distingue si el paso desemboca en un espacio mucho mayor; no cuenta enemigos ni atraviesa puertas cerradas y puede delatar al usuario |
| Lectura del viento | Permite elegir la posición a barlovento o sotavento y orientar la ventilación de humo ordinario en un lugar cerrado | Sigue la dirección local del aire durante diez minutos; no controla el viento ni predice el clima |
| Registro de la voz | Reproduce una frase previamente acordada como señal sonora de avance, retirada o reunión; también puede servir como distracción audible simple | Graba y reproduce una frase de hasta veinte palabras una vez durante una hora; no emite órdenes mágicas, no suplanta automáticamente a nadie ni crea testimonios |
| Catálogo de las hojas | Reconoce tipos de vegetación conocidos para distinguir el matorral, la cobertura natural y las plantas de una ruta | Compara una planta con una muestra conocida y da ventaja en Naturaleza para clasificarla; no revela propiedades curativas ni garantiza que sea comestible |
| Rumbo de la caravana | Conserva la última dirección seguida por el grupo para volver sobre sus pasos durante una retirada o una evacuación | Recuerda el rumbo del grupo durante una hora y da ventaja en Supervivencia para regresar; no funciona tras un traslado desconocido |
| Tinta rastreadora | Marca paquetes, herramientas o equipo propio para reconocerlos en un campamento oscuro o después de la lluvia | La marca se reconoce a simple vista durante una hora; no transmite ubicación a distancia ni atraviesa objetos |
| Archivo de símbolos | Copia señales, mapas de campo o marcas enemigas para que el grupo pueda compararlos después | Copia una página de signos visibles en papel propio; conserva las formas, no traduce, no copia efectos mágicos ni duplica pergaminos |

### Pulso · 12

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Manos serenas | Ayuda a un voluntario a controlar temblores mientras un aliado realiza primeros auxilios o una tarea de precisión en el campo | Da ventaja a Medicina u oficio de precisión durante diez minutos; no cura venenos, enfermedades, heridas ni estados |
| Lectura del cansancio | Permite priorizar qué aliado necesita relevo, agua o atención antes de iniciar una operación | Distingue hambre, sed o fatiga mundana evidentes tras un minuto; no diagnostica venenos ni reduce Agotamiento |
| Compresa templada | Mantiene preparada una compresa confortable para una persona herida durante el traslado o la espera de un sanador | La tela conserva una temperatura cómoda diez minutos; no cura PG, quemaduras, estados ni protege del frío extremo |
| Venda sujeta | Sostiene un apósito o vendaje durante una intervención médica de campo | Da ventaja en Medicina para vendar con material adecuado; no estabiliza automáticamente ni sustituye tratamiento diario |
| Pulso testigo | Permite comprobar respiración o pulso para priorizar la atención durante el triaje | Percibe signos ordinarios en criatura voluntaria o inmóvil al tocarla; no revela PG, intenciones ni distingue por sí sola muerte, magia o anatomías extrañas |
| Guardia de la camilla | Coordina el traslado de un paciente por una ruta difícil sin agravar la lesión durante la evacuación | Da ventaja en una prueba para transportar en camilla durante una hora; no cura ni reduce heridas |
| Higiene de las manos | Reduce la suciedad ordinaria antes de atender a varios heridos en una misma operación | Limpia manos con agua disponible y las mantiene limpias mientras no se ensucien de nuevo; no esteriliza instrumentos ni neutraliza venenos o enfermedades |
| Voz del rescate | Ayuda a guiar la respiración de un aliado voluntario durante una crisis de angustia después de una explosión o un susto | Da ventaja en Medicina para atender angustia mundana; no elimina Asustado, Hechizado ni control mágico |
| Asiento del dolor | Facilita que un voluntario tolere una intervención de campo mientras el sanador trata una lesión | Da ventaja en Medicina durante el procedimiento; no anestesia por completo, no ignora daño ni permite actuar a 0 PG |
| Pausa muscular | Permite tratar un calambre ordinario a un porteador o explorador antes de reanudar la evacuación | Requiere un minuto; no elimina Agotamiento, estados ni penalizadores mecánicos |
| Rutina de los cuidados | Ayuda a mantener la secuencia correcta de cuidados al atender pacientes en una operación prolongada | Da ventaja en Medicina con útiles adecuados; conserva el límite de un tratamiento diario |
| Ficha del paciente | Registra observaciones y síntomas conocidos para entregar un relevo fiable entre sanadores | Guarda durante un día solo lo que el paciente dijo y lo que el usuario observó; no revela información nueva ni sustituye diagnóstico |

### Quietud · 12

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Sueño amable | Crea un entorno de descanso para un aliado herido en un refugio de campaña sin forzar el sueño | Atenúa ruidos ordinarios que oye quien ya duerme; no obliga a dormir, no elimina alertas claras ni concede descanso anticipado |
| Fogata paciente | Mantiene una llama pequeña estable como punto de señal o calor de campamento mientras el grupo vigila | Resiste brisas suaves durante una hora; sigue necesitando combustible y oxígeno, y lluvia o viento fuerte la apagan |
| Ritmo del taller | Ayuda a ordenar una reparación de equipo entre encuentros o durante una pausa de campaña | Da ventaja en una prueba de oficio al recordar una tarea conocida; no aumenta tiempo trabajado, producción ni prestigio |
| Silencio de lectura | Permite retomar rápidamente una orden, mapa o anotación cuando una planificación de equipo se interrumpe | Conserva el renglón de lectura de un voluntario; no acelera aprendizaje, descifra lenguas ni bloquea efectos mentales |
| Mesa serena | Facilita una conversación breve con un grupo voluntario después de una tregua, una rendición o un rescate | Da ventaja en Perspicacia para entender una emoción expresada; no detecta mentiras ni obliga a hablar |
| Vigilia compartida | Coordina a dos centinelas y mejora la observación de un campamento, puesto o perímetro durante una hora | Da ventaja en Percepción a uno con ayuda efectiva del otro; no impide sorpresa ni elimina la fatiga |
| Respirar entre el polvo | Prepara una mascarilla real para cruzar escombros o polvo ordinario tras un derrumbe | Ayuda ante polvo común durante diez minutos; no protege de gases, venenos, humo tóxico ni falta de aire |
| Memoria de la receta | Permite organizar una comida de campo conocida en un viaje o asedio prolongado | Da ventaja en Cocina con ingredientes y herramientas; no crea comida ni multiplica raciones |
| Pausa del acuerdo | Permite aclarar términos de una tregua o rendición antes de que el grupo decida continuar el conflicto | Da ventaja al redactar con claridad lo que las partes voluntarias entendieron; no impone juramento mágico ni convence a hostiles |
| Ritmo del remo | Coordina una tripulación para evacuar heridos, cruzar una corriente o traer refuerzos | Da ventaja en una prueba de vehículos acuáticos; no aumenta velocidad, carga ni resistencia climática |
| Despedida en sosiego | Ofrece un rito breve para honrar a quien cayó después de una batalla y ordenar una escena de duelo del grupo | Es una ceremonia voluntaria; no habla con muertos, altera recuerdos ni borra consecuencias de historia |
| Taza paciente | Mantiene una bebida cómoda para un sanador o un herido durante una espera larga en un refugio de campaña | Conserva la temperatura inicial cómoda diez minutos; no hierve, congela, purifica ni cambia la composición |

### Vasija · 8

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Saludo del huésped | Permite consultar la disposición de la entidad vinculada antes de entrar a una zona peligrosa o coordinar un plan compartido | Solo transmite una impresión si el huésped coopera; no lee mentes ni obliga a revelar secretos |
| Olfato del hogar | Ayuda a reconocer el olor de un campamento o refugio conocido después de una retirada o un traslado | Da ventaja en Supervivencia para reconocer el lugar si el huésped coopera; no localiza un destino desconocido |
| Manto de la intemperie | Mantiene cómodo al huésped mientras hace guardia o acompaña una evacuación bajo clima ordinario | Atenúa frío o calor cómodos durante una hora; no concede resistencia, inmunidad ni descanso seguro |
| Voz del visitante | Proporciona una señal vocal reconocible para aliados cuando se necesita confirmar la identidad del huésped o del grupo | El huésped presta un timbre propio audible y extraño; no imita a terceros ni da ventaja social automática |
| Paso compasado | Ayuda a cruzar una pasarela estable, cubierta inclinada o puente estrecho en un campo de batalla | Da ventaja en Acrobacias durante diez minutos; no concede velocidad, vuelo ni inmunidad a caídas |
| Memoria del vínculo | Recupera un recuerdo que el personaje y su entidad compartieron durante una campaña o encuentro anterior | Da ventaja en Historia para recordarlo; no revela el pasado secreto de la entidad |
| Canción del refugio | Sirve como señal audible de reunión para aliados que conocen la melodía y buscan un punto de refugio | Da ventaja en Interpretación ante un público dispuesto; no encanta, duerme ni atemoriza mecánicamente |
| Garra del taller | Sujeta una pieza pequeña mientras el personaje repara una correa, un cierre o un mecanismo ordinario en una pausa de campo | Equivale a una pinza roma durante diez minutos; no crea una mano adicional, no ataca ni permite usar dos herramientas a la vez |

### Velo · 4

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Cartel luminoso | Proyecta una flecha, rótulo o señal falsa para confundir una aproximación o dirigir aliados que conozcan el código | Es una imagen plana de hasta veinte palabras; no produce luz útil, documentos auténticos ni mensajes secretos automáticos |
| Ensayo de la escena | Permite explicar a los aliados una maniobra o una escena de negociación con figuras esquemáticas antes de ejecutarla | Ayuda a ensayar una actuación conocida; no crea criaturas, añade acciones ni revela información desconocida |
| Vestuario en borrador | Ayuda a planificar uniformes o disfraces de una infiltración sin modificar la ropa real | Solo altera la apariencia que ve el voluntario; no cambia materiales, protección, silueta física ni identidad al tacto |
| Cuento de la lámpara | Sirve como señal visual o pequeño señuelo reconocible para organizar una búsqueda o distraer una mirada fuera del foco principal | La silueta animada dura un minuto; no da luz útil ni impone desventaja, miedo o distracción mecánica en combate |

### Mirada · 4

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Lectura de la costura | Permite revisar las costuras de una prenda o una correa de equipo antes de que falle en una marcha o reparación de campo | Da ventaja en sastrería con materiales; no detecta encantamientos ni revela automáticamente lo oculto |
| Margen del escriba | Añade líneas guía a un mapa o una orden de campaña para marcar posiciones, rutas o distancias relativas | Conserva guías visuales sobre una página propia durante una hora; no falsifica firmas ni activa escrituras mágicas |
| Luz del lector | Permite leer una nota o un mapa cercano bajo luz tenue cuando el grupo necesita mantener una luz baja | Mejora la lectura a 30 cm durante diez minutos; no concede visión en oscuridad total ni traduce idiomas |
| Escala del pintor | Ayuda a preparar un croquis proporcional de una estructura o un obstáculo visible para planear por dónde pasar | Da ventaja en una prueba de pintura al comparar proporciones y colores; no crea mapa perfecto ni mide espacios ocultos |

### Pacto · 4

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Recado del patio | Envía un papel con una orden breve a un aliado visible para coordinar un movimiento, una retirada o una señal | La criatura de pacto debe estar presente, cooperar y usar su movimiento normal; no crea una invocación ni acciones nuevas |
| Guardia del huerto | Convierte una criatura de pacto presente en centinela de un perímetro, avisando de animales ordinarios que entren en el huerto o campamento | Dura una hora y da una señal audible al ver animales; no identifica hostiles ni concede percepción infalible |
| Taller compañero | Ayuda a reparar una pieza de equipo o preparar una herramienta cuando el grupo hace una pausa tras un encuentro | Da ventaja en una prueba de oficio con ayuda física real; no crea herramientas, una mano independiente ni producción adicional |
| Ronda del campamento | Hace que un pacto presente recorra una ruta visible y reporte lo que perciben sus sentidos normales antes de un posible encuentro | Dura diez minutos; no atraviesa obstáculos, crea turnos ni se convierte en explorador infalible |

### Hilo · 4

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Costura del remiendo | Repara una rotura de uniforme, bolsa, tienda o correa de equipo antes de que el grupo salga o durante una parada segura | Da ventaja en sastrería; requiere aguja, hilo y tela, y no restaura propiedades mágicas |
| Nudo del porteador | Asegura una cuerda para izar o bajar suministros o para crear una línea de apoyo durante una evacuación | Da ventaja en el oficio correspondiente; no aumenta resistencia, no ata enemigos ni sustituye el anclaje |
| Tendedero sutil | Permite tender una línea visible de campamento que puede llevar una campanilla ordinaria como aviso físico si alguien la toca | Soporta ropa húmeda de hasta 5 kg; no sujeta criaturas, bloquea ataques ni se vuelve invisible |
| Dedo del campanero | Toca una campana ligera a distancia para dar una señal acordada de avance, retirada o alarma | Solo mueve el extremo de un hilo visible propio hasta 6 m; no dispara armas, manipula cerraduras ni activa magia |

### Cuerpo · 2

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Palma del estibador | Ayuda a mover junto a otros una carga pesada durante la colocación de suministros o la evacuación de un herido | Da ventaja en Atletismo con ayudantes reales; no aumenta capacidad de carga ni añade daño |
| Paso del danzante | Ayuda a coordinar el cuerpo y mantener ritmo al cruzar una superficie estable o durante una señal coreografiada del grupo | Da ventaja en Interpretación para una danza conocida; no concede desplazamiento, esquiva ni acciones en combate |

### Sello · 2

| Técnica | Valor táctico que debe quedar visible | Uso cotidiano y límite que se conserva |
|---|---|---|
| Sello de la despensa | Comprueba antes o después de una incursión si se abrió un depósito de comida, vendas o suministros propios | Detecta si el recipiente se abrió durante ocho horas; no impide abrirlo, conserva alimentos ni identifica al responsable |
| Etiqueta del almacén | Identifica bultos propios, botiquines o suministros de un puesto de reunión para evitar confusiones en el caos | Escribe hasta veinte palabras en una etiqueta que brilla suavemente al tocarla durante un día; no crea luz útil, idioma secreto ni espacio extra |

---

## Prioridades que salen de esta revisión

### Ya tienen un uso táctico directo o de apoyo

Sillón del rescate, Baliza del campamento, Senda del porteador, Umbral de evacuación, Guardia de la camilla, Pulso testigo, Venda sujeta, Vigilia compartida, Registro de la voz, Ronda del campamento, Correo del vado, Tendedero sutil, Dedo del campanero y Sello de la despensa.

En ellas la prioridad es mejorar la claridad del texto y explicitar los ejemplos sin añadir bonificaciones.

### Necesitan que su texto explique mejor la utilidad en una operación hostil

Bolsillo mensajero, Maleta ordenada, Puente de bultos, Mesa desplegada, Ventana del reparto, Lectura del polvo, Lupa del taller, Eco de la caverna, Lectura del viento, Archivo de símbolos, Manos serenas, Asiento del dolor, Rutina de los cuidados, Respirar entre el polvo, Paso compasado, Garra del taller y las cuatro técnicas de Velo.

Pueden aportar logística, reconocimiento, reparación, triaje, señales y planificación. Sus límites actuales deben conservarse.

### No conviene convertirlas en bonificaciones de combate genéricas

Memoria de la receta, Despedida en sosiego, Taza paciente, Compresa templada, Higiene de las manos, Catálogo de las hojas y Silencio de lectura son especialidades concretas. Su valor viene de resolver situaciones específicas de viaje, cuidado, oficio, información o interpretación. La revisión debe conectarlas con escenas de campaña, sin otorgar ventaja a ataques, CA, daño o salvaciones solo para forzarles una etiqueta de combate.

---

## Siguiente fase: técnicas no-`vida`

El filtro de 409 utilidades también incluye técnicas de movilidad, defensas, exploración, invocaciones, ocultación, contramedidas, control de campo y facultades de linaje. Se deben clasificar por función antes de modificar su texto:

1. Las que ya resuelven combate y exploración se conservan; solo se aclaran condiciones y economía de acciones.
2. Las que solo sirven en una escena cotidiana reciben una aplicación táctica si su concepto lo permite.
3. Las que son ataques o defensas sin una aplicación fuera de combate reciben un modo controlado de usar el mismo efecto sobre objetos, estructuras, clima o entrenamiento, cuando tenga sentido.
4. Las que no encajan con una segunda función deben conservar su especialidad y no recibir un bonus artificial.

**Estado:** auditoría y propuestas de texto. No se ha cambiado todavía el contenido de las 82 técnicas. Los cambios de descripción, si se aprueban, se harán en `tools/nimerios/vida.mjs` y se regenerarán con `npm run catalog:expand`, no editando `data/verbe.txt` a mano.


---

## Revisión de las 87 actividades ofensivas sin ActiveEffects declarados

El segundo filtro contiene **87 técnicas** clasificadas como `attack` o `save` sin objetos `ActiveEffect` en la ficha: 44 actividades de ataque y 43 de salvación/control. No significa que no hagan nada ni que estén mal implementadas: la actividad puede resolver ataque, daño, salvación o una tarjeta de mesa sin un efecto persistente. Antes de cambiar una de ellas hay que leer su descripción y el flujo que la ejecuta.

| Rama | Candidatas ofensivas | Decisión inicial de doble uso |
|---|---:|---|
| Forma | 24 | Principalmente aplicación física o elemental sobre obstáculos y objetos, si el tipo de daño y la actividad lo permiten |
| Velo | 10 | Contención, distracción, demostración y escenas consensuadas; conservar las salvaciones y los límites mentales |
| Mirada | 3 | Control de una criatura, movimiento de un blanco o lectura onírica; no convertirlo en persuasión o verdad automática |
| Sello | 12 | Cerrar, sujetar, delimitar o contener amenazas y objetos peligrosos |
| Pulso | 2 | Interrumpir regeneración o contener una función motora en una escena de riesgo; no presentarlo como curación |
| Hilo | 9 | Herramienta, corte, sujeción, control de una marioneta y resolución de obstáculos materiales |
| Quietud | 5 | Golpes de energía natural, práctica y retirada de obstáculos; sin multiplicar acciones o daño |
| Rastro | 3 | Sensor, seguimiento y localización de sonido; la técnica de ataque sigue usando su ataque normal |
| Cuerpo | 8 | Fuerza física contra objetos, práctica y despeje de rutas; mantener costes y secuelas corporales |
| Sangre | 3 | Hueso y detonación sobre materiales o entrenamiento cuando el blanco sea válido |
| Umbral | 2 | Corte o colapso de estructuras concretas si la ficha y el DM permiten afectar materia |
| Vasija | 5 | Uso controlado de una facultad del huésped y despeje de obstáculos; conservar el riesgo y el alcance |
| Pacto | 1 | Ataque conjunto del pacto, distracción o despeje de un obstáculo en los límites de su acción compartida |
| **Total** | **87** | |

### 1. Forma · 24 candidatas

Los ataques de Verbe y las formas elementales tienen una ruta de uso fuera de combate clara: romper escombros que bloquean una salida, cortar un cabo, apartar material suelto, calentar un cierre, abrir una grieta en un obstáculo frágil o probar la resistencia de un material. La aplicación debe limitarse a los objetos que realmente pueden ser afectados por esa fuerza, calor, presión o elemento.

No se debe conceder un bonificador universal a pruebas de oficio ni declarar que un ataque atraviesa puertas, muros, cerraduras o armaduras por defecto. Si la actividad solo admite criaturas, el cambio de objetivo a objeto necesita una regla explícita y una prueba de daño contra objetos; no se debe fingir que la actividad ya lo automatiza.

La cuerda o el empujón pueden ayudar a desplazar o tensar objetos durante una tarea física; no deben convertirse en una mano adicional ni en un éxito automático para una prueba de herramientas.

### 2. Velo · 10 candidatas

Las técnicas de Velo que imponen una sensación, alteran la percepción o afectan la acción de una criatura tienen utilidad en situaciones de custodia, contención, interrogatorio permitido por la ficción, escape, protección de un testigo y entrenamiento mental supervisado. En todas ellas se conserva la salvación, el objetivo legal, la duración, la repetición de salvación y la interrupción ya escrita.

**No** se convertirán en ventajas genéricas para Persuasión, Engaño o Intimidación; tampoco se usará una orden que fuerce a revelar secretos, cometer suicidio, dañar a alguien querido o realizar acciones que el texto prohíbe. Una técnica de control no es por sí misma una forma de obtener consentimiento.

Cuando la descripción solo permita afectar una acción hostil en combate (por ejemplo, una orden motora cuyo único resultado sea atacar a alguien), esa limitación debe permanecer visible. Su aplicación fuera del combate será específica y no debe ampliar el tipo de orden por conveniencia.

### 3. Mirada · 3 candidatas

Las facultades de Mandar sobre lo soñado, Equilibrar y Mano de la atracción tienen contextos fuera del combate, pero no deben transformarse en detectores universales ni en control social gratuito. Pueden ser útiles al contener una amenaza, desplazar una criatura fuera de una zona peligrosa o resolver una escena de sueño cuya condición ya permita la técnica. La salvación, contacto, objetivo y duración que contiene cada ficha siguen siendo obligatorios.

Para Mano de la atracción, no se debe asumir que también mueve objetos: esa variante requeriría añadirla de forma expresa, definir tamaño/masa y comprobar que no permite desarmar o extraer objetos equipados.

### 4. Sello · 12 candidatas

Es el conjunto con la segunda aplicación más natural: sellar una salida para que no pase una criatura peligrosa, sujetar un bulto inestable, contener a un espécimen, reforzar un cierre, mantener aislada una manifestación o colocar una cuerda/sello sobre un objeto peligroso. El valor fuera del combate debe depender de que el objeto, criatura o vínculo cumpla el tipo de objetivo descrito.

La ficha debe decir si el sello afecta una puerta, un contenedor, una criatura, un vínculo de Verbe o un objeto portado. No se deben tratar todos los sellos como una «cerradura universal». Los sellos de nombre o de huésped conservan sus requisitos y decisiones del DM; no revelan automáticamente información privada ni dominan al objetivo.

### 5. Pulso · 2 candidatas

Toque gris y Cortar el nervio no son técnicas médicas por el mero hecho de pertenecer a Pulso. La segunda puede tener valor al inmovilizar a una criatura peligrosa o al interrumpir una acción que depende del miembro afectado; la primera puede frenar temporalmente una regeneración ya presente. Sus límites y salvaciones deben quedar explícitos.

No se añadirá una opción de anestesia, cirugía o tratamiento sin definir el riesgo fisiológico, duración, posibilidad de daño y consentimiento. La rama ya dispone de técnicas médicas para esos fines.

### 6. Hilo · 9 candidatas

Las marionetas y los hilos pueden sujetar una carga, mantener una pieza en posición, cortar un material compatible o trabajar sobre un objeto que está bloqueando la ruta. Las armas de reliquia tienen, además, interacciones propias con metal, defensa física o materiales.

La aplicación a objetos no debe conceder un ataque adicional ni permitir atacar mecanismos delicados sin riesgo. Las marionetas comparten la acción ofensiva de la formación y no reciben una segunda economía de turnos por usarse fuera del combate.

### 7. Quietud · 5 candidatas

Golpe del sapo y las esferas de energía natural son impactos de contacto: pueden emplearse en entrenamiento o contra una obstrucción material si la escena permite dañarla. Dormir con el bosque se presta a una escena de contención o de acceso seguro a una criatura dormida, pero mantiene su requisito y salvación.

No se convierte una esfera de contacto en daño de área, no se multiplican ataques y no se otorga ventaja automática a pruebas físicas por haberla aprendido.

### 8. Rastro · 3 candidatas

Oír lo que esconde y Oír a través ya son herramientas de investigación, vigilancia y búsqueda. Su valor aparece al localizar voces tras una pared, comprobar si una habitación está ocupada o verificar una sospecha, dentro de los límites de alcance y barreras definidos por cada ficha.

Tiro paciente puede resolver un objetivo físico preciso a distancia (una cuerda, un mecanismo expuesto o un objeto) solo si la actividad acepta ese tipo de blanco y el DM puede aplicar las reglas de objeto. No añade daño ni ventaja a una prueba de puntería.

### 9. Cuerpo · 8 candidatas

Los golpes y cargas físicas pueden servir para despejar escombros, romper una pieza deteriorada, abrir paso por una barrera frágil o demostrar una técnica durante entrenamiento. La posibilidad depende de tamaño, material, espacio para tomar impulso y reglas de daño a objetos.

Ciento veintiocho cauces, los remates de cerrojo y las técnicas de alto coste no necesitan una utilidad civil artificial: su valor reside en su efecto táctico excepcional. Deben conservar sus requisitos, riesgos y consecuencias corporales.

### 10. Sangre · 3 candidatas

Las técnicas de hueso y detonación pueden afectar materiales compatibles cuando el texto las presenta como una forma física o una descarga de contacto. No se debe asumir que el hueso creado permanece como material gratuito, que la detonación no afecta el entorno o que la técnica de sangre altera a un paciente sin riesgo.

Si no hay un blanco no vivo apropiado, la técnica puede seguir siendo de uso principalmente ofensivo; no necesita una bonificación añadida para superar esa limitación.

### 11. Umbral · 2 candidatas

Un corte o colapso espacial puede despejar un obstáculo, siempre que la descripción incluya materia y exista un área de llegada segura. No es una autorización para atravesar cualquier muro, saltarse un sello, teletransportarse a través de un plano o dañar una estructura sin resolver sus materiales.

### 12. Vasija · 5 candidatas

Las formas del huésped pueden usarse contra un blanco de entrenamiento, una criatura hostil o una obstrucción que la fuerza descrita permita afectar. Las esferas de área no se vuelven una herramienta segura de demolición: siguen siendo descargas peligrosas, y su coste, alcance, salvación y daño se aplican completos.

El huésped no obtiene una segunda acción, no actúa como criatura separada por defecto y no entrega una reserva adicional.

### 13. Pacto · 1 candidata

Llamada larga conserva la regla de acción conjunta y presencia del pacto. Fuera del combate puede formar parte de una maniobra de rescate o apertura de camino si el blanco y el objetivo de la llamada lo permiten. No añade una invocación extra ni un turno independiente a la criatura.

---

## Clasificación de decisiones editoriales

Cada una de las 87 debe terminar en uno de estos grupos al hacer la revisión ficha por ficha:

1. **Segundo uso ya existe:** aclarar el texto; no tocar cifras ni automatización.
2. **Segundo uso contextual sencillo:** añadir una frase con condiciones de objetivo, material y riesgo, sin nuevo bono.
3. **Necesita variante explícita:** cambiar el tipo de objetivo o añadir una actividad específica con coste y prueba propia; no simularla en texto libre.
4. **Combatiente por identidad:** conservar como técnica ofensiva especializada cuando una segunda función resulte forzada o incoherente; su atracción depende de su poder y su identidad, no de una bonificación artificial.

No se cambiarán las 87 a la vez. Se priorizarán primero las que permiten una aplicación no destructiva o de baja consecuencia (control, desvío, atadura, lectura sensorial), después las físicas o elementales con interacción natural sobre objetos, y por último los remates, sacrificios y efectos de gran escala.

**Estado inicial:** clasificación y criterios editoriales. **Aplicación actual:** las 87 fichas reciben una nota `[APLICACIÓN TÁCTICA]` en el catálogo en memoria. La nota describe un uso fuera del combate que encaja con el efecto y sus límites. No cambia la actividad nativa, los estados, el daño, la salvación, el alcance, la activación ni el coste. Las 87 IDs se comprueban contra la cobertura del catálogo mediante pruebas automatizadas. La próxima modificación de catálogo debe ser una revisión individual y verificable, realizada en los archivos fuente correspondientes.


---

## Aplicación al catálogo en ejecución

La continuación añade un bloque `[APLICACIÓN TÁCTICA]` a las **82 técnicas `vida-`** de forma y ramas de oficio. Se muestra en el catálogo en memoria y en las fichas nuevas que se generan desde él. Es una segunda lectura de la misma técnica: conserva activación, coste, alcance, tiradas y límites originales; no añade daño, CA, movimiento, acciones ni ventajas fuera de lo ya descrito.

La capa se aplica tanto al cargar el catálogo como después de reconstruirlo con las ediciones del mundo. Es idempotente: reconstruir la ficha no duplica la nota ni cambia las actividades o ActiveEffects.


### Prueba y cobertura de las 169 notas tácticas

El módulo aplica una segunda lectura a 82 técnicas `vida-` y a 87 técnicas ofensivas/de control (169 en total). La capa es idempotente y las pruebas comprueban que las notas no modifiquen Actividades, ActiveEffects, grado, alcance, activación o metadatos de uso. La nota no es una nueva autorización para cambiar objetivos ni una regla para dañar cualquier objeto.


## Auditoría cruzada del catálogo efectivo

El generador de `AUDITORIA_USOS_EN_ESCENA.md` aplica ahora `aplicarDobleUso` antes de clasificar. Por tanto, la señal «fuera de combate» reconoce la etiqueta `[APLICACIÓN TÁCTICA]` que ya recibe el jugador, en lugar de inspeccionar solo el texto base cifrado. Esto evita volver a marcar como ausente una segunda lectura que sí existe en ejecución.

La etiqueta se cuenta como **señal editorial**, no como aprobación automática: el criterio humano sigue verificando que el uso sea concreto, coherente con la técnica y limitado por objetivo, alcance, acción, coste, duración, materiales y riesgos. Las técnicas anotadas que aún sean vagas o contradigan su ficha deben seguir revisándose individualmente.
