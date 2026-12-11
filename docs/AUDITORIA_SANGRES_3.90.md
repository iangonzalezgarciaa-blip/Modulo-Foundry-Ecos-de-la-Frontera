# Auditoría de legados de sangre · 3.90

## Alcance y regla de diseño

El catálogo de legados de `tools/nimerios/legados.mjs` contiene **21 árboles**. Cada uno reúne una Marca, tres ramas de tres escalones (Débil, Media y Plena) y un Destino. La expansión asigna la Marca a sangre Rastro o superior; los escalones de rama se abren a nivel 3, 7 y 13, con costes de 2, 3 y 4 Trazos; el Destino exige nivel 17, sangre Plena y el tercer escalón de una rama, y cuesta 6 Trazos. La progresión está definida en `tools/expand-legados.mjs`.

La regla aprobada para esta revisión es que un don hereditario debe ser **una ventaja excepcional frente a una técnica corriente de acceso comparable**, no necesariamente más daño. Puede superar los límites normales mediante una facultad pasiva única, una defensa extraordinaria, información que ninguna técnica ordinaria ofrece, una modificación permanente de otra rama o un efecto de campaña. La contrapartida debe estar escrita y ser real: frecuencia, requisito de sangre, acción, concentración, exposición, Agotamiento o consecuencia narrativa. No debe depender de que el DM improvise un coste después de activarlo.

Un don hereditario no se convierte automáticamente en una técnica de Verbe. Sus efectos de legado siguen concediéndose y resolviéndose mediante la progresión de sangre y la autorización del DM. Esta auditoría no inventa nuevos dioses, linajes ni revelaciones.

## Revisión de identidad y potencia

