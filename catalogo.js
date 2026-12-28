// Ejercicios de serie y rutinas de partida.
// tipo: barra (peso total con barra) · mancuerna (kg de UNA mancuerna) · discos (máquina de discos, kg POR LADO) · maquina · corporal (kg = lastre)
// inc: lo mínimo que se puede subir de una vez.
// placas: máquina de pasador con placas de 4,5 kg y pesa suelta de 2,3. Los kilos salen redondeados, como en la etiqueta: 36, 38, 41, 43, 45...
const e = (id, nombre, grupo, tipo, inc, barra) => ({ id, nombre, grupo, tipo, inc, ...(barra ? { barra } : {}) });
const pl = (id, nombre, grupo) => ({ ...e(id, nombre, grupo, 'maquina', 2.25), placas: true });

export const GRUPOS = ['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Pierna', 'Glúteo', 'Gemelo', 'Abdomen'];

export const EJERCICIOS = [
  e('press-banca', 'Press banca', 'Pecho', 'barra', 2.5, 20),
  e('press-inclinado-barra', 'Press inclinado con barra', 'Pecho', 'barra', 2.5, 20),
  e('press-banca-manc', 'Press banca con mancuernas', 'Pecho', 'mancuerna', 2.5),
  e('press-inclinado-manc', 'Press inclinado con mancuernas', 'Pecho', 'mancuerna', 2.5),
  e('press-pecho-discos', 'Press de pecho con discos', 'Pecho', 'discos', 2.5),
  pl('press-pecho-maq', 'Press de pecho en máquina', 'Pecho'),
  e('press-inclinado-discos', 'Press inclinado con discos', 'Pecho', 'discos', 2.5),
  pl('aperturas', 'Aperturas en máquina', 'Pecho'),
  pl('cruce-poleas', 'Cruce de poleas', 'Pecho'),
  e('fondos', 'Fondos en paralelas', 'Pecho', 'corporal', 2.5),
  e('flexiones', 'Flexiones', 'Pecho', 'corporal', 5),

  e('dominadas', 'Dominadas', 'Espalda', 'corporal', 2.5),
  e('dominadas-neg', 'Dominadas negativas', 'Espalda', 'corporal', 2.5),
  pl('jalon', 'Jalón en polea', 'Espalda'),
  e('jalon-discos', 'Jalón de brazos independientes', 'Espalda', 'discos', 2.5),
  e('jalon-uni', 'Jalón a una mano', 'Espalda', 'discos', 2.5),
  pl('pullover-polea', 'Pullover en polea', 'Espalda'),
  e('remo-barra', 'Remo con barra', 'Espalda', 'barra', 2.5, 20),
  e('remo-manc', 'Remo con mancuerna', 'Espalda', 'mancuerna', 2.5),
  pl('remo-polea', 'Remo en polea baja', 'Espalda'),
  e('remo-discos', 'Remo con discos', 'Espalda', 'discos', 2.5),
  pl('remo-maq', 'Remo en máquina', 'Espalda'),
  e('peso-muerto', 'Peso muerto', 'Espalda', 'barra', 5, 20),

  e('press-militar', 'Press militar con barra', 'Hombro', 'barra', 2.5, 20),
  e('press-hombro-manc', 'Press de hombro con mancuernas', 'Hombro', 'mancuerna', 2.5),
  pl('press-hombro-maq', 'Press de hombro en máquina', 'Hombro'),
  e('laterales', 'Elevaciones laterales', 'Hombro', 'mancuerna', 1),
  pl('face-pull', 'Face pull', 'Hombro'),
  e('pajaros', 'Pájaros (hombro posterior)', 'Hombro', 'mancuerna', 1),

  e('curl-barra', 'Curl con barra Z', 'Bíceps', 'barra', 2.5, 10),
  e('predicador', 'Curl predicador', 'Bíceps', 'discos', 1.25),
  e('curl-manc', 'Curl con mancuernas', 'Bíceps', 'mancuerna', 2.5),
  e('curl-inclinado', 'Curl alterno en banco inclinado', 'Bíceps', 'mancuerna', 2.5),
  e('curl-martillo', 'Curl martillo', 'Bíceps', 'mancuerna', 2.5),
  pl('martillo-polea', 'Curl martillo en polea', 'Bíceps'),
  pl('curl-maq', 'Curl en máquina', 'Bíceps'),
  pl('curl-polea', 'Curl en polea', 'Bíceps'),

  pl('triceps-maq', 'Tríceps en máquina', 'Tríceps'),
  pl('triceps-polea', 'Tríceps en polea', 'Tríceps'),
  pl('triceps-cuerda', 'Tríceps en polea con cuerda', 'Tríceps'),
  pl('triceps-cabeza', 'Tríceps en polea sobre la cabeza', 'Tríceps'),
  e('press-frances', 'Press francés con barra Z', 'Tríceps', 'barra', 2.5, 10),

  e('sentadilla', 'Sentadilla', 'Pierna', 'barra', 5, 20),
  e('multipower', 'Sentadilla en multipower', 'Pierna', 'discos', 2.5),
  e('hack', 'Sentadilla hack', 'Pierna', 'maquina', 5),
  e('prensa', 'Prensa de piernas', 'Pierna', 'maquina', 5),
  pl('extension', 'Extensión de cuádriceps', 'Pierna'),
  pl('curl-femoral', 'Curl femoral tumbado', 'Pierna'),
  pl('femoral-sentado', 'Curl femoral sentado', 'Pierna'),
  e('pm-rumano', 'Peso muerto rumano', 'Pierna', 'barra', 5, 20),
  e('pm-rumano-manc', 'Peso muerto rumano con mancuernas', 'Pierna', 'mancuerna', 2.5),
  pl('aductores', 'Aductores en máquina', 'Pierna'),
  e('zancadas', 'Zancadas con mancuernas', 'Pierna', 'mancuerna', 2),
  e('bulgara', 'Sentadilla búlgara', 'Pierna', 'mancuerna', 2),

  e('hip-thrust', 'Hip thrust', 'Glúteo', 'barra', 5, 20),
  e('abductores', 'Abductores en máquina', 'Glúteo', 'maquina', 5),
  pl('gemelo-maq', 'Gemelo en máquina', 'Gemelo'),
  e('gemelo-pie', 'Gemelo de pie', 'Gemelo', 'maquina', 5),
  e('gemelo-sentado', 'Gemelo sentado', 'Gemelo', 'maquina', 5),
  e('crunch-polea', 'Crunch en polea', 'Abdomen', 'maquina', 2.5),
  e('elev-piernas', 'Elevaciones de piernas', 'Abdomen', 'corporal', 2.5),
];

