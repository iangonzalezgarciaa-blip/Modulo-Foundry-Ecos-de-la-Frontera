# Auditoría de Sustitución, choque y herencias

## Estado

**Rediseño autorizado el 19 de diciembre de 2026:** Sustitución deja de ser un intercambio físico con señuelos y pasa a ser una reacción de Velo. La lógica anterior de señuelos, objetos, Sustitución amplia y trampas que aparece en los apartados históricos siguientes queda **obsoleta** y no describe el comportamiento actual.

La nueva regla crea una copia ilusoria temporal en la casilla original, mueve al defensor a una casilla adyacente libre y excluye al personaje de la resolución del ataque. La tarjeta de la técnica describe disparadores, límites, umbral de margen, coste base y recargos por margen y diferencia de grado. Las cuatro dotes antiguas conservan sus identificadores para compatibilidad de fichas y se convierten en una progresión de nivel 5/9/13/17. La prueba real en Foundry sigue pendiente de validación de mesa.

Archivos inspeccionados:
- `scripts/verbe-clash.js`
- `scripts/verbe.js`
- `scripts/verbe-334.js`
- `scripts/verbe-training.js`
- `scripts/verbe-progression.js`
- `scripts/verbe-327.js`
- `tools/build-shinobi.mjs`
- `tools/expand-shinobi.mjs`
- `tools/expand-divinity.mjs`
- `tools/divinity-catalog.mjs`
- `tools/evolve-catalog.mjs`
- `docs/CHOQUE_4.md`
- `tests/clash.test.mjs`
- `tests/revision.test.mjs`

---

> **Nota histórica:** los apartados 1–12 que siguen describen la versión física anterior de Sustitución. Se conservan solo como registro de decisiones y código retirado; no son reglas vigentes ni instrucciones de implementación. Consulta “Sustitución ilusoria · rama Velo” en `docs/MANUAL.md` para la mecánica actual.

## 1. Historial de la implementación física anterior

La primera inspección de esta auditoría describió incorrectamente tres defectos (intercambio, geometría de área y validación del señuelo). Al volver al código actual de la rama, confirmé que **esas tres partes ya están implementadas**. Quedan aquí documentadas para no duplicar trabajo.

### 1.1 El intercambio físico ya está implementado

`usarDefensaInterno` resuelve el señuelo elegido, valida las dos posiciones y usa `scene.updateEmbeddedDocuments("Token", intercambio)` para intercambiar la posición del personaje con la del objeto. Si falla el guardado del coste o del uso de la reacción, intenta restaurar las posiciones originales y elimina los efectos temporales creados durante ese proceso.

En los flujos Midi-QOL y nativo, `redirigirBlanco` reemplaza al token original por el token señuelo en las listas de objetivos del lanzamiento. Así, la técnica puede continuar contra los demás objetivos y el impacto se dirige al señuelo.

### 1.2 Sustitución amplia ya comprueba la geometría de la plantilla

`defenderArea` exige una plantilla de área y una actividad con daño no curativo. Con la dote `sustitucion-amplia`, el selector solo muestra señuelos cuya huella completa queda fuera del área; después intercambia los tokens y redirige el objetivo al objeto.

No se limita a áreas con salvación de Destreza. La dote añade un recargo de 2 Verbe al coste de la Sustitución. Si el señuelo permanece dentro de la plantilla, no aparece como opción válida.

### 1.3 Validación del señuelo y herramienta del DM ya existen

La función `validarSustituto` exige:
- un token distinto del usuario y marcado por el DM con `ecos-frontera.senueloSustitucion`;
- una ficha NPC sin propietario jugador y con puntos de golpe;
- que no sea un token incorporado al combate;
- que ambos tokens estén en la misma escena;
- tamaño igual o menor que el del usuario;
- distancia dentro del alcance y un intercambio espacial posible, sin superposición ni salida de los límites de la escena.

La herramienta del DM ya está en la barra de Tokens: **«Marcar/desmarcar objeto señuelo para Sustitución»** (`ecosSenuelo`, registrada en `scripts/main.js`). El DM selecciona exactamente un token de escenografía; el botón comprueba que tenga ficha NPC y PG, y alterna la marca. Por tanto, no hace falta crear otra herramienta para marcar objetos.

Limitación deliberada actual: el señuelo debe ser un token con ficha NPC y PG; una imagen del mapa, Tile, dibujo o pieza de escenografía sin ficha no puede recibir un impacto de dnd5e y no se admite como sustituto.

### 1.4 Defectos reales corregidos en esta continuación

**Medición de distancia:** antes se calculaba una distancia euclidiana simple y se ignoraban las reglas diagonales de la escena. Ahora se utiliza `canvas.grid.measurePath` cuando está disponible y se convierten las unidades de la escena a pies, que es la unidad del alcance de Sustitución. Se admiten pies, metros, kilómetros, centímetros, milímetros, pulgadas, yardas y millas. Las etiquetas de unidades personalizadas se interpretan como pies.

**Bordes de áreas:** antes el muestreo de la huella podía dejar espacios entre puntos, en especial en un borde estrecho. Ahora divide cada lado de la huella en intervalos de hasta 4 píxeles e incluye siempre los cuatro extremos. Si no hay una API geométrica válida para conocer el área, la función falla de forma segura y no considera al objeto fuera de ella.

Se añadieron regresiones para las reglas de medición de Foundry, escenas métricas, escenas en pies, diagonales y solapes estrechos en el límite del área.

### 1.5 Dotes y automatización: estado actualizado

