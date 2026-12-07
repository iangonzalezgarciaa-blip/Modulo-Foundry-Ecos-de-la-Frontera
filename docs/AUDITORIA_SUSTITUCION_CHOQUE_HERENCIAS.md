# Auditoría de Sustitución, choque y herencias

## Estado

Primera auditoría de implementación sobre la rama `main` revisada el 6 de diciembre de 2026. Este documento registra defectos comprobados y criterios de rediseño; **no afirma que las reglas propuestas estén implementadas ni probadas dentro de Foundry**.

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

## 1. Sustitución: defectos comprobados

### 1.1 No se intercambia con un objeto

La ficha de lectura de `forma-sustitucion` dice que el personaje cambia su posición por un objeto válido y que el ataque golpea al objeto. En la implementación, después de pagar, `usarDefensaInterno` llama a `moverLibre`. Esta función abre la elección de una casilla libre dentro de un radio; no selecciona un objeto, no comprueba que exista y no intercambia la posición del personaje con él.

Consecuencia: el texto narra una sustitución física, pero la mecánica implementada se comporta como un desplazamiento gratuito de reacción.

### 1.2 Sustitución amplia no comprueba que se salga del área

`defenderArea` detecta una plantilla de área con salvación de Destreza y ofrece la dote `sustitucion-amplia`. Si el personaje acepta, se le excluye de la resolución del área. No se comprueba la geometría del área, la posición del objeto sustituto ni que el punto de llegada quede fuera de la plantilla.

Consecuencia: la dote puede evitar por completo el efecto aunque el desplazamiento disponible no permita abandonar la zona. También restringe la detección a áreas con salvación de Destreza, lo cual confunde la lógica de una sustitución espacial con una salvación de Destreza.

### 1.3 El objeto no se valida

La comprobación actual calcula un alcance y lo muestra en el aviso, pero no valida:
- que el objeto exista en la escena;
- que esté dentro de alcance;
- que sea inerte y no una criatura;
- que no esté sostenido, equipado o siendo transportado;
- que su tamaño sea igual o menor al del usuario;
- que la posición intercambiada sea legal y esté libre;
- que el objeto pueda recibir el efecto que se dirige contra el usuario.

### 1.4 Las mejoras de cultivo se mezclan

En `usarDefensaInterno`, el valor enviado a `alcanceSustitucion` es el número total de mejoras cultivadas. Eso incluye `sust-control`, cuya descripción reduce el recargo de Verbe, no aumenta el alcance. El aviso de alcance sí cuenta solamente `sust-distancia`.

Consecuencia: la mejora de control puede conceder por error +5 ft de movimiento. Debe pasarse exclusivamente el número de mejoras `sust-distancia`.

### 1.5 Dotes existentes y automatización

Existen tres dotes específicas: `sustitucion-amplia`, `sustitucion-lejana` y `sustitucion-trampa`. También existen mejoras de cultivo `sust-distancia` y `sust-control`.

Las tres dotes se documentan como beneficios de mesa sin una implementación específica suficiente para verificar sus efectos completos. La lógica actual sí reconoce la dote amplia para habilitar el flujo de áreas y la lejana para aumentar el alcance, pero no verifica el objeto ni el destino. La dote con trampa no tiene una consecuencia operacional comprobable en este flujo.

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
| Sustitución con trampa | El objeto preparado deja un señuelo o efecto secundario limitado | No añade una segunda defensa ni daño automático gratuito |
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

## 5. Orden de implementación

1. Corregir el recuento de mejoras de distancia de Sustitución y añadir prueba de regresión.
2. Diseñar una representación verificable del objeto sustituto y una validación del punto de llegada.
3. Cambiar Sustitución amplia para evaluar la geometría real de la plantilla, no solo su tipo.
4. Definir la consecuencia y los límites concretos de las tres dotes existentes.
5. Añadir los metadatos de choque normal, penetrante e irrefutable y las pruebas para el perjuicio obligatorio.
6. Comparar las familias y herencias con técnicas ordinarias de su mismo grado; modificar solo las fichas que realmente estén por debajo.
7. Actualizar documentación, inventario de automatización y pruebas.

**Pendiente de validación en Foundry real:** intercambio con objetos en escena, áreas de Midi-QOL, 20 natural, objetivos múltiples, efectos persistentes y aplicación/registro del perjuicio obligatorio. Las pruebas unitarias no sustituyen estas pruebas de mesa.