// Explicación corta de los que no son evidentes. Sale en el entreno.
export const COMO = {
  'jalon-uni': 'Tira con un solo brazo y lleva el codo hacia la cadera, no hacia atrás. Arriba deja que el dorsal se estire. Las mismas repeticiones con cada brazo.',
  'pullover-polea': 'Polea arriba del todo, con cuerda. Da un paso o dos atrás e inclina el tronco. Codos un poco doblados y quietos. Baja las manos en arco hasta los muslos, pensando en llevar los codos a la cadera, y sube despacio hasta notar el estiramiento. Si se doblan los codos, trabaja el tríceps: quita peso.',
  'dominadas-neg': 'Súbete a la barra con un cajón o un salto y baja lo más despacio que puedas, 3 a 5 segundos. Cada bajada es una repetición. Es el camino a la primera dominada.',
  'triceps-cabeza': 'De espaldas a la polea, inclinado hacia delante y con la cuerda por encima de la cabeza. Codos quietos: solo se estiran los brazos. Nota el estiramiento detrás del brazo antes de empujar.',
  'press-frances': 'Tumbado, brazos al techo y un poco inclinados hacia atrás. Dobla solo los codos y lleva la barra detrás de la cabeza, no a la frente. Estira. Si molestan los codos, haz el de polea sobre la cabeza.',
  'curl-inclinado': 'Respaldo inclinado y espalda pegada. El brazo cuelga por detrás del cuerpo: ahí está la gracia. Sube sin adelantar el codo.',
  'pm-rumano-manc': 'Mancuernas pegadas a los muslos y rodillas un poco dobladas. Lleva el culo hacia atrás con la espalda recta hasta notar el estiramiento detrás del muslo, y vuelve. No es agacharse. Empieza ligero.',
  laterales: 'Codos un poco doblados. Sube hasta la altura del hombro, sin impulso, y baja despacio. Mejor poco peso y bien.',
  'face-pull': 'Polea a la altura de la cara, con cuerda. Tira hacia la frente abriendo los codos. Trabaja la parte de atrás del hombro.',
};

// [ejercicio, series, reps mínimas, reps máximas, descanso en segundos, [otros para cuando la máquina está ocupada]]
const d = (nombre, ...ejs) => ({ nombre, ejs: ejs.map(([ej, series, min, max, descanso, alt]) => ({ ej, series, min, max, descanso, ...(alt ? { alt } : {}) })) });

