// Lista de ejercicios. Para agregar uno, copia una línea de EJERCICIOS.

export const EQUIPO = {
  calle: 'Calle o parque para caminar',
  silla: 'Silla firme',
  mancuernas: 'Mancuernas (o botellas llenas)',
  bandas: 'Bandas elásticas',
  barra: 'Barra para colgarse',
  lazo: 'Lazo para saltar',
  escaleras: 'Escaleras',
  bici: 'Bicicleta (normal o estática)',
  maquina: 'Caminadora o elíptica',
  piscina: 'Piscina',
  gimnasio: 'Gimnasio con máquinas',
}

export const CUIDADOS = { rodilla: 'Rodillas', espalda: 'Espalda', hombro: 'Hombros' }

export const PATRONES = {
  pierna: 'Piernas',
  cadera: 'Glúteos',
  empuje: 'Pecho y brazos',
  tiron: 'Espalda',
  centro: 'Abdomen',
}

// [clave, nombre, zona, equipo ('' = ninguno), nivel desde el que aparece, molesta a, 'r' repeticiones o 's' segundos, cómo se hace]
export const EJERCICIOS = [
  ['sentsilla', 'Sentarse y pararse de la silla', 'pierna', 'silla', 1, 'rodilla', 'r', 'Baja despacio hasta tocar la silla y sube empujando con los talones, sin usar las manos.'],
  ['sentadilla', 'Sentadilla', 'pierna', '', 1, 'rodilla', 'r', 'Pies al ancho de los hombros. Baja como si fueras a sentarte, con el pecho arriba, y sube.'],
  ['zancada', 'Zancada hacia atrás', 'pierna', '', 2, 'rodilla', 'r', 'Da un paso atrás y baja la rodilla cerca del piso. Vuelve y cambia de pierna. Las repeticiones son por pierna.'],
  ['copa', 'Sentadilla con mancuerna al pecho', 'pierna', 'mancuernas', 1, 'rodilla', 'r', 'Sostén el peso junto al pecho y haz la sentadilla con la espalda recta.'],
  ['subidas', 'Subir y bajar un escalón', 'pierna', 'escaleras', 1, 'rodilla', 'r', 'Sube con un pie completo en el escalón y baja con control. Las repeticiones son por pierna.'],
  ['prensa', 'Prensa de piernas', 'pierna', 'gimnasio', 1, 'rodilla', 'r', 'Empuja la plataforma sin bloquear las rodillas y regresa despacio.'],
  ['bulgara', 'Sentadilla con un pie en la silla', 'pierna', 'silla', 3, 'rodilla', 'r', 'Apoya el empeine de atrás en la silla y baja con la pierna de adelante. Las repeticiones son por pierna.'],
  ['piernarecta', 'Elevación de pierna recta', 'pierna', '', 1, '', 'r', 'Boca arriba, una rodilla doblada. Sube la otra pierna estirada hasta la altura de la rodilla. Repite por pierna.'],
  ['talones', 'Elevación de talones', 'pierna', '', 1, '', 'r', 'De pie junto a la pared, sube en puntas, aguanta un segundo y baja despacio.'],
  ['bandalateral', 'Pasos laterales con banda', 'pierna', 'bandas', 1, '', 'r', 'Banda sobre las rodillas, piernas un poco flexionadas. Da pasos a un lado y luego al otro.'],

  ['puente', 'Puente de glúteo', 'cadera', '', 1, '', 'r', 'Boca arriba, rodillas dobladas. Sube la cadera apretando los glúteos y baja despacio.'],
  ['puente1', 'Puente a una pierna', 'cadera', '', 2, '', 'r', 'Igual que el puente, con una pierna estirada. Las repeticiones son por pierna.'],
  ['almeja', 'Almeja de lado', 'cadera', '', 1, '', 'r', 'De lado con las rodillas dobladas, abre la de arriba sin mover la cadera. Repite por lado.'],
  ['almejabanda', 'Almeja con banda', 'cadera', 'bandas', 1, '', 'r', 'De lado con la banda sobre las rodillas, abre la de arriba sin mover la cadera. Repite por lado.'],
  ['rumano', 'Peso muerto con mancuernas', 'cadera', 'mancuernas', 1, 'espalda', 'r', 'Lleva la cadera atrás con la espalda recta, baja el peso hasta media pierna y sube apretando glúteos.'],
  ['patada', 'Patada de glúteo', 'cadera', '', 1, 'rodilla', 'r', 'En cuatro apoyos, sube una pierna doblada hacia el techo sin arquear la espalda. Repite por pierna.'],
  ['femoral', 'Máquina de femoral', 'cadera', 'gimnasio', 1, '', 'r', 'Dobla las rodillas contra la resistencia y regresa despacio.'],

  ['pared', 'Flexiones en la pared', 'empuje', '', 1, '', 'r', 'Manos en la pared a la altura del pecho. Acerca el cuerpo recto y empuja.'],
  ['flexrodillas', 'Flexiones con rodillas apoyadas', 'empuje', '', 2, 'hombro,rodilla', 'r', 'Baja el pecho con el cuerpo recto de rodillas a cabeza y empuja.'],
  ['flexsilla', 'Flexiones inclinadas en silla', 'empuje', 'silla', 1, 'hombro', 'r', 'Pega la silla a la pared, apoya las manos en el asiento y baja el pecho.'],
  ['flexion', 'Flexiones de pecho', 'empuje', '', 3, 'hombro', 'r', 'Cuerpo recto de pies a cabeza. Baja el pecho cerca del piso y empuja.'],
  ['presspiso', 'Empuje de pecho en el piso', 'empuje', 'mancuernas', 1, '', 'r', 'Boca arriba, codos a 45 grados. Empuja los pesos hacia el techo y baja despacio.'],
  ['presshombro', 'Empuje de hombros', 'empuje', 'mancuernas', 1, 'hombro,espalda', 'r', 'Lleva los pesos de los hombros hacia arriba con el abdomen apretado.'],
  ['curl', 'Bíceps con mancuernas', 'empuje', 'mancuernas', 1, '', 'r', 'Codos pegados al cuerpo. Sube los pesos sin balancearte y baja lento.'],
  ['pressbanda', 'Empuje de pecho con banda', 'empuje', 'bandas', 1, '', 'r', 'Pasa la banda por detrás de la espalda y empuja al frente.'],
  ['pressmaquina', 'Máquina de pecho', 'empuje', 'gimnasio', 1, 'hombro', 'r', 'Empuja al frente sin bloquear los codos y regresa despacio.'],

  ['omoplatos', 'Ángeles en la pared', 'tiron', '', 1, 'hombro', 'r', 'Espalda contra la pared, brazos en forma de U. Súbelos y bájalos sin despegarlos.'],
  ['apreton', 'Juntar omóplatos de pie', 'tiron', '', 1, '', 'r', 'Brazos doblados a los lados. Lleva los codos atrás, junta los omóplatos 3 segundos y suelta.'],
  ['nadador', 'Nadador boca abajo', 'tiron', '', 2, 'espalda,hombro', 'r', 'Boca abajo, levanta un brazo y la pierna contraria. Alterna sin levantar la cabeza.'],
  ['remomanc', 'Remo con mancuerna', 'tiron', 'mancuernas', 1, 'espalda', 'r', 'Apoya una mano en algo firme, espalda recta. Lleva el codo hacia la cadera. Repite por brazo.'],
  ['remobanda', 'Remo con banda sentado', 'tiron', 'bandas', 1, '', 'r', 'Sentado con la banda en los pies, lleva los codos atrás con la espalda recta.'],
  ['jalon', 'Jalón al pecho en máquina', 'tiron', 'gimnasio', 1, 'hombro', 'r', 'Lleva la barra al pecho juntando los omóplatos y regresa despacio.'],
  ['colgarse', 'Colgarse de la barra', 'tiron', 'barra', 1, 'hombro', 's', 'Cuélgate con los hombros activos, sin balancearte.'],
  ['negativas', 'Bajadas lentas en la barra', 'tiron', 'barra', 3, 'hombro', 'r', 'Sube con ayuda de una silla y baja en 4 segundos. Haz la mitad de las repeticiones.'],

  ['planchapared', 'Plancha en la pared', 'centro', '', 1, '', 's', 'Antebrazos en la pared, un paso atrás, cuerpo recto y abdomen apretado.'],
  ['bicho', 'Bicho muerto', 'centro', '', 1, '', 'r', 'Boca arriba, brazos arriba y rodillas a 90 grados. Baja un brazo y la pierna contraria sin despegar la espalda.'],
  ['perro', 'Perro de caza', 'centro', '', 1, 'rodilla', 'r', 'En cuatro apoyos, estira un brazo y la pierna contraria. Aguanta 2 segundos y alterna.'],
  ['plancha', 'Plancha', 'centro', '', 2, 'hombro,espalda', 's', 'Antebrazos y puntas de los pies. Cuerpo recto, sin hundir la cadera.'],
  ['planchalado', 'Plancha de lado', 'centro', '', 3, 'hombro', 's', 'Apoya un antebrazo y sube la cadera. Repite del otro lado.'],
  ['taloneo', 'Toques de talón', 'centro', '', 1, '', 'r', 'Boca arriba con las rodillas arriba, toca el piso con un talón y luego con el otro.'],
].map(([id, n, zona, equipo, nivel, evita, tipo, como]) => ({ id, n, zona, equipo, nivel, evita: evita ? evita.split(',') : [], tipo, como }))

