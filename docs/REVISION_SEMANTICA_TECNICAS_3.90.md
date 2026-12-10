# Revisión semántica dirigida de técnicas · 3.90.0

## Alcance de esta pasada

Esta revisión contrasta descripciones de riesgo con su actividad de Foundry, datos de alcance/área/duración, estados aplicados, límites de blancos y reglas de ruptura. No se han cambiado costes, dados, salvaciones, alcance, activación ni duración; se han hecho explícitas reglas que ya estaban en esos datos.

Esta es una pasada dirigida, no una certificación humana completa de las 953 técnicas. La auditoría automática de 953 entradas sigue siendo un control complementario.

## Correcciones incorporadas

| Técnica | Dato comprobado | Aclaración aplicada |
|---|---|---|
| **Cien pasos** (`cuerpo-cien-pasos`) | La actividad admite cinco criaturas (`target.affects.count = 5`); el recorrido de 60 ft no debe tomar al lanzador como blanco. El daño base es 3d8 contundente y la salvación de Destreza lo reduce a la mitad. | La ficha ahora explica que cada una de hasta cinco criaturas alcanzadas hace su propia salvación, qué ocurre con éxito y fallo, y que el usuario no es objetivo. |
| **La tierra se abre** (`tierra-quiebre`) | La ficha guiada define una esfera de 100 ft de radio; la descripción aplica 50 de daño por turno a edificios. | Se precisa que el daño a edificios se limita a los que están dentro del área. |
| **Presa de acero** (`cuerpo-presa`) | Salvación de Fuerza, 2d6 contundente, estados Agarrado y Apresado, daño recurrente al inicio de los turnos mientras siga atrapado; concentración, máximo 1 minuto. | Se distingue el daño inicial del recurrente y se hace visible el límite de duración y concentración. No se ha añadido una salvación de escape que no figure en los datos. |
| **Red eléctrica** (`rayo-red`) | Cubo de 10 ft, salvación de Destreza, 2d6 de relámpago, Apresado y daño recurrente mientras siga atrapado; concentración, máximo 1 minuto. | Se explican los blancos del área, la salvación, el daño inicial y recurrente y el límite de concentración. No se ha añadido una salvación de escape nueva. |
| **Latido roto** (`pulso-latido-roto`) | Salvación de Constitución, 3d6 necrótico, estado `ecosQuebrado`. | La ficha expresa el resultado en éxito/fallo y la duración de Quebrado: hasta el final del próximo turno de la criatura. |
| **Respiración ajena** (`quietud-respiracion-ajena`) | Salvación de Constitución, 3d6 de fuerza, estado `ecosQuebrado`. | La ficha ahora identifica tirada, daño, efecto y duración sin alterar el resultado. |
| **Sello que destempla** (`sello-destempla`) | Salvación de Constitución, 3d6 de fuerza, estado `ecosQuebrado`. | La ficha ahora identifica tirada, daño, efecto y duración sin alterar el resultado. |

## Ambigüedades detectadas que no he resuelto por inferencia

- **Sombra que ata** (`familia-sombra-ata`): el texto combina «copia tus movimientos» con velocidad 0 para el usuario. Falta decidir con precisión cómo se resuelve el movimiento enlazado y qué ocurre si el objetivo se desplaza en una dirección que el usuario no puede recorrer. No he inventado una regla de seguimiento.
- **Ojos cerrados** (`velo-ojos`): declara salvaciones repetidas al final de cada turno, pero conviene confirmar expresamente si un éxito termina toda la ilusión y el estado, o solo la ceguera.
- **Cielo partido** (`viento-cielo-partido`): indica que el blanco sale fuera del área hasta 30 ft, pero no fija una dirección de expulsión. No he elegido una dirección arbitraria.
- **Empujón de Verbe** (`forma-pura-empujon`): la ficha no fija la distancia de empuje y ya asigna esa resolución al DM. Se conserva esa decisión manual; no se ha añadido una cifra.
- **Esfera del huésped magnético** (`vasija-esfera-magnetica`): la fórmula magnética necesita confirmación del sello por el DM. Ese disparador narrativo ya es intencional y no se ha convertido en un efecto automático al impactar.
- **Sesenta y cuatro cauces** (`cuerpo-sesenta-cuatro`): el recargo de 1 Verbe en la próxima técnica se resuelve por el DM. Se conserva la ventana indicada y no se crea una deducción automática no respaldada por el código.