Las tres dotes de Sustitución ya tienen una función definida:
- `sustitucion-amplia`: habilita la sustitución frente a áreas compatibles, siempre que la huella completa del señuelo quede fuera de la plantilla.
- `sustitucion-lejana`: fija el alcance máximo en 30 ft.
- `sustitucion-trampa`: permite preparar la trampa durante la misma reacción de Sustitución. Solo se dispara si el ataque directo impacta al señuelo y el atacante queda a 5 ft o menos; causa 2d6 de fuerza, salvación de Destreza para mitad y Derribado solo si falla. El uso se consume al dispararse y se renueva con Descanso Corto. La integración con Midi-QOL y el límite del flujo nativo están descritos en el apartado 12.

La mejora `sust-distancia` admite como máximo dos mejoras de +5 ft cada una (10 ft base hasta 20 ft); `sustitucion-lejana` fija el alcance en 30 ft. El cálculo aplica el tope también a datos históricos o alterados. `sust-control` reduce el recargo por diferencia de grado, no añade distancia.

No queda ninguna de estas tres dotes como promesa sin parámetros. Sin Midi-QOL, el disparo de la trampa se resuelve manualmente por el DM porque el flujo nativo no confirma de forma fiable que el señuelo recibió el impacto.

---

## 2. Regla propuesta para Sustitución

La técnica debe ser una **reacción de intercambio espacial con un sustituto válido**, no una evasión genérica.

### 2.1 Sustituto válido

Para aplicar Sustitución debe existir un objeto inerte, desocupado y no transportado, de tamaño igual o inferior al usuario, cuya posición pueda comprobarse en la escena. El personaje y el objeto intercambian posiciones; no se escoge una casilla vacía independiente del objeto.

El DM puede autorizar escenografía que no sea un token si su posición, tamaño y existencia son claros en el mapa. Sin un sustituto verificable, la reacción no se activa y no se paga el coste.

### 2.2 Efectos que puede evitar

**Sustitución básica**
- Ataque dirigido con tirada de ataque que dependa de alcanzar al personaje.
- Proyectil o impacto físico que pueda golpear al objeto sustituto.
- Captura física que dependa de alcanzar el espacio que ocupaba el personaje, si el intercambio sucede antes de aplicar la condición.

**Sustitución amplia**
- Puede intercambiar al personaje por un objeto situado fuera de un área, siempre que el nuevo punto quede realmente fuera de toda la geometría afectada.
- El objeto recibe el efecto solo si el efecto puede afectar lógicamente a ese objeto.
- Si no existe un sustituto fuera del área, no se ofrece la opción o la reacción no puede completarse.
- No concede éxito automático en una salvación ni elimina el daño de una zona que también alcanza el nuevo punto.

**No puede evitar**
- Estados o efectos que ya estén aplicados al cuerpo o a la mente.
- Maldiciones, ilusiones mentales, venenos internos, marcas o efectos que sigan al sujeto por identidad y no por posición, salvo una excepción específica.
- Áreas que también cubran el punto de llegada.
- Efectos globales, ambientales o que ocupen toda la zona disponible.
- Consecuencias automáticas que no dependan de alcanzar o afectar la posición sustituida.
- Efectos ya resueltos.

### 2.3 Escalado de la técnica y de sus mejoras

| Fuente | Beneficio propuesto | Límite |
|---|---|---|
| Técnica base | Intercambio con objeto válido a 3 m | Una reacción y un objeto por uso |
| Sustitución lejana | Aumenta el alcance máximo a 9 m | No permite cruzar planos ni sustituir criaturas |
| Sustitución amplia | Habilita intercambios para abandonar áreas | El objeto debe quedar fuera del área real |
| Sustitución con trampa | Una vez por Descanso Corto, el impacto al señuelo a 5 ft o menos dispara una trampa: salvación de DES contra CD de Verbe, 2d6 de fuerza (mitad con éxito) y Derribado si falla | Solo afecta al atacante; no dispara si falla el ataque o está fuera del radio; nativa sin Midi-QOL queda a resolución del DM |
| Cultivo `sust-distancia` | +1,5 m por mejora | Máximo dos mejoras; respeta el tope de Sustitución lejana |
| Cultivo `sust-control` | Reduce en 1 el recargo por diferencia de grado | No modifica el alcance |
| Forma o naturaleza compatible | Cambia la naturaleza del sustituto o su secuela | No amplía por sí sola las categorías de efectos evitables |

### 2.4 Identidad de las naturalezas y formas

Las naturalezas y formas deben ofrecer variaciones reconocibles, no inmunidades:
- **Tierra / madera:** sustituto sólido, fragmentos o cobertura improvisada si la escena lo permite.
- **Agua / vapor:** sustituto líquido o vaporoso; puede dejar humedad o una cortina breve, si hay material suficiente.
- **Viento:** polvo, corriente o imagen residual que dificulte seguir la retirada.
- **Fuego:** ceniza, brasa o humo; no otorga resistencia al fuego de la técnica entrante.
- **Rayo:** destello y descarga visual; no permite atravesar barreras ni evita campos eléctricos.
- **Forma ilusoria:** engaña la percepción, pero no recibe impactos físicos.
- **Forma material:** el objeto recibe el impacto si su naturaleza y el efecto lo permiten.

Estas variantes deben requerir afinidad, técnica, forma o dote compatible. No se deben conceder todas por conocer Sustitución.

---

## 3. Choque: clases de bloqueo e inevitabilidad

La regla actual permite choques entre técnicas ofensivas con coste de Verbe, con ventaja elemental de +2 grados o comparación de Control + grado. El catálogo y la implementación no distinguen aún las técnicas ordinarias de las propiedades excepcionales de linaje.

Conviene separar tres etiquetas, en lugar de usar una palabra ambigua:

| Propiedad | Efecto en el choque | Qué puede seguir deteniéndola |
|---|---|---|
| Normal | Se resuelve con la regla ordinaria | Choque y defensas válidas |
| Penetrante | No la anula un choque ordinario | Posición, cobertura, alcance, interrupción previa o defensa específica |
| Irrefutable | No abre ventana de contratécnica; atraviesa el choque normal | Todavía debe alcanzar un objetivo válido; no ignora automáticamente cobertura, inmunidades o área |

