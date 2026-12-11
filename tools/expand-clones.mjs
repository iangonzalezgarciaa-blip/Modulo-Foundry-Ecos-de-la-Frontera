/** Clones del Verbe (3.5): técnica de clones de sombra (rara), clones masivos y la cadena de dotes que los abarata. Idempotente. */
import { readCatalog, writeCatalog, validateCatalog } from './catalog.mjs';
import { construirShinobi } from './build-shinobi.mjs';
import { NIVEL_GRADO, etapaGrado } from '../scripts/verbe-progression.js';
const D = readCatalog();
const tecnicas = [
  { id: 'forma-clon-sombra', nombre: 'Clon de sombra', g: 5, rara: true, texto: 'Partes tu Verbe y lo haces cuerpo: aparece una copia tuya de 1 PG y CA baja. En su forma inicial solo puede ejecutar un ataque con arma y se disipa al resolverlo. Las dotes Cuerpo de sombra, Canalizador umbrío, Combatiente de sombra, Veterano de sombra, Clon verdadero y Clon trascendente desarrollan su resistencia, autonomía y acceso progresivo a tus técnicas y rasgos de clase. Si la destruyen, el Verbe que le diste se pierde; si la disipas, te vuelve lo que le quede y recuerdas lo que vivió. Es una técnica rara: pocos la aprenden.' },
  { id: 'forma-clones-masivos', nombre: 'Legión de sombras', g: 8, rara: true, previa: 'forma-clon-sombra', texto: 'Igual que Clon de sombra, pero divides tu Verbe en varias copias a la vez. El máximo depende de tu etapa de dominio y de las dotes de clones; cada copia usa el perfil que hayas desbloqueado. Al disiparse, sus recuerdos llegan juntos y pesan.' }
];
for (const s of tecnicas) {
  const t = construirShinobi({ ...s, rama: 'forma', t: 'A', tipo: 'utility', alcance: 0, duracion: 600, conc: false, gestos: true,
    origen: 'Clones del Verbe', fuente: 'Creación original de la campaña.',
    limite: 'Al usarla eliges cuántas copias y cuánto Verbe le das a cada una (lo que le das sale de tu reserva). Cada copia es una ficha con el perfil que permitan tu nivel, rango y dotes (la forma inicial tiene 1 PG y CA baja). No da experiencia: solo recuerdos.',
    manual: 'Al usarla se abre una ventana para elegir copias y Verbe; el DM crea las fichas y los tokens junto a ti.' }, D);
  const m = t.item.flags['ecos-frontera'].verbe;
  delete m.shinobi; m.clon = { tipo: 'sombra' }; t.clonNuevo = true;
  t.alias = [s.nombre]; t.origen = { obra: 'Nimerios', nombre: 'Clones del Verbe', referencia: 'Creación original.' };
  t.item.system.source = { custom: 'Ecos · Clones del Verbe', book: 'Nimerios' };
  t.nivelMin = NIVEL_GRADO[s.g]; t.obtencion = { nivel: t.nivelMin, etapa: etapaGrado(s.g), rama: 'forma' }; m.obtencion = t.obtencion;
  const i = D.tecnicas.findIndex(x => x.id === t.id);
  if (i < 0) D.tecnicas.push(t); else D.tecnicas[i] = t;
}
if (!D.categoriasDote.some(x => x.id === 'clones')) D.categoriasDote.push({ id: 'clones', nombre: 'Clones del Verbe', texto: 'Mejoras de creación, resistencia, combate y autonomía de tus clones de sombra.' });
const dotes = [
  { id: 'clon-cuerpo-firme', nombre: 'Cuerpo de sombra', trazos: 3, cat: 'clones', req: 'Clon de sombra · nivel 12 · Forma Maestro', requisitos: { nivel: 12, ramas: { forma: 3 }, dotes: [], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'Tu clon deja de ser una figura de un solo impacto: soporta el 25 % de tu vitalidad y puede permanecer hasta el final de la ronda. Su CA sigue siendo inferior a la tuya.' },
  { id: 'clon-canalizador', nombre: 'Canalizador umbrío', trazos: 4, cat: 'clones', req: 'Cuerpo de sombra · nivel 13 · Forma Maestro', requisitos: { nivel: 13, ramas: { forma: 3 }, dotes: ['clon-cuerpo-firme'], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'El clon soporta el 40 % de tus PG y puede gastar el Verbe que le transfieres para usar técnicas de grado 0–2. No duplica tu reserva.' },
  { id: 'clon-combatiente', nombre: 'Combatiente de sombra', trazos: 5, cat: 'clones', req: 'Canalizador umbrío · nivel 15 · Forma Maestro', requisitos: { nivel: 15, ramas: { forma: 3 }, dotes: ['clon-canalizador'], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'El clon soporta el 60 % de tus PG y puede usar técnicas de Verbe hasta grado 4. Sigue sin copiar tus rasgos de clase.' },
  { id: 'clon-veterano', nombre: 'Veterano de sombra', trazos: 6, cat: 'clones', req: 'Combatiente de sombra · nivel 16 · Forma Maestro', requisitos: { nivel: 16, ramas: { forma: 3 }, dotes: ['clon-combatiente'], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'El clon soporta el 70 % de tus PG y puede usar técnicas de Verbe hasta grado 8. Todavía no copia tus rasgos de clase.' },
  { id: 'clon-verdadero', nombre: 'Clon verdadero', trazos: 7, cat: 'clones', req: 'Veterano de sombra · nivel 18 · Forma Legendario', requisitos: { nivel: 18, ramas: { forma: 4 }, dotes: ['clon-veterano'], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'El clon se convierte en un segundo cuerpo autónomo, ligeramente inferior al original: 80 % de tus PG y CA −1. Puede usar técnicas de Verbe y rasgos de clase. Espacios de conjuro, recursos de clase, activaciones de dotes, cargas y cantidades de consumibles se sincronizan con el creador y los demás clones verdaderos.' },
  { id: 'clon-trascendente', nombre: 'Clon trascendente', trazos: 8, cat: 'clones', req: 'Clon verdadero · Ascensión trascendente · nivel 20 · Forma Mítico', requisitos: { nivel: 20, ramas: { forma: 5 }, dotes: ['clon-verdadero','ascension-trascendente'], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'El clon alcanza el 90 % de tus PG y CA −1. Puede usar técnicas de Verbe hasta grado 11 y rasgos de clase; mantiene los recursos compartidos y no crea usos adicionales.' },
  { id: 'clon-economico', nombre: 'Clones económicos', trazos: 3, cat: 'clones', req: 'Clon de sombra · nivel 11 · Forma Maestro', requisitos: { nivel: 11, ramas: { forma: 3 }, dotes: [], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'Tus técnicas de clones hasta Sombra veterana cuestan 1 Verbe menos y cada copia puede conformarse con 1 de Verbe (en vez de 2). No reduce el coste de los clones verdaderos o trascendentes.' },
  { id: 'clon-multiple', nombre: 'Clones múltiples', trazos: 4, cat: 'clones', req: 'Clones económicos y Canalizador umbrío · nivel 13 · Forma Maestro', requisitos: { nivel: 13, ramas: { forma: 3 }, dotes: ['clon-economico','clon-canalizador'], tecnicas: [], dm: false },
    texto: 'Creas una copia más de las que permite tu técnica de clones. El límite de cuerpos sigue dependiendo de tu etapa de dominio.' },
  { id: 'clon-legion', nombre: 'Legión', trazos: 6, cat: 'clones', req: 'Clones múltiples y Clon verdadero · nivel 18 · Forma Legendario', requisitos: { nivel: 18, ramas: { forma: 4 }, dotes: ['clon-multiple','clon-verdadero'], tecnicas: ['forma-clon-sombra'], dm: false },
    texto: 'Con los clones de sombra puedes mantener hasta tres cuerpos simultáneos. Cada uno conserva sus límites de PG, Verbe, recursos compartidos y acciones.' }
];
for (const d of dotes) {
  const n = { ...d, mejora: [], automatizacion: 'Se aplica al crear clones desde el panel del Verbe.', clonDote: true };
  const i = D.dotes.findIndex(x => x.id === n.id);
  if (i < 0) D.dotes.push(n); else D.dotes[i] = n;
}
D.clones = { version: 1, tecnicas: D.tecnicas.filter(x => x.clonNuevo).length, dotes: D.dotes.filter(x => x.clonDote).length };
const errores = validateCatalog(D); if (errores.length) throw Error(errores.join('\n'));
writeCatalog(D);
console.log(`Clones del Verbe: ${D.clones.tecnicas} técnicas y ${D.clones.dotes} dotes; total ${D.tecnicas.length} técnicas, ${D.dotes.length} dotes.`);
