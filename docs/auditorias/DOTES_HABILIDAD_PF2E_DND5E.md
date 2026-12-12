# Auditoría de dotes de habilidad PF2e adaptadas a D&D 5e

Este documento registra adaptaciones concretas del catálogo de dotes de habilidad. Cada dote conserva su ID PF2e para que el importador no duplique documentos ni pierda compatibilidad con las hojas ya importadas.

## Medicina natural · Natural Medicine

- ID PF2e: `WC4xLBGmBsdOdHWu`.
- Requiere la dote y Naturaleza entrenada.
- Naturaleza puede sustituir Medicina solo en el procedimiento de tratamiento de heridas de campaña: botón «Curar» y tratamiento posterior al Descanso Largo en Santuario.
- El tratamiento usa el mismo motor `aplicarTratamiento`: Herida No Tratada, Malherido, Secuelas, intentos diarios, infección, interrupciones, progreso de días y consecuencias nocturnas no cambian.
- No reemplaza Medicina para estabilizar, diagnosticar ni para otras pruebas. Los beneficios de Médico del Verbe y rango de Pulso permanecen vinculados a Medicina, sin trasladarse a Naturaleza.
- Un kit sigue siendo necesario al usar Medicina sin competencia; Naturaleza entrenada por esta dote no exige kit.
- El +2 circunstancial silvestre es opcional y explícito en el diálogo del DM; no se presume por estar fuera del Santuario.

## Primeros auxilios tácticos · identidad heredada Battle Medicine

- ID PF2e reconocido para compatibilidad: `wYerMk6F1RZb0Fwt`. La regla de juego activa procede del feat original D&D 5e `primeros-auxilios-tacticos`; el ID fuente no importa sus grados de éxito ni su fórmula.
- Requiere la dote, Medicina entrenada y kit de sanador con una carga.
- Acción durante el turno, aliado no hostil a 5 pies o menos, prueba de Medicina CD 12.
- Éxito: `1d6 + bonificador de competencia` PG. Fallo: no cura. No hay dado adicional por 20 natural o por superar la CD por 5.
- Consume Acción y carga incluso si falla. El bloqueo se guarda en el paciente y se elimina cuando ese paciente completa un Descanso Largo; no es un bloqueo de 24 horas ni por pareja sanador/paciente.
- Es una cura de emergencia de PG; no trata Herida No Tratada, Malherido ni Secuelas. La descripción adaptada deja claro que sustituye el efecto fuente PF2e.
## Recuperación robusta · Robust Recovery (compatibilidad heredada)

- ID PF2e: `3ZerjLH8ls3JT6cD`.
- Requiere Pericia en Medicina (equivalencia D&D usada: rango 2).
- La dote se integra en la acción «Tratar veneno», disponible desde la hoja cuando el sanador tiene Medicina entrenada y kit.
- Tratamiento normal: éxito, +2 a la siguiente salvación contra ese veneno; éxito crítico, +4; fallo crítico, −2. No se intenta otra vez antes de esa salvación.
- Con Recuperación robusta: requiere Pericia en Medicina; un éxito normal concede +4 y un éxito en la siguiente salvación cuenta como éxito crítico.
- El bonificador y la mejora se guardan en el efecto del veneno y se consumen en la siguiente salvación. No elimina el veneno, no reduce etapas directamente y no modifica el botón Curar de Herida No Tratada, Malherido ni Secuelas.
- La dote D&D original se divide en **Protocolo antitóxico** y **Resistencia antitóxica**. Protocolo añade el bonificador de competencia; Resistencia exige Protocolo y Pericia en Medicina y suma +2.
- Un Item PF2e antiguo de Recuperación robusta conserva ambos beneficios cuando el actor tiene Pericia en Medicina. La compatibilidad no modifica ni elimina el objeto antiguo. Con solo competencia no se activa la cadena avanzada.
- La equivalencia de rangos PF2e a D&D usa Pericia como umbral; no traslada los grados de éxito ni declara una adaptación completa de Treat Disease, que sigue pendiente porque Ecos no dispone de un subsistema de enfermedades.