Estos casos permanecen como preguntas concretas de revisión, no como errores corregidos ni como aprobaciones de reglas.

## Regresiones añadidas

`tests/audit-redaccion.test.mjs` comprueba ahora los límites de blancos, la exclusión del lanzador, la limitación del daño a edificios al área, el daño recurrente de los dos controles y los tres resultados de Quebrado. La generación del catálogo vuelve a reconstruir las fichas a partir de los textos ya revisados.

## Qué falta para cerrar la revisión semántica

1. Continuar revisando por grupos de riesgo las técnicas restantes, con especial atención a controles de duración larga, reacciones, áreas grandes, efectos de herencia y activaciones que requieren decisiones del DM.
2. Resolver las preguntas de reglas anteriores solo con confirmación del autor/DM o con una regla existente verificable.
3. Ejecutar las pruebas funcionales dentro de Foundry. Las pruebas automatizadas no demuestran el comportamiento visual, las sesiones de varios jugadores ni las integraciones Midi-QOL.


## Revisión de las siete vías de escape contra sus definiciones originales

Se cotejaron las frases de la ficha con sus definiciones de generación:

| Técnica | Archivo de origen y definición disponible | Qué falta decidir |
|---|---|---|
| **Suelo de la marea adhesiva** (`forma-agua-adhesiva`) | `tools/shinobi/elements.mjs`: la entrada aplica Destreza al inicio; su límite dice «Repite FUE cada turno» y permite evitar el suelo o abrir paso con agua/corte. | Si repetir Fuerza es una salvación o una prueba; momento exacto; y si abrir paso requiere una acción y qué tirada usa. |
| **Prisión del cristal vivo** (`sangre-cristal-prision`) | `tools/shinobi/addenda.mjs`: Constitución al inicio; Fuerza repetida cada turno; cristal con 25 PG. | Tipo y momento de la repetición, y quién puede atacar el cristal con qué acción. |
| **Casa de los cuatro pilares** (`sello-madera-prision`) | `tools/shinobi/elements.mjs`: Destreza al inicio; Fuerza cada turno o romper una pared de CA 15 y 30 PG. | Tipo y momento de la repetición; acción/ataques válidos para romper la pared. |
| **Coral de las tres colas** (`vasija-isobu-coral`) | `tools/shinobi/threshold-hosts.mjs`: Constitución al inicio; la víctima repite Fuerza cada turno o corta el coral. | Tipo y momento de la repetición; quién puede cortar el coral y con qué acción. |
| **Prisión del cuenco de tierra** (`forma-tierra-prision-absorbe`) | `tools/shinobi/elements.mjs`: Fuerza al inicio; repite Fuerza cada turno; muro CA 16 y 40 PG; la absorción de Verbe se decide manualmente por el DM y solo puede transferir saldo positivo. | Tipo y momento de la repetición; cómo se daña el muro; protocolo de transferencia, que la entrada ya reserva al DM. |
| **Dos montañas que se cierran** (`forma-tierra-rocas-cierre`) | `tools/shinobi/elements.mjs`: Fuerza al inicio; repite Fuerza cada turno; cada pared tiene 40 PG y destruir una abre la salida. Se especifica que no aplasta automáticamente los PG restantes. | Tipo y momento de la repetición; si la víctima, un aliado u otra criatura pueden atacar cada pared y con qué acción. |
| **Nudo de los cinco cauces** (`sello-cinco-elementos`) | `tools/shinobi/crafts.mjs`: Constitución al inicio; repite Constitución cada turno; el bloqueo del depósito se resuelve en mesa y no elimina naturaleza, linaje ni toda la reserva. | Si repetir Constitución es salvación o prueba y en qué momento. La duración del bloqueo depende del estado Apresado; no hay un efecto separado que borre toda la reserva. |

### Hallazgo del generador

