// Textos de la guía "Hoy", las metas cortas y "ni una pitada" (CONTENIDO.md §9).
// Si cambiás un texto allá, cambialo también acá.

const H = 60; // minutos
const D = 24 * H;

/** Metas cortas, en minutos sin fumar. Después del año, una por año. */
export const METAS = [
  { min: 1 * D, texto: '24 horas' },
  { min: 2 * D, texto: '48 horas' },
  { min: 3 * D, texto: '72 horas' },
  { min: 5 * D, texto: '5 días' },
  { min: 7 * D, texto: '1 semana' },
  { min: 10 * D, texto: '10 días' },
  { min: 14 * D, texto: '2 semanas' },
  { min: 21 * D, texto: '3 semanas' },
  { min: 30 * D, texto: '1 mes' },
  { min: 60 * D, texto: '2 meses' },
  { min: 90 * D, texto: '3 meses' },
  { min: 180 * D, texto: '6 meses' },
  { min: 365 * D, texto: '1 año' },
];

/**
 * Tramos de dificultad. `nivel` de 1 (tranquilo) a 5 (lo más duro).
 * `desde`/`hasta` en días sin fumar (hasta no incluido).
 * @typedef {{ id: string, desde: number, hasta: number, nivel: number, nombre: string, dias: string,
 *   sentir: string, pasa: string, consejos: string[], fuente: string }} Tramo
 */

/** @type {Tramo[]} */
export const TRAMOS = [
  {
    id: 't1',
    desde: 0,
    hasta: 3,
    nivel: 5,
    nombre: 'Lo más duro',
    dias: 'Días 1 a 3',
    sentir: 'Ganas fuertes y seguidas, irritabilidad, ansiedad, cansancio y algo de mareo.',
    pasa: 'No es para siempre: las ganas fuertes y seguidas suelen durar 2 o 3 días y después empiezan a bajar. Cada gana dura pocos minutos.',
    consejos: [
      'Tomá mucha agua y tené algo para picar a mano (zanahoria, frutas, chicle sin azúcar).',
      'Hoy evitá el alcohol y bajá el café: la cafeína te pega más fuerte sin el cigarrillo.',
      'Cuando aparezca una gana, abrí Calma y respirá. En pocos minutos baja.',
    ],
    fuente: 'NHS; Manual MSD',
  },
  {
    id: 't2',
    desde: 3,
    hasta: 7,
    nivel: 4,
    nombre: 'Todavía intenso',
    dias: 'Días 4 a 7',
    sentir: 'La primera semana sigue siendo la más intensa. Puede costar dormir y estar más irritable.',
    pasa: 'No es para siempre: dormir mal suele durar alrededor de una semana, y lo peor de la abstinencia ya está quedando atrás.',
    consejos: [
      'Caminá 10 minutos cuando puedas: baja las ganas y ayuda a dormir.',
      'A la noche, menos pantallas y nada de café después de media tarde.',
      'Repasá tu plan para el momento que más te cuesta.',
      'Avisale a alguien cercano que estás dejando: un poco de paciencia ayuda.',
    ],
    fuente: 'NHS; Manual MSD; Drugs.com',
  },
  {
    id: 't3',
    desde: 7,
    hasta: 14,
    nivel: 3,
    nombre: 'Bajando',
    dias: 'Semana 2',
    sentir: 'Las ganas se espacian. Puede aparecer el ánimo bajo, más hambre o el estómago lento.',
    pasa: 'No es para siempre: el ánimo bajo suele durar 1 o 2 semanas. Las ganas ya vienen menos seguido.',
    consejos: [
      'Comé con horarios y sumá fibra y agua: el cuerpo se está acomodando.',
      'Ojo con el "ya pasó lo peor, uno no pasa nada": es la adicción hablando.',
      'Hacé algo lindo con la plata que ya ahorraste.',
    ],
    fuente: 'Manual MSD; NHS',
  },
  {
    id: 't4',
    desde: 14,
    hasta: 30,
    nivel: 2,
    nombre: 'Se va acomodando',
    dias: 'Semanas 3 y 4',
    sentir: 'Quedan ganas puntuales en situaciones (café, alcohol, estrés) y puede costar concentrarse.',
    pasa: 'No es para siempre: en promedio la abstinencia dura de 3 a 4 semanas. La irritabilidad suele irse en ese tiempo.',
    consejos: [
      'Pensá en la próxima situación difícil (un asado, una salida) y llevá tu plan armado.',
      'Si te cuesta concentrarte, hacé pausas cortas y movete un poco.',
      'Mirá lo que ya ganó tu cuerpo en Cuerpo.',
    ],
    fuente: 'NHS; Manual MSD',
  },
  {
    id: 't5',
    desde: 30,
    hasta: 90,
    nivel: 1,
    nombre: 'Tranquilo, con sorpresas',
    dias: 'Meses 2 y 3',
    sentir: 'Las ganas son raras, pero a veces aparecen de golpe. El hambre puede seguir unas semanas más.',
    pasa: 'No es para siempre: cada vez vienen menos seguido y con menos fuerza, y pasan igual de rápido.',
    consejos: [
      'Una gana de sorpresa no significa que estés volviendo atrás. Dejala pasar.',
      'Seguí con tu plan en fiestas y salidas: ahí es donde más se recae.',
    ],
    fuente: 'Quit (Australia); Manual MSD',
  },
  {
    id: 't6',
    desde: 90,
    hasta: Infinity,
    nivel: 1,
    nombre: 'Ya sos alguien que no fuma',
    dias: 'Desde el mes 3',
    sentir: 'Las ganas son raras. Si aparece el "por uno no pasa nada", es la adicción hablando.',
    pasa: 'Cada mes que pasa, más lejos queda.',
    consejos: ['Ni una pitada, ni siquiera en una fiesta: es la forma más común de volver.'],
    fuente: 'NCSCT',
  },
];

/** "Ni una pitada" (NCSCT). Se muestra en la guía de las primeras 2 semanas, en la preparación y después de un desliz. */
export const NI_UNA_PITADA = {
  titulo: 'Ni una pitada',
  texto:
    'Desde que dejás, ni una sola pitada. Fumar aunque sea un poco en las primeras semanas es lo que más hace volver a fumar. No es para siempre: es para que la abstinencia termine de pasar.',
  despuesDeDesliz:
    'Un desliz no borra lo que lograste. Desde ahora, ni una sola pitada: es lo que más ayuda a que este intento dure.',
  fuente: 'NCSCT',
};

/** Franjas del día para "tus horas difíciles". `desde`/`hasta` en horas (hasta no incluido). */
export const FRANJAS = [
  { id: 'madrugada', texto: 'de madrugada', desde: 0, hasta: 6 },
  { id: 'manana', texto: 'a la mañana', desde: 6, hasta: 12 },
  { id: 'tarde', texto: 'a la tarde', desde: 12, hasta: 19 },
  { id: 'noche', texto: 'a la noche', desde: 19, hasta: 24 },
];