## Luchador titánico · Titan Wrestler

- ID PF2e: `KxaYlC50zzHysJj8`.
- Requiere Atletismo entrenado.
- Se aplica a Presa, Desarmar, Empujón: derribar, Empujón: apartar y Zancadilla de las acciones universales.
- La adaptación D&D permite maniobras contra objetivos hasta dos categorías mayores con Atletismo entrenado; con Pericia, hasta tres.
- No se aplica a Desarmar ni a Lanzar a quien sujetas, porque esos usos no corresponden al conjunto de maniobras cubiertas por Titan Wrestler en esta adaptación.
- La validación de uso bloquea el objetivo si supera el máximo de tamaño permitido para la ficha y la pericia actual.
- Reposition todavía no tiene una acción equivalente propia en el repertorio D&D de Ecos, por lo que esa maniobra queda como límite pendiente de esta adaptación.
- La versión de los seis rasgos sube a 11 y reescribe las fichas existentes; no se deja el límite antiguo en hojas ya creadas.

## Esquiva ágil · Nimble Dodge

- ID PF2e: `dNH8OHEvx3vI9NBQ`.
- Requiere la dote, no estar encumbrado, poder reaccionar y disponer de Reacción en el combate.
- Ante un ataque de una sola criatura con CA conocida y atacante visible, se pausa la tirada y se pregunta al dueño del objetivo.
- Si acepta, el GM valida dote, propietario, atacante y estado de reacción; el turno consume la Reacción mediante el registro `turnoDnD`. La actividad se reanuda con +2 a la CA de ese ataque concreto.
- Si rechaza/cierra, el ataque continúa sin +2 y sin gastar Reacción. La espera expira automáticamente y deja continuar el ataque sin bono.
- No se aplica a ataques multiobjetivo ni a ataques sin CA conocida: no se altera la resolución nativa ni se concede una defensa incorrecta.
- Sin Active Effect persistente ni modificación de CA permanente. El reconocedor de la dote admite su ID, sourceId o nombre exacto español/inglés para conservar compatibilidad con fichas antiguas.

## Impresión de grupo · Group Impression

- ID PF2e: `KpFetnUqTiweypZk`.
- Requiere la dote y Persuasión entrenada (equivalente D&D de Diplomacy entrenada).
- Se enlaza con la acción existente «Influir» en `scripts/reglas-dnd.js`; no crea una segunda acción social ni altera sus reglas de actitud.
- Con la dote y varios PNJ seleccionados, el jugador puede aplicar una sola tirada de Persuasión al grupo conversado. La tirada se compara por separado con la CD de actitud de cada objetivo, y se informa éxito/fallo individual. El GM conserva los controles de actitud por cada token.
- La adaptación D&D usa un máximo de 10 objetivos con Persuasión entrenada y 20 con pericia (expertise). PF2e Remaster escala a 10/20/50/100 por sus cuatro rangos de competencia; D&D dispone de competencia y pericia como los dos rangos aplicables. Una selección que excede el máximo se rechaza completa: no se trunca silenciosamente.
- Impresión de grupo solo se aplica a Persuasión. Si se escoge Engaño, Intimidación, Interpretación o Trato con animales, se usa únicamente el primer objetivo y se conserva el flujo previo.
- Las fichas antiguas que hayan perdido sus banderas siguen siendo reconocidas por el nombre exacto localizado «Impresión de grupo» o el nombre original «Group Impression»; no se usan coincidencias parciales.

## Validación y límites

La CI automatiza las reglas puras, los límites y el empaquetado. Para Esquiva ágil todavía se necesita una prueba de mesa en Foundry con dos clientes conectados, pues la CI no puede simular la sincronización de sockets, la respuesta real de la ventana ni la reanudación visual de una actividad de ataque. Impresión de grupo aún requiere verificación funcional en un mundo de campaña con varios tokens NPC seleccionados.