`tools/build-shinobi.mjs` tiene un texto predeterminado para controles sin límite propio: «El objetivo repite la salvación al final de cada turno; el éxito termina el efecto». Pero cuando una entrada trae `limite` personalizado, ese texto predeterminado se reemplaza. Las siete entradas anteriores tienen límites personalizados que solo dicen «repite Fuerza/Constitución cada turno»; por tanto, el código **no codifica** para ellas si la repetición es salvación o prueba, si ocurre al final del turno ni si consume una acción.

No sería correcto aplicarles el valor predeterminado por inferencia: el autor puede haber querido una prueba de escape, y las alternativas de romper/cortar una estructura son distintas de repetir una salvación. La ficha las identifica como pasos manuales que el DM debe solicitar; las reglas específicas siguen pendientes de decisión.

## Tres ambigüedades adicionales

- **Sombra que ata** (`familia-sombra-ata`): el texto de la ficha permite inferir una salvación inicial de Fuerza, una repetición al final de cada turno y velocidad 0 para el usuario y la víctima; pero no explica cómo «copia tus movimientos» cuando alguno no puede recorrer la misma trayectoria, ni qué sucede si el usuario está impedido de moverse. El ID no tiene una definición actual localizada en los generadores shinobi consultados; se conserva como entrada histórica, sin reescribirla.
- **Ojos cerrados** (`velo-ojos`): se ve una salvación de Sabiduría inicial y la repetición al final de cada turno. No se especifica expresamente en el texto si el éxito termina toda la ilusión o únicamente la Ceguera. La asociación de nombre con la técnica clásica no es suficiente para inventar el cierre mecánico.
- **Cielo partido** (`viento-cielo-partido`): se especifica salir despedido hasta 30 ft fuera del área y quedar Derribado, pero la actividad solo define el área y la salvación; no guarda un vector o dirección de desplazamiento. La corrección de 3.5 excluye al lanzador del área, pero no establece dirección. El DM debe decidirla conforme a la geometría de la escena.

**Conclusión de esta pasada:** las fichas explican cuándo consultar al DM, pero los siete escapes y estas tres reglas narrativas siguen siendo decisiones de diseño, no defectos que pueda corregir el código de forma segura. No se han añadido salvaciones, acciones, costes, direcciones ni duraciones por suposición.


## Aclaración de traslados con marcas: dos técnicas diferentes

Al revisar las actividades y las pruebas existentes se detectó una colisión de nombres que había llevado a asociar la aclaración a la entrada equivocada:

- **Marca de vuelta** (`sello-vuelta`, grado 5) toca un lugar y permite volver a ese lugar mientras la marca siga activa, si el usuario se encuentra a 5.000 ft o menos. La ficha permite llevar equipo y un aliado tocado. Su duración es 7 días.
- **Marca del Regreso** (`sello-regreso`, grado 3) mueve al usuario junto a una Marca menor propia que siga activa. La actividad nativa conserva 5.000 ft de alcance. El efecto descrito permite llevar una criatura tocada a grado 5 y llegar a una marca propia del mismo continente a grado 7. La llegada, la vigencia de la marca y la validez del destino se resuelven manualmente por el DM; no se ha cambiado el rango nativo.

La prueba de regresión existente para `sello-regreso` requiere que la ficha aclare que el alcance de 5.000 ft de la actividad no se amplía al elegir grado y que el desplazamiento especial se resuelve en mesa. La entrada se ha añadido a la pasada final de textos después de los ajustes 3.67–3.74, para que no la sobrescriban las reconstrucciones posteriores de fichas.

También se ha preservado en **Sello que avisa** (`sello-alarma`) la regla 3.67 que la aclaración final debe conservar: durante 8 horas el sello se pega al intruso y permite saber dirección y distancia como con Marca menor, además de avisar cuando alguien entra en el cubo vigilado.


## Revisión de efectos de gran escala · aclaración confirmada y decisiones abiertas

### Flecha del cielo de Arvem (`mirada-aster-indra`)

