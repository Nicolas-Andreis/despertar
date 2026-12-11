// Generado desde docs/CONTENIDO.md. Si querés cambiar un texto, cambialo allá y regenerá este archivo.

/**
 * @typedef {{ id: string, cuando: string, minutos: number, titulo: string, texto: string, fuente: string }} Beneficio
 * @typedef {{ id: string, tema: string, minutos: number | null, titulo: string, texto: string, fuente: string }} BeneficioTema
 * @typedef {{ id: string, emoji: string, nombre: string, hitos: string[], nota: string | null }} Tema
 */

/** Beneficios por tiempo sin fumar, ordenados (CONTENIDO.md §1). @type {Beneficio[]} */
export const BENEFICIOS = [
  {
    "id": "b-20m",
    "cuando": "20 minutos",
    "minutos": 20,
    "titulo": "Tu corazón se calma",
    "texto": "El pulso y la presión empiezan a volver a la normalidad.",
    "fuente": "OMS, NHS"
  },
  {
    "id": "b-8h",
    "cuando": "8 horas",
    "minutos": 480,
    "titulo": "Más oxígeno",
    "texto": "El monóxido de carbono en sangre baja a la mitad y el oxígeno se empieza a recuperar.",
    "fuente": "NHS"
  },
  {
    "id": "b-12h",
    "cuando": "12 horas",
    "minutos": 720,
    "titulo": "Sangre limpia de CO",
    "texto": "El nivel de monóxido de carbono en sangre vuelve a lo normal.",
    "fuente": "OMS"
  },
  {
    "id": "b-24h",
    "cuando": "1 día",
    "minutos": 1440,
    "titulo": "Los pulmones arrancan a limpiar",
    "texto": "Los pulmones empiezan a eliminar mucosidad y restos del humo.",
    "fuente": "NHS Scotland"
  },
  {
    "id": "b-48h",
    "cuando": "2 días",
    "minutos": 2880,
    "titulo": "Volvés a sentir sabores",
    "texto": "Ya no queda nicotina en el cuerpo. Mejoran el gusto y el olfato.",
    "fuente": "NHS"
  },
  {
    "id": "b-72h",
    "cuando": "3 días",
    "minutos": 4320,
    "titulo": "Respirás mejor",
    "texto": "Los bronquios se relajan, respirar cuesta menos y tenés más energía.",
    "fuente": "NHS"
  },
  {
    "id": "b-2s",
    "cuando": "2 semanas",
    "minutos": 20160,
    "titulo": "Mejor circulación",
    "texto": "Entre las 2 y 12 semanas mejora la circulación y aumenta la función pulmonar.",
    "fuente": "OMS"
  },
  {
    "id": "b-3s",
    "cuando": "3 semanas",
    "minutos": 30240,
    "titulo": "Vuelve la concentración",
    "texto": "La mayoría de los síntomas de abstinencia (irritabilidad, inquietud, costar concentrarse) se van entre la 2ª y 4ª semana.",
    "fuente": "Lung Canada, Quit (Australia)"
  },
  {
    "id": "b-1m",
    "cuando": "1 mes",
    "minutos": 43200,
    "titulo": "Menos tos",
    "texto": "Entre el mes y los 9 meses disminuyen la tos y la falta de aire. Los cilios de los pulmones se regeneran.",
    "fuente": "OMS, American Cancer Society"
  },
  {
    "id": "b-6s",
    "cuando": "6 semanas",
    "minutos": 60480,
    "titulo": "Menos ansiedad",
    "texto": "Quienes dejan de fumar al menos 6 semanas tienen menos ansiedad, estrés y depresión que si hubieran seguido fumando.",
    "fuente": "Cochrane 2021, BMJ 2014"
  },
  {
    "id": "b-3m",
    "cuando": "3 meses",
    "minutos": 129600,
    "titulo": "Pulmones más fuertes",
    "texto": "La función pulmonar sigue mejorando; caminar y hacer ejercicio cuesta menos.",
    "fuente": "OMS (EMRO), NHS"
  },
  {
    "id": "b-6m",
    "cuando": "6 meses",
    "minutos": 259200,
    "titulo": "Mejor vida sexual",
    "texto": "En hombres de 30 a 60 años, la función eréctil mejora de forma clara a los 6 meses de dejar.",
    "fuente": "Sahin et al. 2020"
  },
  {
    "id": "b-1a",
    "cuando": "1 año",
    "minutos": 525600,
    "titulo": "Corazón protegido",
    "texto": "El riesgo de enfermedad coronaria es más o menos la mitad que el de alguien que fuma.",
    "fuente": "OMS"
  },
  {
    "id": "b-5a",
    "cuando": "5 años",
    "minutos": 2628000,
    "titulo": "Menos riesgo de cáncer",
    "texto": "El riesgo de cáncer de boca, garganta, esófago y vejiga baja a la mitad. El riesgo de ACV sigue bajando.",
    "fuente": "MedlinePlus (NIH), OMS"
  },
  {
    "id": "b-10a",
    "cuando": "10 años",
    "minutos": 5256000,
    "titulo": "Pulmón a salvo",
    "texto": "El riesgo de morir por cáncer de pulmón es la mitad que el de alguien que fuma.",
    "fuente": "OMS, NHS"
  },
  {
    "id": "b-15a",
    "cuando": "15 años",
    "minutos": 7884000,
    "titulo": "Como si nunca hubieras fumado",
    "texto": "El riesgo de enfermedad coronaria es igual al de una persona que no fuma.",
    "fuente": "OMS"
  }
];

