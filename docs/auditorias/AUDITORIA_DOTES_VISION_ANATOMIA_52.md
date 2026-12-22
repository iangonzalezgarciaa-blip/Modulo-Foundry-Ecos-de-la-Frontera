# Auditoría de visión, anatomía y elegibilidad de dotes

Fecha: 22-12-2026.  
Catálogo jugable revisado: `data/dotes-dnd5e-originales.json`, versión 52, etapa 52, **142 dotes**.  
Exportación local de revisión: `Data/ecos-pf2e/dotes-dnd5e.json`, versión 3, **2.874 registros**.

## Catálogo jugable de Ecos

- Los 142 identificadores internos y los 142 IDs Foundry son únicos.
- Las descripciones jugables no contienen referencias a PF2e, Pathfinder, Paizo ni a que una regla haya sido importada.
- Las dotes se agrupan en familias de especialidad y conservan etiquetas para búsqueda.
- Cada una de las trece clases contempladas tiene una opción distintiva de clase; las fichas se filtran por nivel real de esa clase.
- Las cadenas de guardián y lucha libre exigen sus dotes anteriores, no solo el nivel.

## Visión en la oscuridad en la exportación de revisión

La búsqueda por la frase de visión en la oscuridad y sus variantes encuentra **37 registros** en la exportación de 2.874 dotes. No son 37 copias exactas: incluye animales/mascotas cuyo texto menciona los sentidos de la criatura, mejoras de oscuridad mágica, visión temporal y dotes de clase condicionadas.

Distribución de los registros que contienen la mención:

| Nivel | Registros |
|---:|---:|
| 1 | 26 |
| 2 | 1 |
| 3 | 0 |
| 5 | 2 |
| 6 | 1 |
| 9 | 2 |
| 17 | 1 |
| 18 | 2 |
| 20 | 2 |
| **Total** | **37** |

Hallazgos relevantes:

- Hay varias opciones de nivel 1 cuyo resultado básico es el mismo: obtener visión en la oscuridad. Entre ellas aparecen Ojos de la noche, Ojos elementales, Tripkee nocturno, Traspasar la oscuridad, Ojos del jotun, Vista de orco, Vista de saga, Ojos de alabastro, Vista de tumbas y Visión profunda. No deben publicarse como una lista universal de mejoras separadas sin revisar la especie o linaje que las habilita.
- Algunas opciones añaden un requisito o una mejora diferenciada: Visión dracónica, Ojos acuáticos, Ojos hambrientos, Habitante del crepúsculo y Ojos de brasa pueden avanzar desde visión en la penumbra; Ojo arcano añade percepción de criaturas invisibles; Sentidos nocturnos depende de Furia y puede mejorar el olfato.
- Desafiar la oscuridad y las facultades temporales de niveles superiores mejoran la visión frente a oscuridad mágica o durante una duración concreta. No equivalen al beneficio básico y no se deben fusionar automáticamente.
- El único registro de nivel 2 es Ojo de los Arcseñores: su concepto es un tercer ojo arcano y percepción especial, no una dote genérica de visión oscura. No se encontró una dote equivalente de nivel 3 en esta exportación.
- Mascota, Amigo del mar y otras dotes mencionan sentidos de una criatura compañera: la mención no significa que concedan visión oscura al personaje.

**Decisión:** no aprobar automáticamente las copias de nivel 1. Cada una necesita una especie/linaje de destino y una diferencia mecánica real. La visión oscura básica debe proceder del rasgo de especie o de una única dote habilitada para esa especie; las mejoras mágicas, temporales, de clase o de sentidos distintos permanecen separadas cuando sus efectos son genuinamente diferentes.

Los 2.874 registros de esa exportación mantienen el estado de revisión individual pendiente y compatibilidad D&D sin verificar; no son elecciones aprobadas para jugadores. El catálogo jugable de 142 dotes de Ecos es independiente y no expone esa exportación como si fueran reglas finales.

## Anatomía: alas y extremidades manipuladoras

La anatomía es un requisito excluyente, comprobado al evaluar la dote:

- **Alas:** Dragoncito, Estrícido, Hada/Sprite, Aarakocra y Owlin están registrados como especies aladas. Animal volador no basta para acreditar alas: puede representar planeo o una caída controlada. Las especies nuevas necesitan el marcador anatómico explícito del DM.
- **Brazos múltiples:** Thri-Kreen y Uhrak registran cuatro brazos manipuladores. Las extremidades auxiliares de Athamasi no cuentan como manos manipuladoras.
- **Presa múltiple y Aplastamiento simultáneo:** exigen brazos manipuladores suficientes y reservan un brazo por objetivo. No conceden ataques adicionales.
- Ninguna dote concede velocidad de vuelo a una criatura sin alas registradas. El teletransporte, planeo o reducción de caída no se interpretan como alas.

## Pruebas

Las pruebas de regresión cubren nombres e IDs únicos, progresión de requisitos, filtros por especialidad, Thri-Kreen/Uhrak frente a otras especies, vuelo condicionado por alas y restricciones de Aplastamiento simultáneo. La validación de CI sigue siendo el control de publicación.