## Empatía vegetal · Plant Empathy

- La dote D&D original **Susurros de la hojarasca** es de clase **Druida**, nivel 1; exige Sabiduría 13 y competencia en Naturaleza.
- El selector la ofrece en el hueco de clase únicamente a Druidas. No es una dote de especie Firbolg.
- Para las fichas que ya conservan el Item PF2e o el feat D&D original, el runtime sigue reconociendo la identidad anterior y ofrece solo comunicación narrativa con plantas u hongos declarados como tales. No concede competencia, bono numérico, control ni información que el organismo no pudiera percibir.


## Guardado discreto · adaptación de ocultación de objetos

- Requiere Destreza 13 y competencia en Juego de manos.
- Al ocultar un objeto Diminuto sobre tu persona, concede ventaja en la prueba de Destreza (Juego de manos) contra la Percepción pasiva de observadores que no estén registrando activamente.
- Si alguien te registra activamente, no concede ventaja. No vuelve invisible el objeto, no oculta objetos mayores ni evita la detección mágica.
- Usa únicamente la resolución normal de D&D: prueba de habilidad frente a Percepción pasiva o activa. No se traslada el mínimo de resultado del dado ni los grados de competencia de la fuente.

## Lector de contratos · adaptación de revisión de acuerdos

- Requiere Inteligencia 13 y competencia en Investigación.
- Tras 10 minutos de lectura de un contrato o acuerdo escrito no mágico, permite una prueba de Inteligencia (Investigación) CD 15.
- Con éxito, el DM indica una contradicción, ambigüedad, obligación omitida o condición relevante que figure en el texto.
- Una prueba por versión sin modificar del documento. No determina validez legal, no detecta automáticamente falsificaciones o mentiras y no revela condiciones mágicas ni contenido ausente del texto.

Estas dos entradas se almacenan como feats originales D&D y no llevan al documento jugable el ID, nombre ni texto de la fuente externa.


## Examen forense · adaptación de Forensic Acumen

- Requiere Sabiduría 13 y competencia en Medicina.
- Dedicas 10 minutos a examinar un cadáver o restos suficientemente conservados y haces una prueba de Sabiduría (Medicina) CD 15.
- Con éxito, el DM comunica una pista física y una categoría amplia compatible (por ejemplo traumatismo, enfermedad, intoxicación, asfixia o exposición ambiental). La siguiente prueba de Medicina o Investigación relacionada con esa pista tiene ventaja durante una hora.
- Solo puedes examinar una vez cada cadáver. Si los restos están alterados, incompletos o deteriorados, el DM puede elevar la CD o determinar que no hay datos útiles.
- No identifica automáticamente armas, toxinas, enfermedades, responsables ni la hora exacta de muerte. No revela ni explica por sí sola causas mágicas.
- No se mezcla con Diagnóstico metódico: ese feat examina síntomas de una criatura viva; Examen forense se limita a cadáveres y evidencias físicas posteriores a una lesión o muerte.


## Paso de incógnito · adaptación de In Plain Sight

- Requiere Carisma 13, Pericia en Engaño y la dote Disfraz de reserva.
- Mientras el personaje lleve puesto el disfraz preparado y actúe coherentemente con esa identidad, puede usar Carisma (Engaño) en lugar de Destreza (Sigilo) para desplazarse discretamente entre una multitud o en una zona poblada donde ese papel no resulte inusual.
- No concede invisibilidad ni ocultación automática. No sirve en zonas desiertas, áreas restringidas o ante una criatura que inspeccione directamente al personaje. No permite pasar por alto controles de seguridad y no sustituye pruebas físicas de Sigilo.
- Se convierte el requisito de arquetipo de la fuente en un prerrequisito D&D explícito: Disfraz de reserva. No se importa una dedicación de PF2e.


## Voz serena · adaptación de No Cause for Alarm