| Legado | Facultad distintiva que ya lo separa de una técnica común | Punto que todavía necesita precisión |
|---|---|---|
| Sangre Antigua · Maethra | Sobrevivir a caer a 0 PG, adoptar formas bestiales conservando el Verbe y entrar en el sueño de otra criatura | Definir cuándo se dispara cada protección, si exige reacción y qué ocurre ante daño masivo o una criatura que no sueña |
| Ojo de vidrio · Ikkra | Ver lo invisible y a través de piedra, conservarse ante un golpe mortal y mantener dos enjambres | Definir qué cuenta como piedra, cómo se detecta una criatura oculta y el máximo real de enjambres simultáneos |
| Sangre de marea · Thalos | Convertirse en agua, sostener dos Concentraciones y afectar a un grupo entero con la marea | Fijar acción, área exacta, salvación, duración y compatibilidad con otras fuentes de Concentración |
| Sangre de brasa · Ignis | Ignorar resistencias al fuego, proteger a aliados y detonar material preparado | «Mano de fragua» ofrece dos resultados distintos; debe fijar qué elige el usuario, duración y cómo se resuelve el metal |
| Sangre que presiente · Orun | Actuar sin línea de visión, teletransportarse, repetir resultados y revertir el último asalto | El retroceso temporal requiere un coste de historia decidido antes de usarlo; definir qué estados, recursos y decisiones se revierten |
| Sangre de aurora · Nerys | Congelar un área, levantar un glaciar y castigar la ruptura de un juramento | Precisar alcance de «quien rompe una promesa», cómo se prueba la ruptura y qué defensas normales todavía pueden aplicarse |
| Sangre de vendaval · Ashka | Comunicación a distancia, percepción a través de aves, vuelo y tormenta persistente | Definir si el vuelo es permanente, cómo se mantiene el vínculo con el ave y qué información transmite el viento |
| Sangre de hueso · Varro | Armadura natural, resistencia física, control de metal y reducción del coste de Sello | «Arrancar el metal de una armadura» necesita una prueba, tiempo, efecto sobre el portador y límite por tamaño |
| Sangre del alba · Vhaeros | Resistencia a todo daño durante un asalto, forma de dragón y presión que causa Agotamiento | Especificar si la resistencia incluye daño verdadero, cómo se resuelve la forma y qué criaturas pueden sufrir el Agotamiento |
| Ojo que registra · Aster | Copiar técnicas vistas, conservar varias copias y materializar una página | La copia debe conservar los requisitos, costes, restricciones de sangre, usos altos y consecuencias del original |
| Ojo que arropa · Nocta | Invisibilidad en oscuridad, sueño inducido y dar cuerpo a una criatura soñada | Definir qué rompe invisibilidad, límites de PG/VD, órdenes, duración y si el sueño exige Concentración |
| Sangre de muralla · Bastio | Impedir desplazamiento y derribo, resistir el primer golpe de aliados y mantenerse en pie a 0 PG | Definir si «terreno imposible» detiene también vuelo, teletransporte o criaturas enormes; fijar el disparador de protección |
| Sangre de savia · Verde | Convertirse en árbol inmune a armas, crecer un bosque y evitar morir mientras conserve recuerdo | Precisar qué daños afectan al árbol, cuánto tarda en crecer el bosque y qué significa exactamente «no morir del todo» |
| Sangre de hogar · Cendra | Crear Santuario tras dormir, transformarse en humo y crecer hasta una forma gigantesca | Establecer qué cuenta como dormir en un lugar, qué detecta el humo y los límites de tamaño, carga y duración de la forma |
| Ojo de aguja · Ennia | Resucitar a alguien muerto hace menos de un minuto, tratar heridas y ver puntos débiles | La resurrección debe especificar qué muertes admite, coste, estado al volver y frecuencia de uso |
| Ojo de la balanza · Moneta | Repartir daño, impedir ataques de un deudor y cambiar un recurso por otro | Definir quién confirma el valor equivalente y cómo se evita convertir una deuda narrativa en control permanente |
| Sangre de despedida · Ahnkree | Cambiar el cuerpo, regresar a un lugar anterior y devolver a alguien a donde estaba un día atrás | Determinar qué se revierte del equipo, memoria, daño, tiempo transcurrido y efectos sobre terceros |
| Sangre de despedida · Gracefeel | Viajar por el camino de los muertos, hablar con difuntos y dar un turno final a quien está a 0 PG | Definir qué ocurre si el muerto no puede hablar, qué significa «donde murió alguien» y los límites del turno extra |
| Sangre de rastro · Cazador | Ocultar el rostro, tomar el de una víctima y debilitar criaturas de VD elevado | Aclarar duración del rostro robado, qué recuerdos reproduce y cómo se aplica Brecha contra una criatura de VD 10 o más |
| Sangre de nudo · Seyra | Traer a un aliado desde cualquier lugar, sostener a dos personas en una caída y compartir destinos | Establecer si traer al aliado exige consentimiento, qué ocurre en espacios sin salida y cómo se comparte el daño |
| Sangre de umbral firme · Dhoren | Sellar puertas, consagrar Santuarios y abrir un paso a un refugio de las Luces | Definir qué cierres pueden sellarse, qué fuerza rompe el sello y quién puede atravesar la puerta de refugio |

La tabla identifica facultades existentes; no afirma que cada una esté automatizada en Foundry. Muchas siguen siendo beneficios de mesa confirmados por el DM.

## Excepción hereditaria implementada en esta revisión

**Dos océanos · Thalos, rama Marea, escalón Plena (`legado-thalos-1-3`).** El legado autoriza mantener una segunda Concentración aunque su grado supere el máximo ordinario que permite Dos hilos. Para activar esta excepción, el personaje debe tener exactamente una Concentración previa activa y esa técnica previa y la nueva deben ser de Agua. No permite una tercera Concentración y no se aplica a técnicas de otras naturalezas. La regla está integrada en `scripts/verbe-progression.js` y en el consumo nativo de `scripts/verbe.js`; las pruebas de progresión verifican tanto las condiciones positivas como las negativas.

Esta es una mejora de sangre más allá de una técnica ordinaria: rompe de forma selectiva un límite general del sistema, pero restringe esa excepción a la especialidad hereditaria de Thalos. Se mantiene separada de la dote general Dos hilos.

## Criterio de superioridad hereditaria

