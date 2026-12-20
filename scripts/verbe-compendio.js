/**
 * Compendios del Verbe para los diarios (tareas 4.5b y 4.5c, versión 3.11). Reglas puras: reciben el catálogo y
 * devuelven HTML; quién lo ve y dónde se guarda lo decide verbe.js (asegurarCompendios).
 *
 * - compendioJugadoresHTML: lo que el panel ya enseña a quien despertó (ramas, rangos, naturalezas y dotes). Nada de
 *   dioses, linajes, Miradas con su origen, pactos, tradiciones, bestias, artefactos ni reliquias: eso se descubre jugando.
 * - compendioDMHTML: lo secreto, con notas de uso. Miradas y de quién vienen, pactos, escuelas, tradiciones, hitos,
 *   bestias, artefactos, dotes que concede el DM y cuántas técnicas hay por rama y grado.
 */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lista = x => (Array.isArray(x) ? x : []);
const tabla = (cab, filas) => `<table><thead><tr>${cab.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const nombreRama = (D, id) => lista(D.ramas).find(r => r.id === id)?.nombre ?? id;
const nombreRango = (D, n) => lista(D.rangos)[Number(n)]?.nombre ?? `rango ${n}`;
const metaDe = t => t?.item?.flags?.["ecos-frontera"]?.verbe ?? {};

/** Lo que pide una dote, en una línea. */
export function requisitoDoteTexto(d, D) {
  if (d?.req) return String(d.req);
  const r = d?.requisitos ?? {}, partes = [];
  if (Number(r.nivel) > 1) partes.push(`nivel ${r.nivel}`);
  for (const [rama, n] of Object.entries(r.ramas ?? {})) partes.push(`${nombreRama(D, rama)}, ${nombreRango(D, n)}`);
  for (const id of lista(r.dotes)) partes.push(lista(D.dotes).find(x => x.id === id)?.nombre ?? id);
  if (r.dm) partes.push("lo concede el DM");
  return partes.join("; ") || "nada";
}

function dotesPorCategoria(D, texto, incluir = () => true) {
  const cats = lista(D.categoriasDote), grupos = new Map();
  for (const d of lista(D.dotes).filter(incluir)) { const c = d.cat ?? "otras"; if (!grupos.has(c)) grupos.set(c, []); grupos.get(c).push(d); }
  const orden = c => { const i = cats.findIndex(x => x.id === c); return i < 0 ? 99 : i; };
  return [...grupos.entries()].sort((a, b) => orden(a[0]) - orden(b[0])).map(([c, ds]) => {
    const cat = cats.find(x => x.id === c);
    ds.sort((a, b) => (a.trazos ?? 0) - (b.trazos ?? 0) || String(a.nombre).localeCompare(String(b.nombre), "es"));
    return `<h3>${esc(cat?.nombre ?? "Otras")} <small>(${ds.length})</small></h3>${cat?.texto ? `<p><em>${esc(cat.texto)}</em></p>` : ""}
      ${tabla(["Dote", "Trazos", "Pide", "Qué da"], ds.map(d => [`<strong>${esc(d.nombre)}</strong>`, esc(d.trazos ?? 0), esc(requisitoDoteTexto(d, D)), esc(texto(d))]))}`;
  }).join("");
}

/** Página para jugadores: sin secretos de campaña. */
export function compendioJugadoresHTML(D) {
  const ramas = lista(D.ramas), nats = lista(D.naturalezas), combos = Object.values(D.combos ?? {});
  const nombreNat = id => nats.find(n => n.id === id)?.nombre ?? id;
  return `<section class="ecos-compendio"><h1>Compendio del Verbe</h1>
