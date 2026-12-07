import { writeFileSync, readFileSync } from "node:fs";
import { readCatalog } from "./catalog.mjs";
import { aplicarDobleUso } from "../scripts/verbe-doble-uso.js";
import { clasificarTecnica } from "./scene-use-rules.mjs";

const D = readCatalog();
aplicarDobleUso(D);
const packageVersion = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;

const activas = D.tecnicas.filter(t => !t.retirada);
const grado01 = activas.filter(t => Number(t.g) === 0 || Number(t.g) === 1);
const ramas = D.ramas ?? [];
const filas = ramas.map(rama => {
  const propias = grado01.filter(t => t.rama === rama.id);
  const clas = propias.map(t => ({ t, c: clasificarTecnica(t) }));
  return {
    rama,
    total: propias.length,
    combate: clas.filter(x => x.c.combate).length,
    fuera: clas.filter(x => x.c.fuera).length,
    ambos: clas.filter(x => x.c.combate && x.c.fuera).length,
    revision: clas.filter(x => !x.c.combate || !x.c.fuera).length
  };
});
const candidatas = grado01
  .map(t => ({ t, c: clasificarTecnica(t) }))
  .filter(x => !x.c.combate || !x.c.fuera)
  .sort((a, b) => String(a.t.rama).localeCompare(String(b.t.rama)) ||
    Number(a.t.g) - Number(b.t.g) || String(a.t.n).localeCompare(String(b.t.n)));

const nombreRama = id => ramas.find(r => r.id === id)?.nombre ?? id;
const tabla = [
  "| Rama | Técnicas activas (grados 0–1) | Señal de combate | Señal fuera de combate | Ambas | Revisar |",
  "|---|---:|---:|---:|---:|---:|",
  ...filas.map(f => `| ${f.rama.nombre ?? f.rama.id} | ${f.total} | ${f.combate} | ${f.fuera} | ${f.ambos} | ${f.revision} |`)
].join("\n");

const lista = candidatas.map(({ t, c }) => {
  const faltan = [!c.combate && "combate", !c.fuera && "fuera de combate"].filter(Boolean).join(" y ");
  const actividades = c.actividades.length ? c.actividades.join(", ") : "sin actividad tipada";
  const texto = String(t.texto ?? t.e ?? "Sin descripción").replace(/\s+/g, " ").slice(0, 230);
  return `- **${t.n ?? t.id}** (${nombreRama(t.rama)}, grado ${t.g}; \`${t.id}\`) — revisar uso de ${faltan}. Actividad: ${actividades}. Texto actual: «${texto}».`;
}).join("\n");

const informe = `# Auditoría de usos en escena · ${packageVersion}

## Alcance

Catálogo de datos versión ${D.version}; ${D.tecnicas.length} técnicas registradas, ${activas.length} activas y ${D.tecnicas.length - activas.length} retiradas. Esta pasada se centra en las ${grado01.length} técnicas activas de grados 0 y 1, en las trece ramas.

## Criterio

Cada técnica debe aportar una decisión atractiva en combate y una aplicación significativa fuera de combate, pero no necesita convertirse en un ataque. En combate cuentan el daño, la defensa, la curación, el control, la posición, la información, el rescate y la coordinación. Fuera de combate cuentan la exploración, el viaje, la interacción social, la investigación, la medicina, el trabajo con objetos, la supervivencia, la infiltración y la preparación.

Este informe es un **filtro editorial, no una sentencia automática**. Antes de clasificar aplica la misma capa etiquetada APLICACIÓN TÁCTICA que se muestra en las fichas al cargar el catálogo. Reconoce esa segunda lectura, etiquetas explícitas, actividades de D&D y vocabulario de las descripciones. Puede marcar falsos positivos y falsos negativos; el DM debe leer cada técnica antes de cambiar su mecánica. No añade efectos ni altera costes.

## Resumen por rama

${tabla}

## Técnicas que requieren lectura manual

${lista || "No hay candidatas según los indicadores actuales."}

## Reglas para la siguiente revisión

1. No añadir daño a una técnica de utilidad solo para hacerla participar en combate. Su aporte puede ser táctico: información, cobertura, movilidad, rescate, control del espacio, coordinación o preparación.
2. No añadir una ventaja genérica fuera de combate a cada ataque. El uso secundario debe derivarse del elemento, herramienta, movimiento o efecto que ya tiene la técnica y respetar materiales, tiempo y obstáculos.
3. Toda mejora debe indicar quién puede ser objetivo, alcance, acción o reacción, coste de Verbe, duración, salvación o prueba, límite de frecuencia y qué resuelve manualmente el DM.
4. Mantener la identidad de cada rama y evitar que una técnica de grado 0 reemplace las especialidades de grados superiores.
5. Toda técnica debe superar ambos contextos. Si el segundo uso no es razonable, revisar el efecto y construir una modalidad secundaria segura y limitada, coherente con la identidad de la rama; no cerrar la auditoría como especialista de un solo contexto.

Generado con el comando npm run audit:scene-use. No modifica data/verbe.txt.
`;

writeFileSync(new URL("../docs/AUDITORIA_USOS_EN_ESCENA.md", import.meta.url), informe, "utf8");
console.log(`Auditoría generada: ${grado01.length} técnicas activas de grados 0–1; ${candidatas.length} requieren revisión editorial. Consulta docs/AUDITORIA_USOS_EN_ESCENA.md.`);
