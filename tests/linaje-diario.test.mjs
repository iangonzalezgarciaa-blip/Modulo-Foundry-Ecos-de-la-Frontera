import test from 'node:test';
import assert from 'node:assert/strict';
import { buscarPaginaLinaje, linajeDeEleccion, pasosOjo, textoLinajeSinPagina, rotuloLinaje, descripcionBreveLinaje, opcionLinajeTexto, htmlProgresionGenkai, INDICE } from '../scripts/linaje-diario.js';

const D = {
  linajes: [{ id: 'a', alias: 'Sangre A', req: 'A' }, { id: 'b', alias: 'Linaje del ojo B', mirada: 'ojo-b' }],
  miradas: [{ id: 'ojo-b', nombre: 'Ojo B', linaje: 'b' }, { id: 'suelto', nombre: 'Ojo suelto' }]
};


test('la ventana de linaje muestra progresión Genkai al DM con requisitos y sin concesiones automáticas',()=>{
  const html=htmlProgresionGenkai({
    nombre:'Sangre mutable',
    progresionGenkai:{
      nombre:'Cuerpo mutable',
      pasos:[
        {nivelMinimo:5,grado:3,nombre:'Impulso corporal',tecnica:'sangre-mutable-propulsion',acceso:{herencia:'Cuerpo mutable',tradicion:'colmillo',hitoAprendizaje:'mutable-despertar'}},
        {nivelMinimo:9,grado:5,nombre:'<Forma avanzada>',tecnica:'sangre-mutable-forma',acceso:{hito:'mutable-maestria',ojo:{id:'ikkra',etapa:2}}}
      ]
    }
  });
  assert.match(html,/Progresión de aprendizaje/);
  assert.match(html,/Nivel mínimo/);
  assert.match(html,/5/);
  assert.match(html,/sangre-mutable-propulsion/);
  assert.match(html,/Herencia: Cuerpo mutable/);
  assert.match(html,/Tradición: colmillo/);
  assert.match(html,/Hito de aprendizaje: mutable-despertar/);
  assert.match(html,/Hito: mutable-maestria/);
  assert.match(html,/Mirada: ikkra · etapa 2/);
  assert.match(html,/&lt;Forma avanzada&gt;/,'debe escapar nombres de técnica antes de insertarlos en HTML');
  assert.match(html,/No concede la Genkai, técnicas, hitos, implantes ni despertares automáticamente/);
});
test('linajes sin progresión Genkai no muestran una tabla vacía',()=>{
  assert.equal(htmlProgresionGenkai({id:'uzumaki'}),'');
  assert.equal(htmlProgresionGenkai({progresionGenkai:{pasos:[]}}),'');
});

test('3.26 · la página de un linaje se encuentra por su marca, no por el nombre', () => {
  const paginas = [
    { name: 'Otra', flags: {} },
    { name: 'Portada', flags: { 'ecos-frontera': { linaje: INDICE } } },
    { name: 'Sangre de A', flags: { 'ecos-frontera': { linaje: 'a' } } },
    { name: 'Copia vieja de A', flags: { 'ecos-frontera': { linaje: 'a' } } }
  ];
  assert.equal(buscarPaginaLinaje(paginas, 'a').name, 'Sangre de A', 'la primera marcada');
  assert.equal(buscarPaginaLinaje(paginas, INDICE).name, 'Portada');
  assert.equal(buscarPaginaLinaje(paginas, 'b'), null);
  assert.equal(buscarPaginaLinaje(paginas, ''), null);
  assert.equal(buscarPaginaLinaje(null, 'a'), null);
});

test('3.26 · elegir un linaje o un ojo apunta a la sangre correcta', () => {
  assert.equal(linajeDeEleccion('linaje', 'a', D), 'a');
  assert.equal(linajeDeEleccion('linaje', 'ninguno', D), null);
  assert.equal(linajeDeEleccion('linaje', 'no-existe', D), null);
  assert.equal(linajeDeEleccion('mirada', 'ojo-b', D), 'b', 'el ojo lleva a su linaje');
  assert.equal(linajeDeEleccion('mirada', 'suelto', D), null, 'un ojo sin linaje no abre ventana');
  assert.equal(linajeDeEleccion('fuerza', 'plena', D), null);
});

test('3.26 · los pasos de un ojo heredado dicen que no es un trasplante y que se cambia primero el linaje', () => {
  const p = pasosOjo('Linaje del ojo B', 'Ojo B').join(' ');
  assert.match(p, /Linaje del ojo B/); assert.match(p, /Ojo B/);
  assert.match(p, /no<\/b> marques «trasplantado»/); assert.match(p, /cambia primero el linaje/);
});


