# Auditoría D&D 5e · Etapa 4: medicina e integración social

**Base:** `main` v3.92.53, catálogo original D&D en etapa 3 (64 entradas).
**Entrega propuesta:** catálogo etapa 4 (65 entradas), runtime actualizado y pruebas de regresión.

## Tratamiento coordinado

Se añade una dote original D&D para el tratamiento de heridas diario de Ecos. Exige Pericia en Medicina y permite resolver hasta dos pacientes con una única prueba de Sabiduría (Medicina), comparando el resultado individualmente con la CD de cada paciente. Cada uno conserva su propio intento diario y progreso. No activa la sustitución por Naturaleza, no cura enfermedades/venenos, no estabiliza criaturas ni sustituye el uso de magia.

El soporte de ficha existente para Médico de sala PF2e queda como compatibilidad temporal. Los topes de cuatro/ocho objetivos fuente no se trasladan: D&D usa competencia y Pericia/Expertise, sin rangos adicionales.

## Impresión colectiva

La dote original D&D ya existente se conecta al flujo de Influir. Usa Persuasión, PB + modificador de Carisma (mínimo uno), 10 minutos de conversación con todos los objetivos y una recuperación por Descanso Largo. La limitación se registra en el actor y se limpia al completar un Descanso Largo. Los Items PF2e Group Impression se mantienen como compatibilidad distinta, con sus topes históricos 10/20.

## Validaciones

- Catálogo D&D: categoría, nivel, competencia requerida, documento Foundry, ID original y descripción sincronizados.
- Tratamiento coordinado: exige Medicina con Pericia; no extiende la vía de Naturaleza.
- Impresión colectiva: fórmula PB + Carisma, Persuasión entrenada, límite de objetivos y bloqueo hasta Descanso Largo.
- Pendiente de playtest manual: interfaz de selección de pacientes, comparación de CDs individuales, mensaje de influencia grupal, permisos y reinicio real del contador en Foundry.

No se declara terminada la revisión completa del inventario fuente PF2e. Sus nombres, textos, IDs y Rule Elements no se incorporan al catálogo jugable.