- Requiere Carisma 13 y competencia en Persuasión.
- Como una Acción, elige hasta un número de aliados igual a tu bonificador de competencia, a 10 pies o menos, que puedan oírte y estén Asustados.
- Cada objetivo obtiene ventaja en la siguiente salvación que realice durante el minuto siguiente para terminar el efecto que le impone Asustado, siempre que ese efecto permita repetir la salvación.
- Se usa una vez por Descanso Largo. No elimina Asustado, no concede una salvación inmediata ni altera la CD o la duración del efecto. La ventaja se consume en la primera salvación correspondiente.
- La adaptación no utiliza los grados de éxito, la tirada contra una CD de Voluntad ni la inmunidad temporal de la fuente. Se resuelve con las salvaciones normales de D&D 5e.


## Ojo del embustero · adaptación de Lie to Me

- Requiere competencia en Engaño.
- Durante una conversación bilateral, si el DM solicita una prueba de Sabiduría (Perspicacia) para determinar si una afirmación que te dirigen es una mentira deliberada, puedes realizar una prueba de Carisma (Engaño) en su lugar.
- No concede ventaja ni modifica la prueba de la otra criatura; solo cambia la habilidad que utiliza el personaje que sospecha.
- No funciona ante un discurso unidireccional, textos, mensajes de terceros, omisiones o engaños involuntarios; tampoco revela automáticamente la verdad.
- Se distingue de Interrogador paciente: este concede ventaja a una prueba de Perspicacia para valorar emociones u ocultación tras una conversación; Ojo del embustero permite sustituir Perspicacia por Engaño ante una afirmación concreta en un diálogo bilateral.


## Montaje veloz · rediseño de Quick Mount

- Requiere Destreza 13 y competencia en Trato con animales.
- Una vez por turno, al montar una criatura dispuesta que sea al menos una categoría de tamaño mayor, tenga anatomía adecuada y esté a 5 pies o menos, o al desmontar de ella, el personaje gasta 5 pies de movimiento en lugar de la mitad de su velocidad.
- El beneficio solo reduce el coste de movimiento. No elimina el requisito de montura dispuesta, no concede movimiento con velocidad 0 o sin movimiento restante y no modifica las acciones de una montura controlada ni la iniciativa de una montura independiente.
- El original PF2e combina Montar y Comandar a un animal y exige Dedicación caballerosa y rango experto en Naturaleza. D&D no usa esa misma acción universal de Comandar a un animal; por eso no se importa. La adaptación conserva las reglas nativas de monturas de D&D y crea una reducción de movimiento sencilla.
- Es diferente de Montura serena, que ayuda a controlar una montura entrenada y refuerza sus salvaciones contra miedo no mágico.


## Estilo de combate acuático · adaptación de Underwater Marauder

- Requiere competencia en Atletismo.
- Cuando estás bajo el agua y careces de velocidad de nado, no sufres la desventaja que las reglas de combate subacuático apliquen a las tiradas de ataque cuerpo a cuerpo con armas contundentes o cortantes.
- La regla no concede velocidad de nado ni modifica el movimiento, la respiración, la capacidad de hablar bajo el agua o las tiradas de ataque a distancia. Tampoco afecta a ataques cuerpo a cuerpo sin arma.
- En D&D 2024, los ataques cuerpo a cuerpo con armas perforantes ya están exentos de la desventaja indicada para criaturas sin velocidad de nado; esta dote no concede un beneficio adicional a esos ataques. Si la mesa usa otra versión, se aplica solo a las armas contundentes o cortantes que esa versión normalmente penalice.
- El rasgo «Off-Guard» de la fuente no se importa: D&D no usa ese estado de PF2e y no se traduce en una reducción de CA inventada.


## Rastros del entorno · lectura de señales de fauna