1. **Marca:** identidad de nacimiento, percepción, resistencia o acceso único. No tiene que ganar un combate por sí sola.
2. **Débil:** debe ofrecer una ventaja concreta superior a una técnica de grado bajo dentro de su especialidad. Una pasiva permanente puede equivaler a una técnica porque no consume Verbe ni acción cada vez.
3. **Media:** debe cambiar una escena o combate de forma visible. Las facultades de control, defensa o movilidad deben tener objetivo, alcance, acción, duración y resistencia claramente definidos.
4. **Plena:** puede romper una regla corriente del Verbe —por ejemplo, mantener dos Concentraciones o alterar una resolución temporal—, pero debe tener un límite fuerte y explícito.
5. **Destino:** es excepcional y ligado a la historia. Su poder no debe confundirse con una técnica de compra ordinaria ni concederse automáticamente por alcanzar nivel 17.

No se añadirá daño a todos los legados para hacerlos «más fuertes». Eso borraría su identidad: una herencia de información, protección, medicina, viaje o materia debe superar a una técnica común en su propio ámbito.

## Excepción Imparable del choque · 3.90

Tres técnicas del catálogo reciben una excepción estrecha:

- **Puño de la montaña** (`forma-tierra-puno-montana`).
- **Puerta que colapsa** (`umbral-puerta-colapso`).
- **Latido de la sangre** (`sangre-latido-antiguo`), técnica que exige una herencia.

No pueden interceptarse con una contratécnica ni elegirse como contratécnica. Al liberarlas, el usuario sufre **1 nivel obligatorio de Agotamiento**, sin salvación, resistencia, reducción ni transferencia. Si pagar el precio superaría el máximo de Agotamiento, la activación se bloquea antes de usar la técnica.

«Imparable» se refiere al **choque de técnicas**: no elimina la Sustitución ni otras defensas previas, no ignora una salvación, la cobertura, la inmunidad o una condición que impida actuar. El perjuicio no puede evitarse una vez liberada la técnica. Así la excepción tiene un precio cierto sin convertirla en un impacto automático contra cualquier objetivo.

## Estado de esta pasada

Esta pasada implementa el mecanismo Imparable y su precio para las tres técnicas indicadas, y establece la matriz de revisión de los 21 legados. **No se declara terminada la reescritura mecánica de los 231 beneficios hereditarios**: los efectos ambiguos de la tabla requieren una pasada específica, conservando su identidad y sin inventar canon. Las comprobaciones de código no sustituyen la verificación de los efectos dentro de la mesa real.


## Sincronización del índice y clasificación de los efectos heredados

La pasada de auditoría encontró que `docs/DOTES_Y_OBTENCION.json` conservaba requisitos antiguos para los 231 dones: faltaban los IDs de sangre, la fuerza mínima y la concesión del DM. `ajustes-374` ahora sincroniza nombre, coste, requisitos y clasificación de uso desde el catálogo expandido, y falla si falta una entrada hereditaria en el índice.

La cobertura mecánica ahora distingue cuatro estados: **221 dones siguen siendo Texto/mesa; seis tienen lógica propia verificada por pruebas (`Marea que sube`, `Dos océanos`, `Presión`, `Un latido antes`, `Manos de aprendiz` y `Alas`); uno (`Cuerpo de agua`) tiene actividad propia; y tres tienen automatización parcial: `Frío que canta` (Nerys), el aumento de velocidad de `Paso del vendaval` (Ashka) y el nado de `Pulmón de marea` (Thalos)**. Las facultades sensoriales de Frío, la exención de ataque de oportunidad de Paso y la respiración subacuática de Pulmón siguen manuales. No se presentan los 231 beneficios como plenamente automatizados.


## Auditoría mecánica detallada · bloque 01

Alcance: **Maethra, Ikkra, Thalos e Ignis** (44 dones: cuatro Marcas, doce beneficios por árbol contando tres ramas y Destino). La prueba de requisitos recorre cada árbol y cada sublinaje declarado, comprobando que las once dotes del árbol sean adquiribles por cualquiera de los linajes admitidos, con sangre Plena para satisfacer el mínimo más alto y sin quitar la concesión expresa del DM.

### Maethra · 11/11 Texto/mesa

