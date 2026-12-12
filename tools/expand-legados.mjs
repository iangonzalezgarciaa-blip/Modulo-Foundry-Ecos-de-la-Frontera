/**
 * 3.31 · Legados de las sangres: un árbol por dios (Marca, tres ramas de tres escalones por fuerza de sangre y un
 * Destino), las sangres no divinas y las familias dentro del legado de su dios, y dos dotes para enseñar el Verbe.
 * Idempotente. Ver tools/nimerios/legados.mjs.
 */
import { readCatalog, writeCatalog, validateCatalog } from './catalog.mjs';
import { LEGADOS, DOTES_MAESTRO } from './nimerios/legados.mjs';

const NIVEL = [3, 7, 13], FUERZA = ['debil', 'media', 'plena'], TRAZOS = [2, 3, 4], ESCALON = ['Débil', 'Media', 'Plena'];
// D&D 5e 5.2: las 17 competencias del tipo «herramienta de artesano» del PHB.
// El modo 5 (Upgrade) sube 0 a 1 sin reemplazar pericia u otra competencia superior.
const HERRAMIENTAS_ARTESANO = [
  'alchemist', 'brewer', 'calligrapher', 'carpenter', 'cartographer', 'cobbler',
  'cook', 'glassblower', 'jeweler', 'leatherworker', 'mason', 'painter',
  'potter', 'smith', 'tinker', 'weaver', 'woodcarver'
];
const efectoEscalon = (id, nombre) => {
  if (id === 'varro' && nombre === 'Manos de aprendiz') {
    return { efecto: { ae: HERRAMIENTAS_ARTESANO.map(h => [`system.tools.${h}.value`, 5, 1]) } };
  }
  // D&D 5e: la fórmula nativa hace que el vuelo siga la velocidad caminando actual.
  // Upgrade (4) evita reducir una velocidad de vuelo mayor que provenga de otra fuente.
  if (id === 'ashka' && nombre === 'Alas') {
    return { efecto: { ae: [['system.attributes.movement.fly', 4, '@attributes.movement.walk']] } };
  }
  // Paso del vendaval: automatiza solo el aumento medible de 3 m.
  // La exención de ataque de oportunidad depende de a qué criatura atacó este turno,
  // por lo que sigue manual y no se convierte en Desenganchado global.
  if (id === 'ashka' && nombre === 'Paso del vendaval') {
    return { efecto: { parcial: true, ae: [['system.attributes.movement.walk', 2, 3]] } };
  }
  // «Tu CA sube 1» es un bono aditivo: no sustituye armadura, escudo ni otras fórmulas.
  if (id === 'vhaeros' && nombre === 'Piel escamosa') {
    return { efecto: { ae: [['system.attributes.ac.bonus', 2, 1]] } };
  }
  return {};
};
export function dotesDeLegado([id, alias, familia, subs, cosechado, marca, ramas, destino]) {
  const linajes = [id, ...subs], base = { cat: `legado-${id}`, mejora: [], legado: id, automatizacion: 'Beneficio de mesa: el DM lo confirma al concederla.' };
  // Nerys: la resistencia al frío es un pasivo claro; oír el hielo y saber si sostiene una carga
  // continúa siendo una facultad narrativa que el DM interpreta en la escena.
  const efectoMarca = id === 'nerys'
    ? { efecto: { parcial: true, ae: [['system.traits.dr.value', 2, 'cold']] } }
    : id === 'thalos'
      // Upgrade (4) hace que el nado iguale la velocidad caminando sin reemplazar un nado mayor; respirar bajo el agua sigue manual.
      ? { efecto: { parcial: true, ae: [['system.attributes.movement.swim', 4, '@attributes.movement.walk']] } }
      : {};
  const out = [{ ...base, ...efectoMarca, id: `legado-${id}-marca`, nombre: marca[0], texto: marca[1], trazos: 1, req: 'sangre Rastro o más de este legado; lo concede el DM',
    requisitos: { nivel: 1, ramas: {}, dotes: [], tecnicas: [], dm: true, linajes, fuerzaMin: 'rastro' }, escalon: 0 }];
  ramas.forEach(([rama, ...esc], r) => esc.forEach(([n, t], k) => out.push({ ...base, ...efectoEscalon(id, n), id: `legado-${id}-${r + 1}-${k + 1}`, nombre: n, texto: t, trazos: TRAZOS[k], rama,
    req: `nivel ${NIVEL[k]}; sangre ${ESCALON[k]} o más; ${k ? 'el escalón anterior de la rama' : 'la Marca del legado'}; lo concede el DM`,
    requisitos: { nivel: NIVEL[k], ramas: {}, dotes: [k ? `legado-${id}-${r + 1}-${k}` : `legado-${id}-marca`], tecnicas: [], dm: true, linajes, fuerzaMin: FUERZA[k] }, escalon: k + 1 })));
  out.push({ ...base, id: `legado-${id}-destino`, nombre: destino[0], texto: destino[1], trazos: 6, destino: true, cosechado: !!cosechado,
    req: 'nivel 17; sangre Plena; el último escalón de una rama; lo concede el DM',
    requisitos: { nivel: 17, ramas: {}, dotes: [], algunaDote: [1, 2, 3].map(r => `legado-${id}-${r}-3`), tecnicas: [], dm: true, linajes, fuerzaMin: 'plena' }, escalon: 4 });
  return out;
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const D = readCatalog();
  D.dotes = D.dotes.filter(d => !d.legado && !DOTES_MAESTRO.some(x => x.id === d.id));
  D.categoriasDote = (D.categoriasDote ?? []).filter(c => !String(c.id).startsWith('legado-') && c.id !== 'ensenar');
  for (const L of LEGADOS) {
    const [id, alias, familia, subs] = L;
    const lin = D.linajes.find(l => l.id === id);
    if (!lin) throw Error(`Linaje inexistente: ${id}`);
    lin.legado = `legado-${id}`; lin.familia = familia ?? null;
    for (const s of subs) { const x = D.linajes.find(l => l.id === s); if (!x) throw Error(`Sublinaje inexistente: ${s}`); x.dios = id; }
    D.categoriasDote.push({ id: `legado-${id}`, nombre: alias, texto: 'el árbol que tu sangre abre: Marca, tres ramas por fuerza de sangre y un Destino', legado: id });
    D.dotes.push(...dotesDeLegado(L));
  }
  D.categoriasDote.push({ id: 'ensenar', nombre: 'Enseñar y despertar', texto: 'para quien ya puede abrirle el Verbe a otros' });
  D.dotes.push(...DOTES_MAESTRO.map(d => ({ ...d, cat: 'ensenar', mejora: [], automatizacion: 'Beneficio de mesa: el DM decide qué despierta y cuándo.' })));
  D.legados = { version: 1, legados: LEGADOS.length, dotes: D.dotes.filter(d => d.legado).length + DOTES_MAESTRO.length };
  const errores = validateCatalog(D); if (errores.length) throw Error(errores.join('\n'));
  writeCatalog(D);
  console.log(`Legados: ${LEGADOS.length} árboles, ${D.legados.dotes} dotes; total ${D.dotes.length} dotes.`);
}
