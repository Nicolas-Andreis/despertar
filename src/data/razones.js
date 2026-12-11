// Generado desde docs/CONTENIDO.md. Si querés cambiar un texto, cambialo allá y regenerá este archivo.

/**
 * Razones sugeridas con sus fases (CONTENIDO.md §5).
 * tipo: 'tiempo' (fases por tiempo sin fumar, en minutos) · 'plata' (fases por tiempo; muestra la plata)
 *       'vida' (fases por minutos de vida recuperada) · 'contador' (sin barra).
 * @typedef {{ desde: number, hasta: number, texto: string, fuente?: string }} Fase
 * @typedef {{ id: string, emoji: string, texto: string, tipo: 'tiempo' | 'plata' | 'vida' | 'contador',
 *   fases: Fase[], final: { texto: string, fuente: string } | null }} Razon
 */

/** @type {Razon[]} */
export const RAZONES_SUGERIDAS = [
  {
    "id": "r1",
    "emoji": "🎯",
    "texto": "Recuperar mi concentración",
    "tipo": "tiempo",
    "fases": [
      {
        "desde": 0,
        "hasta": 4320,
        "texto": "Es normal que cueste concentrarte: es la abstinencia, no sos vos. Los primeros días son los más intensos.",
        "fuente": "Drugs.com, NHS"
      },
      {
        "desde": 4320,
        "hasta": 10080,
        "texto": "Seguís en la semana más intensa (sobre todo entre el día 3 y el 5). Bancá: es temporal.",
        "fuente": "Drugs.com"
      },
      {
        "desde": 10080,
        "hasta": 20160,
        "texto": "Empieza a aflojar. Vas a tener ratos de cabeza más clara.",
        "fuente": "Quit (Australia)"
      },
      {
        "desde": 20160,
        "hasta": 40320,
        "texto": "La mayoría de los síntomas de abstinencia se van entre la 2ª y la 4ª semana.",
        "fuente": "Lung Canada, Quit"
      }
    ],
    "final": {
      "texto": "Tu concentración ya no depende de la nicotina.",
      "fuente": ""
    }
  },
  {
    "id": "r2",
    "emoji": "🌊",
    "texto": "Mejorar mi ansiedad",
    "tipo": "tiempo",
    "fases": [
      {
        "desde": 0,
        "hasta": 10080,
        "texto": "La ansiedad puede subir: es abstinencia y se va. El cigarrillo no te calmaba: calmaba la falta de nicotina que él mismo provocaba.",
        "fuente": "BMJ 2014"
      },
      {
        "desde": 10080,
        "hasta": 40320,
        "texto": "La irritabilidad y la inquietud van bajando (suelen durar de 2 a 4 semanas).",
        "fuente": "Lung Canada"
      },
      {
        "desde": 40320,
        "hasta": 60480,
        "texto": "Estás llegando al punto en que los estudios ya miden menos ansiedad que fumando.",
        "fuente": "Cochrane 2021"
      },
      {
        "desde": 60480,
        "hasta": 259200,
        "texto": "Menos ansiedad y estrés que si siguieras fumando, y sigue mejorando.",
        "fuente": "Cochrane 2021, BMJ 2014"
      }
    ],
    "final": {
      "texto": "Lo más probable es que te sientas menos estresado que cuando fumabas.",
      "fuente": "Gobierno de Australia"
    }
  },
  {
    "id": "r3",
    "emoji": "❤️",
    "texto": "Mejorar mi circulación y salud cardiovascular",
    "tipo": "tiempo",
    "fases": [
      {
        "desde": 0,
        "hasta": 20,
        "texto": "Tu pulso y tu presión empiezan a bajar.",
        "fuente": "OMS"
      },
      {
        "desde": 20,
        "hasta": 720,
        "texto": "Baja el monóxido de carbono y la sangre lleva más oxígeno.",
        "fuente": "OMS, NHS"
      },
      {
        "desde": 720,
        "hasta": 20160,
        "texto": "El monóxido ya está en niveles normales. Tu circulación arranca a recuperarse.",
        "fuente": "OMS"
      },
      {
        "desde": 20160,
        "hasta": 120960,
        "texto": "La circulación mejora de forma notable y aumenta la función pulmonar. Moverte cuesta menos.",
        "fuente": "OMS"
      },
      {
        "desde": 120960,
        "hasta": 259200,
        "texto": "La mejora se consolida, también en los vasos más chicos. Un ejemplo: en hombres de 30 a 60 años, la función eréctil (que depende de esos vasos) mejora de forma clara a los 6 meses.",
        "fuente": "Sahin et al. 2020"
      },
      {
        "desde": 259200,
        "hasta": 525600,
        "texto": "Tu corazón sigue ganando: al año el riesgo de enfermedad coronaria baja a la mitad.",
        "fuente": "OMS"
      }
    ],
    "final": {
      "texto": "Tu sistema cardiovascular está mucho más protegido, y sigue mejorando con los años.",
      "fuente": "OMS"
    }
  },
  {
    "id": "r4",
    "emoji": "💰",
    "texto": "Ahorrar la plata que gastaba",
    "tipo": "plata",
    "fases": [
      {
        "desde": 0,
        "hasta": 10080,
        "texto": "Tu primera semana vale {plata7d}."
      },
      {
        "desde": 10080,
        "hasta": 43200,
        "texto": "Un mes sin fumar son {plata30d}."
      },
      {
        "desde": 43200,
        "hasta": 525600,
        "texto": "En un año juntás {plata365d}."
      }
    ],
    "final": null
  },
  {
    "id": "r5",
    "emoji": "🌸",
    "texto": "Oler mejor",
    "tipo": "tiempo",
    "fases": [
      {
        "desde": 0,
        "hasta": 2880,
        "texto": "El cuerpo elimina la nicotina y el olfato empieza a despertar.",
        "fuente": "NHS"
      },
      {
        "desde": 2880,
        "hasta": 10080,
        "texto": "Gusto y olfato mejoran: vas a notar olores que tenías olvidados (también el del cigarrillo en la ropa ajena).",
        "fuente": "NHS, Gobierno de Australia"
      }
    ],
    "final": {
      "texto": "Tu olfato ya volvió a funcionar, y sigue afinándose con el tiempo.",
      "fuente": ""
    }
  },
  {
    "id": "r6",
    "emoji": "⚡",
    "texto": "Menos cansancio",
    "tipo": "tiempo",
    "fases": [
      {
        "desde": 0,
        "hasta": 4320,
        "texto": "Tu cuerpo se está acomodando sin nicotina. Puede que sientas el cuerpo raro: es parte del proceso.",
        "fuente": "NHS"
      },
      {
        "desde": 4320,
        "hasta": 20160,
        "texto": "Más energía y respirar cuesta menos.",
        "fuente": "NHS"
      },
      {
        "desde": 20160,
        "hasta": 129600,
        "texto": "Mejora la circulación; caminar y moverte se hace más fácil.",
        "fuente": "OMS (EMRO)"
      },
      {
        "desde": 129600,
        "hasta": 388800,
        "texto": "Bajan el cansancio, la tos y la falta de aire.",
        "fuente": "American Cancer Society"
      }
    ],
    "final": {
      "texto": "Tus pulmones y tu energía se recuperaron mucho.",
      "fuente": ""
    }
  },
  {
    "id": "r7",
    "emoji": "🍃",
    "texto": "Estar más en el presente",
    "tipo": "vida",
    "fases": [
      {
        "desde": 0,
        "hasta": 1440,
        "texto": "Ya recuperaste {tiempo}. Son momentos que vivís en vez de fumar."
      },
      {
        "desde": 1440,
        "hasta": 10080,
        "texto": "Una semana completa de vida que volvió a ser tuya."
      },
      {
        "desde": 10080,
        "hasta": 43200,
        "texto": "Un mes entero de vida que volvió a ser tuya."
      }
    ],
    "final": null
  },
  {
    "id": "r8",
    "emoji": "⏳",
    "texto": "Recuperar el tiempo que se iba en fumar",
    "tipo": "contador",
    "fases": [],
    "final": null
  }
];

/** @param {string} id */
export const buscarRazon = (id) => RAZONES_SUGERIDAS.find((r) => r.id === id) ?? null;
