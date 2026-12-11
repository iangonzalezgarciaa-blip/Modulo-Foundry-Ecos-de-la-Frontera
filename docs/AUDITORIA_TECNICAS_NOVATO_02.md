# Auditoría de técnicas · Rango Novato · Bloque 2 (11–20)

**Base:** `main` 3.92.18 (con PR #56 integrado)
**Cobertura del rango:** 245 técnicas Novato (grados 0–1).
**Alcance de esta pasada:** fichas 11–20 del orden del catálogo; no representa la auditoría completa de las 245.

## Criterio

- **Automática:** la actividad nativa resuelve la tirada/daño principal.
- **Asistida:** Foundry presenta la plantilla, salvación, daño o efecto, pero una parte importante requiere aplicar/confirmar o adjudicar en mesa.
- **Manual:** Foundry solo presenta una tarjeta de utilidad; el cambio en escena/ficha lo resuelve el DM o el jugador.

La existencia de un Active Effect o una actividad no certifica por sí sola su aplicación en todos los clientes. Se distinguen los campos estructurados de las consecuencias narrativas que no tienen código. Esta revisión estática y sus pruebas unitarias no sustituyen una prueba en una mesa real de Foundry con dnd5e y Midi-QOL.

## Fichas revisadas

| # | ID · Técnica | Datos contrastados | Estado funcional | Corrección / decisión |
|---:|---|---|---|---|
| 11 | `fuego-aliento` · Aliento de brasa | Grado 1; acción; cono de 4,5 m; salvación de DES; 2d6 de fuego, mitad con éxito. Los efectos de la actividad incluyen Ardiendo y Brecha al fallar. | **Asistida.** Plantilla, salvación, daño y efectos vinculados están en la actividad. El daño periódico de Ardiendo y el fuego ambiental no están automatizados. | Corregida la discrepancia editorial: la descripción anterior decía 3d6 mientras la actividad tira 2d6. Se aclara el 2d6 real, la condición de fallo y que el DM aplica el 1d6 periódico y la ignición de objetos. |
| 12 | `fuego-humo` · Manto de humo | Grado 1; acción; alcance 36 m; esfera de 6 m; 10 minutos; Concentración; utilidad sin efectos. | **Manual.** La ficha describe la zona, pero no aplica oscuridad, bloqueo de visión o cambios de iluminación. | Se aclara que la plantilla solo delimita el área y que el DM representa el humo y resuelve visibilidad/dispersión por viento. |
| 13 | `agua-chorro` · Chorro | Grado 0; ataque a 9 m; 1d8 contundente; efecto Empapado durante 1 asalto. Empapado concede resistencia al fuego y vulnerabilidad al relámpago. | **Asistida.** Ataque y daño están en la actividad; el Active Effect aparece vinculado a ella y debe confirmarse/aplicarse desde la tarjeta. | Se explicita el daño, el alcance, la duración y las consecuencias de Empapado. |
| 14 | `agua-mano` · Mano de agua | Grado 0; acción; alcance 9 m; utilidad; sin efectos activos. Manipula hasta 1,5 m³ de agua. | **Manual.** No daña ni afecta a una criatura. La ficha no mueve agua ni modifica objetos/escena. | Corregido el destino estructurado que pedía una criatura como objetivo. Ahora el campo de objetivo no declara una criatura; la manipulación se representa en mesa. |
| 15 | `agua-ola` · Ola | Grado 1; acción; cubo de 4,5 m; salvación de FUE; 2d8 contundente, mitad con éxito. Los efectos Empapado y Grieta están vinculados al fallo. | **Asistida.** Plantilla, salvación, daño y efectos enlazados están declarados; el empujón y apagar fuegos abiertos son manuales. | Se explicita que el empujón de 3 m solo ocurre al fallar y que Foundry no desplaza automáticamente el token ni apaga incendios de escena. |
| 16 | `agua-cortina` · Cortina de agua | Grado 1; reacción; +3 CA contra el ataque que la dispara; si se activa por daño de fuego, resistencia al fuego. Actividad utility sin efectos activos. | **Asistida.** El menú genérico ofrece la reacción y cobra 2 Verbe; no aplica por sí solo el bono de CA ni la resistencia. | Se aclara el disparador, el alcance exacto del bono y la necesidad de que el DM resuelva las consecuencias defensivas. |
| 17 | `viento-filo` · Filo de viento | Grado 0; ataque a 18 m; 1d8 cortante. El texto de regla indica que ignora media cobertura. | **Asistida.** Ataque y daño usan actividad nativa; la excepción de cobertura no está representada en la actividad ni en un efecto de la ficha. | Se aclara que solo ignora media cobertura (no tres cuartos) y que el ajuste de cobertura debe resolverse manualmente. |
| 18 | `viento-paso` · Paso del viento | Grado 0; acción adicional; sobre ti; +3 m de movimiento hasta el final del turno. Utility sin efectos. | **Manual.** No actualiza el movimiento de hoja/token. | El texto indica que esos 3 m se añaden al movimiento disponible del turno, sin desplazamiento automático. |
| 19 | `viento-palmada` · Palmada de viento | Grado 1; cono de 4,5 m; salvación de FUE; 2d8 trueno, mitad con éxito. Efectos Desequilibrado y Brecha ligados al fallo. | **Asistida.** Plantilla, salvación, daño y estados están declarados; el empujón y la propagación sonora no se automatizan. | Se aclara el empujón de 4,5 m, el alcance audible de 90 m y qué consecuencias siguen siendo de mesa. |
| 20 | `viento-pies` · Pies de viento | Grado 1; acción; sobre ti; duración de 10 minutos; Concentración; utilidad sin efectos. | **Manual.** No modifica movimiento ni saltos en hoja/token. | Se alineó el texto con la duración estructurada de 10 minutos y Concentración; los 3 m extra y el triple salto se registran manualmente mientras dure el efecto. |

## Discrepancias cerradas

1. **Aliento de brasa:** texto de 3d6 frente a actividad real de 2d6. Se conservó el dado que ya usa la actividad; no se alteró el daño estructurado.
2. **Pies de viento:** texto limitado al turno frente a duración de 10 minutos con Concentración en el objeto. Se aclaró el texto conforme a la duración de la ficha; no se cambiaron duración ni propiedades.
3. **Mano de agua:** objetivo de tipo criatura incompatible con una utilidad que manipula un volumen de agua. Se eliminó el tipo y el recuento de criatura sin cambiar coste, alcance, acción o efectos.

## Pendiente de comprobación en mesa

- Verificar visualmente las plantillas y la aplicación de efectos en Foundry con la versión exacta de dnd5e del mundo.
- Comprobar que la reacción genérica de Cortina de agua llega al dueño correcto de la ficha y que el DM aplica el +3 CA/resistencia solo al evento que la dispara.
- Validar que el sistema de visión del mundo representa humo y media cobertura como espera el DM. El código de estas fichas no implementa esas consecuencias ambientales.

No se modificaron costes de Trazos, coste de Verbe, grados, requisitos, dados de daño/curación ni progresión de las técnicas de este bloque.