El origen de la técnica (`tools/shinobi/eyes-blood.mjs`) define una línea de 150 m, salvación de Destreza, daño de relámpago y mitad con éxito. La actividad generada se muestra como línea instantánea de 500 ft. La descripción podía interpretarse como una zona que seguía dañando a criaturas que la cruzaran después de la descarga. Ahora especifica que cada criatura situada en la franja al resolverse hace su propia salvación, que afecta también a aliados y que la línea no queda como zona persistente. No cambian 500 ft, 13d6, el tipo de daño ni la salvación.

### Tres preguntas pendientes de aprobación

- **El cielo responde** (`rayo-cielo`): la actividad principal define esfera de 120 ft, Destreza y 10d6 relámpago. El texto permite usar una acción en cada turno posterior para descargar rayos sobre hasta seis criaturas elegidas dentro del área, pero no define expresamente el daño ni la salvación de esos rayos posteriores. No asumiré que cada rayo repite la descarga completa de 10d6 ni que utiliza la misma salvación hasta confirmar la regla.
- **El hilo de cada vida** (`rastro-hilo-vida`): el efecto dura 24 horas y dice «una vez por turno» al recibir un ataque o técnica: desventaja al ataque o ventaja en la salvación. El texto no indica si esa protección consume una reacción. Debe decidirse si es una defensa automática limitada por turno o si el usuario elige gastar reacción.
- **Forma última** (`forma-ultima`): la ficha indica que las criaturas que llegan a 0 PG dentro de la esfera no dejan rastro, «salvo las criaturas mayores, que quedan a 1 PG». No define qué categoría hace que una criatura sea «mayor»: tamaño, etapa, VD u otra regla. No he convertido esa palabra en «Grande o superior» ni en una categoría de jefe sin confirmación.

Estos tres puntos quedan anotados como decisiones de diseño del autor/DM, no como errores que pueda corregir el generador por su cuenta.


## 41 vías de escape y estados con repetición de característica

La revisión del texto completo de las 953 técnicas encontró **41 entradas** que nombran una característica repetida. Cuatro también dicen expresamente en otra frase que el intento es una salvación, por lo que la nueva advertencia de ficha se limita a **37 casos sin tipo de tirada explícito**. Su momento se divide así:

- **17 entradas** fijan un momento, normalmente «al final del turno», pero no nombran el tipo de tirada.
- **17 entradas** dicen «cada turno» sin distinguir inicio o final.
- **3 entradas** ni siquiera indican cuándo se repite.

El detalle se incorpora a la ficha del jugador mediante `resolucionTexto`: no presume que una repetición de característica sea una salvación ni que consuma una acción. El mensaje pide que el DM confirme el tipo de tirada y el coste; también señala cuándo falta el momento. No cambia dados, CD, estados, acciones ni efectos.

### 17 entradas que dicen «cada turno» sin fijar inicio o final

`forma-agua-adhesiva`, `forma-tierra-prision-absorbe`, `forma-tierra-rocas-cierre`, `hilo-totsuka`, `mirada-orbe-luna`, `sangre-varro-clematide`, `sangre-cristal-prision`, `sangre-magnetismo-oro`, `sello-madera-prision`, `sello-cinco-elementos`, `sello-madera-dragon`, `sello-madera-flores`, `sello-palabra-calabaza`, `sello-vasija-llamada`, `umbral-kamui-izquierdo`, `vasija-isobu-coral`, `vasija-arbol`.

### 3 entradas sin momento indicado

`pacto-serpientes-manos`, `pacto-insectos-esfera`, `quietud-materia-despierta`.

### 21 entradas con momento indicado pero sin nombrar el tipo de tirada

`forma-burbuja-trampa`, `ceniza-estallido`, `destello-lanza`, `hilo-hormiga`, `hilo-hilos-sombra`, `mirada-carmesi-sangre`, `mirada-aster-voluntad`, `pacto-abejas`, `pacto-jauria-tierra`, `pacto-estomago-sapo`, `quietud-puertas-dios`, `sangre-esporas`, `sello-cadenas-adamantinas`, `vasija-gyuki-tinta`, `vasija-shukaku-sello`, `velo-cuervos-sonados`, `velo-flauta-cautiva`.

