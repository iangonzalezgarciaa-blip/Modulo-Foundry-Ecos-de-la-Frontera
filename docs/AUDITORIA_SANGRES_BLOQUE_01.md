# Auditoría de sangre · bloque 1 · Maethra e Ikkra

Fecha: 11 de diciembre de 2026. Rama de trabajo: `audit/legados-primer-bloque-2026-12-11`.

## Alcance

Se revisaron los veinte beneficios de los árboles Maethra e Ikkra, incluida la Marca de cada sangre. Se precisaron sus disparadores, tiempo de activación, duración, rango o área, objetivos, límites de repetición y exclusiones que antes podían prestarse a interpretaciones incompatibles.

La edición **no altera** el coste en Trazos, nivel mínimo, fuerza de sangre, dependencia del escalón anterior, concesión del DM ni el número de usos que ya constaba en el beneficio. Tampoco convierte un beneficio de mesa en una función automática de Foundry.

## Aclaraciones incorporadas

### Maethra

- La Marca distingue Bestias de otros tipos de criatura y deja claro que percibir hambre o miedo no equivale a leer pensamientos o controlar animales.
- Raíz que sostiene delimita la elección del disparador y separa la prevención de Derribado/desplazamiento del daño o de un agarre.
- Bosque en la sangre mantiene el descuento y el aumento de área, pero excluye alcance, objetivos únicos y descuentos acumulados.
- Jardín de la Madre determina acción, radio, centro móvil, duración y frecuencia de curación por criatura.
- Lengua de las bestias no obliga ni controla.
- Manada prestada requiere una Bestia que ya exista en el entorno; no crea criaturas de la nada.
- Forma de la Madre precisa duración, activación y que la transformación no otorga recursos o técnicas propios de la Bestia.
- Dormir sin miedo distingue la recuperación de un Dado de Golpe de la curación de PG y limita la protección contra Hechizado al sueño.
- Paso por el sueño aclara que el cuerpo permanece en el lugar y fija el fin del contacto onírico.
- El sueño que te sueña define que sustituye el resultado del daño, sin cancelar el daño ni impedir muerte instantánea.

### Ikkra

- La Marca delimita qué puede revelar la percepción del Verbe.
- Ala de vidrio aclara que no ser Cegado por humo/destellos no permite ver a través de humo u oscuridad.
- Mil facetas delimita el material y espesor atravesados, sin convertir la visión de lo invisible en visión a través de cualquier cobertura.
- El vidrio no se rompe precisa que reduce un único impacto y no garantiza sobrevivir ni evita muerte instantánea.
- Colonia que escucha depende de que existan insectos capaces de advertir y no revela posiciones a través de paredes.
- Enjambre de vidrio especifica acción, duración, radio, momento de daño y exclusión de aliados.
- Reina de la colonia limita enjambres simultáneos y evita multiplicar usos o apilar descuentos.
- Guardia sin sueño respeta las ocho horas del Descanso Largo: seis de guardia y dos de descanso/actividad ligera.
- Ver venir debe decidirse antes de conocer el resultado y no consume Reacción.
- El ojo del sueño diferencia impresiones oníricas y percepción general del Verbe de información exacta o visión a través de obstáculos.

## Clasificación de ejecución

Los veinte beneficios siguen siendo **En la mesa**. Esta pasada aclara la regla que debe adjudicarse; no instala botones ni afirma que Foundry aplique estados, mueva criaturas, cree áreas, transforme actores o ejecute efectos oníricos automáticamente.

## Validación añadida

`tests/legados-claridad.test.mjs` verifica los límites textuales anteriores y que los requisitos de sangre, fuerza y concesión del DM permanecen intactos. La suite de CI debe regenerar `data/verbe.txt` y los documentos derivados antes de ejecutar pruebas.

## Pendiente de la siguiente pasada

El resto de árboles hereditarios continúa pendiente de revisión individual. No se presenta esta entrega como auditoría cerrada de los 231 beneficios.
