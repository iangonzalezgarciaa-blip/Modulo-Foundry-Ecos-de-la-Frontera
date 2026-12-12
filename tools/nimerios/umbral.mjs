/**
 * 3.92.61 · Tácticas originales de Umbral.
 * La rama no es un cañón: abre ángulos, prepara salidas, reposiciona y limita rutas.
 * Los efectos de desplazamiento se resuelven en mesa; las tiradas/estados compatibles usan actividades de D&D 5e.
 */
export const tecnicasUmbral = [
  {
    id: 'umbral-aguja-pliegue', nombre: 'Aguja del pliegue', rama: 'umbral', g: 1, t: 'A',
    tipo: 'attack', alcance: 9, dano: 'force', dados: [1, 6], escalado: 1,
    texto: 'Abres una rendija visible a un lado del objetivo y disparas por ella una aguja compacta de fuerza. Haz un ataque a distancia contra una criatura que veas a 9 m o menos. Si impactas, recibe 1d6 de daño de fuerza. El daño aumenta en 1d6 por cada grado adicional usado.',
    limite: 'La rendija debe abrirse en un punto visible y despejado. No atraviesa cobertura total, muros ni barreras que bloqueen el espacio. La aguja cruza el espacio entre la salida y el blanco: puede usarse como contratécnica y puede ser interceptada en un choque.',
    manual: 'Foundry resuelve el ataque y el daño. El DM confirma que la salida del portal y el trayecto sean visibles y estén despejados.'
  },
  {
    id: 'umbral-ancla-salida', nombre: 'Ancla de salida', rama: 'umbral', g: 2, t: 'AA',
    tipo: 'utility', alcance: 0, duracion: 60,
    texto: 'Como acción adicional, marcas un espacio desocupado que veas a 9 m o menos. Durante 1 minuto reconoces ese punto como una salida preparada. Una vez antes de que termine la técnica, puedes gastar 3 m de tu movimiento para cruzar hasta ese espacio, siempre que siga libre y dentro de 9 m.',
    limite: 'Solo puedes mantener una Ancla de salida. No transporta a otras criaturas u objetos, no atraviesa barreras que bloqueen el espacio y no permite aparecer dentro de una criatura, objeto o zona que no puedas ocupar.',
    manual: 'Al crearla, el jugador señala un espacio desocupado y el DM registra el punto durante 1 minuto; no se mueve el token al marcar. Al consumirla, el DM valida que siga libre y dentro de 9 m, descuenta 3 m de movimiento y mueve el token sin provocar ataques de oportunidad.',
    manual: 'El jugador señala el espacio y el DM registra la marca y su duración. Al consumirla, mueve el token al espacio libre; el desplazamiento no provoca ataques de oportunidad.'
  },
  {
    id: 'umbral-pua-entre-pliegues', nombre: 'Púa entre pliegues', rama: 'umbral', g: 3, t: 'A',
    tipo: 'attack', alcance: 18, dano: 'force', dados: [2, 4], escalado: 1,
    texto: 'Abres dos rendijas alineadas y lanzas una púa de fuerza por la primera para que salga por la segunda. Haz un ataque a distancia contra una criatura que veas a 18 m o menos. Si impactas, recibe 2d4 de daño de fuerza. El daño aumenta en 1d4 por cada grado adicional usado.',
    limite: 'Necesitas línea de visión hasta el punto de salida y un trayecto final despejado. No permite atacar desde un espacio que no puedas ver ni sortear cobertura total. Es un proyectil visible: puede iniciar un choque y puede ser interceptado.',
    manual: 'Foundry resuelve el ataque y el daño. El DM comprueba la línea de visión y que ambos extremos del pliegue puedan existir.'
  },
  {
    id: 'umbral-intercambio-esquina', nombre: 'Intercambio de esquina', rama: 'umbral', g: 3, t: 'AA',
    tipo: 'utility', alcance: 6, blancos: 1,
    texto: 'Como acción adicional, intercambias tu posición con la de una criatura voluntaria que puedas ver a 6 m o menos. Ambos espacios de llegada deben estar libres y ser físicamente válidos. El intercambio no provoca ataques de oportunidad.',
    limite: 'La otra criatura debe aceptar y no puede estar Incapacitada. No atraviesa barreras que bloqueen el espacio ni permite ocupar el espacio de otra criatura. No concede ataques, movimiento adicional ni ventaja por sí solo.',
    manual: 'El jugador elige al aliado como objetivo; ambos confirman. El DM valida los dos espacios y mueve los tokens. No se resuelve como un ataque ni participa en choques.'
  },
  {
    id: 'umbral-traba-horizonte', nombre: 'Traba del horizonte', rama: 'umbral', g: 4, t: 'A',
    tipo: 'control', salv: 'dex', alcance: 9, estados: ['restrained'], duracion: 6, conc: false,
    noPuedeContratar: true,
    texto: 'Abres pequeñas puertas alrededor de las extremidades de una criatura Grande o menor que veas a 9 m o menos. El objetivo realiza una salvación de Destreza contra tu CD de Verbe. Si falla, queda Apresado hasta el final de su próximo turno; puede repetir la salvación al final de su turno para terminar el efecto antes.',
    limite: 'No causa daño ni desplaza al objetivo. No afecta a criaturas Enormes o mayores, sin extremidades adecuadas o inmunes a Apresado. La traba es una alteración localizada del espacio: puede ser interrumpida como amenaza entrante, pero no se usa como proyectil para contratécnicas.',
    manual: 'Foundry resuelve la salvación inicial y aplica Apresado al fallar. El DM comprueba que el blanco sea Grande o menor y pide una salvación de Destreza al final de su turno; un éxito termina el efecto antes de tiempo.'
  },
  {
    id: 'umbral-retorno-anclado', nombre: 'Retorno al ancla', rama: 'umbral', g: 4, t: 'R',
    tipo: 'utility', alcance: 0, previa: 'umbral-ancla-salida',
    disparador: 'Cuando un ataque que ves te impacta, después de conocer la tirada y antes de aplicar el daño',
    texto: 'Cuando un ataque que ves te impacta, después de conocer la tirada y antes de aplicar el daño, consumes tu Ancla de salida activa y reapareces en su espacio si está libre y a 9 m o menos. El ataque se vuelve a resolver con desventaja; si desde la nueva posición ya no puede alcanzarte o verte, el DM puede declarar que falla. Consume tu reacción Verbe.',
    limite: 'Requiere una Ancla de salida activa y un espacio de llegada libre. No atraviesa sellos o barreras espaciales, no evita efectos que ya te hayan alcanzado y no permite conservar la marca después de usarla.',
    manual: 'El jugador declara la reacción y el DM valida que haya un Ancla activa, libre y a 9 m o menos. Mueve el token al punto, consume la marca y vuelve a resolver el ataque con desventaja. La técnica no anula automáticamente ataques que aún puedan alcanzar al personaje.'
    manual: 'La reacción aparece en la ventana defensiva. El DM valida el ancla, mueve el token y hace repetir el ataque con desventaja; el jugador consume la marca.'
  }
];