- **Hija del primer sueño:** «no te atacan primero» protege frente a una iniciativa hostil espontánea, pero no define si se aplica a una bestia que defiende crías, territorio o una orden. No equivale a amistad ni control.
- **Raíz que sostiene:** especifica dos disparadores (Derribado y desplazamiento forzado), pero no determina si puede negarse a ambos efectos de un mismo ataque a la vez, ni si teletransporte cuenta como desplazamiento forzado.
- **Bosque en la sangre:** el coste mínimo de 1 Verbe evita técnicas gratuitas; falta precisar si el aumento de 1,5 m se añade a cada dimensión de la plantilla o solo al radio/longitud principal.
- **Jardín de la Madre:** círculo de 9 m durante 1 minuto; falta decir si 9 m es radio y si la curación 1d8 ocurre una vez por turno de cada aliado o una sola vez por ronda.
- **Lengua de las bestias:** se describe «como el conjuro, siempre», pero falta decir si el legado permite iniciar el diálogo sin límite de usos y si reproduce el conjuro completo o solo comprensión verbal.
- **Manada prestada:** VD máximo = mitad del nivel y duración de 1 hora; faltan número máximo de criaturas, perfil de estadísticas (criatura local o bloque de VD equivalente) y el modo de mando.
- **Forma de la Madre:** VD máximo = nivel ÷ 3 y conserva Verbe/técnicas de Cuerpo; falta delimitar qué rasgos físicos/acciones de la bestia sí se obtienen, equipo, PG y si una transformación termina al quedar Incapacitado.
- **Dormir sin miedo:** Dado de Golpe extra al dormir y protección contra Hechizado; «nadie te encanta» debe distinguir inmunidad a la condición de protección frente a todo efecto que pueda encantar.
- **Paso por el sueño:** exige tocar a una criatura dormida; faltan duración de la conversación, si el objetivo puede resistirse y qué ocurre si despierta durante la visita.
- **El sueño que te sueña:** al caer a 0 PG vuelve con PG iguales al nivel, una vez por Descanso Corto; falta aclarar si se dispara antes de comprobar muerte instantánea y qué ocurre con estados/efectos que ya estaban activos.
- **Despertar a la Madre:** sigue siendo un hito narrativo del DM; no se concede un poder numérico automático por comprarlo.

### Ikkra · 11/11 Texto/mesa

- **Ojo facetado:** detecta a 9 m quién tiene el Verbe despierto; falta precisar si necesita línea de visión y si atraviesa cobertura total.
- **Ala de vidrio:** +1 CA contra ataques a distancia y protección frente a Cegado por humo/destello; falta identificar expresamente ataques de arma y conjuro a distancia, y si la protección es inmunidad a Cegado o solo a esas fuentes concretas.
- **Mil facetas:** visión a través de 1,5 m de piedra y detección de invisible a 9 m; falta delimitar piedra trabajada/natural, capas sucesivas y diferencia entre ver la criatura y descubrir a una criatura escondida. No debería interpretarse como visión a través de otros materiales.
- **El vidrio no se rompe:** el disparador es un golpe que dejaría a 0 PG y recibe la mitad del daño; falta indicar si el daño reducido aún puede dejar al usuario a 0 PG y cómo se resuelve el redondeo.
- **Colonia que escucha:** la alerta de insectos evita la sorpresa y da ventaja para encontrar escondidos; falta definir si funciona en sitios sin insectos y si la ventaja requiere una prueba de Percepción/Investigación.
- **Enjambre de vidrio:** 2d6 cortante a enemigos a 1,5 m al inicio de su turno por 1 minuto; falta fijar si el enjambre se mueve contigo, si cada criatura recibe daño en cada inicio de turno y cómo termina antes de tiempo.
- **Reina de la colonia:** descuento de 2 Verbe y dos enjambres simultáneos; falta fijar coste mínimo y si dos es el límite total, no dos adicionales.
- **Guardia sin sueño:** seis horas de guardia para un Descanso Largo; falta aclarar si sustituye al sueño o al bloque completo de descanso que exige la campaña.
- **Ver venir:** PB usos por Descanso Largo, sin gastar reacción; la elección debe quedar situada antes de la tirada de ataque. Falta aclarar si se puede usar contra ataques de área o ataques que no te eligen como blanco.
- **El ojo del sueño:** lectura de sueños a 9 m y visión del mapa de Verbe del valle; esta última facultad necesita alcance y nivel de detalle adjudicados por el DM, para evitar que signifique omnisciencia.
- **Ala que vuelve:** retorno de alguien del camino de la muerte una vez en la vida; el precio es narrativo y necesita aprobación previa del DM, no una resurrección automática sin coste.

