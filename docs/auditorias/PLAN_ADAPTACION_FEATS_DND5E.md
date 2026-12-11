# Plan de adaptación de feats a D&D 5.ª edición

Fuente jugable editable: `data/dotes-dnd5e-originales.json` en GitHub. El índice PF2e alojado en el repositorio es solo material de investigación. No se copian textos, nombres, IDs, Rule Elements ni estructuras PF2e al catálogo D&D.

Cada concepto se rediseña como feat original con características, competencias, pruebas, CD, salvaciones, acciones, reacciones, descansos, PG y equipo de D&D 5e. Los huecos por categoría y nivel pertenecen a la progresión opcional de Ecos.

## Método

Cada etapa tendrá unos 30 feats: separar beneficios, requisitos, frecuencia, alcance y límites; reescribir desde cero; crear un feat prerequisito original cuando falte una base en D&D; sincronizar JSON, Item Foundry, selector y automatización; añadir pruebas y ejecutar CI. Los Items PF2e históricos se conservan hasta una migración reversible; nunca se borran ni sustituyen en masa.

| Etapa | Nuevos | Total | Estado |
|---|---:|---:|---|
| 1 | 4 | 4 | Integrada |
| 2 | 30 | 34 | Integrada |
| 3 | 30 | 64 | En validación |
| 4 | ~30 | — | Pendiente |

El índice PF2e no equivale a una lista que deba copiarse uno a uno. No se afirmará que todo está convertido sin auditoría individual y pruebas.

- **Presa de coloso → Dominio de colosos:** el avanzado exige la dote base, Fuerza 15 y Pericia en Atletismo.
- **Protocolo antitóxico → Resistencia antitóxica:** el avanzado exige la dote base y Pericia en Medicina.