// Cardio: [clave, nombre, equipo, molesta a, parte suave, parte fuerte]
export const CARDIO = [
  ['caminar', 'Caminata', 'calle', '', 'paso cómodo', 'paso rápido, como si fueras tarde'],
  ['bici', 'Bicicleta', 'bici', '', 'pedaleo suave', 'pedaleo fuerte'],
  ['maquina', 'Caminadora o elíptica', 'maquina', '', 'ritmo cómodo', 'ritmo rápido o con inclinación'],
  ['nadar', 'Nadar', 'piscina', 'hombro', 'nado tranquilo', 'nado rápido'],
  ['agua', 'Caminar en el agua', 'piscina', '', 'paso cómodo', 'paso rápido moviendo los brazos'],
  ['escaleras', 'Subir escaleras', 'escaleras', 'rodilla', 'bajar o caminar en plano', 'subir a buen ritmo'],
  ['lazo', 'Saltar lazo', 'lazo', 'rodilla,espalda', 'marchar en el puesto', 'saltar'],
  ['baile', 'Baile en casa', '', '', 'pasos suaves', 'una canción movida'],
  ['marcha', 'Marcha en el puesto', '', '', 'marcha suave', 'rodillas arriba y brazos fuertes'],
].map(([id, n, equipo, evita, suave, fuerte]) => ({ id, n, equipo, evita: evita ? evita.split(',') : [], suave, fuerte }))

