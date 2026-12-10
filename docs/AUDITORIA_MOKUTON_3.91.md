# Auditoría de la sangre Senju · Mokuton (3.91.0)

## Canon y parentesco

**Sangre Senju** es una herencia mortal de clan, no una sangre divina. Su Kekkei Genkai es **Mokuton · Madera**, combinación hereditaria de las naturalezas Agua y Tierra. En el canon de Nimerios queda asociada a **Maethra**, Primigenia de la vida y los bosques. El Señor Verde se conserva como sueño/eco de Maethra relacionado con la savia; no se crea una deidad nueva ni se convierte a Maethra en antepasada genealógica de los Senju.

La herencia **Savia en las venas** sigue siendo independiente. Las técnicas de madera existentes admiten ahora ambos requisitos («Senju» o «Savia en las venas») sin fusionar las dos sangres ni alterar sus actividades, costes o efectos.

## Progresión

| Grado | Técnicas Mokuton |
|---:|---|
| 0 | Semilla del primer bosque |
| 1 | Muro de corteza fugaz |
| 2 | Raíces de presa |
| 3 | Estacas de madera · Casa de madera · Raíces de madera |
| 4 | Lianas del guardabosque · Muro de madera |
| 5 | Prisión de madera · Clon de madera |
| 6 | Dragón de madera |
| 7 | Bosque que despierta · Modo Sabio del bosque |
| 8 | Bosque de flores dormidas · Coloso de madera · Puertas del dios |
| 9 | Bosque profundo de contención |
| 10 | Mil brazos |
| 11 | Brazos de la corona |

Los identificadores persistentes se encuentran en `scripts/senju-kekkei.js` y las definiciones compilables en `tools/shinobi/senju.mjs`. Los grados 0, 1, 2, 4 y 9 incorporan cinco técnicas nuevas. Los demás reutilizan técnicas que ya estaban en el repertorio.

## Funcionamiento en Foundry

Las cinco técnicas nuevas se construyen como documentos nativos del catálogo shinobi con actividades, coste de Verbe, activación, alcance, duración, salvaciones/efectos y límites definidos en el mismo constructor que las demás técnicas. Las técnicas heredadas conservan sus actividades y sus efectos originales; solo se amplía su lista de herencias admitidas.

La prueba automatizada comprueba que los doce grados existen, que cada ID del mapa está en el catálogo con su grado correcto, que cada técnica dispone de una actividad nativa y que las técnicas compatibles reconocen Senju y Savia sin dar acceso a una tercera sangre.

## Límites verificados

La pertenencia al clan no concede gratuitamente técnicas ni el Modo Sabio. Las técnicas se aprenden conforme a los costes y requisitos del módulo. El Modo Sabio y las culminaciones de Hashirama mantienen sus propios requisitos. Las pruebas automatizadas validan estructura, catálogo, requisitos, actividades y ausencia de errores de validación; todavía no equivalen a una sesión de prueba visual dentro de una partida real de Foundry.
