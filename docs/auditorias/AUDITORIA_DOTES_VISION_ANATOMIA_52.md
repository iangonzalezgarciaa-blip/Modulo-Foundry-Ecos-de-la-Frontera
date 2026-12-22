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


## Nombres repetidos en la exportación: equivalencias o variantes

Se localizaron **13 grupos de nombres repetidos**. Compartir nombre no implica compartir mecánica; se revisaron sus requisitos, nivel, categoría, especie y efecto antes de decidir.

| Nombre | Variantes encontradas | Decisión |
|---|---|---|
| Derribar | Guerrero nivel 4; Clérigo nivel 6 | Diferentes: maniobra tras impacto frente a efecto añadido a un conjuro de daño/curación. Mantener separado. |
| Empatía vegetal | Druida nivel 1; Druida nivel 6, Orden de las hojas | Progresión legítima: comunicación básica y petición mejorada a plantas. Mantener como cadena. |
| Grito de guerra | Ascendencia Hobgoblin nivel 17; habilidad nivel 7 | Diferentes: apoyo colectivo con PG temporales frente a Desmoralizar al iniciar/continuar combate. |
| Presencia reconfortante | Ascendencia Anadi nivel 1; habilidad nivel 10 | Diferentes: ancla de calma para un aliado frente a absorber parte del miedo/confusión de aliados cercanos. |
| Cavador | Shoony nivel 9; Shisk nivel 13 | **Mismo efecto base**: velocidad de excavación de 10 pies en tierra o suelo suelto. Mantener un único concepto, con desbloqueo por especie: Shoony requiere Cavar rápidamente; Shisk no tiene ese requisito. No ofrecer ambas fichas como poderes acumulables. |
| Escabullirse | Fetchling nivel 1; Kashrishi nivel 1 | Diferentes: avance furtivo en penumbra frente a velocidad de trepar. |
| Forma híbrida | Anadi nivel 5; Kitsune nivel 5 | Diferentes: combinar forma arácnida/humanoide frente a conservar rasgos kitsune al cambiar. |
| Recuperación rápida | General nivel 1; Yaoguai nivel 9 | Diferentes: recuperación de PG y aflicciones frente a reducción puntual del estado Herido. |
| Armamentos de brujo | Brujo nivel 1; Brujo nivel 6 | Progresión legítima: escoger un ataque natural y mejorar la elección. El escalón de nivel 6 exige el anterior. |
| Energía abrumadora | Mago nivel 12; Druida/Hechicero/Mago nivel 10 | Diferentes: imponer debilidad temporal frente a ignorar resistencia a un tipo de energía. |
| Lanzamiento amistoso | Bárbaro nivel 8; Minotauro nivel 9 | Variantes justificadas: lanzamiento con manos libres frente a lanzamiento con cuernos y daño asociado. |
| Joya protectora | Sarangay nivel 5; Sarangay nivel 13 | Diferentes: resistencias pasivas frente a conjuro de protección/curación. |
| Alma de humo | Sílfide nivel 1, dos registros | Diferentes: reacción de mezcla de humo frente a resistencia al veneno. El nombre es demasiado genérico; conviene renombrar según el efecto antes de aprobarlas. |

**Resultado:** de los 13 grupos, solo Cavador repite el mismo beneficio mecánico central; dos grupos son progresiones explícitas (Empatía vegetal y Armamentos de brujo), y los restantes son homónimos con efectos distintos. Alma de humo necesita distinguirse por nombre para que el buscador no presente dos facultades sin explicar cuál se está eligiendo.

La exportación permanece pendiente de revisión individual. Esta clasificación no publica automáticamente ninguna de estas variantes como dote jugable.
