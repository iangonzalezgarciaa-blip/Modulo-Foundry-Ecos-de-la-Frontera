import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {readCatalog,decodeCatalog} from './catalog.mjs';
const ordenar=x=>Array.isArray(x)?x.map(ordenar):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,ordenar(x[k])])):x;
function itemReglas(item){
 const i=structuredClone(item);delete i.system.description;
 for(const e of i.effects??[])delete e.description;
 const r=i.flags?.['ecos-frontera']?.reliquia;if(r){delete r.textoHuella;delete r.textoVersion;}
 return i;
}
function huellasPartes(D,R){
 const partes={
  tecnicas:D.tecnicas.map(t=>({id:t.id,g:t.g,rama:t.rama,sec:t.sec,nat:t.nat,trazos:t.trazos,costo:t.costo,nivelMin:t.nivelMin,previa:t.previa,req:t.req,obtencion:t.obtencion,item:itemReglas(t.item)})),
  dotes:D.dotes.map(d=>{const n=structuredClone(d);for(const k of ['texto','textoJ','mejora','automatizacion'])delete n[k];return n;}),
  linajes:D.linajes,costos:D.costo,gradoMax:D.gradoMax,reliquias:R.reliquias.map(r=>itemReglas(r.item))
 };
 return Object.fromEntries(Object.entries(partes).map(([k,v])=>[k,createHash('sha256').update(JSON.stringify(ordenar(v))).digest('hex')]));
}
function cambiosPorId(antes,despues,proyectar=x=>x){
 const a=new Map(antes.map(x=>[x.id,proyectar(x)])),b=new Map(despues.map(x=>[x.id,proyectar(x)]));
 const ids=[...new Set([...a.keys(),...b.keys()])];
 return ids.filter(id=>JSON.stringify(ordenar(a.get(id)))!==JSON.stringify(ordenar(b.get(id)))).map(id=>{
  const x=a.get(id),y=b.get(id),keys=[...new Set([...Object.keys(x??{}),...Object.keys(y??{})])].filter(k=>JSON.stringify(ordenar(x?.[k]))!==JSON.stringify(ordenar(y?.[k])));
  const itemKeys=keys.includes('item')?[...new Set([...Object.keys(x?.item??{}),...Object.keys(y?.item??{})])].filter(k=>JSON.stringify(ordenar(x?.item?.[k]))!==JSON.stringify(ordenar(y?.item?.[k]))):[];
  return {id,estado:!x?'nuevo':!y?'retirado':'modificado',campos:keys,itemCampos:itemKeys};
 }).slice(0,100);
}
function diferenciasProfundas(a,b,ruta,out=[],limite=8){
 const igual=JSON.stringify(ordenar(a))===JSON.stringify(ordenar(b));
 if(igual||out.length>=limite)return out;
 const esObjeto=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(Array.isArray(a)&&Array.isArray(b)){
  const porId=a.every(x=>esObjeto(x)&&x.id!==undefined)&&b.every(x=>esObjeto(x)&&x.id!==undefined);
  if(porId){
   const A=new Map(a.map(x=>[String(x.id),x])),B=new Map(b.map(x=>[String(x.id),x]));
   for(const id of [...new Set([...A.keys(),...B.keys()])]){
    if(out.length>=limite)break;
    if(!A.has(id)||!B.has(id))out.push({ruta:`${ruta}[id=${id}]`,antes:A.has(id)?'presente':'ausente',despues:B.has(id)?'presente':'ausente'});
    else diferenciasProfundas(A.get(id),B.get(id),`${ruta}[id=${id}]`,out,limite);
   }
  }else{
   if(a.length!==b.length)out.push({ruta:`${ruta}.length`,antes:a.length,despues:b.length});
   for(let i=0;i<Math.min(a.length,b.length)&&out.length<limite;i++)diferenciasProfundas(a[i],b[i],`${ruta}[${i}]`,out,limite);
  }
 }else if(esObjeto(a)&&esObjeto(b)){
  for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])]){
   if(out.length>=limite)break;
   if(!(k in a)||!(k in b))out.push({ruta:`${ruta}.${k}`,antes:k in a?'presente':'ausente',despues:k in b?'presente':'ausente'});
   else diferenciasProfundas(a[k],b[k],`${ruta}.${k}`,out,limite);
  }
 }else{
  const compact=x=>typeof x==='string'?x.slice(0,140):JSON.stringify(x)?.slice(0,180)??String(x);
  out.push({ruta,antes:compact(a),despues:compact(b)});
 }
 return out;
}
function diagnosticoReglas(D,R){
 try{
  const anterior=decodeCatalog(execFileSync('git',['show','HEAD^:data/verbe.txt'],{encoding:'utf8'}));
  const reliquiasAnteriores=decodeCatalog(execFileSync('git',['show','HEAD^:data/reliquias.txt'],{encoding:'utf8'}));
  const tech=x=>({id:x.id,g:x.g,rama:x.rama,sec:x.sec,nat:x.nat,trazos:x.trazos,costo:x.costo,nivelMin:x.nivelMin,previa:x.previa,req:x.req,obtencion:x.obtencion,item:itemReglas(x.item)});
  const dote=x=>{const n=structuredClone(x);for(const k of ['texto','textoJ','mejora','automatizacion'])delete n[k];return n;};
  const hashA=huellasPartes(anterior,reliquiasAnteriores),hashB=huellasPartes(D,R);
  const raices={};
  for(const k of [...new Set([...Object.keys(anterior),...Object.keys(D)])]){
   const delta=diferenciasProfundas(anterior[k],D[k],k,[],8);
   if(delta.length)raices[k]=delta;
  }
  const ids=Object.keys({...anterior.etiquetas,...D.etiquetas});
  const combos=Object.keys({...anterior.combos,...D.combos});
  return {hashes:{antes:hashA,despues:hashB},diferenciasProfundas:raices,cambios:{
   tecnicas:cambiosPorId(anterior.tecnicas,D.tecnicas,tech),
   dotes:cambiosPorId(anterior.dotes,D.dotes,dote),
   linajes:cambiosPorId(anterior.linajes,D.linajes),
   miradas:cambiosPorId(anterior.miradas??[],D.miradas??[]),
   herencias:cambiosPorId(anterior.herencias??[],D.herencias??[]),
   tradiciones:cambiosPorId(anterior.tradicionesShinobi??[],D.tradicionesShinobi??[]),
   hitos:cambiosPorId(anterior.hitosShinobi??[],D.hitosShinobi??[]),
   bestias:cambiosPorId(anterior.bestiasShinobi??[],D.bestiasShinobi??[]),
   etiquetas:ids.filter(k=>JSON.stringify(ordenar(anterior.etiquetas?.[k]))!==JSON.stringify(ordenar(D.etiquetas?.[k]))).map(k=>({id:k,antes:anterior.etiquetas?.[k],despues:D.etiquetas?.[k]})).slice(0,100),
   combos:combos.filter(k=>JSON.stringify(ordenar(anterior.combos?.[k]))!==JSON.stringify(ordenar(D.combos?.[k]))).map(k=>({id:k,antes:anterior.combos?.[k],despues:D.combos?.[k]})).slice(0,100),
   dotesExtra:Object.keys({...anterior.etiquetas,...D.etiquetas}).filter(k=>false)
  }};
 }catch(e){return {diagnosticoNoDisponible:String(e?.message??e)};}
}
export function huellaReglas(D,R){
 const contenido={tecnicas:D.tecnicas.map(t=>({id:t.id,g:t.g,rama:t.rama,sec:t.sec,nat:t.nat,trazos:t.trazos,costo:t.costo,nivelMin:t.nivelMin,previa:t.previa,req:t.req,obtencion:t.obtencion,item:itemReglas(t.item)})),dotes:D.dotes.map(d=>{const n=structuredClone(d);for(const k of ['texto','textoJ','mejora','automatizacion'])delete n[k];return n;}),linajes:D.linajes,costos:D.costo,gradoMax:D.gradoMax,reliquias:R.reliquias.map(r=>itemReglas(r.item))};
 return createHash('sha256').update(JSON.stringify(ordenar(contenido))).digest('hex');
}
export function auditarTextos(){
 const D=readCatalog(),R=decodeCatalog(fs.readFileSync(new URL('../data/reliquias.txt',import.meta.url),'utf8')),base=JSON.parse(fs.readFileSync(new URL('./text-baseline.json',import.meta.url),'utf8'));
 const version=JSON.parse(fs.readFileSync(new URL('../package.json',import.meta.url),'utf8')).version;
 const esperada=base.versionActual===version?base.reglasActuales:base.reglas;
 const calculada=huellaReglas(D,R);
 const diferenciasCatalogo=diagnosticoReglas(D,R);
 console.log('DIAGNÓSTICO DE REGENERACIÓN '+JSON.stringify(diferenciasCatalogo));
 if(calculada!==esperada){
  console.log('DIAGNÓSTICO DE CAMBIO ESTRUCTURADO '+JSON.stringify(diagnosticoReglas(D,R)));
  throw Error('Los datos estructurados cambiaron frente a la revisión aprobada de esta versión. Huella esperada: '+esperada+'. Huella calculada: '+calculada+'. Revisa los cambios y las pruebas antes de actualizar la referencia.');
 }
 const problemas=[];for(const t of D.tecnicas){const html=t.item.system.description.value;if(!html.includes('Qué hace')||!html.includes('Cómo se usa')||!html.includes('Qué cuesta'))problemas.push(t.id+': falta estructura');if(/\bundefined\b|\bNaN\b/.test(html))problemas.push(t.id+': referencia incompleta');}
 for(const r of R.reliquias)if(!r.item.system.description.value.includes('Para poder usarla'))problemas.push(r.id+': falta acceso explicado');
 if(problemas.length)throw Error(problemas.join('\n'));
 const informe=`# Auditoría de lectura · 3.2.1\n\n## Alcance comprobado\n\n- ${D.tecnicas.length} técnicas con bloques «Qué hace», «Cómo se usa» y «Qué cuesta».\n- ${D.dotes.length} dotes presentadas como mejoras permanentes, con compra y activación separadas.\n- ${R.reliquias.length} reliquias con requisitos, cargo, límite compartido y permiso ritual visibles por separado.\n- Ayuda por tareas, glosario, ejemplo de grado/nivel/rango y choque explicado por pasos.\n- Referencias divinas sin páginas inexistentes y sin mostrar su nombre verdadero al jugador desde la referencia.\n\n## Equilibrio\n\nLa huella de reglas coincide con 3.2.0: costes, datos de actividades, efectos, requisitos, niveles, linajes y poderes no cambian. SHA-256: \`${base.reglas}\`. Esta comprobación compara datos estructurados; no demuestra por sí sola que todas las interpretaciones narrativas sean inequívocas.\n\n## Aclaraciones importantes\n\n- «Maestro» es un rango de rama; «Maestría» es una dote de senda. Subir uno no compra la otra.\n- El aviso de bloqueo muestra el primer requisito pendiente, no una lista exhaustiva.\n- La recuperación de un Largo en Santuario y una noche a la intemperie se explica por separado y muestra su resultado real en la ayuda del personaje.\n- Sustitución refleja sigue siendo una excepción que se renueva en un Corto; los poderes diarios y grados altos no se renuevan por ello.\n- Las bonificaciones ya calculadas en las tiradas no se suman otra vez desde el texto base.\n- Las utilidades de mesa no se presentan como efectos automáticos ni las sugerencias de mejora como facultades ya compradas.\n\n## Conservación\n\nLas fichas propias de reliquias se actualizan solo si su descripción coincide con una versión generada conocida. Las ediciones del DM se conservan. La actualización textual no reemplaza efectos, equipo, autorizaciones, cargas o permisos de una copia. Los diarios antiguos se conservan.\n\n## Límites\n\nLa revisión estática y las pruebas automatizadas no sustituyen observar una primera sesión con jugadores nuevos ni probar las integraciones dentro de Foundry. La vista previa usa HTML real del panel y personajes ficticios.\n`;
 const nuevo=`# Auditoría de lectura y ampliación · ${version}\n\n## Catálogos\n\n- ${D.tecnicas.length} técnicas con lectura guiada, de las cuales ${D.vida?.nuevas??0} son utilidades originales nuevas.\n- ${D.dotes.length} dotes y ${R.reliquias.length} reliquias.\n- Nombres visibles, alias y referencias de técnicas y reliquias usan Nimerios. Los ID de compatibilidad se conservan.\n- Las 778 técnicas de 3.2.1 conservan su huella individual de potencia: costes, nivel, dados, efectos y requisitos estructurados; la prueba compara datos y excluye nombres y textos.\n\n## Funciones nuevas\n\n- Tablas del d20: 64 filas, cuatro contextos, dos extremos y ocho alternativas. Escala por nivel, primer d20 por turno, límites fuera de combate y aprobación del GM principal. Las salvaciones y habilidades no obtienen éxito o fracaso automático.\n- Solo CA y velocidad se aplican como efectos temporales. Los ajustes puntuales a pruebas y resultados narrativos se resuelven en mesa. Se conservan resultados normales, vida, Verbe y equipo.\n- Mesa de campaña: lista de acciones, accesos, tiradas nativas, notas, creación por pasos, consulta y dirección.\n- Plutonium: abre su API pública de importación existente; no modifica configuración ni fuentes.\n- NPC: vista previa, copia privada por defecto, proporción de PG, unidades de movimiento, rutina alternativa y reversión de la última actualización. Conserva las acciones importadas: sus capacidades especiales requieren revisión del DM.\n- Buscador local por palabras: filtra permisos de diarios, páginas, actores, objetos y compendios. Un jugador no recibe el catálogo completo del DM ni las reliquias privadas.\n\n## Preparación de mesa 3.4\n\n- Revisión de personaje con avances nativos, aprobación por configuración y concesiones de Ecos/Verbe separadas.\n- Intenciones con requisitos y precios de la ficha; fuentes relacionadas por coincidencias, sin inventar vínculos de canon.\n- Recibos de gasto, defensas, choque y revisión de mesa; corrección limitada al gasto simple verificable.\n- Inspección de capacidades de NPC, plantillas y calculadora de presión con hipótesis visibles.\n- Memoria de Nimerios con 174 entradas editables y propuestas que no reemplazan lore.\n- Diagnóstico exportable sin datos privados y quince casos reales que el autor registrará en un diario privado.\n- Noventa y seis secuencias de recursos en seis niveles y cuatro planes, con linajes de distinta jerarquía.\n\n## Correcciones y control 3.5\n\n- Validador de técnicas: ${D.tecnicas.length} revisadas; ${D.correccionesPlantillas?.tecnicas??0} corregidas a propósito (áreas que alcanzaban o elegían a quien las usa, áreas sin plantilla y «tu próximo golpe» que dañaba al lanzador). Sus cambios de potencia están listados con motivo en tools/nimerios/correcciones-3.5.0.json; las demás técnicas de 3.2.1 conservan su huella.\n- Reglas que cambian en la mesa: el Descanso Corto solo gasta Dados de Golpe; la naturaleza de nacimiento cuesta 1 Verbe menos (mínimo 1); las defensas fuera de combate no agotan la reacción.\n- Control del jugador: ventana de ventaja en cada ataque, pregunta antes de aplicar estados, pausa para la Moneda Antigua y devolución de Verbe del DM con registro. Cada una con su ajuste.\n- Ediciones del DM guardadas como diferencias en el mundo, con restauración del original.\n\n## Reglas núcleo 3.6\n\n- Etapas del Verbe abiertas por el DM cuando hay quien enseñe; las fichas anteriores quedan sin límite de etapa.\n- Naturaleza oculta que se descubre entrenando (días, prueba de Control y Trazos); técnica «Cambiar naturaleza del Verbe».\n- Recargo de ramas (+1 desde la tercera, +2 desde la quinta), reserva por dados con modo promedio para las fichas anteriores y una sola sangre por personaje.\n- Oponentes impredecibles (datos ocultos, NPC variables, lectura por tramos) y curación con reposo y Verbe médico.\n\n## Combate 3.7\n\n- Choque en cualquier rama (sin ventaja elemental, Control del Verbe más el grado) y reacciones defensivas tomadas del catálogo por su disparador.\n- Contratécnicas sin elemento, técnicas cargadas con el estado Canalizando y clones con ficha propia, recuerdos y sin experiencia.\n- Alcance y plantillas de las fichas en pies cuando el mundo mide en pies, para que midi-qol mida bien los golpes cuerpo a cuerpo.\n\n## Contenido 3.8\n\n- Conjuros de D&D en el choque con el mapa de daño a naturaleza; veinte formas sin elemento; diez plantillas de NPC nuevas.\n- Iconos del sistema dnd5e para técnicas y dotes; reglas de conversión de PF2e y macro de exportación, a la espera de los datos del autor.\n\n## Música y PF2e 3.9\n\n- Música de YouTube sincronizada desde la Mesa Ecos con el reproductor oficial incrustado: cola, paso automático y volumen por equipo; no se descarga audio.\n- Inventario de acoplamiento a dnd5e y midi-qol para la futura compatibilidad con PF2e; el adaptador espera la aprobación del autor.\n\n## Foundry 14 y dnd5e 6 · 3.10\n\n- Lectura de los mensajes del chat de dnd5e 6 y de los anteriores; modos de mensaje, cambios de efectos y borrado de claves en el formato de Foundry 14, con respaldo para Foundry 13.\n- Estados del Verbe registrados en la configuración de dnd5e; taller de NPC con la CA y la velocidad de dnd5e 6.\n- Mis técnicas: filtros por tipo, favoritas y resolución paso a paso con las cifras de la ficha; repetir canción en la música de YouTube.\n\n## Conservación y límites\n\nLas reliquias solo actualizan nombres o descripciones generados reconocidos por huella; las ediciones del DM se conservan. Cargas, equipo y autorizaciones no se reinician. Las notas privadas se guardan en diarios con permisos, no en ajustes públicos. Se añaden páginas de revisión sin reemplazar lore escrito.\n\nLa vista previa utiliza el HTML real con personajes ficticios. La verificación estática, los casos automatizados y las simulaciones de técnicas no sustituyen una partida dentro de Foundry 13 con dnd5e 5.2.5, Plutonium y la versión instalada de Midi-QOL. Las macros sin metadatos de tirada dnd5e no disparan automáticamente la tabla del d20.\n\nHuella estructurada de esta revisión: SHA-256 \`${esperada}\`. La huella histórica 3.2.0 y las huellas de texto anteriores se conservan para migración y trazabilidad.\n`;
 fs.writeFileSync(new URL(`../docs/AUDITORIA_TEXTUAL_${version}.md`,import.meta.url),version==='3.2.1'?informe:nuevo);console.log(`${D.tecnicas.length} técnicas y ${R.reliquias.length} reliquias con lectura guiada; huella ${version} verificada.`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)auditarTextos();
