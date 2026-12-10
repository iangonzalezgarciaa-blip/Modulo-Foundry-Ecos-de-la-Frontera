[object Object]

## Adaptación prioritaria: Improvisación no entrenada

Se identificó la dote general **Improvisación no entrenada** (PF2e id `9jGaBxLUtevZYcZO`). Su regla fuente es un `FlatModifier` de tipo `proficiency` sobre `skill-check`, con la fórmula remaster `nivel + clamp(-2, floor((nivel - 7) / 2), 0)`.

El runtime v16 la aplica a las pruebas de habilidad D&D únicamente cuando el personaje no tiene competencia en esa skill. Los tramos resultantes son: nivel 3 **+1**; nivel 4 **+2**; nivel 5 **+4**; nivel 6 **+5**; nivel 7 en adelante, el nivel completo. El bono se suma a cualquier bono adicional ya configurado en la tirada.

La aplicación es dinámica, no un Active Effect permanente sobre todas las skills: vuelve a calcularse al lanzar cada prueba, por lo que refleja cambios de nivel y de competencia, y deja de aplicarse al quitar la dote. También se reconocen las dotes de ascendencia que la conceden mediante `GrantItem`; sus permisos adicionales para acciones de habilidad que PF2e restringe por entrenamiento permanecen pendientes, porque deben revisarse por acción y no tienen una equivalencia general en D&D.

La suite cubre los tramos de nivel, skill competente/no competente, media competencia, retirada de la dote, conservación de bonos preexistentes, prevención del doble hook, adaptación del documento fuente y concesión desde otras dotes. La validación en la hoja real de Claudia sigue siendo necesaria para comprobar la interacción con sus demás módulos y reglas de campaña.