- Dote D&D original de habilidad, nivel 1; exige Sabiduría 13 y competencia en Supervivencia.
- Tras 10 minutos de inspección de un área natural de hasta 300 pies, permite una prueba de Sabiduría (Supervivencia) CD 13.
- Con éxito, el DM comunica si hay señales observables de paso, alimentación, refugio o anidación de criaturas durante las últimas 24 horas. Cuando los indicios alcanzan, comunica solo una categoría amplia y la dirección general de la actividad más marcada.
- No revela número, especie o identidad exacta, posición actual ni intención, y no confirma que la criatura siga en el lugar. Solo una inspección por área durante 24 horas.
- No duplica Rastreador persistente (seguimiento de una huella o rastro concreto) ni Lector de fauna (interpretación de una bestia que se observa). El nuevo feat inspecciona el área y depende de señales visibles.
- La resolución es manual mediante una prueba D&D; no se añade un escáner de tokens o una revelación automática en Foundry.


## Mimetismo del terreno · adaptación de sigilo ambiental

- Dote D&D original de habilidad, nivel 4; exige Destreza 13 y competencia en Sigilo.
- Al obtenerla se elige un solo entorno: escombros sueltos, matorral denso o nieve acumulada.
- En el entorno elegido permite realizar la acción Esconderse cuando el terreno proporcione ocultación ligera o media cobertura, en vez de exigir siempre ocultación intensa o cobertura de tres cuartos/total.
- La criatura sigue fuera de la línea de visión de todos los enemigos y realiza la prueba normal de Destreza (Sigilo) CD 15. La dote no permite esconderse ante un enemigo que la ve claramente ni evita que la descubran con Percepción.
- No concede ocultación automática, no altera sentidos especiales y no crea invisibilidad mágica. Se mantiene la terminación normal del estado oculto.
- No duplica Huellas ocultas (protección de rastros del grupo) ni Paso de incógnito (infiltración social entre multitudes).


## Mentira cautivadora · mejora de actitud mediante Engaño

- Dote D&D original de habilidad, nivel 1; requiere Carisma 13 y competencia en Engaño.
- Se activa después de una prueba exitosa de Carisma (Engaño) en la acción de campaña **Influir** contra un NPC que entiende al personaje.
- El DM puede mejorar un paso la actitud (Hostil → Indiferente o Indiferente → Amistoso) cuando la mentira aporta información relevante y resulta creíble para la personalidad e intereses del objetivo. Mentiras triviales o contrarias a sus valores no justifican el efecto.
- Una vez por NPC hasta que el personaje complete un Descanso Largo. No aplica a otras pruebas de Engaño.
- La ficha de resultado se envía a los DM. Solo ellos ven el botón para confirmar el cambio; el módulo verifica que el mensaje corresponde a una Influencia exitosa con Engaño, que la ficha tiene la dote, que el objetivo es un NPC y que aún no se ha usado contra él.
- Al confirmar, se usa el control persistente de actitud/bando ya existente. El registro de uso queda en la ficha del personaje y se elimina tras su Descanso Largo. Si falla el cambio de actitud, se intenta revertir el registro.
- La dote no controla la voluntad del NPC, no convierte el chequeo en éxito ni obliga a cumplir solicitudes repugnantes o contrarias a los intereses del objetivo.

## Planificación previsora · equipo adquirido por anticipado

- Dote D&D original general, nivel 4; requiere Inteligencia 13 y competencia en Investigación.
- Una vez desde la última oportunidad real de comprar equipo, permite dedicar 1 minuto a declarar un objeto mundano de equipo de aventura que no se había declarado previamente.
- El objeto debe aparecer en una lista de equipo de D&D 5e, costar 10 po o menos y haber estado razonablemente disponible en el último mercado o asentamiento visitado. Se paga su precio de lista al declararlo.
- El objeto debe caber dentro de la capacidad de carga del personaje. Quedan excluidos armas, armaduras, objetos mágicos o alquímicos, tesoros, servicios, criaturas, vehículos y objetos personalizados.
- Solo puede declararse un objeto y una unidad. No se crean objetos gratis ni se retrotraen compras imposibles.
- El DM comprueba mercado, disponibilidad, precio y carga; el efecto no se automatiza como una concesión gratuita de inventario. El uso se recupera cuando el grupo vuelve a tener una oportunidad real de comprar equipo, no por descanso.
