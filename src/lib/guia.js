// Guía de la etapa: tramos de dificultad, consejo del día y "ni una pitada" (FUNCIONAMIENTO.md §16).

import { NI_UNA_PITADA, TRAMOS } from '../data/guia.js';
import { DIA } from './tiempo.js';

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
