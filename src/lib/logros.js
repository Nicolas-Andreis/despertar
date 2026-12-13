// Logros y medallas (FUNCIONAMIENTO.md §17). Una medalla ganada queda para siempre,
// aunque haya un desliz: se guarda en `logros` con la fecha en que se ganó.

import { METAS } from '../data/guia.js';
import { noFumados } from './calculos.js';
import { claveDia } from './guia.js';
import { DIA, MINUTO, isoLocal } from './tiempo.js';

/**
 * @typedef {'tiempo' | 'especial' | 'constancia' | 'ahorro' | 'plan'} Categoria
 * @typedef {{ id: string, categoria: Categoria, titulo: string, detalle: string, simbolo: string,
 *   meta: number, unidad: 'ms' | 'dias' | 'atados' | 'plan' }} Logro
 */

/** Días para considerarse ex fumador (criterio de Russell, 6 meses) y no fumador (1 año). */
export const DIAS_EX_FUMADOR = 180;
export const DIAS_NO_FUMADOR = 365;

const ESPECIALES = {
  [DIAS_EX_FUMADOR * 24 * 60]: { titulo: 'Ex fumador', detalle: '6 meses sin fumar', simbolo: 'award' },
  [DIAS_NO_FUMADOR * 24 * 60]: { titulo: 'No fumador', detalle: '1 año sin fumar', simbolo: 'crown' },
};

/** @type {Logro[]} */
export const LOGROS = [
  { id: 'plan', categoria: 'plan', titulo: 'Primer paso', detalle: 'Armaste tu plan', simbolo: 'compass', meta: 1, unidad: 'plan' },
  ...[...METAS, { min: 2 * 365 * 24 * 60, texto: '2 años' }, { min: 5 * 365 * 24 * 60, texto: '5 años' }].map((m) => {
    const esp = ESPECIALES[m.min];
    return {
      id: `t-${m.min}`,
      categoria: /** @type {Categoria} */ (esp ? 'especial' : 'tiempo'),
      titulo: esp ? esp.titulo : m.texto,
      detalle: esp ? esp.detalle : `${m.texto} sin fumar`,
      simbolo: esp ? esp.simbolo : 'medal',
      meta: m.min * MINUTO,
      unidad: /** @type {'ms'} */ ('ms'),
    };
  }),
  ...[3, 7, 14, 30, 100].map((n) => ({
    id: `c-${n}`,
    categoria: /** @type {Categoria} */ ('constancia'),
    titulo: `${n} días seguidos`,
    detalle: `${n} días seguidos de "Hoy no fumo"`,
    simbolo: 'shield-check',
    meta: n,
    unidad: /** @type {'dias'} */ ('dias'),
  })),
  ...[5, 20, 50, 100, 365].map((n) => ({
    id: `a-${n}`,
    categoria: /** @type {Categoria} */ ('ahorro'),
    titulo: `${n} atados`,
    detalle: `${n} atados que no compraste`,
    simbolo: 'piggy-bank',
    meta: n,
    unidad: /** @type {'atados'} */ ('atados'),
  })),
];

/**
 * La racha más larga de "Hoy no fumo" (días locales seguidos).
 * @param {string[]} compromisos
 */
export function mejorRachaCompromisos(compromisos = []) {
  const dias = new Set(compromisos);
  let mejor = 0;
  for (const k of dias) {
    const [a, m, d] = k.split('-').map(Number);
    const ayer = claveDia(new Date(a, m - 1, d - 1, 12).getTime());
    if (dias.has(ayer)) continue; // no es el comienzo de una racha
    let n = 1;
    let f = new Date(a, m - 1, d + 1, 12);
    while (dias.has(claveDia(f.getTime()))) {
      n++;
      f = new Date(f.getFullYear(), f.getMonth(), f.getDate() + 1, 12);
    }
    mejor = Math.max(mejor, n);
  }
  return mejor;
}

/**
 * Cuánto lleva hacia cada tipo de logro (intento actual).
 * @param {any} datos
 * @param {number} ahora
 */
function avances(datos, ahora) {
  const ms = datos.intentoActual ? Math.max(0, ahora - new Date(datos.intentoActual.inicio).getTime()) : 0;
  const cigsPorAtado = datos.config.cigsPorAtado || 20;
  return {
    ms,
    dias: mejorRachaCompromisos(datos.compromisos),
    atados: datos.config.cigsPorDia ? noFumados(datos.config, ms) / cigsPorAtado : 0,
    plan: datos.preparacionVista && (datos.razones.length > 0 || Object.keys(datos.planes ?? {}).length > 0) ? 1 : 0,
  };
}

/**
 * Todas las medallas con su estado: ganada (y cuándo) o cuánto falta.
 * @param {any} datos
 * @param {number} [ahora]
 */
export function listaLogros(datos, ahora = Date.now()) {
  const av = avances(datos, ahora);
  const guardados = datos.logros ?? {};
  return LOGROS.map((l) => {
    const valor = av[l.unidad];
    const cumple = valor >= l.meta;
    const fecha = guardados[l.id] ?? null;
    return { ...l, ganado: Boolean(fecha) || cumple, fecha, progreso: Math.min(1, valor / l.meta), falta: Math.max(0, l.meta - valor) };
  });
}

/**
 * Medallas que se acaban de ganar y todavía no se festejaron (no están en `logros`).
 * @param {any} datos
 * @param {number} [ahora]
 */
export function logrosNuevos(datos, ahora = Date.now()) {
  const guardados = datos.logros ?? {};
  return listaLogros(datos, ahora).filter((l) => l.ganado && !guardados[l.id]);
}

/**
 * Guarda las medallas como ganadas (con la fecha de hoy). No cambia nada si ya estaban.
 * @param {any} datos
 * @param {string[]} ids
 * @param {number} [ahora]
 */
export function guardarLogros(datos, ids, ahora = Date.now()) {
  const guardados = datos.logros ?? {};
  const faltan = ids.filter((id) => !guardados[id]);
  if (!faltan.length) return datos;
  const fecha = isoLocal(new Date(ahora));
  return { ...datos, logros: { ...guardados, ...Object.fromEntries(faltan.map((id) => [id, fecha])) } };
}

/**
 * "Ex fumador en 5 meses" / "No fumador en 3 meses" / "Sos no fumador".
 * @param {number} msSinFumar
 * @returns {{ titulo: string, msFaltan: number } | null} null cuando ya es no fumador
 */
export function caminoNoFumador(msSinFumar) {
  if (msSinFumar < DIAS_EX_FUMADOR * DIA) return { titulo: 'ex fumador', msFaltan: DIAS_EX_FUMADOR * DIA - msSinFumar };
  if (msSinFumar < DIAS_NO_FUMADOR * DIA) return { titulo: 'no fumador', msFaltan: DIAS_NO_FUMADOR * DIA - msSinFumar };
  return null;
}