test('el selector del DM dispone de una reseña breve basada en el texto real del linaje', () => {
  const D = {
    herencias: [{ nombre: 'Senju', sangre: 'senju', rasgo: 'Herencia mortal del clan Senju. Su fuerza vital y vínculo con el crecimiento se asocian a Maethra.' }],
    panteon: [{ id: 'otro', texto: 'Linaje procedente de una antigua casa. Su poder se transmite por sangre.' }]
  };
  assert.equal(descripcionBreveLinaje({ id: 'senju', herencia: 'Senju' }, D), 'Herencia mortal del clan Senju.');
  const largo = descripcionBreveLinaje({ id: 'otro' }, D);
  assert.ok(largo.length <= 76);
  assert.match(largo, /^Linaje procedente de una antigua casa\./);
  assert.equal(descripcionBreveLinaje({ id: 'sin-texto', kekkeiGenkai: 'Mokuton' }, D), 'Kekkei Genkai · Mokuton');
  assert.equal(descripcionBreveLinaje(null, D), '');
});

test("el clan Senju sin página de diario se describe como herencia mortal asociada a Maethra", () => {
  const texto = textoLinajeSinPagina({ id: "senju", deidadAsociada: "maethra", kekkeiGenkai: "mokuton" });
  assert.match(texto, /Clan mortal/);
  assert.match(texto, /Maethra como patrona, no como antepasada divina/);
  assert.match(texto, /Mokuton/);
  assert.match(texto, /Agua y Tierra/);
  assert.match(texto, /No necesita una página en «Las sangres de los dioses»/);
  assert.match(textoLinajeSinPagina({ id: "otra" }), /Las sangres de los dioses/);
});


test("la referencia de personaje o clan solo aparece en el rótulo del DM", () => {
  const l={alias:"Sangre del Vapor de la Forja",real:"Boil Release · Futton",referenciaDM:"Mei Terumī · Boil Release · Futton"};
  const jugador=rotuloLinaje(l,{dm:false});
  const dm=rotuloLinaje(l,{dm:true});
  assert.equal(jugador,l.alias);
  assert.doesNotMatch(jugador,/Mei Terumī|Referencia:/);
  assert.match(dm,/Sangre del Vapor de la Forja/);
  assert.equal(dm,'Sangre del Vapor de la Forja (Mei Terumī · Boil Release · Futton)');
  assert.doesNotMatch(dm,/Referencia:/);
  assert.equal(rotuloLinaje({id:"sin-ref",nombre:"Linaje local"},{dm:true}),"Linaje local");
});

test('una herencia sin clave no puede contaminar la reseña de otro linaje', () => {
  const texto = descripcionBreveLinaje(
    { id: 'linaje-sin-herencia', kekkeiGenkai: 'Mokuton' },
    { herencias: [{ rasgo: 'Texto de una herencia ajena sin identificador.' }] }
  );
  assert.equal(texto, 'Kekkei Genkai · Mokuton');
});

test('el selector solo entrega herencia y referencia canónica al DM, nunca al jugador', () => {
  const catalogo = {
    herencias: [{ nombre: 'Clan reservado', sangre: 'linaje-prueba', rasgo: 'Herencia reservada del clan. Su facultad es única.' }]
  };
  const l = {
    id: 'linaje-prueba',
    alias: 'Sangre velada',
    real: 'Nombre canónico',
    referenciaDM: 'Clan reservado · personaje de referencia',
    herencia: 'Clan reservado'
  };
  const jugador = opcionLinajeTexto(l, catalogo, { dm: false });
  const dm = opcionLinajeTexto(l, catalogo, { dm: true });
  assert.equal(jugador, 'Sangre velada');
  assert.doesNotMatch(jugador, /Nombre canónico|Clan reservado|Referencia:/);
  assert.match(dm, /Sangre velada/);
  assert.doesNotMatch(dm, /Nombre canónico/);
  assert.match(dm, /\(Clan reservado · personaje de referencia\)/);
  assert.match(dm, /Herencia reservada del clan/);
});


test('las facultades adquiridas por Chimera se etiquetan como obtención especial solo para el DM',()=>{
  const l={
    id:'kg-meiton',
    alias:'Oscuridad de la Forja',
    herencia:'Oscuridad (Meiton)',
    obtencionKekkei:{
      tipo:'implante-quimera',
      etiqueta:'Implantación por técnica Chimera',
      nota:'Hiruko absorbe esta facultad mediante Chimera.'
    }
  };
  assert.equal(descripcionBreveLinaje(l,D),'Obtención especial: Implantación por técnica Chimera.');
  assert.equal(opcionLinajeTexto(l,D,{dm:false}),'Oscuridad de la Forja');
  assert.match(opcionLinajeTexto(l,D,{dm:true}),/Obtención especial: Implantación por técnica Chimera/);
  assert.doesNotMatch(opcionLinajeTexto(l,D,{dm:false}),/Chimera|Meiton|Hiruko/i);
});
