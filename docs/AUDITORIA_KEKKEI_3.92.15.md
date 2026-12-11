# Auditoría de Kekkei, Tōta y progresión ocular · 3.92.15

## Resultado

La auditoría separa la Kekkei Tōta Jinton (塵遁) de la sangre divina de Ignis y corrige la progresión ocular heredada sin duplicar linajes ni técnicas.

## Cambios verificados

- **Jinton Tōta:** se incorpora `kg-tota-jinton-prisma`, con acceso por tradición Jinton, hito de maestría y las tres naturalezas: Tierra, Viento y Fuego. La técnica tiene alcance, volumen y salvación definidos; no desintegra ni mata automáticamente.
- **Ignis:** `sangre-ignis-cubo` recupera su identidad de Nimerios, su rama Sangre y el requisito hereditario Disolución. Ya no representa el Jinton.
- **Ojos:** Aster y Ikkra conservan sus identificadores históricos de apertura. Se eliminan los duplicados `kg-sharingan-abrir` y `kg-byakugan-abrir`; las aperturas históricas aplican el efecto temporal que registra el ojo abierto.
- **Progresión:** Aster queda con cinco etapas, costes [3, 5, 8, 8, 10] Trazos y niveles [1, 1, 1, 11, 17]. Ikkra queda con cuatro etapas, costes [3, 5, 8, 12] y niveles [1, 3, 7, 17]. Mangekyō y Tenseigan siguen siendo evoluciones, no linajes nuevos.
- **Hito Tōta:** `jinton-maestro` conserva nombre, requisitos elementales y permiso de apertura de la rama Sangre.
- **Clasificación:** Magnetismo permanece como tradición Hiden y la sangre Genkai `magnetica` se mantiene separada.

## Reequilibrio de Jinton

La regla común de ruptura aplica Quebrado a técnicas de grado 7 o superior. Por ello el prisma de grado 9 baja de 14d6 a 10d6 y aplica Quebrado hasta el final del siguiente turno del objetivo si falla la salvación. La ficha y las pruebas comprueban expresamente ese resultado.

## Validación

La referencia estructurada de esta revisión es `dc824176aecbff9b379673441d60919e78997a2f4be481844fd6029cc3a77b26`. En la ejecución de validación del commit fuente se superaron:

- Regeneración y comparación de catálogos.
- `npm test` y `npm run test:pf2e`.
- `npm run check`, documentación, balance y vistas previas.
- `npm run audit:text`, `npm run audit:balance`, `npm run audit:scene-use`.
- Empaquetado del módulo.

El informe acompaña a la versión `3.92.15`; la validación final del commit que lo incorpora se ejecuta en GitHub Actions.
