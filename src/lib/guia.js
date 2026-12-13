// Guía "Hoy", próxima meta y "Hoy no fumo" (FUNCIONAMIENTO.md §16).

import { METAS, NI_UNA_PITADA, TRAMOS } from '../data/guia.js';
import { DIA, MINUTO } from './tiempo.js';

/** Las metas siguen año a año después de la lista. */
function metaN(i) {
  if (i < METAS.length) return METAS[i];
  const anios = i - METAS.length + 2;
  return { min: anios * 365 * 24 * 60, texto: `${anios} años` };
}

/** Cuánto se muestra "Cumpliste ..." después de llegar a una meta. */
export const MS_FESTEJO_META = 6 * 60 * MINUTO;

/**
 * La próxima meta corta y cuánto falta.
 * @param {number} msSinFumar
 * @returns {{ texto: string, msFaltan: number, progreso: number, cumplida: string | null }}
 */
export function proximaMeta(msSinFumar) {
  let i = 0;
  while (metaN(i).min * MINUTO <= msSinFumar) i++;
  const meta = metaN(i);
  const anterior = i > 0 ? metaN(i - 1) : null;
  const desde = anterior ? anterior.min * MINUTO : 0;
  const hasta = meta.min * MINUTO;
  return {
    texto: meta.texto,
    msFaltan: hasta - msSinFumar,
    progreso: (msSinFumar - desde) / (hasta - desde),
    cumplida: anterior && msSinFumar - desde < MS_FESTEJO_META ? anterior.texto : null,
  };
}

/**
 * Tramo de dificultad en el que está.
 * @param {number} msSinFumar
 */
export function tramoActual(msSinFumar) {
  const dias = msSinFumar / DIA;
  return TRAMOS.find((t) => dias >= t.desde && dias < t.hasta) ?? TRAMOS[TRAMOS.length - 1];
}

/**
 * La guía del día: día número, tramo, un consejo (cambia cada día) y si va "ni una pitada".
 * @param {number} msSinFumar
 */
export function guiaDelDia(msSinFumar) {
  const dia = Math.floor(msSinFumar / DIA) + 1;
  const tramo = tramoActual(msSinFumar);
  const consejo = tramo.consejos[(dia - 1 - Math.floor(tramo.desde)) % tramo.consejos.length];
  return { dia, tramo, consejo, niUnaPitada: dia <= 14 ? NI_UNA_PITADA : null };
}

/**
 * Mapa de los días difíciles: todos los tramos, marcando el actual y los ya pasados.
 * @param {number} msSinFumar
 */
export function mapaDificultad(msSinFumar) {
  const actual = tramoActual(msSinFumar);
  const iActual = TRAMOS.indexOf(actual);
  return TRAMOS.map((t, i) => ({ ...t, estado: i < iActual ? 'pasado' : i === iActual ? 'actual' : 'futuro' }));
}

/**
 * "2026-12-13" del día local.
 * @param {number} ahora
 */
export function claveDia(ahora) {
  const f = new Date(ahora);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

/** Se guardan hasta 400 días de "Hoy no fumo". */
const MAX_COMPROMISOS = 400;

/**
 * Marca "Hoy no fumo" para hoy. No cambia nada si ya estaba.
 * @param {any} datos
 * @param {number} [ahora]
 */
export function comprometerHoy(datos, ahora = Date.now()) {
  const hoy = claveDia(ahora);
  const lista = datos.compromisos ?? [];
  if (lista.includes(hoy)) return datos;
  return { ...datos, compromisos: [...lista, hoy].slice(-MAX_COMPROMISOS) };
}

/**
 * Estado de "Hoy no fumo": si ya se marcó hoy y cuántos días seguidos (dentro del intento actual).
 * @param {any} datos
 * @param {number} [ahora]
 */
export function estadoCompromiso(datos, ahora = Date.now()) {
  const lista = new Set(datos.compromisos ?? []);
  const hecho = lista.has(claveDia(ahora));
  const inicio = datos.intentoActual ? claveDia(new Date(datos.intentoActual.inicio).getTime()) : null;
  let seguidos = 0;
  const f = new Date(ahora);
  if (!hecho) f.setDate(f.getDate() - 1); // la racha cuenta hasta ayer si hoy todavía no
  for (;;) {
    const k = claveDia(f.getTime());
    if (!lista.has(k) || (inicio && k < inicio)) break;
    seguidos++;
    f.setDate(f.getDate() - 1);
  }
  return { hecho, seguidos };
}