«No contrarrestable por choque» no significa «impacto garantizado». Para que un efecto sea verdaderamente inevitable una vez que alcanza al objetivo, la ficha debe decirlo expresamente y justificarlo con un coste excepcional.

### 3.1 Precio obligatorio de las técnicas irrefutables

El perjuicio debe activarse al declarar o liberar la técnica, no solo si impacta. Se paga aunque el objetivo esquive, el efecto falle por una condición externa o el usuario no consiga el resultado esperado. No se devuelve, no se transfiere y no se reduce por resistencias, reacciones, curación previa ni otra técnica.

El tipo de perjuicio se decide en cada técnica y debe tener peso acorde a su efecto: Agotamiento, pérdida de PG, una lesión o secuela, sacrificio de un recurso persistente u otra consecuencia definida. No se debe convertir cada técnica potente en irrefutable.

La defensa del objetivo y el perjuicio del usuario son dos resoluciones separadas: una defensa no debe cancelar el coste que el propio usuario aceptó pagar.

### 3.2 Etiquetado

Las técnicas deberían declarar explícitamente su propiedad en los metadatos, por ejemplo `choque: "normal" | "penetrante" | "irrefutable"`, y, cuando proceda, declarar un perjuicio obligatorio. La lógica no debe deducirlo del grado, del daño ni de la marca `rara`.

La concesión de una técnica de herencia no debería permitir cambiar estas etiquetas libremente mediante cultivo o elevación de grado.

---

## 4. Herencias y ramas únicas de nacimiento

### 4.1 Lo comprobado en el código

- `scripts/verbe-327.js` identifica seis familias como legados de nacimiento: sombra, expansión, mente, enjambre, colmillo y tinta. La familia procede del linaje y no se obtiene subiendo una rama.
- `tools/expand-shinobi.mjs` declara nueve herencias: Cuerpo fluyente, Cuerpo mutable, Gemelos de la misma carne, Humo vivo, Detonación, Calor seco, Magnetismo, Cristal vivo y Sueño corpóreo.
- `tools/eyes-blood.mjs`, `tools/shinobi/arts.mjs`, `tools/shinobi/threshold-hosts.mjs`, `tools/shinobi/addenda.mjs` y `tools/shinobi/elements.mjs` contienen técnicas con requisitos de herencia, ojo, hito o tradición.
- `tools/build-shinobi.mjs` usa `rara` para sumar un Trazo al aprendizaje. Esa marca no sube dados, no mejora el efecto y no modifica el choque.
- Las técnicas divinas creadas por `tools/expand-divinity.mjs` reciben requisitos de linaje y marcas `divina` y `rara`, pero la regla general de choque tampoco les otorga prioridad por esas marcas.

### 4.2 Criterio de balance propuesto

La herencia debe superar a una técnica aprendible comparable en **opciones y capacidad**, no necesariamente en daño bruto. Para considerar que una herencia es realmente excepcional debe cumplir al menos una de estas condiciones, y normalmente dos:
1. Una facultad que cambie las reglas de una interacción concreta.
2. Una transformación o modo exclusivo con un beneficio relevante y una limitación temática.
3. Una propiedad excepcional de choque o defensa, con coste proporcional.
4. Una aplicación fuera de combate que una técnica común no pueda reproducir.
5. Una escalera de crecimiento propia que dependa de despertar, dominio o hito de esa sangre.

Una dote o tradición de escuela no debe confundirse con una herencia biológica. Una técnica de familia puede ser exclusiva por nacimiento, pero eso no la convierte automáticamente en irrefutable.

### 4.3 Revisión por ficha

Cada técnica hereditaria se comparará con técnicas ordinarias de igual grado y función. La auditoría deberá registrar:
- requisito exacto de sangre, familia, linaje, ojo o hito;
- ventaja que aporta frente a una técnica ordinaria;
- uso táctico;
- uso fuera de combate;
- coste real y perjuicio obligatorio, si atraviesa el choque;
- contrajuego válido;
- automatización disponible y resolución manual pendiente.

No se aplicará una bonificación global a todas las técnicas de Sangre: eso inflaría la rama completa, incluso las técnicas que no son hereditarias.

---

## 5. Orden de implementación y cierre

1. **Completado:** corrección de la medición de distancia, unidades de escena y límite de mejoras; pruebas de regresión.
2. **Completado:** validación del señuelo, posición de llegada, tamaño, escena y límites del mapa.
3. **Completado:** Sustitución amplia comprueba la huella completa contra la geometría de la plantilla.
4. **Completado:** las tres dotes tienen disparador, coste, límites y contrajuego definidos; Sustitución con trampa tiene pruebas de prerrequisitos, impacto y resultado.
5. **Completado para el requisito solicitado:** choque normal y control hostil, además de técnicas irrefutables con precio forzoso. No se añadió una categoría genérica «penetrante»: no hay una facultad concreta aprobada para recibirla y no se infiere por pertenecer a un linaje.
6. **Completado en primera pasada:** comparación de los 21 árboles; se reforzaron los dos escalones identificados como menos transformadores, Dhoren y Cazador. No se aplicó una bonificación global a todas las herencias.
7. **Completado:** documentación, pruebas automatizadas e informes de cobertura actualizados.

**Única validación que queda para este bloque:** prueba interactiva en Foundry real (intercambio, áreas Midi-QOL, 20 natural, múltiples objetivos, efectos persistentes y registro del precio irrefutable). El autor indicó que se encargará personalmente de estas pruebas; no se presentan como realizadas por la suite unitaria.


---

## 6. Auditoría de los legados de sangre (21 árboles)

### 6.1 Estructura real

