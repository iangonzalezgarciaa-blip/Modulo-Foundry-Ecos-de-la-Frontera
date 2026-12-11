import fs from "node:fs";
import { readCatalog } from "./catalog.mjs";

const D=readCatalog();
const entries=[...(D.kekkeiNaruto?.genkai??[]),...(D.kekkeiNaruto?.touta??[])];
const allIds=[...new Set(entries.flatMap(x=>x.tecnicas??[]))];
const tick=String.fromCharCode(96);
const esc=x=>String(x??"—").replaceAll("|","\\|").replaceAll("\n"," ");
const uses=x=>{
  const u=x?.system?.uses;
  return u?.max ? u.max+" uso(s); recuperación: "+(u.recovery??[]).map(r=>r.period).join(", ") : "sin límite nativo declarado";
};
const access=t=>{
  const m=t.item?.flags?.["ecos-frontera"]?.verbe??{},a=m.acceso??{},out=[];
  const blood=[a.herencia,...(a.herencias??[])].filter(Boolean);
  if(blood.length)out.push("Sangre: "+blood.join(" / "));
  if(a.ojo)out.push("Ojo: "+a.ojo.id+" etapa "+a.ojo.etapa);
  if(a.tradicion)out.push("Tradición: "+a.tradicion);
  if(a.hito)out.push("Hito DM: "+a.hito);
  if(a.naturalezas?.length)out.push("Naturalezas: "+a.naturalezas.join(" + "));
  if(a.artefacto)out.push("Artefacto: "+a.artefacto);
  if(a.bestia)out.push("Bestia: "+a.bestia);
  if(t.nat&&D.combos?.[t.nat]){
    const c=D.combos[t.nat];
    out.push("Combinación: "+c.nombre+" ("+(c.de??[]).join(" + ")+")");
  }else if(t.nat)out.push("Naturaleza: "+t.nat);
  if(t.req)out.push("Requisito histórico: "+t.req);
  if(t.incl||m.incl)out.push("Incluida al despertar");
  return out.join("; ")||"No se detecta un requisito explícito en metadatos; revisar procedencia y acceso histórico.";
};
const activitySummary=t=>{
  const acts=Object.values(t.item?.system?.activities??{});
  if(!acts.length)return "Sin Activities nativas";
  return acts.map(a=>{
    const bits=[a.type,a.activation?.type,a.damage?.parts?.map(p=>p.number+"d"+p.denomination+" "+(p.types?.[0]??"")).filter(Boolean).join("+"),
      a.save?.ability?"salvación "+a.save.ability:null,
      a.effects?.length?a.effects.length+" efecto(s)":null].filter(Boolean);
    return bits.join(", ");
  }).join(" / ");
};
const effects=t=>{
  const list=t.item?.effects??[];
  if(!list.length)return "Sin ActiveEffects";
  return list.map(e=>{
    const m=e.flags?.["ecos-frontera"]?.verbe??{};
    const ch=(e.changes??[]).map(c=>c.key+"="+c.value).join(", ");
    return [e.name,(e.statuses??[]).join(", "),ch,m.salvacionRepetida?"repite salvación "+m.salvacionRepetida.toUpperCase():null].filter(Boolean).join(": ");
  }).join(" | ");
};
const lines=[
  "# Auditoría individual de técnicas Kekkei Genkai y Tōta",
  "",
  "**Base:** catálogo generado por readCatalog() de la rama 3.92.22. Este documento se regenera en CI.",
  "",
  "## Alcance y criterio",
  "",
  "- Se recorre cada enlace de cada entrada Genkai y Tōta, incluyendo técnicas preexistentes reutilizadas. El mismo ID enlazado por más de una entrada se lista en cada contexto, pero se cuenta una sola vez para el total de IDs únicos.",
  "- **Coste de aprender:** Trazos que figuran en la técnica. **Coste de uso:** Verbe base por grado en la tabla del catálogo; los ajustes de cultivo, infusión y afinidad se aplican después según las reglas del actor.",
  "- **Acceso:** se informa de sangre, ojo/etapa, tradición, hito, artefacto, bestia o combinación elemental según los metadatos efectivos. Una técnica de Forma/Cuerpo con una naturaleza combinada queda gateada por el sistema de combinación; no se etiqueta falsamente como exclusiva de sangre.",
  "- **Foundry:** se informa de Activity nativa, ActiveEffects, activación, alcance, duración y usos. Una Activity no significa que Foundry automatice posición, terreno, decisiones del DM o salvaciones repetidas.",
  "- Esta es una auditoría estática y automatizada del catálogo y sus fichas. **No equivale a una prueba en partida real**. Los elementos marcados como resolución DM/manual siguen necesitando playtest de mesa.",
  "",
  "## Resumen",
  "",
  "- Genkai: "+(D.kekkeiNaruto?.genkai?.length??0),
  "- Tōta: "+(D.kekkeiNaruto?.touta?.length??0),
  "- Mōra documentadas por separado: "+(D.kekkeiNaruto?.mora?.length??0)+" (no se cuentan como linajes Genkai)",
  "- Enlaces revisados: "+entries.reduce((n,e)=>n+(e.tecnicas?.length??0),0),
  "- IDs de técnicas únicos: "+allIds.length,
  "",
  "## Técnicas por entrada",
  ""
];
for(const entry of entries){
  lines.push("### "+(entry.canon??entry.nombre??entry.id)+" — "+tick+entry.id+tick);
  lines.push("");
  lines.push("Linaje: "+tick+(entry.lineageId??"—")+tick+" · procedencia: "+(entry.medio??"—")+
    (entry.naturalezas?.length?" · naturaleza fuente: "+entry.naturalezas.join(" + "):"")+
    (entry.stageOnly?" · etapa ocular heredada":""));
  lines.push("");
  if(!(entry.tecnicas??[]).length){
    lines.push("_Etapa o registro de progresión sin técnicas enlazadas nuevas; reutiliza las facultades de su ojo/linaje existente._","");
    continue;
  }
  for(const id of entry.tecnicas){
    const t=D.tecnicas.find(x=>x.id===id);
    if(!t){lines.push("- **"+id+"** — ERROR: el enlace no existe en D.tecnicas.","");continue;}
    const m=t.item?.flags?.["ecos-frontera"]?.verbe??{};
    const sys=t.item?.system??{};
    const activation=sys.activation?.type??"—";
    const range=sys.range?.value!=null?sys.range.value+" "+(sys.range.units??""):(sys.range?.units??"—");
    const duration=sys.duration?.value!=null?sys.duration.value+" "+(sys.duration.units??""):(sys.duration?.units??"—");
    lines.push("- **"+esc(t.n)+"** ("+tick+id+tick+") — grado "+t.g+"; aprender: "+t.trazos+" Trazos; uso base: "+D.costo[t.g]+" Verbe; activación: "+activation+"; alcance: "+range+"; duración: "+duration+"; usos: "+uses(sys)+".");
    lines.push("  - Acceso/desbloqueo: "+esc(access(t)));
    lines.push("  - Efecto y resolución: "+esc(t.texto??t.automatizacion??"Sin descripción registrada."));
    lines.push("  - Activity(s) dnd5e: "+esc(activitySummary(t))+"; ActiveEffects: "+esc(effects(t))+".");
    lines.push("  - Resolución de DM/manual: "+esc(t.automatizacion??m.manual??"No hay nota manual separada; validar geometría, repetición de salvaciones, estados y decisiones de escena en partida.")+".");
  }
  lines.push("");
}
lines.push("## Facultades Mōra relacionadas (fuera del cómputo Genkai)","","| ID | Facultad | Tratamiento |","|---|---|---|");
for(const x of D.kekkeiNaruto?.mora??[])lines.push("| "+tick+esc(x.id)+tick+" | "+esc(x.canon??x.nombre)+" | Se conserva como facultad Mōra; no se concede como linaje Genkai por esta auditoría. |");
lines.push("","","## Pendiente de prueba en partida real","","Las Activities, ActiveEffects y metadatos se verifican en CI. La mesa debe comprobar expresamente: tirada desde la ficha en Foundry 13/14 con dnd5e 5.2.5/6.0.6; cálculo de coste efectivo y devolución al cancelar; cobertura/objetivos/plantillas; repetición de salvaciones; duración/concentración/limpieza de efectos; recuperación de usos; y las adjudicaciones manuales descritas en cada técnica. No se afirma que estos casos hayan sido jugados en una partida real.");
const file=new URL("../docs/AUDITORIA_TECNICAS_KEKKEI_3.92.22.md",import.meta.url);
fs.writeFileSync(file,lines.join("\n")+"\n","utf8");
process.stdout.write("Informe Kekkei regenerado: "+entries.length+" entradas; "+allIds.length+" IDs únicos; "+(D.kekkeiNaruto?.mora?.length??0)+" facultades Mōra separadas.\n");
