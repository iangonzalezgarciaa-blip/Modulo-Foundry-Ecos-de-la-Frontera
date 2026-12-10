import fs from 'node:fs';
import {PRUEBAS_REALES} from '../scripts/mesa-diagnostico.js';
const version=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
const texto=`# Preparar la primera prueba real · ${version}

Abre **Mesa Ecos → Diagnóstico y pruebas**. El módulo muestra versiones, integraciones disponibles y avisos. El informe técnico se descarga sin nombres, diarios, rutas locales o credenciales. El DM puede guardar cada resultado en un cuaderno privado; las notas no se incluyen en el informe técnico.

## Comandos de consola para la auditoría local

Ejecuta estos comandos en la consola de desarrollo de Foundry (F12), dentro del mundo cargado y como DM. Diagnostican la instalación y la ficha; no simulan una partida.

**Abrir diagnóstico y obtener el estado técnico:**

\x60\x60\x60js
(() => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  if (!game.user.isGM || !mesa) throw new Error("Ecos no está listo o esta sesión no es DM.");
  mesa.abrir(null, "diagnostico");
  console.log(JSON.stringify(mesa.diagnostico(), null, 2));
})();
\x60\x60\x60

En Diagnóstico y pruebas, revisa también «Técnicas mal configuradas»: incluye el catálogo, técnicas adicionales del mundo y técnicas propias de fichas. Pulsa **Descargar informe técnico** para guardar \x60Ecos-Diagnostico.json\x60.

**Auditar la ficha del token seleccionado:**

\x60\x60\x60js
(() => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  const actor = canvas.tokens.controlled[0]?.actor ?? game.user.character;
  if (!mesa || !actor) throw new Error("Selecciona un token o asigna una ficha al usuario.");
  console.log(JSON.stringify(mesa.auditarPersonaje(actor), null, 2));
})();
\x60\x60\x60

**Auditar un PNJ seleccionado:**

\x60\x60\x60js
(() => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  const actor = canvas.tokens.controlled[0]?.actor;
  if (!game.user.isGM || actor?.type !== "npc") throw new Error("Como DM, selecciona un token PNJ.");
  console.log(JSON.stringify(mesa.inspeccionarNpc(actor), null, 2));
})();
\x60\x60\x60

**Registrar un resultado real** (usa un ID de los casos de esta guía y no marques correcto por leer el código o ejecutar pruebas Node):

\x60\x60\x60js
(async () => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  if (!game.user.isGM || !mesa) throw new Error("Ecos no está listo o esta sesión no es DM.");
  await mesa.prueba("trampaSustitucion3912", "fallo", "Anota pasos, resultado esperado y resultado real.");
})();
\x60\x60\x60

Estados permitidos: \x60correcto\x60, \x60fallo\x60, \x60no-aplica\x60 o \x60pendiente\x60. Los resultados se guardan en el diario privado del DM. Adjunta el JSON de diagnóstico y las salidas de consola de la ficha al solicitar una auditoría. No incluyas contraseñas ni credenciales.

## Antes de empezar

1. Actualiza el módulo desde Foundry (Configuración → Módulos → Buscar actualizaciones) antes de abrir el mundo de prueba. Conviene un respaldo del mundo.
2. Reabre un mundo de prueba o utiliza copias de fichas. Comprueba la versión del módulo en Diagnóstico.
3. Conecta un DM y un jugador. Usa dos navegadores o sesiones separadas para comprobar permisos.
4. Revisa que estén activos los módulos que quieras probar, incluidos Plutonium y Midi-QOL cuando corresponda. La base de integración es Foundry 13 con dnd5e 5.2.5. En un mundo nuevo, para probar el Verbe entre DM y jugador, pon Capa V en Activo y recarga ambos clientes; Prueba solo lo habilita al DM.
5. Registra lo observado. No marques un caso correcto si solo leíste el texto o ejecutaste pruebas de código.

## Orden sugerido

${PRUEBAS_REALES.map((p,i)=>`### ${i+1}. ${p.titulo}\n\n${p.pasos}\n\nResultado inicial: **Pendiente**. Registra Correcto, Fallo o No aplica en el panel.\n`).join('\n')}

## Qué registrar si algo falla

- Caso y pasos exactos, qué esperabas y qué ocurrió.
- Si actuaba el DM o un jugador; si el token era vinculado o no vinculado.
- Recursos antes y después, objetivos y orden de las defensas.
- Versión de los módulos del informe técnico. Si hay un mensaje de error, anótalo en tu cuaderno privado.

## Qué queda automatizado y qué debes confirmar

- **Creación:** la revisión comprueba estructura, duplicados, valores y avances nativos consultables. El DM confirma competencias, origen y equipo. Activar Ecos no despierta el Verbe.
- **Resolución:** el recibo acompaña la tarjeta nativa. Registra coste, defensas y choques que el flujo haya confirmado. Midi-QOL puede añadir el cierre de sus tiradas; el registro no vuelve a aplicar daño.
- **Corrección:** el GM principal puede restaurar solo Verbe de un uso simple si conserva su recibo, es el último uso y la reserva no cambió. No deshace daño, estados, movimiento, acciones o reacciones. Poderes altos, deuda y recursos especiales requieren revisión manual.
- **NPC:** las acciones importadas permanecen. La revisión señala Multiataque, áreas, control, magia y resistencias; las fórmulas que no puede resolver se muestran como pendientes.
- **Encuentros:** el índice de presión expresa hipótesis visibles. Ajusta daño de rutina, ataque y blancos de área. No es el cálculo oficial de dificultad ni promete una victoria.
- **Identidad:** las referencias del panteón se conservan; los relatos nuevos son propuestas. Puedes adoptarlos y editar sus páginas privadas sin que el módulo reemplace lo escrito.

## Validaciones anteriores a tu prueba

Se ejecutan regresiones con documentos simulados, comparación de potencia de las 778 técnicas previas, revisión de las 860 técnicas en veinte niveles y dos perfiles, y 96 secuencias de recursos con compras y consumo reales del adaptador. Estas comprobaciones no sustituyen este recorrido en Foundry.
`;
fs.writeFileSync(new URL('../docs/PRUEBAS_REALES_3.4.md',import.meta.url),texto);
console.log(`Guía preparada: ${PRUEBAS_REALES.length} casos reales pendientes.`);