El sistema ya contiene **21 árboles de linaje**, no solo las seis familias shinobi. Cada uno tiene:
- una Marca;
- tres ramas, cada una con tres escalones;
- un Destino;
- acceso escalonado por fuerza de sangre: Rastro, Débil (nivel 3), Media (nivel 7), Plena (nivel 13), Destino (nivel 17).

El generador `tools/expand-legados.mjs` crea 11 dotes por árbol: una Marca, nueve escalones y un Destino. En total son **231 dotes de legado**. El acceso es concedido por el DM y las dotes requieren la sangre del linaje y la fuerza correspondiente.

### 6.2 Hallazgo de implementación

Las dotes se generan con el metadato:

`automatizacion: "Beneficio de mesa: el DM lo confirma al concederla."`

La cobertura del catálogo las registra como «Texto/mesa». Esto significa que los árboles sí describen poderes muy superiores a las técnicas ordinarias, pero muchos de esos poderes no están representados como ActiveEffects ni automatizados por una actividad nativa. No debe confundirse que la prueba de catálogo pase con que el poder esté aplicado en Foundry: el DM todavía tiene que conceder, interpretar y resolver el beneficio.

### 6.3 Revisión comparada de los 21 legados

| Linaje | Identidad del legado | Picos de poder o utilidad ya escritos | Observación de auditoría |
|---|---|---|---|
| Maethra | Raíz, bestia y sueño | Evitar caer a 0 PG y volver con PG iguales al nivel; transformación en bestia; aliados curados por un jardín | Muy potente; precisar disparador, duración y límites de la recuperación al caer |
| Ikkra | Vidrio, colonia y vigilia | Ver invisibles y a través de piedra; enjambre ofensivo; doble enjambre y técnicas de colonia más baratas; desventaja a ataques sin gastar reacción | Excelente identidad táctica y sensorial; falta integración automatizada de visión, enjambres y usos |
| Thalos | Marea, profundidad y ahogados | Volverse agua con resistencias físicas; mantener dos Concentraciones de Agua; arrastrar y Quebrar enemigos; hablar con muertos del agua | Una de las herencias más fuertes; la segunda Concentración necesita prueba de límites y compatibilidad |
| Ignis | Ley, forja y ciudad | Ignorar resistencia al fuego durante una ventana; añadir Brecha; detonar metal tocado; daño preparado de 6d6 | Muy fuerte en especialidad; definir exactamente «técnicas pesadas» y el estado de los materiales preparados |
| Orun | Estrellas, rutas y tiempo | Técnicas sin línea de visión sobre blancos conocidos; repetición de tiradas; salir del tiempo; deshacer lo ocurrido en el último asalto | Poder temporal excepcional; «el DM narra el precio» no constituye todavía un perjuicio fijo e inevitable |
| Nerys | Hielo, juramento y aurora | Congelar con técnicas de Agua; muro de hielo; 6d8 y Quebrado por romper un juramento; PG temporales de nivel para aliados | Poder alto y condicionado; definir juramento válido, aviso, radio y contrajuego sin volverlo una maldición universal |
| Ashka | Viento, mensaje y aves | Escucha a través del viento; voz a cualquier criatura que veas; vuelo; tormenta persistente y control | Excelente exploración y coordinación; delimitar qué significa «cualquier lugar» y cómo se bloquea la escucha |
| Varro | Oficio, hueso e imán | CA natural y reducción física; armas o armaduras mejoradas; negar armas metálicas y arrancar metal de armaduras | Especialidad mecánica buena; falta precisar interacción con armaduras mágicas, objetos portados y resistencias |
| Vhaeros | Escama, calor seco y juramento | Resistencia a todo daño por un asalto; forma de dragón con aliento 8d6; Agotamiento por calor seco | Muy fuerte; la resistencia universal debe tener frecuencia y condiciones exactas |
| Aster | Registro, tinta y testimonio | Copiar técnicas y conservar dos; libro que materializa lo escrito; testimonio compartido | Una de las identidades más versátiles; el coste de copia y los límites de la invocación deben ser mecánicos y cerrados |
| Nocta | Sombra, sueño y amparo | Invisibilidad en oscuridad; dormir a criaturas; dar cuerpo a un sueño; las técnicas de Velo añaden Grieta | Muy fuerte; la invisibilidad no debe saltarse sentidos alternativos ni la revelación por efectos adecuados |
| Bastio | Guardia, aguante y plegaria | Dejar a 1 PG al caer a 0; impedir desplazamiento/derribo; aliados resistentes al primer golpe de cada asalto | Potencia defensiva excepcional; comprobar acumulación en grupos y distinguir daño reducido de daño anulado |
| Verde | Cultivo, savia y fieles | Enredaderas de área; curación; PG temporales; forma de árbol invulnerable a armas durante una hora | Poder de supervivencia muy alto; definir si conserva percepción, acciones, movilidad y vulnerabilidad a efectos no armados |
| Cendra | Hogar, crecimiento y humo | Santuario al dormir; crecimiento con PG temporales y empuje; forma de humo con vuelo y paso por rendijas | Buena integración combate/vida; precisar límites de la protección del santuario y del humo frente a corrientes y barreras |
| Ennia | Aguja, parto y costuras | Quitar Malherido o secuela temporal; devolver a alguien muerto hace menos de un minuto con 1 PG; abrir un paso de 1,5 km | Poder extraordinario; la resurrección y el paso deben tener condiciones, coste y límites de uso explícitos |
| Moneta | Balanza, deuda y comercio | Repartir daño con quien lo causó; Quebrar a quien rompe un trato; hablar cualquier idioma para comerciar; descuento del 20 % | Versátil y muy útil fuera de combate; «trato», «deuda» y «recurso de igual valor» necesitan definiciones para evitar abuso |
| Ahnkree | Dinastía, cuerpo mutable y sueño | Devolver a alguien a su posición de hace un día; cambiar el cuerpo; copiar apariencia humanoide; obtener técnica de grado 9 | Poder temporal y de identidad muy alto; la restauración de estado debe listar qué se revierte y qué no |
| Gracefeel | Almas, viajeros y despedidas | Viajar por el camino de los muertos; escuchar al muerto reciente; permitir a un aliado a 0 PG actuar un turno más | Fuerte soporte y exploración; aclarar qué puede hacer quien actúa a 0 PG y qué consecuencias no se posponen |
| Cazador | Caza, manada y sin rostro | Rastrear una semana; marcar presa; sumar Brecha contra criaturas de VD 10+; compañero mejorado | Identidad muy adecuada, pero menos transformadora que los picos de otros legados; revisar su escalón Pleno para que altere de verdad la cacería |
| Seyra | Nudos, rescate y gemelos | Salvar de caída/ahogo/arrastre; traer junto a ti a un aliado visible desde cualquier lugar; dividirse en dos cuerpos | Excelente identidad de rescate; la llegada desde cualquier lugar necesita excepciones por planos, sellos y destinos imposibles |
| Dhoren | Puertas, refugio y guardianes | Sellar puerta; consagrar santuario; abrir una puerta al refugio de las Luces; protección de guardianes | Útil y coherente, pero su escalón de combate es más discreto que el de otros legados; reforzar la defensa de umbrales sin volverla universal |

