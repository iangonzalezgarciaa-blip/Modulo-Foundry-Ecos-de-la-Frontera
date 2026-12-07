/**
 * Segunda lectura táctica para las técnicas originales de vida, viaje, cuidados y oficio.
 * Solo añade ejemplos de aplicación; no cambia Actividades, tiradas, costes, alcance ni estados.
 */
const USOS_TACTICOS = Object.freeze({
  "vida-umbral-bolsillo-mensajero":"Antes de una entrada o retirada, deja una llave, una carta o un componente en el recipiente abierto del punto de reunión para que el grupo no tenga que cruzar de nuevo una ruta expuesta.",
  "vida-umbral-maleta-ordenada":"Durante una misión larga permite recordar dónde guardaste el botiquín, la cuerda o el mapa cuando el grupo se detiene bajo presión.",
  "vida-umbral-puente-bultos":"Facilita mover suministros, equipo o una camilla sobre suelo firme después de abrir una ruta de evacuación.",
  "vida-umbral-regreso-herramienta":"Recupera una herramienta propia caída o apartada durante una reparación de campo sin abandonar la cobertura.",
  "vida-umbral-baliza-campamento":"Marca un punto de reunión para reagrupar una patrulla dispersa o regresar al campamento después de una retirada.",
  "vida-umbral-sillon-rescate":"Acerca a un aliado voluntario y consciente a una posición de extracción o cobertura cuando existe un trayecto libre.",
  "vida-umbral-mesa-desplegada":"Despliega un mueble articulado propio para improvisar un obstáculo físico; el DM decide si su forma y posición proporcionan cobertura real.",
  "vida-umbral-senda-porteador":"Ayuda a evacuar a un herido o trasladar una carga por un tramo explorado sin deteriorarla.",
  "vida-umbral-paso-tendido":"Prepara una cuerda de rescate o una línea de apoyo antes de mover al grupo por una ruta difícil.",
  "vida-umbral-ventana-reparto":"Entrega un paquete propio visible a un aliado o al punto de suministros sin que alguien tenga que cruzar el espacio expuesto.",
  "vida-umbral-marca-inventario":"Permite comprobar después de una emboscada si falta algún bulto propio del depósito o del puesto de campaña.",
  "vida-umbral-umbral-evacuacion":"Señala una salida real ya recorrida para organizar una retirada conjunta; no despeja obstáculos ni concede movimiento extra.",
  "vida-umbral-bandeja-distante":"Acerca un botiquín ligero o suministros a un aliado por una ruta libre sin que el usuario cruce físicamente ese trayecto.",
  "vida-umbral-junta-carpintero":"Mantiene alineadas dos piezas para montar una barricada o reparar un tablón durante una pausa segura.",
  "vida-umbral-caja-seca":"Protege mapas, vendas y papel sensible de la lluvia ligera mientras el grupo opera en terreno húmedo.",
  "vida-umbral-correo-vado":"Entrega una orden escrita breve a un aliado visible para coordinar avance, retirada o reunión.",
  "vida-rastro-mapa-olores":"Compara muestras para decidir si dos rastros comparten el mismo olor dominante y descartar una pista señuelo.",
  "vida-rastro-huella-carreta":"Sigue las marcas de una carreta de suministros o averigua por dónde entró una carga al campo.",
  "vida-rastro-cuenta-pasos":"Recuerda una ruta y sus cambios de dirección para repetirla o regresar por el camino conocido.",
  "vida-rastro-lectura-polvo":"Advierte que una superficie u objeto fue manipulado antes de atravesar una sala o apoyarse en una cobertura.",
  "vida-rastro-agua-vecina":"Localiza agua corriente audible antes de elegir un punto de evacuación o valorar un paso inundable; no confirma que sea potable.",
  "vida-rastro-ficha-ruta":"Comparte con el grupo señales y giros ya recorridos para regresar por un itinerario conocido.",
  "vida-rastro-lupa-taller":"Inspecciona una puerta, puente, parapeto u objeto no mágico para detectar grietas superficiales antes de forzarlo.",
  "vida-rastro-eco-caverna":"Ayuda a decidir si un paso visible desemboca en una estancia mucho mayor donde podría ocultarse una emboscada; el sonido puede delatar al usuario.",
  "vida-rastro-lectura-viento":"Ayuda a elegir la posición a barlovento o sotavento y orientar la ventilación de humo ordinario.",
  "vida-rastro-registro-voz":"Reproduce una frase acordada como señal de avance, retirada o reunión, o como distracción audible simple.",
  "vida-rastro-catalogo-hojas":"Reconoce vegetación conocida para distinguir matorral, cobertura natural y plantas del itinerario.",
  "vida-rastro-rumbo-caravana":"Conserva la última dirección del grupo para volver sobre sus pasos durante una retirada o evacuación.",
  "vida-rastro-tinta-rastreadora":"Marca paquetes, herramientas o equipo propio para reconocerlos después de una lluvia o en un campamento confuso.",
  "vida-rastro-archivo-simbolos":"Copia señales, croquis o marcas visibles para que el grupo pueda compararlos después; copia formas, no traducciones ni efectos mágicos.",
  "vida-pulso-manos-serenas":"Ayuda a un voluntario a controlar temblores mientras un aliado realiza primeros auxilios o una tarea de precisión en el campo.",
  "vida-pulso-lectura-cansancio":"Permite priorizar quién necesita relevo, agua o atención antes de iniciar una operación prolongada.",
  "vida-pulso-compresa-templada":"Mantiene preparada una compresa confortable para una persona herida durante el traslado o la espera de un sanador.",
  "vida-pulso-venda-sujeta":"Sostiene un apósito mientras un sanador realiza una intervención de campo.",
  "vida-pulso-pulso-testigo":"Comprueba respiración o pulso para priorizar la atención durante el triaje; no revela PG ni diagnostica por sí sola.",
  "vida-pulso-guardia-camilla":"Coordina el traslado de un paciente por una ruta difícil sin agravar la lesión durante la evacuación.",
  "vida-pulso-higiene-manos":"Prepara al cuidador para atender a varios heridos sin trasladar suciedad ordinaria entre vendajes.",
  "vida-pulso-voz-rescate":"Guía la respiración de un aliado voluntario durante una crisis de angustia tras una explosión o un susto.",
  "vida-pulso-asiento-dolor":"Facilita que un voluntario tolere una intervención de campo mientras el sanador trata la lesión.",
  "vida-pulso-pausa-muscular":"Permite atender un calambre ordinario a un porteador o explorador antes de reanudar una evacuación.",
  "vida-pulso-rutina-cuidados":"Ayuda a mantener la secuencia correcta de cuidados al atender pacientes durante una operación prolongada.",
  "vida-pulso-ficha-paciente":"Registra observaciones y síntomas conocidos para entregar un relevo fiable entre sanadores.",
  "vida-quietud-sueno-amable":"Crea un entorno de descanso para un aliado herido en un refugio de campaña sin forzar el sueño ni suprimir alarmas claras.",
  "vida-quietud-fogata-paciente":"Mantiene una llama pequeña como señal o fuente de calor de campamento mientras el grupo vigila.",
  "vida-quietud-ritmo-taller":"Ayuda a ordenar una reparación de equipo entre encuentros o durante una pausa de campaña.",
  "vida-quietud-silencio-lectura":"Permite retomar rápidamente una orden, mapa o anotación cuando una planificación de equipo se interrumpe.",
  "vida-quietud-mesa-serena":"Facilita una conversación breve con voluntarios después de una tregua, rendición o rescate; no obliga a hablar ni detecta mentiras.",
  "vida-quietud-vigilia-compartida":"Coordina a dos centinelas para mejorar la observación de un campamento o perímetro durante una guardia.",
  "vida-quietud-respirar-polvo":"Prepara una mascarilla real para cruzar escombros o polvo ordinario tras un derrumbe; no protege de gases ni venenos.",
  "vida-quietud-memoria-receta":"Organiza una comida de campo conocida en un viaje o asedio prolongado; requiere ingredientes y herramientas.",
  "vida-quietud-pausa-del-acuerdo":"Aclara los términos de una tregua o rendición antes de que el grupo decida continuar el conflicto.",
  "vida-quietud-ritmo-remo":"Coordina una tripulación para evacuar heridos, cruzar una corriente o traer refuerzos.",
  "vida-quietud-despedida-sosiego":"Ofrece un rito breve para honrar a quien cayó después de una batalla; no habla con muertos ni borra consecuencias.",
  "vida-quietud-taza-paciente":"Mantiene una bebida cómoda para un sanador o herido durante una espera larga en un refugio.",
  "vida-vasija-saludo-huesped":"Consulta la disposición de la entidad vinculada antes de entrar a una zona peligrosa o coordinar un plan compartido.",
  "vida-vasija-olfato-hogar":"Ayuda a reconocer el olor de un campamento conocido después de una retirada o un traslado.",
  "vida-vasija-manto-intemperie":"Mantiene cómodo al huésped mientras hace guardia o acompaña una evacuación bajo clima ordinario.",
  "vida-vasija-voz-visitante":"Proporciona una señal vocal reconocible para aliados cuando se necesita confirmar la identidad del huésped o del grupo.",
  "vida-vasija-paso-compasado":"Ayuda a cruzar una pasarela estable, puente estrecho o cubierta inclinada en un campo de batalla.",
  "vida-vasija-memoria-vinculo":"Recupera un recuerdo compartido por el personaje y su entidad para orientar una decisión o reconocer un lugar.",
  "vida-vasija-cancion-refugio":"Sirve como señal audible de reunión para aliados que conocen la melodía y buscan un punto de refugio.",
  "vida-vasija-garra-taller":"Sujeta una pieza pequeña mientras el personaje repara una correa, cierre o mecanismo ordinario durante una pausa.",
  "vida-velo-cartel-luminoso":"Proyecta una flecha o rótulo falso para confundir una aproximación o dirigir aliados que conozcan el código.",
  "vida-velo-ensayo-escena":"Explica a los aliados una maniobra o escena de negociación con figuras esquemáticas antes de ejecutarla.",
  "vida-velo-vestuario-borrador":"Permite planificar un uniforme o disfraz de infiltración sin modificar la ropa real ni ofrecer protección.",
  "vida-velo-cuento-lampara":"Sirve como señal visual o pequeño señuelo reconocible durante una búsqueda; no concede distracción mecánica en combate.",
  "vida-mirada-lectura-costura":"Revisa costuras de una prenda o correa de equipo antes de que falle durante una marcha o reparación.",
  "vida-mirada-margen-escriba":"Añade líneas guía a un mapa u orden para marcar posiciones, rutas o distancias relativas.",
  "vida-mirada-luz-lector":"Permite leer una nota o un mapa cercano bajo luz tenue cuando el grupo necesita mantener una luz baja.",
  "vida-mirada-escala-pintor":"Prepara un croquis proporcional de una estructura u obstáculo visible para planear por dónde pasar.",
  "vida-pacto-recado-del-patio":"Envía una nota con una orden breve a un aliado visible para coordinar movimiento, retirada o señal.",
  "vida-pacto-guardia-del-huerto":"Convierte una criatura de pacto presente en centinela de un perímetro y avisa de animales ordinarios.",
  "vida-pacto-taller-companero":"Ayuda a reparar una pieza de equipo o preparar una herramienta cuando el grupo hace una pausa.",
  "vida-pacto-ronda-del-campamento":"Hace que un pacto presente recorra una ruta visible y reporte lo que perciben sus sentidos normales.",
  "vida-hilo-costura-remiendo":"Repara una rotura de uniforme, bolsa, tienda o correa de equipo antes de salir o durante una parada segura.",
  "vida-hilo-nudo-porteador":"Asegura una cuerda para izar o bajar suministros o crear una línea de apoyo en una evacuación.",
  "vida-hilo-tendedero-sutil":"Tiende una línea de campamento que puede llevar una campanilla ordinaria como aviso físico si alguien la toca.",
  "vida-hilo-dedo-campanero":"Toca una campana ligera a distancia para dar una señal acordada de avance, retirada o alarma.",
  "vida-cuerpo-palma-estibador":"Ayuda a mover junto a otros una carga pesada durante la colocación de suministros o evacuación.",
  "vida-cuerpo-paso-danzante":"Coordina el cuerpo y mantiene el ritmo al cruzar una superficie estable o ejecutar una señal coreografiada.",
  "vida-sello-sello-despensa":"Comprueba si se abrió un depósito propio de comida, vendas o suministros antes o después de una incursión.",
  "vida-sello-etiqueta-almacen":"Identifica botiquines, bultos o suministros propios para evitar confusiones durante una evacuación."
});

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const IDS_DOBLE_USO = Object.freeze(Object.keys(USOS_TACTICOS));

export function aplicarDobleUso(datos) {
  for (const t of datos?.tecnicas ?? []) {
    const uso=USOS_TACTICOS[t.id];
    if(!uso || !t.item?.system?.description)continue;
    const nota='[APLICACIÓN TÁCTICA]';
    const html=t.item.system.description.value??'';
    if(!html.includes(nota))t.item.system.description.value=html+`<p><b>${nota}</b> ${esc(uso)} La aplicación conserva la activación, coste, alcance y límites ya escritos; no añade daño, CA, movimiento, acciones ni ventajas que la ficha no conceda.</p>`;
    if(!String(t.texto??'').includes(nota))t.texto=`${t.texto??''} ${nota} ${uso} Conserva exactamente el coste y los límites de la técnica.`;
  }
  return datos;
}
