// Generado desde docs/CONTENIDO.md. Si cambiás un texto allá, hay que regenerar este archivo (pedíselo a Claude).

/**
 * @typedef {{ id: string, etiqueta: string, emoji: string, grupo: 'principal' | 'otros' }} Momento
 */

/** @type {Momento[]} */
export const MOMENTOS = [
  {
    "id": "aburrido",
    "etiqueta": "Estoy aburrido",
    "emoji": "😐",
    "grupo": "principal"
  },
  {
    "id": "comida",
    "etiqueta": "Terminé de comer",
    "emoji": "🍽️",
    "grupo": "principal"
  },
  {
    "id": "manana",
    "etiqueta": "A la mañana",
    "emoji": "🌅",
    "grupo": "principal"
  },
  {
    "id": "trabajo",
    "etiqueta": "En el trabajo",
    "emoji": "💼",
    "grupo": "principal"
  },
  {
    "id": "irritado",
    "etiqueta": "Estoy irritado",
    "emoji": "😤",
    "grupo": "principal"
  },
  {
    "id": "cafe",
    "etiqueta": "Con el café o el mate",
    "emoji": "☕",
    "grupo": "otros"
  },
  {
    "id": "alcohol",
    "etiqueta": "Tomando alcohol",
    "emoji": "🍷",
    "grupo": "otros"
  },
  {
    "id": "social",
    "etiqueta": "Con gente que fuma",
    "emoji": "👥",
    "grupo": "otros"
  },
  {
    "id": "estres",
    "etiqueta": "Estresado o nervioso",
    "emoji": "🌊",
    "grupo": "otros"
  },
  {
    "id": "otro",
    "etiqueta": "Otro momento",
    "emoji": "·",
    "grupo": "otros"
  }
];

/** @param {string} id */
export const buscarMomento = (id) => MOMENTOS.find((m) => m.id === id) ?? null;
