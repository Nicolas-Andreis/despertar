// Segunda parte del onboarding (DISENO.md §7.1, pasos 5 a 7): razones, mi plan y preparar el entorno.
// Todo es opcional: se puede saltear y completar más tarde.

/** Máximo de razones y largo máximo de cada texto (FUNCIONAMIENTO.md §8 y §6c). */
export const RAZONES_MAX = 12;
export const TEXTO_MAX = 140;
export const EMOJI_PROPIA = '✨';

/** @typedef {{ id: string, emoji: string, texto: string }} Razon */

/**
 * Tilda o destilda una razón sugerida (respeta el máximo).
 * @param {Razon[]} lista
 * @param {Razon} razon
 */
export function alternarRazon(lista, razon) {
  if (lista.some((r) => r.id === razon.id)) return lista.filter((r) => r.id !== razon.id);
  if (lista.length >= RAZONES_MAX) return lista;
  return [...lista, { id: razon.id, emoji: razon.emoji, texto: razon.texto }];
}

/**
 * Por qué no se puede agregar una razón propia (o null si se puede).
 * @param {Razon[]} lista
 * @param {string} texto
 */
export function errorRazonPropia(lista, texto) {
  const t = texto.trim();
  if (!t) return 'Escribí tu razón';
  if (t.length > TEXTO_MAX) return `Máximo ${TEXTO_MAX} caracteres`;
  if (lista.length >= RAZONES_MAX) return `Podés tener hasta ${RAZONES_MAX} razones`;
  if (lista.some((r) => r.texto.toLocaleLowerCase('es') === t.toLocaleLowerCase('es'))) return 'Ya la tenés';
  return null;
}

/**
 * Agrega una razón escrita por el usuario. Si no se puede, devuelve la lista igual.
 * @param {Razon[]} lista
 * @param {string} texto
 * @param {number} [ahora] para armar un id único
 */
export function agregarRazonPropia(lista, texto, ahora = Date.now()) {
  if (errorRazonPropia(lista, texto)) return lista;
  return [...lista, { id: `p-${ahora.toString(36)}`, emoji: EMOJI_PROPIA, texto: texto.trim() }];
}

/**
 * Planes listos para guardar: sin espacios de más, sin vacíos y con el largo máximo.
 * @param {Record<string, string>} planes
 */
export function limpiarPlanes(planes) {
  return Object.fromEntries(
    Object.entries(planes)
      .map(([momento, texto]) => [momento, (texto ?? '').trim().slice(0, TEXTO_MAX)])
      .filter(([, texto]) => texto),
  );
}

/**
 * Tilda o destilda un ítem de un checklist.
 * @param {string[]} lista
 * @param {string} id
 */
export const alternarItem = (lista, id) => (lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id]);

/**
 * Guarda lo que se cargó y marca la preparación como vista (aunque se haya salteado todo).
 * @param {import('./storage.js').Datos} datos
 * @param {{ razones: Razon[], planes: Record<string, string>, entorno: string[] }} r
 */
export function guardarPreparacion(datos, r) {
  return {
    ...datos,
    razones: r.razones.slice(0, RAZONES_MAX),
    planes: limpiarPlanes(r.planes),
    entorno: [...new Set(r.entorno)],
    preparacionVista: true,
  };
}

/** Una razón propia es la que escribió el usuario (no tiene fases). */
export const esPropia = (id) => id.startsWith('p-');

/**
 * Por qué no se puede guardar el texto editado de una razón propia (o null si se puede).
 * @param {Razon[]} lista
 * @param {string} id
 * @param {string} texto
 */
export function errorEdicion(lista, id, texto) {
  const t = texto.trim();
  if (!t) return 'Escribí tu razón';
  if (t.length > TEXTO_MAX) return `Máximo ${TEXTO_MAX} caracteres`;
  if (lista.some((r) => r.id !== id && r.texto.toLocaleLowerCase('es') === t.toLocaleLowerCase('es'))) return 'Ya la tenés';
  return null;
}

/**
 * Cambia el texto de una razón propia. Las sugeridas no se editan (sus fases dependen del texto).
 * @param {Razon[]} lista
 * @param {string} id
 * @param {string} texto
 */
export function editarRazonPropia(lista, id, texto) {
  if (!esPropia(id) || errorEdicion(lista, id, texto)) return lista;
  return lista.map((r) => (r.id === id ? { ...r, texto: texto.trim() } : r));
}

/**
 * Saca una razón de la lista.
 * @param {Razon[]} lista
 * @param {string} id
 */
export const quitarRazon = (lista, id) => lista.filter((r) => r.id !== id);
