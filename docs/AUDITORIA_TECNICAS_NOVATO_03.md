# Auditoría de técnicas · Rango Novato · Bloque 3 (21–30)

**Base:** catálogo Verbe 3.92.18, rama de auditoría sobre el main posterior al PR #56.  
**Cobertura:** 241 técnicas de grado 0–1 en el catálogo revisado.  
**Alcance:** las fichas 21–30 del orden del catálogo; esta pasada no equivale a auditar las 241.

## Criterios

- **Automática:** la actividad de Foundry resuelve la tirada y el efecto mecánico configurado.
- **Asistida:** Foundry resuelve parte de la actividad, pero queda una consecuencia no representada en la ficha.
- **Manual:** el módulo entrega la utilidad o recordatorio; el DM/jugador representa y adjudica el efecto en la escena.

La revisión estática y las pruebas unitarias verifican los datos generados. No sustituyen una prueba en mundo real con Foundry, dnd5e y Midi-QOL.

## Fichas revisadas

| # | ID · Técnica | Datos contrastados | Estado funcional | Corrección / decisión |
|---:|---|---|---|---|
| 21 | `tierra-guijarro` · Guijarro | Grado 0; ataque a 18 m; 1d8 contundente; reduce 3 m la velocidad hasta el inicio del siguiente turno. | **Asistida.** Ataque y daño usan la actividad nativa; no hay efecto enlazado que reduzca la velocidad. | Se aclara que el DM aplica la reducción de 3 m durante el tiempo correcto. No se inventa una penalización a la velocidad de otras modalidades. |
| 22 | `tierra-barro` · Barro y piedra | Grado 0; acción; cubo de 1,5 m a 9 m; duración de 1 hora; actividad de utilidad. La plantilla cúbica ya está configurada. | **Manual.** Foundry marca el volumen, pero no excava, mueve tierra, altera objetos ni convierte automáticamente la región en terreno difícil. | Se conserva la plantilla de cubo corregida por el ajuste anterior; se aclara que el DM representa la transformación del mapa y gestiona el coste de movimiento. No se elimina el objetivo de criatura porque el campo de área puede utilizarse para delimitar a quienes quedan dentro del volumen. |
| 23 | `tierra-escudo` · Escudo de piedra | Grado 1; reacción ante un ataque con tirada; +5 CA contra ese ataque y velocidad 0 hasta el inicio del próximo turno. Actividad de utilidad sin efectos propios. | **Asistida.** El módulo reconoce y ofrece la reacción genérica, paga el coste de Verbe y consume la reacción Verbe; no aplica el +5 CA ni la velocidad 0. | Se aclara que ambas consecuencias requieren adjudicación del DM. No se agrega un Active Effect con duración equivocada: el bono defensivo termina con el ataque y el bloqueo de movimiento dura hasta el inicio del siguiente turno. |
| 24 | `tierra-pozo` · Pozo | Grado 1; acción; objetivo Grande o menor a 18 m; salvación de Destreza; 1d6 contundente por caída, Derribado y Brecha al fallar. | **Automática parcial.** La actividad resuelve la salvación, el daño, Derribado y la ruptura enlazada; el hueco y la trepada siguen siendo de escena. | **Corregido:** la actividad ahora incluye 1d6 contundente con `onSave: none` (solo al fallar). La regla 3.30 de reequilibrio añade Brecha (−2 CA durante 1 minuto, acumulable hasta 3 veces) y la vincula al fallo de la salvación. El DM todavía representa el pozo de 3 m y resuelve la trepada. Cambios registrados en `correcciones-3.92.18.json`. |
| 25 | `rayo-chispazo` · Chispazo | Grado 0; ataque de toque; 1d8 relámpago; ventaja contra armadura metálica; el objetivo no puede usar reacciones hasta el próximo turno del usuario. | **Asistida.** La actividad resuelve ataque y daño; no distingue armadura metálica ni aplica el bloqueo de reacciones. | Se explicita que la ventaja condicional y la pérdida de reacciones son adjudicación manual. No se reutiliza el estado Cargado, porque también concede una ventaja adicional contra objetivos metálicos que esta técnica no promete. |
| 26 | `rayo-aguja` · Aguja de rayo | Grado 0; ataque a 18 m; 1d8 relámpago; el escudo del blanco no cuenta en su CA. | **Asistida.** Ataque y daño están configurados; no hay comprobación de escudo ni ajuste automático de CA. | Se aclara la excepción y que el DM debe ajustar la CA cuando el objetivo tenga escudo equipado. |
| 27 | `rayo-arco` · Arco que no suelta | Grado 1; ataque a 9 m; 2d12 relámpago; Concentración durante 1 minuto; Cargado y Grieta vinculados al impacto; descarga posterior de 1d12 como acción adicional sin nueva tirada. | **Asistida.** Ataque, daño inicial y efectos del impacto están en la actividad; no existe una segunda actividad para la descarga de 1d12 ni una comprobación de mismo objetivo/rango/concentración. | Se hace explícito el límite real de automatización. La descarga posterior se resuelve manualmente contra el mismo objetivo; no se agrega una actividad que pudiera cobrar de nuevo el coste completo de Verbe o permitir cambiar de blanco sin control. |
| 28 | `rayo-carrera` · Carrera de rayo | Grado 1; acción adicional; +9 m de movimiento durante el turno; movimiento no provoca ataques de oportunidad. Actividad de utilidad sin efectos. | **Manual.** No suma movimiento ni aplica Desenganchado. | Se indica cómo resolverlo: sumar 9 m manualmente y aplicar el estado Desenganchado hasta el final del turno; el rastreador de movimiento del módulo respeta ese estado cuando está presente. |
| 29 | `velo-susurro` · Susurro falso | Grado 0; acción; alcance 9 m; sonido o imagen estática de hasta 1,5 m; duración 1 minuto; Investigación contra CD para descubrirla; imagen no soporta contacto. | **Manual.** La tarjeta no crea sonido/imagen ni concede cobertura; tampoco puede detectar por sí sola contacto o resolver Investigación. | Se aclara el papel del DM al representar la ilusión y adjudicar la cobertura/habilidad, especialmente la imagen usada para esconderse en combate. |
| 30 | `velo-punzada` · Punzada | Grado 0; salvación de Sabiduría; 1d6 psíquico al fallar; −1d4 a la siguiente salvación antes de acabar el próximo turno del usuario. Opción sin daño fuera de combate: desventaja en Percepción o Perspicacia durante 1 minuto. | **Asistida.** La actividad aplica salvación y daño; no aplica el −1d4 ni la opción narrativa de desventaja en pruebas. | Se aclaran ambas rutas y se deja el penalizador de la siguiente salvación y la alternativa fuera de combate bajo adjudicación manual. |