### Thalos · 11/11, con 5 excepciones de runtime

- **Pulmón de marea (automatización parcial):** el módulo concede velocidad de nado igual a la velocidad caminando mediante `@attributes.movement.walk` y Active Effect Upgrade (modo 5), por lo que no reduce una velocidad de nado superior de otra fuente. La respiración bajo el agua sigue siendo manual; no se añade una propiedad ficticia ni inmunidad a ahogamiento.
- **Marea que sube (lógica propia):** el runtime exige que el blanco ya tenga Empapado y que la técnica de Agua haga daño; entonces añade Grieta. No se activa si Empapado aparece después del impacto o si la técnica no causa daño.
- **Cuerpo de agua (actividad propia):** Acción, 1 Descanso Corto, resistencia a contundente/perforante/cortante durante 1 asalto. La actividad propia y su recuperación están probadas; el paso por rendijas sigue siendo adjudicación espacial del DM.
- **Dos océanos (lógica propia):** la excepción admite exactamente una Concentración anterior y ambas técnicas deben ser de Agua. No permite una tercera Concentración ni se aplica a otras naturalezas.
- **Peso del fondo:** añade 1,5 m a empujones y derribos; falta aclarar si afecta solo al desplazamiento forzado causado por el usuario o también a efectos de terceros.
- **Presión (lógica propia):** el runtime reserva una única activación por turno del portador, solo en combate y con una técnica de Agua que haga daño. En una técnica que daña varios blancos, la primera criatura procesada por el hook recibe Desequilibrado; el texto se ajusta para explicitar ese límite.
- **Lo que el mar guarda:** afecta a enemigos a 9 m con salvación de FUE; falta CD, si 9 m es radio y duración concreta de Quebrado.
- **Voz de los ahogados:** permite hablar con muertos que murieron en el agua; falta definir si requiere cadáver/espíritu presente y si la conversación tiene límite de preguntas.
- **Brazo del ahogado:** Apresado con salvación de FUE a 9 m durante 1 minuto; falta definir la repetición de la salvación y cómo se rompe el agarre.
- **Marea de los que vuelven:** aliados ahogados combaten 1 minuto; faltan cantidad, bloques de estadísticas, iniciativa, órdenes y número máximo.
- **Lo que se oculta en el fondo:** destino narrativo. No se traduce a invocación automática ni a una criatura concreta.

### Ignis · 11/11 Texto/mesa

- **Calor ordenado:** resistencia al fuego y no recibir daño del fuego que el propio portador prende; falta precisar si cubre solo llamas originadas por él o también técnicas de otros que él haya preparado.
- **Fuego que ordena:** agrega Brecha si el blanco ya tenía Brecha; falta decir si el segundo efecto se acumula, prolonga o renueva la existente. La Brecha básica se consume al recibir el siguiente daño, por lo que la diferencia cambia su potencia.
- **Sentencia:** ignora resistencia al fuego durante 1 minuto contra una criatura marcada; no ignora inmunidad. Faltan acción y alcance de marcado.
- **El que encabeza:** aliados a 9 m suman el bono de competencia a salvaciones contra miedo y fuego; falta delimitar qué salvaciones de fuego incluye y evitar duplicar el bono de competencia si ya se suma.
- **Mano de fragua:** ofrece elegir entre desventaja o 1d6 de fuego por turno al calentar metal; falta acción, duración, salvación y qué tiradas reciben desventaja. No se presupone el conjuro Heat Metal.
- **Detonación:** 4d6 de fuego en 3 m sobre algo tocado el turno anterior; falta definir si 3 m es radio, salvación de DES, si el objeto se destruye y si el usuario puede excluir aliados.
- **La forja del mundo:** «técnicas pesadas de Fuego no abren tu guardia» necesita una definición exacta de qué estado/penalización elimina y qué se considera técnica pesada.
- **Fuego del hogar ajeno:** detecta fuego a 1,5 km; falta distinguir una llama pequeña de una fuente grande y si requiere línea de visión.
- **Luz que guía:** una llama propia conduce a una criatura elegida durante un día; falta definir si entrega dirección/distancia o camino transitable, y si necesita que la llama siga encendida.
- **Brasa oculta:** permite almacenar una llama dentro de una criatura y liberarla como acción adicional para 6d6; falta procedimiento de implantación, salvación, duración, detección y alcance al liberarla.
- **Heredero de la llama:** hito de historia; no concede automáticamente una criatura aliada ni un poder de combate.