No todas son necesariamente errores: algunas pueden haber sido concebidas como pruebas de característica y otras como salvaciones. La corrección segura es avisar de la decisión que falta en la ficha y dejar el dictamen al autor/DM, no reescribir todas las reglas por analogía.


**Exclusiones de la advertencia:** `pulso-nervios-desorden`, `divino-seyra-nudo`, `divino-nerys-canto` y `velo-coro-sabio` nombran en otra parte una salvación repetida. Siguen bajo revisión de balance y funcionamiento, pero no reciben el aviso «no aclara si es salvación o prueba».


## Segunda pasada · Aplicaciones tácticas de información, movimiento y apoyo

Se añadieron ejemplos limitados en `scripts/verbe-doble-uso.js` para 19 técnicas que el filtro de usos en escena señalaba o que necesitaban expresar mejor su utilidad táctica:

- **Hilo de Verbe:** recuperar un objeto suelto o mantener tensa una trampa ya montada durante una maniobra.
- **Pacto:** compartir sentidos, localizar criaturas invocadas y enviar un mensaje breve para coordinar avance o retirada.
- **Rastro:** reconocer una firma ya registrada y localizar a una criatura marcada dentro de su alcance.
- **Quietud:** percibir pasos sobre la tierra, cruzar superficies delicadas, salir del foco sin provocar ataques de oportunidad, afirmarse ante fuerzas del entorno y aplicar un golpe preparado contra un obstáculo físicamente vulnerable.
- **Umbral y Vasija:** registrar un punto de reunión y consultar voluntariamente a la entidad vinculada.
- **Sangre y legados:** señal de fuego, crecimiento vegetal sujeto al espacio real, respuesta del Eco ante peligro mortal, resistencia frente a daño ambiental y rescate de un aliado voluntario mediante un lazo con anclaje.

Estas notas se muestran como **APLICACIÓN TÁCTICA** en la ficha del jugador. No alteran actividad, tirada, coste, alcance, duración, usos, Concentración ni requisitos. En particular, no conceden daño, CA, movimiento, acciones, reacciones ni ventajas adicionales: explican cómo aprovechar el efecto que ya existe en una escena con presión.

### Regresión

`tests/scene-use.test.mjs` comprueba que las 19 entradas están en el catálogo, que la nota aparece tanto en el texto como en la ficha visible y que la clasificación reconoce ambas situaciones. La lista automática de técnicas que requieren lectura manual se debe regenerar en CI; sus resultados siguen siendo candidatos editoriales, no defectos confirmados por sí solos.

### Lo que no se cierra por analogía

No se inventan usos de combate para abrir un ojo cuando su facultad activa depende de la etapa y de otras técnicas aprendidas; tampoco se añaden usos secundarios a una técnica de recuperación de Verbe, una reacción puramente defensiva o un ataque cuya única aplicación externa exigiría inventar una nueva regla de objetos. Esos casos necesitan revisar el efecto concreto o conservar la marca pendiente.

### Aplicaciones externas verificables de Forma

Se añadieron cinco ejemplos limitados al segundo contexto de Forma:

- **Andar por muros:** usar la superficie continua de paredes, techos o agua para explorar y alcanzar una cornisa; mantiene Concentración y no atraviesa materia.
- **Manto de humo:** ocultar una ruta o punto de reunión mediante oscuridad temporal; no vuelve invisibles a los personajes y el viento fuerte lo dispersa.
- **Parapeto:** aprovechar el muro de 3 m × 1 m y sus CA/PG ya definidos como cobertura de una zona de trabajo, suministros o atención.
- **Paso de humo:** reposicionarse durante una infiltración o retirada con la prueba de Percepción y la pérdida de contacto visual ya descritas; no atraviesa obstáculos ni concede invisibilidad.
- **Pies de viento:** aprovechar el triple de salto para un hueco de exploración bajo las reglas normales de salto y aterrizaje, sin prolongar el efecto más allá del turno.

La prueba de catálogo y ficha ahora cubre 24 aplicaciones nuevas fuera de Vida: las 19 de información, rastreo, coordinación, protección y rescate más estas cinco de Forma. El filtro de escena se regenera en CI para recalcular sus candidatas.