<p><em>Para consultar fuera de la mesa. El panel del Verbe manda: lo que dice tu panel es lo que vale para tu personaje. Lo que todavía no sabes no aparece aquí.</em></p>
<h2>Ramas</h2>
<p>Cada técnica pertenece a una rama. Subir de rango en una rama abre técnicas de más grado.</p>
${tabla(["Rama", "Qué es"], ramas.map(r => [`<strong>${esc(r.nombre)}</strong>`, esc(r.jugador ?? "")]))}
<h2>Rangos</h2>
${tabla(["Rango", "Hasta el grado", "Desde el nivel", "Cuesta (Trazos)"], lista(D.rangos).map(r => [`<strong>${esc(r.nombre)}</strong>`, esc(r.grado), esc(r.nivel), esc(r.trazos)]))}
<h2>Naturalezas</h2>
<p>Las cinco naturalezas son ${nats.map(n => `<strong>${esc(n.nombre)}</strong>`).join(", ").replace(/, ([^,]*)$/, " y $1")}. Dos naturalezas juntas forman una combinación, que se aprende con la dote «Naturaleza combinada» y un maestro.</p>
${combos.length ? tabla(["Combinación", "Se forma con"], combos.map(c => [`<strong>${esc(c.nombre)}</strong>`, esc(lista(c.de).map(nombreNat).join(" + "))])) : ""}
<h2>Dotes</h2>
<p>Mejoras permanentes. Cada una se paga una vez con Trazos y queda como rasgo en tu hoja. Las que dicen «lo concede el DM» o piden un maestro se piden en la mesa.</p>
${dotesPorCategoria(D, d => d.textoJ ?? d.texto ?? "", d => !d.legado)}
<p>Cada sangre tiene además su <b>legado</b>: un árbol que abre la fuerza de la sangre. Lo ves en tu panel cuando conoces tu linaje.</p>
</section>`;
}

/** Cuántas técnicas abre cada requisito secreto (tradición, hito, bestia, artefacto). */
function cuentaAcceso(D, campo) {
  const n = new Map();
  for (const t of lista(D.tecnicas)) { const v = metaDe(t).acceso?.[campo]; if (v) n.set(v, (n.get(v) ?? 0) + 1); }
  return n;
}

/** Diario del DM: lo secreto y cómo darlo. */
export function compendioDMHTML(D) {
  const ramas = lista(D.ramas), grados = [...Array(12).keys()];
  const porRama = ramas.map(r => {
    const ts = lista(D.tecnicas).filter(t => t.rama === r.id);
    return [`<strong>${esc(r.nombre)}</strong>`, ...grados.map(g => { const c = ts.filter(t => t.g === g).length; return c ? String(c) : "·"; }), `<strong>${ts.length}</strong>`];
  });
  const linaje = id => lista(D.linajes).find(l => l.id === id || l.id === String(id ?? "").replace(/-/g, ""));
  const miradas = lista(D.miradas).map(m => [`<strong>${esc(m.nombre)}</strong>`, esc([m.real ?? "", ...(m.kekkeiGenkaiTags ?? []).map(x => `(${x})`)].filter(Boolean).join(" ")), esc(linaje(m.linaje)?.alias ?? linaje(m.linaje)?.nombre ?? "— (no viene de un dios)"), lista(m.etapas).map((etapa,i)=>esc(`${i+1}. Nivel ${m.niveles?.[i]??"—"} · ${m.trazos?.[i]??"—"} Trazos · ${etapa}`)).join("<br>")]);
  const linajesDivinos = lista(D.linajes).filter(l => l.loreDivino && l.vinculoDivino);
  const dioses = lista(D.loreLinajesDivinos?.dioses);
  const deidadNombre = id => dioses.find(d => d.id === id)?.nombre ?? id ?? "—";
  const sec = (titulo, nota, mapa, filas) => filas.length ? `<h3>${titulo} <small>(${filas.length})</small></h3><p>${nota}</p>${tabla(["Nombre", "Técnicas que abre"], filas.map(x => [esc(x.nombre ?? x.id), esc(mapa.get(x.id) ?? 0)]))}` : "";
  const dotesDM = lista(D.dotes).filter(d => d.requisitos?.dm);
  return `<section class="ecos-compendio-dm"><h1>Compendio del Verbe (solo DM)</h1>
