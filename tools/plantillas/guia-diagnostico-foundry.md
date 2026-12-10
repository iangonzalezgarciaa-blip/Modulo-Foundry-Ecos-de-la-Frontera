## Comandos de consola para la auditoría local

Estos comandos se ejecutan en la consola de desarrollo de Foundry (F12), **dentro del mundo ya cargado y como DM**. No son pruebas de CI ni simulan por sí solos una partida; inspeccionan la instalación real, las fichas seleccionadas y los resultados que registres.

**1. Abrir el diagnóstico y obtener el estado técnico:**

```js
(() => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  if (!game.user.isGM || !mesa) throw new Error("Ecos no está listo o esta sesión no es DM.");
  mesa.abrir(null, "diagnostico");
  console.log(JSON.stringify(mesa.diagnostico(), null, 2));
})();
```

En la pestaña **Diagnóstico y pruebas**, revisa también «Técnicas mal configuradas»: el recuento incluye catálogo, técnicas adicionales del mundo y técnicas propias guardadas en fichas. Pulsa **Descargar informe técnico** para guardar `Ecos-Diagnostico.json`.

**2. Auditar la ficha cuyo token tienes seleccionado:**

```js
(() => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  const actor = canvas.tokens.controlled[0]?.actor ?? game.user.character;
  if (!mesa || !actor) throw new Error("Selecciona un token o asigna una ficha al usuario.");
  console.log(JSON.stringify(mesa.auditarPersonaje(actor), null, 2));
})();
```

Para revisar un PNJ seleccionado:

```js
(() => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  const actor = canvas.tokens.controlled[0]?.actor;
  if (!game.user.isGM || actor?.type !== "npc") throw new Error("Como DM, selecciona un token PNJ.");
  console.log(JSON.stringify(mesa.inspeccionarNpc(actor), null, 2));
})();
```

**3. Registrar un resultado después de ejecutar la prueba real:**

```js
(async () => {
  const mesa = game.modules.get("ecos-frontera")?.api?.mesa;
  if (!game.user.isGM || !mesa) throw new Error("Ecos no está listo o esta sesión no es DM.");
  await mesa.prueba("sustitucion35", "fallo", "Describe el paso, lo esperado y lo ocurrido.");
})();
```

Usa el ID de la prueba que aparece en su recorrido y uno de estos estados: `correcto`, `fallo`, `no-aplica` o `pendiente`. El resultado queda en el diario privado de pruebas del DM. No marques «Correcto» por haber ejecutado únicamente una prueba de Node o por leer el código.

**Qué devolver para la auditoría:** adjunta `Ecos-Diagnostico.json` y copia las salidas de consola de la ficha afectada. Para un fallo, añade el ID de la prueba, pasos reproducibles y resultado esperado/real. No envíes contraseñas ni datos de acceso.

Las suites automatizadas del repositorio se ejecutan en GitHub Actions; la consola de Foundry aporta diagnóstico de la instalación y las fichas, mientras que los escenarios descritos debajo requieren interacción real de DM y jugador.