/** Dato de arriba de la pantalla Cuerpo. */
export const DATO_EXTRA = {
  "texto": "Dejar de fumar alrededor de los 30 años suma casi 10 años de expectativa de vida.",
  "fuente": "OMS"
};

/** Temas para filtrar en Cuerpo (CONTENIDO.md §1b). @type {Tema[]} */
export const TEMAS = [
  {
    "id": "piel",
    "emoji": "🌸",
    "nombre": "Piel",
    "hitos": [
      "b-2s"
    ],
    "nota": null
  },
  {
    "id": "resistencia",
    "emoji": "⚡",
    "nombre": "Resistencia",
    "hitos": [
      "b-8h",
      "b-24h",
      "b-72h",
      "b-2s",
      "b-1m",
      "b-3m"
    ],
    "nota": null
  },
  {
    "id": "boca",
    "emoji": "😁",
    "nombre": "Boca y aliento",
    "hitos": [],
    "nota": null
  },
  {
    "id": "sentidos",
    "emoji": "👃",
    "nombre": "Olfato y gusto",
    "hitos": [
      "b-48h"
    ],
    "nota": null
  },
  {
    "id": "sueno",
    "emoji": "🌙",
    "nombre": "Sueño",
    "hitos": [],
    "nota": "En las primeras semanas puede costar dormir: es parte de la abstinencia y suele pasar en 3 a 4 semanas (NHS). La nicotina hace que la cafeína se elimine más rápido; sin fumar, el mismo café pega más fuerte. Si te cuesta dormir, bajá el café o el mate de la tarde."
  },
  {
    "id": "sexual",
    "emoji": "❤️‍🔥",
    "nombre": "Vida sexual",
    "hitos": [
      "b-6m"
    ],
    "nota": null
  },
  {
    "id": "mente",
    "emoji": "🧠",
    "nombre": "Cabeza y ánimo",
    "hitos": [
      "b-3s",
      "b-6s"
    ],
    "nota": null
  }
];

/** Beneficios propios de cada tema. Sin `minutos` = "Con el tiempo". @type {BeneficioTema[]} */
export const BENEFICIOS_TEMA = [
  {
    "id": "t-piel1",
    "tema": "piel",
    "minutos": null,
    "titulo": "Piel más luminosa",
    "texto": "Al dejar, le llega más oxígeno a la piel y se ve más luminosa.",
    "fuente": "NHS"
  },
  {
    "id": "t-piel2",
    "tema": "piel",
    "minutos": null,
    "titulo": "Dedos y uñas sin manchas",
    "texto": "Las manchas amarillas de los dedos y las uñas se van yendo.",
    "fuente": "ASH"
  },
  {
    "id": "t-piel3",
    "tema": "piel",
    "minutos": null,
    "titulo": "Se frena el desgaste extra",
    "texto": "El tabaco acelera la pérdida de colágeno, que es lo que arruga la piel. Sin humo, ese desgaste extra se frena y mejora la circulación en la piel.",
    "fuente": "ASH"
  },
  {
    "id": "t-res1",
    "tema": "resistencia",
    "minutos": null,
    "titulo": "Moverte cuesta menos",
    "texto": "Llega más sangre al corazón y a los músculos, así que caminar, subir escaleras o hacer deporte cuesta menos.",
    "fuente": "NHS"
  },
  {
    "id": "t-boca1",
    "tema": "boca",
    "minutos": null,
    "titulo": "Dientes sin manchas nuevas",
    "texto": "Los dientes dejan de mancharse con el alquitrán.",
    "fuente": "NHS"
  },
  {
    "id": "t-boca2",
    "tema": "boca",
    "minutos": null,
    "titulo": "Mejor aliento",
    "texto": "El aliento deja de oler a cigarrillo.",
    "fuente": "ASH"
  },
  {
    "id": "t-boca3",
    "tema": "boca",
    "minutos": 525600,
    "titulo": "Encías más sanas",
    "texto": "Quienes dejan responden mejor al tratamiento de las encías: al año, mejoran más que quienes siguen fumando.",
    "fuente": "Preshaw et al. 2005"
  },
  {
    "id": "t-sue1",
    "tema": "sueno",
    "minutos": 525600,
    "titulo": "Sueño más profundo",
    "texto": "En un estudio, quienes habían dejado hacía más de un año tenían tanto sueño profundo como quienes nunca fumaron. Quienes seguían fumando tenían menos.",
    "fuente": "Mauries et al. 2023"
  }
];