### 6.4 Qué implica para el choque

No se debe asignar la propiedad irrefutable a todo un linaje. El árbol de sangre debe conceder el acceso a una facultad, y la técnica concreta determina si atraviesa el choque.

Candidatos para revisión especial:
- **Orun / Ahnkree:** efectos temporales que alteran un resultado o una posición anterior. Su precio no puede quedar en «el DM decide» si queremos que el jugador sepa que es inevitable.
- **Ignis / Vhaeros / Thalos:** técnicas de especialidad elemental que podrían tener una propiedad penetrante en su dominio, sin ignorar inmunidades absolutas ni permitir impactos sobre blancos fuera de alcance.
- **Aster / Nocta:** facultades de ojo y mente que pueden ser imposibles de detener mediante choque físico, pero necesitan condiciones de visión, objetivo, voluntad y un coste claro si se declaran irrefutables.
- **Ennia / Seyra / Bastio:** poderes de rescate y preservación que no deberían chocar como ataques, pero pueden tener prioridad especial contra una consecuencia concreta (caída, muerte reciente, arrastre o derribo).

**Regla de precio:** cuando una técnica tenga un coste irrefutable, se cobra al declararla o liberarla, y el perjuicio ocurre aunque el objetivo la evite legítimamente. No se reduce, transfiere, cancela, cura ni sustituye por una segunda tirada. El objetivo todavía puede evitar entrar en el área, salir de ella antes de la resolución o cumplir una defensa específica que no sea un choque.

### 6.5 Resultado de la comparación inicial

La comparación de los 21 árboles ya se realizó. Los picos de poder de Maethra, Ikkra, Thalos, Ignis, Orun, Nerys, Vhaeros, Aster, Nocta, Bastio, Verde, Ennia, Ahnkree, Gracefeel y Seyra justifican conservar sus identidades fuertes; no necesitan un aumento global por el mero hecho de ser herencias. Los escalones de Dhoren y Cazador eran los menos transformadores y recibieron los refuerzos descritos en los apartados 10 y 11.

Las observaciones de 6.3 sobre condiciones narrativas que requieren una decisión del DM no son una autorización para que el módulo invente límites nuevos. Se conservan como criterios de mesa: cualquier cambio adicional de coste, frecuencia, inmunidad o alcance debe aprobarlo el autor antes de incorporarse.

---

## 7. Corrección aplicada y validación

En la rama `audit/sustitucion-choque-herencias-2026-12-06` se corrigieron y cubrieron con pruebas automatizadas estos puntos:
- Solo `sust-distancia` amplía el alcance; `sust-control` no concede distancia.
- La medición usa `canvas.grid.measurePath` cuando está disponible, sigue la regla diagonal de la escena y convierte las unidades a pies antes de comparar el alcance.
- La prueba cubre pies, metros, yardas, diagonales configuradas y solapes estrechos en el borde de una plantilla.
- Los límites de la huella del señuelo se muestrean de forma más densa y la comprobación falla de forma segura si no se puede evaluar la geometría.

El intercambio verdadero con un token señuelo, la redirección de objetivos y la geometría de Sustitución amplia ya estaban implementados en la rama; la auditoría se corrigió para reflejarlo. Se actualizó también el manual con los pasos de preparación del señuelo para el DM.

**GitHub Actions — Validación completa aprobada** para el commit `6280539c1843e25bdf44c5be730bb25eb31eb1a7` (ejecución 369): expansión de catálogo, `npm test`, `npm run check`, informe de catálogo, balance, vista previa, auditorías textual/progresión/uso de escenas y empaquetado.

El uso interactivo dentro de Foundry queda para la prueba real del autor. La validación automática no afirma que una escena o integración concreta funcione correctamente en la mesa instalada.


---

## 8. Choque: implementación actual y poderes irrefutables

### 8.1 Qué puede entrar al choque

**Implementado:** una técnica puede entrar al choque si su actividad es un ataque, daño ofensivo o control hostil. El control hostil incluye:
- una actividad de salvación que enlaza un ActiveEffect con estados adversos como Apresado, Cegado, Hechizado, Derribado, Incapacitado, Paralizado, Petrificado, Envenenado, Aturdido o Inconsciente;
- una técnica que declare expresamente `controlHostil: true` para un control manual que no cree ActiveEffect;
- la excepción manual concreta `velo-cuervos-sonados`, cuya ceguera es relativa al usuario y se resuelve en mesa.

Ser de la rama shinobi no basta por sí solo para volver hostil una salvación sin daño. Esta restricción evita que técnicas útiles, narrativas o beneficiosas entren al choque solo por tener `shinobi: true`.

