import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
const key = Buffer.from('ecos-frontera');
export function decodeCatalog(text) {
  const b = Buffer.from(text.trim(), 'base64');
  for (let i = 0; i < b.length; i++) b[i] ^= key[i % key.length] ^ (i & 255);
  return JSON.parse(gunzipSync(b).toString('utf8'));
}
export function encodeCatalog(data) {
  const b = gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 });
  for (let i = 0; i < b.length; i++) b[i] ^= key[i % key.length] ^ (i & 255);
  return b.toString('base64') + '\n';
}
export const catalogPath = new URL('../data/verbe.txt', import.meta.url);
export const readCatalog = () => decodeCatalog(readFileSync(catalogPath, 'utf8'));
export const writeCatalog = data => writeFileSync(catalogPath, encodeCatalog(data));

export function validateCatalog(D) {
  const errors = [], ids = new Set(), ramas = new Set(D.ramas.map(r => r.id));
  for (const t of D.tecnicas) {
    if (!t.id || ids.has(t.id)) errors.push(`Identificador duplicado o vacío: ${t.id}`);
    ids.add(t.id);
    const meta = t.item?.flags?.['ecos-frontera']?.verbe;
    if (meta?.id !== t.id || meta?.g !== t.g || t.item?.system?.level !== t.g) errors.push(`${t.id}: metadatos desincronizados`);
    if (!ramas.has(t.rama) || !Number.isInteger(t.g) || t.g < 0 || t.g > 11) errors.push(`${t.id}: rama o grado inválidos`);
    if (!Number.isInteger(t.trazos) || t.trazos < 0) errors.push(`${t.id}: coste de aprendizaje inválido`);
    const activities = Object.values(t.item?.system?.activities ?? {});
    if (!activities.length) errors.push(`${t.id}: sin actividad`);
    if(meta?.shinobi){
      const acceso=meta.acceso??{};
      for(const[campo,lista,clave]of [['tradicion',D.tradicionesShinobi,'id'],['hito',D.hitosShinobi,'id'],['hitoAprendizaje',D.hitosShinobi,'id'],['herencia',D.linajes,'req'],['artefacto',D.artefactosShinobi,'id'],['bestia',D.bestiasShinobi,'id']])
        if(acceso[campo]&&!lista?.some(x=>x[clave]===acceso[campo]||(campo==='herencia'&&(x.herencia===acceso[campo]||(x.aliasHerencias??[]).includes(acceso[campo])))))errors.push(`${t.id}: requisito inexistente ${campo}`);
      for(const id of acceso.hitos??[])if(!D.hitosShinobi?.some(x=>x.id===id))errors.push(`${t.id}: requisito inexistente hito ${id}`);
      for(const herencia of acceso.herencias??[])if(!D.linajes.some(x=>x.req===herencia||x.herencia===herencia||(x.aliasHerencias??[]).includes(herencia)))errors.push(`${t.id}: herencia inexistente ${herencia}`);
      if(acceso.ojo&&!D.miradas.some(m=>m.id===acceso.ojo.id&&m.etapas.length>=acceso.ojo.etapa))errors.push(`${t.id}: ojo o etapa inexistentes`);
      if(t.previa&&!D.tecnicas.some(x=>x.id===t.previa))errors.push(`${t.id}: previa inexistente`);
      if(!['inst','round','minute','hour','day'].includes(t.item.system.duration.units))errors.push(`${t.id}: unidad de duración inválida`);
      if(!t.origen?.nombre||(!D.identidad&&(!Number.isInteger(t.origen.pagina)||t.origen.pagina<7||t.origen.pagina>44)))errors.push(`${t.id}: referencia inválida`);
    }
    for (const a of activities) {
      if (a.consumption?.spellSlot) errors.push(`${t.id}: consume espacios de conjuro`);
      const parte = a.healing ?? a.damage?.parts?.[0];
      const sube = String(meta?.sube ?? '').match(/^\+(\d+)d(\d+)$/);
      if (sube && parte?.number && !parte.custom?.enabled && Number(sube[2]) === parte.denomination
        && (parte.scaling?.mode !== 'whole' || parte.scaling?.number !== Number(sube[1]))) errors.push(`${t.id}: escalado contradice su descripción`);
      for (const ef of a.effects ?? []) if (!t.item.effects?.some(e => e._id === ef._id)) errors.push(`${t.id}: referencia a efecto inexistente`);
    }
  }
  // Los recursos de carga temporales deben tener productor y consumidor.
  // Así evitamos capacidades que anuncien una absorción sin forma de gastarla,
  // o descargas que puedan ejecutarse sin generar antes su carga.
  const cargasGeneradas = new Set(), cargasConsumidas = new Set();
  for (const t of D.tecnicas) {
    const meta = t.item?.flags?.["ecos-frontera"]?.verbe ?? {};
    for (const [campo,conjunto] of [["cargaAbsorbida",cargasGeneradas],["consumirCarga",cargasConsumidas]]) {
      const id = meta[campo];
      if (id === undefined) continue;
      if (typeof id !== "string" || !id.trim()) errors.push(`${t.id}: ${campo} inválida`);
      else conjunto.add(id);
    }
  }
  for (const id of cargasConsumidas) if (!cargasGeneradas.has(id))
    errors.push(`Carga absorbida sin técnica productora: ${id}`);
  for (const id of cargasGeneradas) if (!cargasConsumidas.has(id))
    errors.push(`Carga absorbida sin técnica consumidora: ${id}`);

  const dotes = new Set();
  const ramasDote = new Set(D.ramas.map(r => r.id));
  const naturalezasDote = new Set((D.naturalezas ?? []).map(n => n.id));
  const fuerzasDote = new Set(["ninguna","rastro","debil","media","plena"]);
  const maxEtapaOcular = Math.max(0,...(D.miradas ?? []).map(m => Array.isArray(m.etapas) ? m.etapas.length : 0));
  for (const d of D.dotes) {
    if (!d.id || dotes.has(d.id)) errors.push(`Dote duplicada: ${d.id}`);
    dotes.add(d.id);
    if (!Number.isInteger(d.trazos) || d.trazos < 0) errors.push(`${d.id}: coste de dote inválido`);
    const r = d.requisitos ?? {};
    for (const campo of ["dotes","algunaDote","tecnicas"]) {
      if (r[campo] !== undefined && (!Array.isArray(r[campo]) || r[campo].some(x => typeof x !== "string" || !x.trim())))
        errors.push(`${d.id}: requisito ${campo} debe ser una lista de identificadores`);
    }
    for(const id of [...(r.dotes??[]),...(r.algunaDote??[])])if(!D.dotes.some(x=>x.id===id))errors.push(`${d.id}: dote previa inexistente ${id}`);
    for(const id of r.tecnicas??[])if(!D.tecnicas.some(x=>x.id===id))errors.push(`${d.id}: técnica previa inexistente ${id}`);
    if (r.nivel !== undefined && (!Number.isInteger(r.nivel) || r.nivel < 1 || r.nivel > 20)) errors.push(`${d.id}: nivel mínimo inválido`);
    if (r.ramas !== undefined && (!r.ramas || typeof r.ramas !== "object" || Array.isArray(r.ramas))) errors.push(`${d.id}: requisitos de rama inválidos`);
    for (const [rama,n] of Object.entries(r.ramas ?? {}))
      if (!ramasDote.has(rama) || !Number.isInteger(n) || n < 1 || n > D.rangos.length - 1) errors.push(`${d.id}: rango de rama inválido ${rama}=${n}`);
    if (r.naturaleza !== undefined && !naturalezasDote.has(r.naturaleza)) errors.push(`${d.id}: naturaleza inexistente ${r.naturaleza}`);
    if (r.minNaturalezas !== undefined && (!Number.isInteger(r.minNaturalezas) || r.minNaturalezas < 1 || r.minNaturalezas > naturalezasDote.size)) errors.push(`${d.id}: mínimo de naturalezas inválido`);
    if (r.fuerzas !== undefined && (!Array.isArray(r.fuerzas) || !r.fuerzas.length || r.fuerzas.some(x => !fuerzasDote.has(x)))) errors.push(`${d.id}: fuerzas requeridas inválidas`);
    if (r.linajes !== undefined && (!Array.isArray(r.linajes) || !r.linajes.length || r.linajes.some(x => typeof x !== "string" || !x.trim()))) errors.push(`${d.id}: linajes requeridos inválidos`);
    for (const id of r.linajes ?? []) if (!D.linajes.some(l => l.id === id)) errors.push(`${d.id}: linaje requerido inexistente ${id}`);
    if (r.fuerzaMin !== undefined && !["rastro","debil","media","plena"].includes(r.fuerzaMin)) errors.push(`${d.id}: fuerza mínima inválida ${r.fuerzaMin}`);
    if (r.afinidad !== undefined && (!Number.isInteger(r.afinidad) || r.afinidad < 1)) errors.push(`${d.id}: afinidad mínima inválida`);
    if (r.ojo !== undefined && (!Number.isInteger(r.ojo) || r.ojo < 1 || r.ojo > maxEtapaOcular)) errors.push(`${d.id}: etapa ocular inválida`);
    if (r.cerrojo !== undefined && (!Number.isInteger(r.cerrojo) || r.cerrojo < 1 || r.cerrojo > (D.cerrojos?.length ?? 8))) errors.push(`${d.id}: Cerrojo requerido inválido`);
    for (const campo of ["dm","herencia","trasplante","propia"]) if (r[campo] !== undefined && typeof r[campo] !== "boolean") errors.push(`${d.id}: requisito ${campo} debe ser booleano`);
    if (r.hito !== undefined && (typeof r.hito !== "string" || !r.hito.trim())) errors.push(`${d.id}: hito requerido inválido`);
    if(d.poder&&(!Number.isSafeInteger(d.poder.costo)||d.poder.costo<0))errors.push(`${d.id}: coste de activación inválido`);
  }
  // Un requisito obligatorio no puede formar ciclos de dotes. Las listas OR de varias
  // sendas no crean aristas obligatorias; las alternativas se resuelven al adquirir.
  const porIdDote = new Map(D.dotes.map(d => [d.id,d]));
  const visitadasDote = new Set(), caminoDote = new Set();
  const visitarDote = id => {
    if (caminoDote.has(id)) { errors.push(`Ciclo de prerrequisitos de dotes en ${id}`); return; }
    if (visitadasDote.has(id)) return;
    caminoDote.add(id);
    const r = porIdDote.get(id)?.requisitos ?? {};
    const obligatorias = [...(r.dotes ?? []), ...((r.algunaDote?.length === 1) ? r.algunaDote : [])];
    for (const previo of obligatorias) visitarDote(previo);
    caminoDote.delete(id); visitadasDote.add(id);
  };
  for (const id of dotes) visitarDote(id);
  for (const id of D.innatos ?? []) if (!dotes.has(id)) errors.push(`Dote innata inexistente: ${id}`);
  for (let g = 0; g <= 11; g++) if (!Number.isSafeInteger(D.costo[g]) || D.costo[g] < 0) errors.push(`Coste inválido de grado ${g}`);
  return errors;
}


/** Retira solo herencias cuyos registros completos son idénticos; conserva variantes con cualquier dato distinto. */
function serializarEstable(valor) {
  if (Array.isArray(valor)) return `[${valor.map(serializarEstable).join(",")}]`;
  if (valor && typeof valor === "object") {
    return `{${Object.keys(valor).sort().map(clave => `${JSON.stringify(clave)}:${serializarEstable(valor[clave])}`).join(",")}}`;
  }
  return JSON.stringify(valor);
}

export function deduplicarHerenciasExactas(catalogo) {
  if (!Array.isArray(catalogo?.herencias)) return 0;
  const vistas = new Set();
  const unicas = [];
  for (const herencia of catalogo.herencias) {
    const firma = serializarEstable(herencia);
    if (vistas.has(firma)) continue;
    vistas.add(firma);
    unicas.push(herencia);
  }
  const eliminadas = catalogo.herencias.length - unicas.length;
  if (eliminadas) catalogo.herencias = unicas;
  return eliminadas;
}