// Nombres de las zonas dibujadas en cuerpo.js.
export const MUSCULOS = {
  chest: 'pecho', deltoids: 'hombros', biceps: 'bíceps', triceps: 'tríceps', forearm: 'antebrazos', trapezius: 'trapecio',
  'upper-back': 'espalda', 'lower-back': 'espalda baja', abs: 'abdomen', obliques: 'costados del abdomen', gluteal: 'glúteos',
  quadriceps: 'muslos (adelante)', hamstring: 'muslos (atrás)', adductors: 'parte interna del muslo', calves: 'pantorrillas',
}

// Qué trabaja cada ejercicio: 'músculos principales | músculos que ayudan'.
const pierna = 'quadriceps gluteal | hamstring adductors calves'
const pecho = 'chest triceps | deltoids abs'
const remo = 'upper-back trapezius | biceps deltoids'
export const TRABAJA = {
  sentsilla: pierna, sentadilla: pierna, zancada: pierna, copa: 'quadriceps gluteal | hamstring adductors abs', subidas: pierna,
  prensa: 'quadriceps gluteal | hamstring adductors', bulgara: pierna, piernarecta: 'quadriceps | abs', talones: 'calves |', bandalateral: 'gluteal | quadriceps',
  puente: 'gluteal | hamstring lower-back', puente1: 'gluteal hamstring | lower-back abs', almeja: 'gluteal |', almejabanda: 'gluteal |',
  rumano: 'hamstring gluteal | lower-back upper-back forearm', patada: 'gluteal | hamstring lower-back', femoral: 'hamstring | calves',
  pared: pecho, flexrodillas: pecho, flexsilla: pecho, flexion: pecho, presspiso: 'chest triceps | deltoids', presshombro: 'deltoids | triceps trapezius abs',
  curl: 'biceps | forearm', pressbanda: pecho, pressmaquina: 'chest triceps | deltoids',
  omoplatos: 'trapezius upper-back | deltoids', apreton: 'upper-back trapezius | deltoids', nadador: 'lower-back upper-back | gluteal deltoids',
  remomanc: remo, remobanda: remo, jalon: 'upper-back | biceps trapezius forearm', colgarse: 'forearm upper-back | deltoids abs', negativas: 'upper-back biceps | forearm trapezius',
  planchapared: 'abs | obliques deltoids', bicho: 'abs | obliques', perro: 'lower-back abs | gluteal deltoids', plancha: 'abs obliques | deltoids lower-back',
  planchalado: 'obliques | abs deltoids gluteal', taloneo: 'abs | obliques',
  caminar: 'quadriceps calves | hamstring gluteal', bici: 'quadriceps | gluteal hamstring calves', maquina: 'quadriceps gluteal | hamstring calves',
  nadar: 'upper-back deltoids | chest triceps abs quadriceps', agua: 'quadriceps gluteal | calves hamstring abs', escaleras: 'quadriceps gluteal | calves hamstring',
  lazo: 'calves | quadriceps deltoids forearm', baile: 'quadriceps calves | gluteal abs', marcha: 'quadriceps | calves abs gluteal',
}
// Para "Agregar otro ejercicio": [nombre, esfuerzo suave, normal y fuerte (MET, aproximados), otras palabras para encontrarlo]
export const ACTIVIDADES = [
  ['Caminar', 2.8, 3.5, 4.8, 'caminata paseo'], ['Caminadora eléctrica', 2.8, 3.8, 5.3, 'trotadora banda cinta caminar maquina'], ['Trotar o correr', 6, 8.3, 10.5, 'running carrera trote'],
  ['Nadar', 4.5, 6, 9, 'natacion piscina'], ['Aeróbicos en el agua', 3.5, 5.3, 7, 'acuaticos hidro piscina'], ['Bicicleta', 4, 6.8, 10, 'cicla ciclismo montar'], ['Bicicleta estática', 4, 6.8, 8.8, 'cicla spinning maquina'], ['Spinning', 6, 8.5, 10, 'clase cicla'],
  ['Elíptica', 4, 5, 7, 'maquina'], ['Escaladora', 4, 6.5, 9, 'maquina escaleras'], ['Máquina de remo', 3.5, 5, 8.5, 'remar'], ['Subir escaleras', 4, 6, 8.8, 'gradas'],
  ['Bailar', 3.5, 5, 7, 'baile rumba zumba salsa'], ['Aeróbicos', 5, 6.5, 7.5, 'step clase'], ['Pesas o gimnasio', 3.5, 5, 6, 'fuerza maquinas gym'], ['Ejercicio en casa', 3, 4.5, 7, 'video rutina hiit funcional crossfit'], ['Saltar lazo', 8, 10, 12, 'cuerda'],
  ['Yoga', 2.3, 3, 4, 'estiramiento'], ['Pilates', 2.5, 3, 4, ''], ['Senderismo', 4.5, 6, 7.8, 'montaña caminata ecologica'], ['Patinar', 5, 7, 9.5, 'patines patinaje'],
  ['Fútbol', 5, 7, 9, 'micro banquitas partido'], ['Baloncesto', 4.5, 6.5, 8, 'basquet'], ['Voleibol', 3, 4, 6, 'voley'], ['Tenis o pádel', 4.5, 6, 8, 'padel raqueta'], ['Boxeo o artes marciales', 5, 7.5, 10, 'karate taekwondo'],
  ['Oficio de la casa', 2.5, 3.3, 4, 'aseo limpiar barrer trapear jardin'],
].map(([n, suave, normal, fuerte, alias]) => ({ n, met: { suave, normal, fuerte }, alias }))
export const OTRA_ACTIVIDAD = { suave: 3, normal: 4.5, fuerte: 7 }

