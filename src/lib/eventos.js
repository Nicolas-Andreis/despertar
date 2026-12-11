// Plan para eventos (FUNCIONAMIENTO.md §13): Nochebuena, Año Nuevo y los que cargue cada uno.

import { EVENTOS_FIJOS } from '../data/listas.js';

/** Días antes del evento en que aparece la tarjeta. */
export const DIAS_ANTES = 5;

/** Fecha local "AAAA-MM-DD". @param {Date} d */
const diaLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Días de calendario entre dos fechas "AAAA-MM-DD" (sin problemas de horario de verano). */
function diasEntre(a, b) {
  const [ya, ma, da] = a.split('-').map(Number);
  const [yb, mb, db] = b.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 86400000);
}

/**
 * Todas las ocurrencias que pueden caer cerca de `hoy`: los fijos de este año y del próximo, y los propios.
 * @param {{ id: string, nombre: string, fecha: string }[]} propios
 * @param {string} hoy "AAAA-MM-DD"
 */
function candidatos(propios, hoy) {
  const anio = Number(hoy.slice(0, 4));
  const fijos = [anio, anio + 1].flatMap((a) =>
    EVENTOS_FIJOS.map((e) => ({
      id: e.id,
      nombre: e.nombre,
      fecha: `${a}-${String(e.mes).padStart(2, '0')}-${String(e.dia).padStart(2, '0')}`,
    })),
  );
  return [...fijos, ...propios];
}

/**
 * "hoy", "mañana" o "en 3 días".
 * @param {number} dias
 */
export const cuando = (dias) => (dias === 0 ? 'hoy' : dias === 1 ? 'mañana' : `en ${dias} días`);

/**
 * El evento para mostrar en Inicio: desde 5 días antes hasta el mismo día. Si hay varios, el más cercano.
 * @param {{ id: string, nombre: string, fecha: string }[]} propios
 * @param {Date} [ahora]
 */
export function eventoCercano(propios = [], ahora = new Date()) {
  const hoy = diaLocal(ahora);
  const cerca = candidatos(propios, hoy)
    .map((e) => ({ ...e, dias: diasEntre(hoy, e.fecha) }))
    .filter((e) => e.dias >= 0 && e.dias <= DIAS_ANTES)
    .sort((a, b) => a.dias - b.dias);
  const e = cerca[0];
  if (!e) return null;
  return { ...e, clave: `${e.id}-${e.fecha.slice(0, 4)}`, titulo: `${e.nombre} es ${cuando(e.dias)}` };
}

/**
 * Saca los eventos propios que ya pasaron hace más de 1 día (se borran solos).
 * @param {{ fecha: string }[]} propios
 * @param {Date} [ahora]
 */
export function limpiarEventos(propios = [], ahora = new Date()) {
  const hoy = diaLocal(ahora);
  return propios.filter((e) => diasEntre(e.fecha, hoy) <= 1);
}
