# Feats originales compatibles con D&D 5e

## Política de diseño

El catálogo jugable de Ecos contiene feats originales. Los compendios externos sirven únicamente para detectar ideas generales que merecen una solución de diseño; sus nombres, descripciones, Rule Elements, rasgos, textos y estructuras no se copian al contenido jugable. Cada entrada se redacta desde cero y se expresa con las herramientas de D&D 5e: características, competencias, pruebas, CD, Acciones, Acciones adicionales, Reacciones, puntos de golpe, descansos y equipo de D&D.

No se trasladan como si existieran en D&D los grados de éxito PF2e, la regla de ±10, MAP, acciones de tres tiempos, estados graduados, bonificadores tipados, CD de clase ni recursos de foco. Cuando una idea requiera una base que D&D no proporciona, se deberá diseñar y probar un feat original de prerrequisito, nombrarlo explícitamente y hacer que el feat principal lo exija; nunca se simulará la regla fuente por debajo.

La taxonomía de adquisición por huecos (clase, especie/linaje, habilidad y general) es una regla opcional de progresión de Ecos, no una regla básica de D&D. Los efectos descritos en cada feat sí deben poder resolverse con D&D 5e y las reglas de campaña expresamente indicadas.

## Etapa 1 · feats de habilidad priorizados

| Feat original | Requisitos D&D | Resolución |
|---|---|---|
| **Herbolaria de campaña** | Competencia en Naturaleza | Permite elegir Sabiduría (Naturaleza) para el procedimiento de heridas de campaña. No sustituye Medicina en otras tareas ni concede competencia. |
| **Desvío instintivo** | Destreza 13 y competencia en Acrobacias | Cuando te eligen como objetivo, antes de la tirada puedes gastar tu Reacción para obtener +2 CA contra ese ataque. Si falla contra la CA nueva, no impacta. |
| **Susurros de la hojarasca** | Sabiduría 13 y competencia en Naturaleza | Comunicación limitada y sensorial con plantas; una pregunta por Descanso Largo, sin control ni información que la planta no pudiera percibir. |
| **Primeros auxilios tácticos** | Competencia en Medicina y kit de sanador con carga | Acción, alcance 5 pies, prueba de Medicina CD 12; éxito: 1d6 + bonificador de competencia PG. Un objetivo solo puede beneficiarse una vez hasta su Descanso Largo. |

### Prerrequisitos nuevos migrados

**Ninguno en esta etapa.** Los cuatro diseños se apoyan directamente en competencias, características, pruebas, Reacciones, Acciones, puntos de golpe, kit de sanador y Descanso Largo de D&D. No se introduce una mecánica propia de PF2e como prerrequisito encubierto. En futuras etapas, cuando una idea exija una capacidad adicional no cubierta por D&D, esa capacidad se diseñará como feat previo con nombre, requisitos, efecto y pruebas propios.

### Límites explícitos

- Herbolaria de campaña afecta solo el procedimiento de heridas ya definido por Ecos; no reescribe el uso general de Medicina.
- Desvío instintivo no es un aumento permanente de CA: se decide antes de la tirada, afecta a un único ataque y gasta la Reacción aunque ese ataque ya fuese a fallar.
- Susurros de la hojarasca no equivale a *Hablar con las plantas*: la información depende de la percepción limitada del organismo.
- Primeros auxilios tácticos no usa grados de éxito. Una prueba de habilidad de D&D solo tiene éxito si iguala o supera la CD. Un 1 o 20 natural no cambia automáticamente el resultado de una prueba de habilidad. No trata Herida No Tratada, Malherido ni Secuelas.

## Integración y publicación

El catálogo está versionado en `data/dotes-dnd5e-originales.json`, dentro del repositorio y del paquete del módulo. Foundry debe leer este archivo incluido en el módulo; no se debe pedir al DM que exporte, coloque o suba JSON desde su carpeta local. GitHub Actions valida esquema, identificadores, requisitos, acciones y términos prohibidos. La publicación de una nueva versión en `main` activa el Release de GitHub y el actualizador nativo de Foundry.

Una etapa se considera lista solo cuando sus feats, integración en la hoja, pruebas y paquete pasan CI. La revisión del catálogo completo continúa por etapas; esta primera entrega no certifica todavía el inventario total.