// Los videos se buscan en YouTube por nombre. Aquí van los que se encuentran mejor con otras palabras.
const VIDEO = {
  sentsilla: 'sentadilla con silla sentarse y pararse', copa: 'sentadilla goblet con mancuerna', subidas: 'step up escalón', bulgara: 'sentadilla búlgara', piernarecta: 'elevación de pierna recta acostado cuádriceps',
  bandalateral: 'caminata lateral con banda elástica glúteo', almeja: 'clamshell almeja glúteo', almejabanda: 'clamshell con banda almeja glúteo', rumano: 'peso muerto rumano con mancuernas', patada: 'patada de glúteo en cuadrupedia', femoral: 'curl femoral en máquina',
  pared: 'flexiones de pared', flexsilla: 'flexiones inclinadas en silla', presspiso: 'press de pecho en el suelo con mancuernas', presshombro: 'press de hombros con mancuernas', pressbanda: 'press de pecho con banda elástica', pressmaquina: 'press de pecho en máquina',
  omoplatos: 'ángeles en la pared wall slides', apreton: 'retracción escapular de pie', nadador: 'ejercicio nadador superman boca abajo', remobanda: 'remo sentado con banda elástica', colgarse: 'dead hang colgarse en barra', negativas: 'dominadas negativas',
  planchapared: 'plancha en la pared', bicho: 'dead bug abdomen', perro: 'bird dog', planchalado: 'plancha lateral', taloneo: 'toques de talón dead bug principiantes',
  caminar: 'técnica de caminata rápida', bici: 'bicicleta intervalos principiantes', maquina: 'elíptica intervalos principiantes', nadar: 'natación principiantes', agua: 'caminar en el agua piscina ejercicios', escaleras: 'subir escaleras cardio', lazo: 'saltar lazo principiantes', baile: 'rumba en casa principiantes', marcha: 'marcha en el puesto cardio en casa',
}
export const videosDe = (x) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${VIDEO[x.id] || x.n} ejercicio cómo hacerlo`)}`

export const musculosDe = (id) => TRABAJA[id].split('|').map((t) => t.trim().split(' ').filter(Boolean))