Se excluyen curaciones, beneficios propios, estados favorables, utilidades, rituales, divisiones de Verbe y sellos mientras esté activa la regla «Sello no choca». Una actividad debe referenciar el ActiveEffect que aplica al objetivo; no basta con que el objeto tenga un efecto desconectado. Los conjuros de D&D pueden entrar si son ataques, daño o controles hostiles verificables.

### 8.2 Qué compara el choque

El choque ordinario conserva:
- ventaja del ciclo elemental;
- potencia por grado y la regla clásica o alternativa elegida por el DM;
- Control del Verbe como desempate.

Una contratécnica intercepta únicamente el lanzamiento dirigido contra su defensor; no otorga un ataque adicional, no consume una reacción y no cancela otros objetivos de un área. El defensor puede aceptar el efecto. Se conserva el requisito de que la técnica usada para contrarrestar tenga coste positivo de Verbe.

### 8.3 Tres resultados distintos

No deben confundirse estas propiedades:
- **Normal:** se resuelve mediante el choque ordinario y las defensas válidas.
- **Penetrante:** supera una clase concreta de choque o defensa indicada por su ficha, pero todavía puede fallar por alcance, cobertura, posición, inmunidad o una defensa específica que no esté superada.
- **Irrefutable:** no ofrece ventana de choque, ni se puede escoger como contratécnica. No significa que el objetivo pierda sus salvaciones, que el efecto alcance a quien está fuera de rango o que ignore cobertura, inmunidades, áreas, interrupciones previas o defensas previas válidas.

La infraestructura actual implementa **normal e irrefutable**. La propiedad genérica «penetrante» todavía no se ha incorporado; no se debe simular con una descripción libre ni inferirse del grado, rareza o linaje.

### 8.4 Precio forzoso de una técnica irrefutable

El precio se cobra cuando el usuario libera la técnica, antes de resolver los objetivos y sin depender del resultado. Los tipos admitidos son:
- pérdida directa de PG actuales, no absorbible por PG temporales ni mitigación;
- Agotamiento, con bloqueo al llegar al umbral 6 salvo que la ficha declare explícitamente que puede ser letal;
- sacrificio ocular persistente, registrado en el estado del Verbe.

El precio no puede reducirse, transferirse ni sustituirse por otra reserva. Si el blanco está fuera de alcance, resiste su salvación o es inmune al efecto, el usuario paga igualmente porque eligió liberar la facultad. La técnica sigue respetando sus límites de objetivo, alcance, área y las defensas que se resuelven antes del choque.

### 8.5 Facultades hereditarias designadas

La capa de catálogo aplica ahora dos reglas excepcionales Aster:

| Técnica | Propiedad | Precio inevitable | Lo que conserva el objetivo |
|---|---|---|---|
| **Voluntad que no se reconoce** (`mirada-aster-voluntad`) | Irrefutable | Sacrifica permanentemente un ojo Aster al liberarla | Salvación de Sabiduría, repeticiones y límites de la ficha |
| **Llama negra del foco** (`mirada-aster-llama-negra`) | Irrefutable | +1 nivel de Agotamiento al liberarla | Salvación de Destreza, inmunidad/resistencia al fuego, cobertura y posibilidad de quedar fuera de alcance |

Llama Negra mantiene además el desgaste de Aster y comparte `ilusion-ocular-suprema` con Voluntad: solo una de las facultades de esa familia puede usarse por Descanso Largo. Así el coste de Agotamiento no se convierte en una segunda activación gratuita del mismo recurso hereditario.

Estas dos designaciones son una selección deliberadamente limitada. No se marca como irrefutable toda técnica de sangre, divina o rara. `Izanagi`, `Izanami` y `Última forma de la arcilla` siguen siendo rituales/escenas con sacrificios narrativos y no participan del choque normal.


---

## 9. Infraestructura implementada para técnicas irrefutables

La regla ya tiene soporte de catálogo y de resolución:
- `meta.irrefutable` identifica la facultad que no admite contratécnica ni anulación por choque.
- `meta.precioForzoso` es obligatorio; el validador del catálogo y el generador rechazan una técnica irrefutable sin un precio explícito.
- Los precios admitidos son PG actuales, Agotamiento y sacrificio ocular persistente.
- El coste se prepara antes de liberar y se añade a la actualización transaccional del Actor junto al gasto de Verbe. Se paga antes de resolver el objetivo; los PG se descuentan directamente, sin usar daño, PG temporales ni mitigaciones.
- El flujo de choque no abre ventana contra una técnica irrefutable y no ofrece otra irrefutable como contratécnica. Las defensas previas siguen ejecutándose antes de ese filtro.
- Los precios hacen que el recibo se clasifique como complejo y quedan bloqueadas las correcciones automáticas que solo devuelven Verbe, para no borrar accidentalmente un sacrificio ya pagado.

**Designaciones aplicadas en la capa de catálogo en memoria:**
1. `mirada-aster-voluntad`: sacrifica permanentemente un ojo Aster. Conserva la salvación de Sabiduría y sus repeticiones. El registro persiste aunque el blanco resista.
2. `mirada-aster-llama-negra`: añade 1 Agotamiento al liberarla. Conserva la salvación de Destreza, resistencias e inmunidades al fuego. Mantiene el desgaste ocular y comparte el uso diario `ilusion-ocular-suprema` con Voluntad.

Las reglas se aplican a fichas nuevas y normalizan metadatos de técnicas antiguas ya aprendidas. No se modifica directamente el archivo cifrado `data/verbe.txt`.

**Validación automatizada:** la suite nueva cubre el precio forzoso de ambos poderes, el límite de Agotamiento, el sacrificio ocular, la exclusión del choque y el control hostil manual. La prueba interactiva en Foundry sigue correspondiendo al autor.


---

## 10. Refuerzo puntual del legado Dhoren