// Un día con extra: true no entra en la rueda: solo se hace si sobra un día.
export const PLANTILLAS = [
  {
    id: 'musculos', nombre: 'Espalda, pecho y pierna', texto: '3 días, y uno de brazo y hombro para cuando te sobre un día.', dias: [
      d('Espalda y bíceps', ['jalon', 4, 8, 12, 120, ['jalon-discos']], ['remo-polea', 4, 8, 12, 120, ['remo-discos', 'remo-maq']], ['jalon-discos', 4, 8, 12, 120, ['pullover-polea', 'jalon-uni', 'remo-discos', 'remo-maq']], ['predicador', 3, 8, 12, 90, ['curl-inclinado', 'curl-maq']], ['curl-martillo', 3, 8, 12, 75, ['martillo-polea']]),
      d('Pecho y tríceps', ['press-pecho-discos', 4, 8, 12, 150, ['press-pecho-maq']], ['press-inclinado-discos', 4, 8, 12, 120, ['press-inclinado-manc']], ['aperturas', 4, 10, 15, 90, ['cruce-poleas', 'press-pecho-maq']], ['triceps-maq', 3, 8, 12, 90, ['triceps-polea']], ['triceps-cabeza', 3, 10, 15, 75, ['triceps-polea']], ['laterales', 3, 12, 15, 75]),
      d('Pierna', ['prensa', 4, 8, 12, 150, ['multipower']], ['pm-rumano-manc', 3, 8, 12, 120, ['multipower']], ['extension', 3, 10, 15, 90], ['curl-femoral', 3, 10, 15, 90, ['femoral-sentado']], ['aductores', 3, 10, 15, 75], ['gemelo-maq', 3, 10, 15, 75]),
      { ...d('Brazo y hombro', ['press-militar', 3, 8, 12, 120, ['press-hombro-manc', 'press-hombro-maq']], ['laterales', 3, 12, 15, 75], ['martillo-polea', 3, 8, 12, 75, ['curl-martillo']], ['curl-inclinado', 3, 8, 12, 90, ['predicador', 'curl-maq']], ['triceps-cabeza', 3, 10, 15, 75, ['triceps-cuerda']], ['triceps-maq', 3, 8, 12, 90, ['triceps-polea']]), extra: true },
    ],
  },
  {
    id: 'ppl', nombre: 'Empuje, tirón y pierna', texto: '3 días. Cada día, una parte del cuerpo.', dias: [
      d('Empuje', ['press-banca', 4, 6, 10, 150], ['press-inclinado-manc', 3, 8, 12, 120], ['press-hombro-manc', 3, 8, 12, 120], ['laterales', 3, 12, 15, 75], ['triceps-polea', 3, 10, 15, 75]),
      d('Tirón', ['jalon', 4, 8, 12, 120], ['remo-barra', 3, 6, 10, 150], ['remo-polea', 3, 8, 12, 120], ['face-pull', 3, 12, 15, 75], ['curl-barra', 3, 8, 12, 90], ['curl-martillo', 2, 10, 12, 75]),
      d('Pierna', ['sentadilla', 4, 6, 10, 180], ['prensa', 3, 8, 12, 150], ['pm-rumano', 3, 8, 12, 150], ['curl-femoral', 3, 10, 15, 90], ['gemelo-pie', 4, 10, 15, 75], ['crunch-polea', 3, 10, 15, 60]),
    ],
  },
  {
    id: 'cuerpo', nombre: 'Cuerpo entero', texto: '3 días. Todo el cuerpo cada día, menos series.', dias: [
      d('Cuerpo A', ['sentadilla', 3, 6, 10, 180], ['press-banca', 3, 6, 10, 150], ['remo-polea', 3, 8, 12, 120], ['laterales', 3, 12, 15, 75], ['curl-manc', 2, 10, 12, 75]),
      d('Cuerpo B', ['pm-rumano', 3, 8, 12, 150], ['press-hombro-manc', 3, 8, 12, 120], ['jalon', 3, 8, 12, 120], ['extension', 3, 10, 15, 90], ['triceps-polea', 2, 10, 15, 75]),
      d('Cuerpo C', ['prensa', 3, 8, 12, 150], ['press-inclinado-manc', 3, 8, 12, 120], ['remo-barra', 3, 6, 10, 150], ['curl-femoral', 3, 10, 15, 90], ['crunch-polea', 3, 10, 15, 60]),
    ],
  },
  {
    id: 'torso', nombre: 'Torso y pierna', texto: '4 días. Cada músculo, dos veces por semana.', dias: [
      d('Torso A', ['press-banca', 4, 6, 10, 150], ['remo-barra', 4, 6, 10, 150], ['press-hombro-manc', 3, 8, 12, 120], ['jalon', 3, 8, 12, 120], ['triceps-polea', 2, 10, 15, 75], ['curl-barra', 2, 8, 12, 75]),
      d('Pierna A', ['sentadilla', 4, 6, 10, 180], ['pm-rumano', 3, 8, 12, 150], ['extension', 3, 10, 15, 90], ['gemelo-pie', 4, 10, 15, 75]),
      d('Torso B', ['press-inclinado-manc', 4, 8, 12, 120], ['remo-polea', 4, 8, 12, 120], ['laterales', 3, 12, 15, 75], ['face-pull', 3, 12, 15, 75], ['triceps-cuerda', 2, 10, 15, 75], ['curl-martillo', 2, 10, 12, 75]),
      d('Pierna B', ['prensa', 4, 8, 12, 150], ['curl-femoral', 3, 10, 15, 90], ['hip-thrust', 3, 8, 12, 150], ['crunch-polea', 3, 10, 15, 60]),
    ],
  },
];
