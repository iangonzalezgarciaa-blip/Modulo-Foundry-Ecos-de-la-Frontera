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