**Resultado del bloque:** Maethra, Ikkra e Ignis conservan sus 33 beneficios en mesa. Thalos mantiene seis beneficios manuales; `Marea que sube`, `Dos océanos` y `Presión` tienen lógica automática; `Cuerpo de agua` tiene actividad propia; `Pulmón de marea` automatiza solo el nado y conserva manual la respiración acuática. No se inventan efectos para completar la parte narrativa. Las pruebas comprueban los sublinajes permitidos, los requisitos y la retirada de efectos al perder la sangre.


## Verificación estructural y de herencias · 3.92.34

La verificación automatizada de este corte comprueba **21 árboles y 231 beneficios de legado** (11 por árbol: Marca, nueve escalones y Destino). El total de 231 se refiere a los beneficios de los árboles; el resumen del expansor suma además las dos dotes de enseñanza del Verbe, por lo que su mensaje global muestra 233.

La prueba nueva verifica:
- IDs únicos y la existencia de las 21 raíces, sus Marcas y Destinos.
- Tres ramas por árbol, con escalones de nivel 3/7/13, fuerzas Débil/Media/Plena y costes 2/3/4 Trazos.
- Cada escalón exige el anterior de su propia rama; el Destino exige nivel 17, fuerza Plena y un tercer escalón de cualquiera de las tres ramas. Todos los dones siguen siendo concedidos por el DM.
- La clasificación de automatización coincide con las rutas verificadas: **221 en la mesa, 6 automáticas, 3 de automatización parcial y 1 de uso activo**.
- La familia que corresponde a cada raíz se transmite a todos sus sublinajes declarados; con fuerza «Sin sangre» no se hereda.

La prueba de integración de «Dos océanos» usa ahora `forma-burbuja-transporte`, «Burbuja del viajero», una técnica real del catálogo que declara Agua y Concentración. Ya no cambia manualmente la naturaleza de una técnica ajena para simular el caso.

Se precisa la frase de **Presión** para que coincida con el hook probado: se activa durante el turno propio en combate, sobre la primera criatura a la que la técnica de Agua cause daño, solo una por turno y nunca si no hubo daño. No se altera el efecto ni se añade una excepción nueva.

Esta verificación estructural no convierte los 221 beneficios manuales en automatizaciones. Las tres automatizaciones parciales cubren la resistencia al frío de Nerys, los 3 m de velocidad caminando de Ashka y la velocidad de nado de Thalos; la percepción del hielo, la exención de ataque de oportunidad por criatura y la respiración acuática siguen siendo manuales.

## Validación al cambiar de linaje · 3.92.34

La revisión de runtime detectó que algunas rutas consultaban la lista bruta de dotes guardadas, en vez de la lista que sigue cumpliendo sus requisitos actuales. Esto podía dejar activa una excepción de Thalos después de que el DM sustituyera la sangre del personaje.

La corrección no borra compras ni decisiones anteriores: las dotes de la sangre anterior permanecen registradas en la ficha. Sin embargo, las rutas de ruptura (Marea que sube y Presión) reciben ahora la lista validada por `dotesActivas`, y el permiso de Concentración de Dos océanos comprueba `doteActiva`, incluyendo sangre, fuerza mínima y prerrequisitos de la rama. Al cambiar de linaje, sus efectos dejan de aplicarse; no reaparecen hasta que la ficha vuelva a cumplir los requisitos. La prueba de integración cambia un personaje de Thalos a Ikkra y verifica que ya no pueda sostener una segunda Concentración de Agua de grado alto ni gastar Verbe en el intento.

Este comportamiento conserva la dote aprendida como registro histórico y evita otorgar simultáneamente beneficios incompatibles. No se confiscan Trazos ni se elimina una dote de la hoja por un cambio narrativo del DM.
