// Generado desde docs/CONTENIDO.md. Si querés cambiar un texto, cambialo allá y regenerá este archivo.

/**
 * Etapas de la barra de Inicio (FUNCIONAMIENTO.md §4). `desde` y `hasta` en minutos sin fumar.
 * `normal`: "¿Qué es normal sentir ahora?" (CONTENIDO.md §6).
 * @typedef {{ numero: number, nombre: string, desde: number, hasta: number, normal: string, fuente: string }} Etapa
 */

/** @type {Etapa[]} */
export const ETAPAS = [
  {
    "numero": 1,
    "nombre": "Las primeras 72 horas",
    "desde": 0,
    "hasta": 4320,
    "normal": "Ganas fuertes y seguidas, irritabilidad, ansiedad, cuesta concentrarse. Es la abstinencia: es temporal, y cada gana dura pocos minutos.",
    "fuente": "NHS, HSE"
  },
  {
    "numero": 2,
    "nombre": "Primera semana",
    "desde": 4320,
    "hasta": 10080,
    "normal": "Suele ser lo más intenso de la abstinencia (días 3 a 5). Después empieza a bajar.",
    "fuente": "Drugs.com"
  },
  {
    "numero": 3,
    "nombre": "Dos semanas",
    "desde": 10080,
    "hasta": 20160,
    "normal": "Las ganas se espacian. Puede que tengas más hambre: el cerebro confunde las ganas de fumar con hambre.",
    "fuente": "Lung Canada"
  },
  {
    "numero": 4,
    "nombre": "Tu primer mes",
    "desde": 20160,
    "hasta": 43200,
    "normal": "La mayoría de los síntomas se van. Quedan ganas puntuales ligadas a situaciones (café, alcohol, estrés).",
    "fuente": "Quit (Australia)"
  },
  {
    "numero": 5,
    "nombre": "Tres meses",
    "desde": 43200,
    "hasta": 129600,
    "normal": "Las ganas son menos frecuentes y menos fuertes, pero a veces aparecen de sorpresa. Es normal y pasan igual de rápido.",
    "fuente": "Quit (Australia)"
  },
  {
    "numero": 6,
    "nombre": "Medio año",
    "desde": 129600,
    "hasta": 259200,
    "normal": "Las ganas son raras. Si aparece el \"por uno no pasa nada\", ya sabés: es la adicción hablando.",
    "fuente": ""
  },
  {
    "numero": 7,
    "nombre": "Un año libre",
    "desde": 259200,
    "hasta": 525600,
    "normal": "Ya sos alguien que no fuma. Lo más probable es que te sientas menos estresado que cuando fumabas.",
    "fuente": "Gobierno de Australia"
  },
  {
    "numero": 8,
    "nombre": "2 años",
    "desde": 525600,
    "hasta": 1051200,
    "normal": "Tu cuerpo sigue sumando beneficios año a año.",
    "fuente": "OMS"
  },
  {
    "numero": 9,
    "nombre": "5 años",
    "desde": 1051200,
    "hasta": 2628000,
    "normal": "Tu cuerpo sigue sumando beneficios año a año.",
    "fuente": "OMS"
  },
  {
    "numero": 10,
    "nombre": "10 años",
    "desde": 2628000,
    "hasta": 5256000,
    "normal": "Tu cuerpo sigue sumando beneficios año a año.",
    "fuente": "OMS"
  },
  {
    "numero": 11,
    "nombre": "15 años",
    "desde": 5256000,
    "hasta": 7884000,
    "normal": "Tu cuerpo sigue sumando beneficios año a año.",
    "fuente": "OMS"
  }
];

/** Mensajes al completar las etapas 1 a 7 (CONTENIDO.md §4). */
export const FESTEJOS_ETAPA = [
  "Pasaste lo más difícil. La nicotina ya no está en tu cuerpo.",
  "Una semana entera. Tu cuerpo ya lo nota.",
  "Dos semanas. Las ganas ya no son lo que eran.",
  "Un mes libre. Esto ya es un hábito nuevo.",
  "Tres meses. Tus pulmones te lo agradecen.",
  "Medio año sin fumar. Enorme.",
  "Un año. Lo hiciste."
];

/** Mensaje al completar una etapa de años. "X" = la cantidad de años. */
export const FESTEJO_ANIOS = "X años libre.";
