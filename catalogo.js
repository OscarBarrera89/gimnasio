// Ejercicios de serie y rutinas de partida.
// tipo: barra (peso total con barra) · mancuerna (kg de UNA mancuerna) · maquina · corporal (kg = lastre)
// inc: lo mínimo que se puede subir de una vez.
const e = (id, nombre, grupo, tipo, inc, barra) => ({ id, nombre, grupo, tipo, inc, ...(barra ? { barra } : {}) });

export const GRUPOS = ['Pecho', 'Espalda', 'Hombro', 'Bíceps', 'Tríceps', 'Pierna', 'Glúteo', 'Gemelo', 'Abdomen'];

export const EJERCICIOS = [
  e('press-banca', 'Press banca', 'Pecho', 'barra', 2.5, 20),
  e('press-inclinado-barra', 'Press inclinado con barra', 'Pecho', 'barra', 2.5, 20),
  e('press-banca-manc', 'Press banca con mancuernas', 'Pecho', 'mancuerna', 2),
  e('press-inclinado-manc', 'Press inclinado con mancuernas', 'Pecho', 'mancuerna', 2),
  e('press-pecho-maq', 'Press de pecho en máquina', 'Pecho', 'maquina', 5),
  e('aperturas', 'Aperturas en máquina', 'Pecho', 'maquina', 5),
  e('cruce-poleas', 'Cruce de poleas', 'Pecho', 'maquina', 2.5),
  e('fondos', 'Fondos en paralelas', 'Pecho', 'corporal', 2.5),
  e('flexiones', 'Flexiones', 'Pecho', 'corporal', 5),

  e('dominadas', 'Dominadas', 'Espalda', 'corporal', 2.5),
  e('jalon', 'Jalón al pecho', 'Espalda', 'maquina', 5),
  e('remo-barra', 'Remo con barra', 'Espalda', 'barra', 2.5, 20),
  e('remo-manc', 'Remo con mancuerna', 'Espalda', 'mancuerna', 2),
  e('remo-polea', 'Remo en polea baja', 'Espalda', 'maquina', 5),
  e('remo-maq', 'Remo en máquina', 'Espalda', 'maquina', 5),
  e('peso-muerto', 'Peso muerto', 'Espalda', 'barra', 5, 20),

  e('press-militar', 'Press militar con barra', 'Hombro', 'barra', 2.5, 20),
  e('press-hombro-manc', 'Press de hombro con mancuernas', 'Hombro', 'mancuerna', 2),
  e('press-hombro-maq', 'Press de hombro en máquina', 'Hombro', 'maquina', 5),
  e('laterales', 'Elevaciones laterales', 'Hombro', 'mancuerna', 1),
  e('face-pull', 'Face pull', 'Hombro', 'maquina', 2.5),
  e('pajaros', 'Pájaros (hombro posterior)', 'Hombro', 'mancuerna', 1),

  e('curl-barra', 'Curl con barra Z', 'Bíceps', 'barra', 2.5, 10),
  e('curl-manc', 'Curl con mancuernas', 'Bíceps', 'mancuerna', 1),
  e('curl-martillo', 'Curl martillo', 'Bíceps', 'mancuerna', 1),
  e('curl-polea', 'Curl en polea', 'Bíceps', 'maquina', 2.5),

  e('triceps-polea', 'Extensión de tríceps en polea', 'Tríceps', 'maquina', 2.5),
  e('triceps-cuerda', 'Tríceps en polea con cuerda', 'Tríceps', 'maquina', 2.5),
  e('press-frances', 'Press francés con barra Z', 'Tríceps', 'barra', 2.5, 10),

  e('sentadilla', 'Sentadilla', 'Pierna', 'barra', 5, 20),
  e('hack', 'Sentadilla hack', 'Pierna', 'maquina', 5),
  e('prensa', 'Prensa de piernas', 'Pierna', 'maquina', 10),
  e('extension', 'Extensión de cuádriceps', 'Pierna', 'maquina', 5),
  e('curl-femoral', 'Curl femoral', 'Pierna', 'maquina', 5),
  e('pm-rumano', 'Peso muerto rumano', 'Pierna', 'barra', 5, 20),
  e('zancadas', 'Zancadas con mancuernas', 'Pierna', 'mancuerna', 2),
  e('bulgara', 'Sentadilla búlgara', 'Pierna', 'mancuerna', 2),

  e('hip-thrust', 'Hip thrust', 'Glúteo', 'barra', 5, 20),
  e('abductores', 'Abductores en máquina', 'Glúteo', 'maquina', 5),
  e('gemelo-pie', 'Gemelo de pie', 'Gemelo', 'maquina', 5),
  e('gemelo-sentado', 'Gemelo sentado', 'Gemelo', 'maquina', 5),
  e('crunch-polea', 'Crunch en polea', 'Abdomen', 'maquina', 2.5),
  e('elev-piernas', 'Elevaciones de piernas', 'Abdomen', 'corporal', 2.5),
];

// [ejercicio, series, reps mínimas, reps máximas, descanso en segundos]
const d = (nombre, ...ejs) => ({ nombre, ejs: ejs.map(([ej, series, min, max, descanso]) => ({ ej, series, min, max, descanso })) });

// Un día con extra: true no entra en la rueda: solo se hace si sobra un día.
export const PLANTILLAS = [
  {
    id: 'musculos', nombre: 'Espalda, pecho y pierna', texto: '3 días, y uno de brazo y hombro para cuando te sobre un día.', dias: [
      d('Espalda y bíceps', ['jalon', 4, 8, 12, 120], ['remo-polea', 3, 8, 12, 120], ['remo-manc', 3, 8, 12, 120], ['face-pull', 3, 12, 15, 75], ['curl-barra', 3, 8, 12, 90], ['curl-martillo', 3, 10, 12, 75]),
      d('Pecho y tríceps', ['press-banca', 4, 6, 10, 150], ['press-inclinado-manc', 3, 8, 12, 120], ['aperturas', 3, 10, 15, 90], ['laterales', 3, 12, 15, 75], ['triceps-polea', 3, 10, 15, 75], ['press-frances', 3, 8, 12, 90]),
      d('Pierna', ['sentadilla', 3, 6, 10, 180], ['prensa', 3, 8, 12, 150], ['pm-rumano', 3, 8, 12, 150], ['curl-femoral', 3, 10, 15, 90], ['gemelo-pie', 3, 10, 15, 75]),
      { ...d('Brazo y hombro', ['press-hombro-manc', 4, 8, 12, 120], ['laterales', 3, 12, 15, 75], ['curl-manc', 3, 8, 12, 90], ['triceps-cuerda', 3, 10, 15, 75], ['curl-polea', 3, 10, 15, 75]), extra: true },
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
