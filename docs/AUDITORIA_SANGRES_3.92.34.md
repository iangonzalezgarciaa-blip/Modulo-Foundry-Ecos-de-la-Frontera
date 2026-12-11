# Auditoría de legados de sangre · v3.92.34

## Alcance

Se auditan los **21 árboles de linaje** y **231 dones hereditarios** del catálogo. Cada don mantiene tres requisitos separados: sangre compatible, fuerza mínima de sangre y concesión expresa del DM. La prueba estructural de referencia es `tests/linajes-sangre-integridad.test.mjs`.

El índice de obtención contiene **510 fichas de consulta**; cada legado debe aparecer una sola vez con nombre, coste en Trazos, requisitos y clasificación de automatización coherentes con el catálogo. La expansión regenera los documentos derivados desde los archivos fuente: no debe editarse a mano `data/verbe.txt`.

## Clasificación de automatización

| Cobertura | Cantidad | Interpretación |
|---|---:|---|
| Efectos de mesa o narrativos | 227 | Texto de regla para aplicar por jugadores y DM; no implica automatización del módulo. |
| Efectos con lógica de runtime propia | 3 | Disponen de validación o tratamiento específico en el módulo; no equivale a automatización visual completa. |
| Actividad/botón | 1 | `Cuerpo de agua` dispone de una actividad activable. |

Los tres efectos con lógica identificada son:

- **Marea que sube**: lógica específica de recurso/progresión.
- **Dos océanos**: permite una segunda concentración de una técnica de Agua cuando se satisfacen las condiciones del legado, sin permitir una tercera.
- **Presión**: reserva el primer impacto válido de Agua del actor en su turno de combate y aplica Desequilibrado al objetivo correspondiente. La reserva es sincrónica para impedir que un área de efecto consuma el mismo uso sobre varios objetivos.

**Presión** se describe con su alcance operativo: solo funciona durante el turno de combate del portador; afecta a la primera criatura a la que una técnica de Agua suya cause daño; no afecta a más de una criatura por turno; no se activa fuera de combate ni si el uso no causa daño. El runtime comprueba el legado, la naturaleza Agua, daño real y una clave de turno válida.

## Cobertura de pruebas

- `tests/linajes-sangre-integridad.test.mjs`: valida la presencia de los 21 árboles y 231 dones; comprueba IDs únicos, requisitos DM/sangre/fuerza y clasificación de automatización.
- `tests/legados.test.mjs`: valida la descripción de Presión.
- `tests/ruptura.test.mjs`: cubre las condiciones y reserva de uso de Presión, evitando consumos duplicados en el mismo turno.
- `tests/progression.test.mjs`: prueba Dos océanos usando `Burbuja del viajero`, técnica real del catálogo, con naturaleza Agua y propiedad Concentración; no falsifica metadatos para simular una técnica válida.

## Límite de esta auditoría

Las pruebas unitarias y de integración verifican reglas y datos en el entorno automatizado del repositorio. **No sustituyen un playtest visual en un mundo Foundry v13 con dos clientes**, ni certifican que cada beneficio narrativo de los 227 legados tenga un botón propio. Esos 227 efectos siguen siendo principalmente texto de mesa; la clasificación no debe presentarse como automatización.