## Corrección mecánica aplicada

**Pozo:** la descripción original ya imponía 1d6 contundente solo cuando la criatura fallaba la salvación, pero la actividad de tipo `save` tenía `damage.parts: []`. Se agregó una parte fija de 1d6 contundente y se mantuvo `onSave: none`. Al convertirse en una técnica dañina de grado 1, el reequilibrio táctico 3.30 también le asigna **Brecha** (−2 a la CA durante 1 minuto, hasta 3 acumulaciones) y enlaza ese efecto con el fallo de la salvación. No se cambió el daño por esa regla porque la técnica conserva 1 dado al tener solo 1d6. El DM todavía crea el pozo de 3 m y resuelve la trepada.

## Decisiones para no introducir regresiones

1. **Escudo de piedra:** no se añadió un único efecto combinado, porque el +5 CA termina con el ataque y la velocidad 0 debe persistir hasta el inicio del próximo turno. Un Active Effect con la misma duración para ambos beneficios sería incorrecto.
2. **Chispazo:** no se reutiliza Cargado; ese estado tiene un beneficio adicional relacionado con armas metálicas que Chispazo no contempla.
3. **Arco que no suelta:** no se creó una segunda actividad sin proteger el coste de Verbe ni la identidad del objetivo. La descarga sigue siendo manual hasta que exista un flujo que garantice ambos controles.

## Pendiente de prueba en mesa

- Verificar el daño 1d6 y Brecha de Pozo en dnd5e 5.2 y Midi-QOL: ambos deben activarse solo al fallar la salvación y no duplicarse al confirmar efectos.
- Probar que el estado Desenganchado de Carrera de rayo evita el aviso de ataque de oportunidad mientras dure el turno.
- Confirmar la adjudicación en mesa de las propiedades condicionales de Chispazo, Aguja de rayo, Escudo de piedra y Punzada.

No se modificaron Trazos, costes de Verbe, grados, requisitos, alcance, CDs ni progresión de estas diez técnicas. La excepción de Pozo solo completa el daño que ya declaraba su texto.