El árbol Dhoren era uno de los candidatos menos transformadores en su rama de Guardianes. Se refuerza exclusivamente el último escalón **Dios de los guardianes**: además del reconocimiento social de los guardias, una vez por Descanso Corto permite que el heredero use su reacción de D&D y pague 2 Verbe para que un aliado voluntario que vea a 9 m o menos repita una salvación fallida contra un efecto hostil. Debe usar el nuevo resultado. La decisión se toma antes de conocer el daño o las consecuencias, y la misma salvación no se puede repetir más de una vez.

La protección también aplica fuera de combate a trampas, derrumbes, venenos y otros peligros que exigen salvación. No concede inmunidad, no evita el daño si la nueva salvación falla, no modifica una salvación que ya se resolvió y no puede usarse varias veces en el mismo efecto. La reacción de D&D y el coste de Verbe impiden que se convierta en una protección de grupo permanente.

Se aplica como capa de catálogo en memoria a `legado-dhoren-3-3` para no modificar manualmente `data/verbe.txt` cifrado. El número y los requisitos de las once dotes de Dhoren se conservan. La dote sigue siendo una facultad de mesa que el DM confirma al concederla; el módulo no ejecuta la repetición de salvación automáticamente.


---

## 11. Refuerzo puntual del legado Cazador

El último escalón **Rostro devuelto** (`legado-cazador-3-3`) conserva su vínculo con el rostro cosechado y gana una función de persecución sobrenatural clara: una vez por Descanso Largo, el heredero puede vincular durante una hora a una criatura cuyo rostro haya visto de cerca o a quien porte el rostro cosechado que haya reconocido. Mientras la presa permanezca en el mismo plano, conoce su dirección y una distancia aproximada, aunque cambie de forma, apariencia o identidad.

El vínculo no revela coordenadas exactas, no concede visión ni permite atacar a través de cobertura. No atraviesa viajes planares ni defensas que bloqueen expresamente la adivinación o el rastreo sobrenatural; el cazador sí sabe que el rastro quedó bloqueado. De ese modo, el don es útil en persecución, infiltración y búsqueda narrativa, pero no convierte al cazador en un radar que localiza cualquier criatura.

La mejora se aplica en la capa de catálogo en memoria. Se conservan coste de 4 Trazos, nivel 13, sangre Plena, requisito del escalón anterior y concesión manual del DM. No se crean efectos ni rastreo automático en Foundry: el DM confirma el vínculo, su objetivo y su duración. La prueba comprueba límites, requisitos e idempotencia del texto.


---

## 12. Sustitución con trampa: disparador y límites

La dote `sustitucion-trampa` deja de ser una promesa de mesa sin parámetros. En la elección de Sustitución contra un ataque directo, quien se defiende puede marcar **Preparar Sustitución con trampa**. No añade otra reacción, no permite elegir un segundo señuelo y no se cobra al preparar: queda armada para el impacto del mismo lanzamiento.

Con Midi-QOL, la resolución requiere simultáneamente:
1. La sustitución intercambió al personaje por un señuelo válido.
2. El ataque era una actividad directa de tipo `attack`.
3. `hitTargets` confirma que el señuelo recibió el impacto (un fallo no activa la trampa).
4. El atacante está a 5 ft o menos del señuelo después del intercambio.
5. El defensor conoce la dote y no la había usado desde su último Descanso Corto.

