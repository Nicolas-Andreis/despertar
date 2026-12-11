// Registro de "Tengo ganas" (FUNCIONAMIENTO.md §6 y §6b).

import { TEXTOS } from '../data/textos.js';
import { isoLocal } from './tiempo.js';

/** Escala de intensidad: 1 = leve, 5 = muy fuerte. */
export const INTENSIDADES = [1, 2, 3, 4, 5];

/** Momento que se guarda si se tocó "Saltar". */
export const MOMENTO_SIN_ELEGIR = 'otro';

/**
 * Agrega una gana superada ("Ya pasó"). Devuelve datos nuevos.
 * @param {import('./storage.js').Datos} datos
 * @param {{ momento: string | null, i0?: number | null, i1?: number | null }} gana
 * @param {Date} [cuando]
 */
export function registrarGana(datos, { momento, i0, i1 }, cuando = new Date()) {
  /** @type {import('./storage.js').Gana} */
  const nueva = { t: isoLocal(cuando), d: momento ?? MOMENTO_SIN_ELEGIR };
  if (INTENSIDADES.includes(i0)) nueva.i0 = i0;
  if (INTENSIDADES.includes(i1)) nueva.i1 = i1;
  return { ...datos, ganas: [...datos.ganas, nueva] };
}

/**
 * Último momento elegido (para marcarlo con un puntito; la app no lo elige sola).
 * @param {import('./storage.js').Datos} datos
 * @returns {string | null}
 */
export function ultimoMomento(datos) {
  const ultima = datos.ganas[datos.ganas.length - 1];
  return ultima && ultima.d !== MOMENTO_SIN_ELEGIR ? ultima.d : null;
}

/**
 * Texto de "Entraste en 4, salís en 2." (solo si se cargaron las dos).
 * @param {number | null | undefined} i0
 * @param {number | null | undefined} i1
 * @returns {{ resultado: string, detalle: string } | null}
 */
export function textoIntensidad(i0, i1) {
  if (!INTENSIDADES.includes(i0) || !INTENSIDADES.includes(i1)) return null;
  const t = TEXTOS.intensidad;
  return {
    resultado: t.resultado.replace('{i0}', String(i0)).replace('{i1}', String(i1)),
    detalle: i1 < i0 ? t.bajo : t.noBajo,
  };
}

/**
 * Tiempo restante del cronómetro como "4:32".
 * @param {number} ms
 */
export function formatoCrono(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
