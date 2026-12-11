import { readCatalog } from './catalog.mjs';

const D=readCatalog();
const issues=[];
const validDuration=new Set(['inst','round','minute','hour','day']);
const validActivation=new Set(['action','bonus','reaction','minute','hour','special']);
let total=0;
for(const entry of [...(D.kekkeiNaruto?.genkai??[]),...(D.kekkeiNaruto?.touta??[])]){
  for(const id of entry.tecnicas??[]){
    const t=D.tecnicas.find(x=>x.id===id);
    if(!t){issues.push({id,reason:'enlace sin técnica en el catálogo'});continue;}
    total++;
    const meta=t.item?.flags?.['ecos-frontera']?.verbe;
    if(!meta)issues.push({id,reason:'faltan metadatos de acceso'});
    if(meta?.shinobi&&meta.g!==t.g)issues.push({id,reason:'grado distinto entre la técnica y sus metadatos'});
    if(!Number.isSafeInteger(t.trazos)||t.trazos<0)issues.push({id,reason:'coste de aprendizaje inválido'});
    if(!Number.isSafeInteger(D.costo[t.g])||D.costo[t.g]<0)issues.push({id,reason:'coste base de uso inexistente'});
    if(!t.item?.system?.activities||!Object.keys(t.item.system.activities).length)issues.push({id,reason:'sin Activity nativa dnd5e'});
    const duration=t.item?.system?.duration??{};
    if((meta?.shinobi||duration.value!=null)&&!validDuration.has(duration.units))issues.push({id,reason:'unidad de duración incompatible'});
    if(!validActivation.has(t.item?.system?.activation?.type))issues.push({id,reason:'activación nativa inválida'});
    if(!t.item?.system?.range?.units)issues.push({id,reason:'unidad de alcance no definida'});
    if(t.item?.system?.uses?.max&&!Array.isArray(t.item?.system?.uses?.recovery))issues.push({id,reason:'declara usos limitados pero no configura su recuperación'});
    const access=meta?.acceso??{};
    if(access.hito&&!D.hitosShinobi.some(x=>x.id===access.hito))issues.push({id,reason:'hito de acceso inexistente'});
    if(access.ojo&&!D.miradas.some(x=>x.id===access.ojo.id&&x.etapas.length>=access.ojo.etapa))issues.push({id,reason:'etapa ocular de acceso inexistente'});
  }
}
if(issues.length){
  for(const x of issues)process.stderr.write('[KEKKEI] '+x.id+': '+x.reason+'\n');
  throw new Error('Auditoría Kekkei fallida: '+issues.length+' problemas en '+total+' técnicas enlazadas.');
}
process.stdout.write('Auditoría Kekkei: '+(D.kekkeiNaruto?.genkai?.length??0)+' Genkai + '+(D.kekkeiNaruto?.touta?.length??0)+' Tōta; '+total+' técnicas enlazadas revisadas (acceso, costes y estructura Foundry).\n');