Al activarse, el atacante hace salvación de Destreza contra la CD de técnica del defensor (`8 + modificador de característica de Verbe + competencia)). La trampa causa 2d6 de daño de fuerza; una salvación exitosa reduce el daño a la mitad, y si falla queda Derribado hasta el final de su próximo turno. No afecta a otros objetivos, no modifica el daño del ataque original contra el objeto y no atraviesa barreras ni aumenta su radio.

El uso se registra al dispararse, no al prepararse. Si no hubo impacto o el atacante estaba más lejos de 5 ft, no se consume. Un Descanso Corto lo renueva. El flujo nativo sin Midi-QOL no ofrece el selector automático porque no expone una confirmación fiable del impacto sobre el señuelo; allí el DM puede aplicar la misma regla en mesa y anotar el uso.

**Cobertura automatizada:** las pruebas puras verifican prerrequisitos, impacto, radio y resultado de la salvación; la prueba de integración verifica que el panel solo ofrezca la preparación al dueño de la dote, que la oculte cuando el uso esté gastado y que el Descanso Corto lo renueve. El disparo contra un workflow real de Midi-QOL queda pendiente de la prueba interactiva del autor en Foundry.


---

## 13. Nota al margen · Paquete de diagnóstico en Foundry para la próxima sesión

**Objetivo:** cuando el autor retome las pruebas, entregar un único JSON de la instalación real, el catálogo cargado y la revisión de una ficha seleccionada. Esto no simula combate ni modifica recursos. Las acciones de combate, Sustitución, costes y sacrificios siguen requiriendo las pruebas guiadas de la pestaña.

### Preparación

1. Utiliza un mundo de pruebas respaldado y entra como GM. Espera a que Foundry termine de cargar el mundo y el módulo.
2. Abre **Mesa Ecos → Diagnóstico y pruebas**. Comprueba la versión que aparece arriba.
3. Para revisar un PJ, selecciona su token. Para revisar un PNJ, selecciónalo como GM.
4. Pulsa **Descargar informe técnico** en esa misma pestaña: genera `Ecos-Diagnostico.json`. También se puede obtener un informe ampliado desde la consola.

### Comando principal de consola

Abre la consola del navegador dentro de Foundry (F12 → Console), pega el bloque completo y ejecútalo. Usa la API pública de la versión cargada; no importa módulos internos ni escribe datos.

```js
(async () => {
  const mod = game.modules.get("ecos-frontera");
  const mesa = mod?.api?.mesa;
  if (!mod?.active || typeof mesa?.diagnostico !== "function") {
    throw new Error("Ecos no está activo o su API de Mesa todavía no está disponible. Espera a que termine ready y vuelve a ejecutar.");
  }

  const token = canvas?.tokens?.controlled?.find(t => t.actor);
  const actor = token?.actor ?? game.user.character ?? null;
  const catalogo = mod.api?.verbe?.datos?.() ?? null;

  let revision = null;
  if (actor?.type === "character" && typeof mesa.auditarPersonaje === "function") {
    const r = mesa.auditarPersonaje(actor);
    revision = {
      tipo: "character",
      errores: r.errores,
      avisos: r.avisos,
      aprobable: r.lista,
      filas: (r.filas ?? []).map(f => ({
        id: f.id, estado: f.estado, comprobacion: f.titulo
      }))
    };
  } else if (actor?.type === "npc" && game.user.isGM &&
             typeof mesa.inspeccionarNpc === "function") {
    const r = mesa.inspeccionarNpc(actor);
    revision = {
      tipo: "npc",
      acciones: r.acciones?.length ?? 0,
      alertas: r.alertas?.length ?? 0,
      tiposAlerta: [...new Set((r.alertas ?? []).map(x => x.tipo))],
      incertidumbre: r.incertidumbre,
      danoRonda: r.danoRonda,
      maximoIndividual: r.maximoIndividual
    };
  }

  const informe = {
    generado: new Date().toISOString(),
    modulo: { id: mod.id, version: mod.version, activo: mod.active },
    diagnostico: mesa.diagnostico(),
    catalogo: catalogo ? {
      tecnicas: catalogo.tecnicas?.length ?? null,
      dotes: catalogo.dotes?.length ?? null,
      ramas: catalogo.ramas?.length ?? null
    } : null,
    fichaSeleccionada: actor ? { tipo: actor.type, revision } : null
  };

  const texto = JSON.stringify(informe, null, 2);
  console.log("=== ECOS_DIAGNOSTICO_BEGIN ===\n" + texto + "\n=== ECOS_DIAGNOSTICO_END ===");
  if (typeof copy === "function") copy(texto);
  return informe;
})();
```

**Qué pegar en el chat:** el JSON completo que queda en el portapapeles. Si el navegador no ofrece `copy()`, copia el objeto entre `ECOS_DIAGNOSTICO_BEGIN` y `ECOS_DIAGNOSTICO_END`. El comando resume la ficha seleccionada sin incluir su nombre ni el contenido de sus diarios. El diagnóstico también incluye versiones, módulos, avisos, incidencias recientes y estados de las pruebas registradas.

### Guardar un resultado desde consola (opcional)

La pestaña permite registrar cada prueba en el diario privado del DM. También se puede guardar el mismo resultado con esta API, **solo después de ejecutar la prueba real**:

```js
await game.modules.get("ecos-frontera").api.mesa.prueba(
  "sustitucionTrampa389",
  "correcto",
  "Midi-QOL activo: el impacto al señuelo disparó 2d6; éxito en DES aplicó mitad y no derribó."
);
```

Cambia el identificador por el caso correspondiente y usa exactamente uno de estos estados: `pendiente`, `correcto`, `fallo` o `no-aplica`. El registro está limitado al GM y se guarda en el cuaderno privado **Ecos · Pruebas reales de mesa (DM)**. No marques «correcto» por leer la ficha o ejecutar este comando.

### Casos añadidos al recorrido para esta entrega

En **Mesa Ecos → Diagnóstico y pruebas**, el DM encontrará ocho casos nuevos:

| ID | Caso | Qué comprueba |
|---|---|---|
| `guiaTecnica389` | Bloqueos y progresión guiada | Requisitos faltantes, explicación de cómo obtenerlos y navegación a dotes/rama/mejoras personales. |
| `cultivo389` | Mejoras de cultivo y bloqueos | Compatibilidad, topes, cupos, Trazos y explicación de cada opción bloqueada. |
| `sustitucion389` | Sustitución física | Señuelo válido, intercambio, redirección del ataque, unidades y límites espaciales. |
| `sustitucionArea389` | Sustitución amplia | Huella completa fuera del área y conservación de los demás objetivos. |
| `sustitucionTrampa389` | Sustitución con trampa | Impacto real, radio de 5 ft, salvación, daño, Derribado y renovación. |
| `choqueIrrefutable389` | Choque e irrefutabilidad Aster | Ausencia de ventana de choque y cobro previo del precio forzoso. |
| `herencias389` | Legados Dhoren y Cazador | Repetición de salvación con sus costes y rastreo narrativo limitado. |
| `auditoriaTecnicas389` | Diagnóstico y cobertura | Versiones, validador de técnicas y revisión de las 953 entradas. |

### Qué resultados necesito recibir

1. El archivo `Ecos-Diagnostico.json` o el JSON del comando principal.
2. Los resultados de los ocho casos nuevos, con las notas de cada uno que haya fallado o se haya comportado distinto.
3. Si falló una acción en pantalla, el mensaje exacto de consola y una captura de la tarjeta/ventana implicada. No hace falta enviar diarios privados, credenciales ni nombres reales.

### Límites y seguridad de la prueba

- El comando principal es de lectura: no crea actores, no consume Verbe, no modifica fichas y no simula un choque.
- El validador de técnicas de la pestaña muestra sus propios recuentos; el JSON principal no lo sustituye.
- Los tests `npm test`, `npm run check` y las auditorías de GitHub Actions se ejecutan en CI/Node, no dentro de la consola del navegador de Foundry.
- **Voluntad que no se reconoce** sacrifica permanentemente un ojo Aster. Prueba ese precio únicamente con un personaje desechable del mundo de pruebas; nunca con un personaje de campaña.
- Sin Midi-QOL, la trampa de Sustitución requiere resolución manual del DM. No se debe marcar como automatizada en ese modo.