<p><em>Solo DM. Lo que los jugadores no ven en su compendio. Las herencias de dios, con su nombre verdadero, están en el diario «Mundo 10 · El Verbe por dentro» si tu mundo lo tiene; si no, en la pestaña DM del panel de cada personaje.</em></p>
<h2>Cómo se da cada cosa</h2>
<ul><li><strong>Sangre o herencia:</strong> una por personaje, con su fuerza (rastro, débil, media o plena). Pestaña DM → linaje.</li><li><strong>Mirada:</strong> heredada (es su sangre) o trasplantada (no lo es). Despierta etapa a etapa; cada etapa se paga en un hito.</li><li><strong>Pacto:</strong> un contrato con un linaje de criaturas que se gana en una misión.</li><li><strong>Tradición, hito, bestia o artefacto:</strong> los concedes tú en el «Archivo del Verbe» de la pestaña DM cuando pasen en la historia. Sin eso, sus técnicas no aparecen.</li><li><strong>Naturaleza secreta:</strong> si la primera naturaleza es secreta, la fijas tú y el jugador la descubre entrenando.</li></ul>
<h2>Miradas</h2>
${tabla(["Lo que ve el jugador", "De verdad", "Linaje", "Etapas"], miradas)}
<h2>Linajes y sangres · relatos divinos (${linajesDivinos.length})</h2>
<p>Este registro contiene el relato de cada sangre y legado vinculado al panteón de Nimerios. La relación puede ser sangre divina, sueño divinizado, patronazgo mortal o eco; no convierte automáticamente a un clan mortal en descendiente de una deidad. Las referencias de Naruto/Boruto quedan solo para el DM.</p>
${tabla(["Nombre de Nimerios", "Deidad", "Tipo de vínculo", "Referencia DM", "Relato divino"], linajesDivinos.map(l => [`<strong>${esc(l.alias ?? l.nombre)}</strong>`, esc(l.deidadNombre ?? deidadNombre(l.deidad)), esc(l.vinculoDivino?.tipo ?? "vínculo registrado"), esc(l.referenciaDM ?? l.real ?? "—"), esc(l.loreDivino)]))}
<h2>Kekkei Genkai (${D.kekkeiNaruto?.totalGenkai ?? 32} registros · ${D.kekkeiNaruto?.totalLinajesGenkai ?? 30} linajes · ${D.kekkeiNaruto?.totalEtapasOculares ?? 2} etapas oculares)</h2>
<p>El registro contiene 32 entradas de Genkai, correspondientes a 30 linajes independientes. Mangekyō y Tenseigan son etapas oculares avanzadas: reutilizan Aster (Sharingan) e Ikkra (Byakugan) y no crean dos sangres adicionales. Las etiquetas entre paréntesis identifican el nombre de referencia; el medio indica qué obra las presenta. La progresión usa rangos del Verbe, no rangos E–S de Naruto.</p><p><b>Escala común de fuerza sanguínea:</b> Rastro · nivel 1 · hasta grado 1; Débil · nivel 5 · hasta grado 3; Media · nivel 11 · hasta grado 5; Plena · nivel 16 · hasta grado 8; Plena con maestría trascendente · nivel 20 · hasta grado 11 y hito del DM. Los grados de jutsu mantienen su propia escala y sus costes de Trazos/Verbe.</p>
${tabla(["Identidad de Nimerios / etiqueta canónica", "Categoría", "Medio / estatus", "Obtención / transmisión", "Técnicas enlazadas"], lista(D.kekkeiNaruto?.genkai).map(e => [`<strong>${esc(lista(D.linajes).find(l => l.id === e.lineageId)?.alias ?? e.nombre)}</strong><br><small>${esc(e.tag)}</small>`, esc(`${e.tipo}${e.esEtapa ? " · etapa ocular" : ""}`), esc(`${e.medio} · ${e.estado}`), esc([e.obtencion?.etiqueta,e.obtencion?.nota].filter(Boolean).join(" · ") || "Herencia registrada; el DM confirma origen y transmisión."), esc(lista(e.tecnicas).map(id=>lista(D.tecnicas).find(t=>t.id===id)?.n ?? id).join(" · "))]))}
<h2>Kekkei Tōta</h2>
${tabla(["Herencia", "Composición", "Usuarios de referencia", "Requisito"], lista(D.kekkeiNaruto?.touta).map(e => [`<strong>${esc(e.nombre)} (${esc(e.tag)})</strong>`, esc(e.componentes.map(x => x[0].toUpperCase()+x.slice(1)).join(" + ")), esc(e.usuarios.join(", ")), esc(`Hito ${e.hito} y ${e.componentes.length} naturalezas`)]))}
${tabla(["Grado de técnica", "Rango del Verbe", "Nivel mínimo"], lista(D.kekkeiNaruto?.rangoPorGrado).map(x => [esc(x.grado), esc(x.rango), esc(x.nivelMin)]))}
<h2>Herencias de clan complementarias (fuera de Genkai)</h2>
<p>Son rasgos hereditarios o corporales que no se cuentan como Kekkei Genkai formal. No se convierten automáticamente en nuevas opciones de linaje ni conceden todas las técnicas del clan.</p>
${tabla(["Herencia / referencia", "Tipo", "Facultades y límites", "Estado"], lista(D.kekkeiNaruto?.herenciasComplementarias).map(e => [`<strong>${esc(e.nombre)}</strong><br><small>${esc(e.clan)}</small>`, esc(e.tipo), esc([e.facultades,e.singularidades,e.separacion].filter(Boolean).join(" ")), esc(e.estado ?? "Referencia complementaria")]))}
<h2>Pseudo-Kekkei Tōta (no es una Tōta formal)</h2>
${tabla(["Combinación", "Componentes", "Fuente", "Tratamiento"], lista(D.kekkeiNaruto?.pseudoTota).map(e => [`<strong>${esc(e.nombre)}</strong>`, esc(e.componentes.join(" + ")), esc(e.fuente), esc(e.nota)]))}
<h2>Kekkei Mōra</h2>
${tabla(["Facultad", "Usuario / origen", "Medio"], lista(D.kekkeiNaruto?.mora).map(e => [`<strong>${esc(e.nombre)}</strong><br><small>${esc(e.canon)}</small>`, esc(e.usuario), esc(e.medio)]))}
<h2>Shinjutsu · técnicas divinas de Ōtsutsuki (${D.kekkeiNaruto?.totalShinjutsu ?? 8})</h2>
<p>No son Kekkei Genkai ni un árbol de sangre ordinario. Algunas llegan a humanos por Kāma o por la implantación de células de Shibai; eso no las transforma en herencias familiares comunes.</p>
${tabla(["Facultad", "Usuarios / transmisión", "Medio", "Nota"], lista(D.kekkeiNaruto?.shinjutsu).map(e => [`<strong>${esc(e.nombre)}</strong>`, esc(e.usuarios), esc(e.medio), esc(e.nota)]))}
${tabla(["No contabilizado como Shinjutsu", "Usuarios", "Motivo"], lista(D.kekkeiNaruto?.shinjutsuNoContado).map(e => [`<strong>${esc(e.nombre)}</strong>`, esc(e.usuarios), esc(e.nota)]))}
<h2>Hiden · enseñanzas secretas de clan (${D.kekkeiNaruto?.totalHiden ?? 10})</h2>
<p>El clan las conserva y enseña. La pertenencia familiar puede dar acceso a maestros y tradición, pero no las convierte en una mutación genética ni en una Genkai.</p>
${tabla(["Tradición", "Clan", "Enlace actual", "Nota"], lista(D.kekkeiNaruto?.hiden).map(e => [`<strong>${esc(e.nombre)}</strong>`, esc(e.clan), esc(e.tradicion ?? "Registro documental; enlace mecánico pendiente"), esc(e.nota)]))}
<p><strong>Separaciones:</strong> Kekkei Mōra (incluido Rinne Sharingan), Hiden de clan, evoluciones del Sharingan y las capacidades hereditarias relacionadas que no forman parte del inventario estricto no se cuentan como una nueva Kekkei Genkai/Tōta. La hidratación del clan Hōzuki permanece como herencia suplementaria.</p>
<h2>Clanes y familias de Nimerios · Naruto/Boruto (${lista(D.clanesShinobi).length})</h2>
<p>Registro exclusivo del DM. La deidad asociada expresa patronazgo, eco o afinidad cultural, nunca descendencia divina automática. Una familia sin poder hereditario se conserva como familia; no se convierte en sangre jugable.</p>
${tabla(["Nombre de Nimerios","Referencia","Aldea / origen","Tipo y continuidad","Patronazgo y vínculo divino","Estado"],lista(D.clanesShinobi).map(c=>[`<strong>${esc(c.nombre)}</strong>`,esc(c.referencia),esc(c.aldea),esc(c.categoria+" · "+c.medio),esc(`${deidadNombre(c.deidadAsociada)} · ${c.vinculoDivino??"sin relato de patronazgo"}`),esc(c.estado)]))}
<h2>Árboles de clan, Hiden y tradiciones especiales · aprendizaje y progresión</h2>
<p>El acceso se concede desde la pestaña DM mediante la tradición correspondiente. Las técnicas se compran con Trazos, grado y coste de Verbe indicados. El nivel mínimo corresponde al grado: 0–1 nivel 1; 2 nivel 3; 3 nivel 5; 4 nivel 7; 5 nivel 9; 6 nivel 11; 7 nivel 13; 8 nivel 16; 9 nivel 18; 10 nivel 19; 11 nivel 20. Una tradición no regala sus técnicas ni una sangre.</p>
${lista(D.arbolesHiden).map(a=>`<h3>${esc(a.nombre)} <small>(${esc(a.clanId)})</small></h3><p>Tipo: <strong>${esc(a.tipo??"Hiden / tradición de clan")}</strong> · Tradición: <strong>${esc(a.tradicion)}</strong></p>${tabla(["Técnica","ID","Grado","Nivel mínimo","Trazos","Verbe","Qué hace"],a.tecnicas.map(id=>{const t=lista(D.tecnicas).find(x=>x.id===id);return t?[`<strong>${esc(t.n)}</strong>`,esc(t.id),esc(t.g),esc([1,1,3,5,7,9,11,13,16,18,19,20][t.g]??"—"),esc(t.trazos),esc(t.costo),esc(t.texto)]:[esc(id),"—","—","—","—","—","Referencia pendiente de enlazar"]}))}`).join("")}
<h2>Facultades personales · no son clanes</h2><p>Los nombres son adaptaciones de Nimerios; las referencias de procedencia se muestran solo al DM.</p>
${tabla(["Facultad de Nimerios","Referencia DM","Clasificación","Patronazgo adaptado","Acceso DM","Técnicas enlazadas","Límite de adaptación"],lista(D.facultadesPersonales).map(x=>[`<strong>${esc(x.nombre)}</strong>`,esc(x.referencia),esc(x.tipo),esc(x.deidadAsociada+" · "+x.vinculo),esc(x.acceso),esc(x.tecnicas.join(", ")),esc(x.nota)]))}
<p><strong>Regla de adaptación:</strong> Hiden, kinjutsu, culto, experimentos, pactos, equipo y entrenamiento se conceden por acceso y aprendizaje. No se crean Kekkei Genkai ni sangre divina por compartir una técnica o apellido.</p>
<h2>Pactos</h2>
${tabla(["Linaje de criaturas", "Tamaño", "Movimiento", "Daño", "Rasgo"], lista(D.pactos).map(p => [`<strong>${esc(p.linaje)}</strong>`, esc(p.tamano), esc(p.mov), esc(p.dano), esc(p.rasgo)]))}
<h2>Escuelas</h2>
${tabla(["Escuela", "Rama", "Su don"], lista(D.escuelas).map(e => [`<strong>${esc(e.nombre)}</strong>`, esc(e.rama), esc(e.don)]))}
<h2>Lo que concedes tú</h2>
${sec("Tradiciones", "Aprendizajes secretos. Algunas traen un pacto.", cuentaAcceso(D, "tradicion"), lista(D.tradicionesShinobi))}
${sec("Hitos", "Momentos de la historia que abren técnicas. «Eco de los Primeros» y «Memoria de la Madre» son los de la sangre divina.", cuentaAcceso(D, "hito"), lista(D.hitosShinobi))}
${sec("Bestias", "Lo que lleva dentro un huésped (rama Vasija).", cuentaAcceso(D, "bestia"), lista(D.bestiasShinobi))}
<h2>Despertar animal de Pacto · d100</h2>
<p>Regla opcional para personajes con Talento Pacto 15/20 o superior. El botón del jugador realiza una única tirada de nacimiento, abre la rama Pacto, fija la especie de forma permanente y ejecuta la transposición inversa al santuario del maestro. Cada animal tiene un Modo Sabio propio y una enseñanza de firma. Los nombres y santuarios de esta tabla son creaciones de Nimerios; el DM desarrolla la personalidad y la escena del maestro.</p>
${tabla(["d100","Animal de nacimiento","Hábitat de resonancia","Santuario / maestro","Modo Sabio","Enseñanza característica"], lista(D.pactosAnimales).map(a => [esc(`${a.desde}–${a.hasta}`), `<strong>${esc(a.nombre)}</strong>`, esc(a.habitat), esc(a.santuario), esc(a.modo), esc(a.arte)]))}
<h2>Progresión del vínculo · fuera del Modo Sabio</h2>
<p>El compañero mejora automáticamente con el nivel de quien lo invoca. Los adiestramientos se aprenden con Trazos y se suman una sola vez. El compañero comparte la iniciativa y dispone de una sola acción por ronda; no obtiene un turno, reacción ni multiataque propio.</p>
${tabla(["Nivel del invocador","Etapa del vínculo","Daño base del ataque de compañero"], [
 ["1–4","Confianza","1d6 + competencia"],
 ["5–8","Coordinación","1d8 + competencia"],
 ["9–12","Resonancia","1d10 + competencia"],
 ["13–16","Armonía","2d6 + competencia"],
 ["17–20","Pacto pleno","2d8 + competencia"]
])}
<h2>Enseñanzas comunes · cualquier bestia</h2>
<p>No requieren activar un Modo Sabio. Todas exigen el vínculo animal de nacimiento. Cada adiestramiento puede aprenderse una vez y mejora el perfil del compañero.</p>
${tabla(["Técnica aprendible","Efecto"], lista(D.tecnicas).filter(t => ["pacto-comunion-natural","pacto-llamada-natural","pacto-orden-coordinada","pacto-entrenamiento-vigor","pacto-entrenamiento-guardia","pacto-entrenamiento-instinto","pacto-entrenamiento-fuerza"].includes(t.id)).map(t => [`<strong>${esc(t.n)}</strong>`, esc(t.texto)]))}

${sec("Artefactos", "Reliquias excepcionales con técnicas propias. Las reliquias comunes están en el «Archivo de reliquias».", cuentaAcceso(D, "artefacto"), lista(D.artefactosShinobi))}
<h2>Dotes que pide el DM <small>(${dotesDM.length})</small></h2>
${tabla(["Dote", "Trazos", "Pide", "Qué da"], dotesDM.map(d => [`<strong>${esc(d.nombre)}</strong>`, esc(d.trazos ?? 0), esc(requisitoDoteTexto(d, D)), esc(d.texto ?? "")]))}
<h2>Técnicas por rama y grado</h2>
${tabla(["Rama", ...grados.map(String), "Total"], porRama)}
<p>Total: ${lista(D.tecnicas).length} técnicas y ${lista(D.dotes).length} dotes.</p>
</section>`;
}
