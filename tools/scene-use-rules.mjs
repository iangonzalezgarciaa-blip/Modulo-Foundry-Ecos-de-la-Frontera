const COMBATE = /\b(ataque|atacar|impacta|impactar|dano|herida|golpe|combate|enemigo|blanco|salvacion|clase de armadura|\bca\b|\bpg\b|puntos de golpe|derrib|apresad|asustad|ciego|aturdid|reaccion|turno|iniciativa|resistencia|vulnerabilidad|curar|cura|sanar|reduc|velocidad|area|critico|desventaja|ventaja|estado|condicion|hostil|arma|ataque de oportunidad|protege|defiende|empuj|inmovil|cobertura|bloquea|reposicion|desplaza|posicion|traba|intercepta|rescata|empuja)/;

const FUERA = /\b(fuera de combate|explor|rastre|huella|marca|habla con|hablar con|mensaje|comunic|negoci|persuad|intimid|ocultar|esconder|infiltr|disfraz|engan|investig|detectar|descubrir|leer la firma|sentir|percibir|ver y oir|escuchar|recordar|abr(e|ir)|cierra|cerrar|guardar|recoger|mover un objeto|herramient|repar|fabric|constru|viajar|camino|puerta|trampa|mapa|orient|montar|transport|antidoto|veneno|enfermedad|estabiliz|descans|recuperar verbe|bestia|invoc|ritual|campamento|oscuridad|luz|saltar|trepar|nadar|escalar|cuerda|marionet|material|inflamable|prende|encender|apagar|cultivar|cosechar|cocinar|cavar|cava|cavas|apagar|apaga|extinguir|correa|correas|costura|costuras|tratamiento|herida no tratada|medicina|supervivencia|perspicacia|sigilo|herrero|oficio|montura|mensajero|santuario|refugio|reconocer|orientarse|cargar|arrastrar|manipular|objeto suelto|semilla|arbol|madera|agua limpia|cavar|huir|seguir a|leer huellas|identificar|traducir|copiar|escribir|dibujar|disfrazarse|convencer|interrogar)/;

export const normalizarTextoTecnica = value => String(value ?? "")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function clasificarTecnica(t) {
  const activities = Object.values(t?.item?.system?.activities ?? {});
  const texto = normalizarTextoTecnica([
    t?.texto, t?.textoJ, t?.e,
    t?.item?.system?.description?.value
  ].filter(Boolean).join(" "));

  const explicitoCombate = /en combate\s*:/i.test(texto);
  const explicitoFuera = /fuera de combate\s*:/i.test(texto);
  // La auditoría debe reconocer la misma segunda lectura que el jugador ve en la ficha.
  const aplicacionTactica = texto.includes("[aplicacion tactica]");
  const actividadCombate = activities.some(a =>
    ["attack", "save", "damage", "heal"].includes(a.type) ||
    (a.damage?.parts?.length ?? 0) > 0 ||
    (a.healing?.parts?.length ?? 0) > 0
  ) || t?.t === "R";

  return {
    combate: explicitoCombate || actividadCombate || COMBATE.test(texto),
    fuera: explicitoFuera || aplicacionTactica || FUERA.test(texto),
    explicitoCombate,
    explicitoFuera,
    aplicacionTactica,
    actividades: [...new Set(activities.map(a => a.type).filter(Boolean))]
  };
}
