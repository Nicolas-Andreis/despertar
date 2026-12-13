// Guía "Hoy", próxima meta, "Hoy no fumo" y tus horas difíciles (FUNCIONAMIENTO.md §16).

import { FRANJAS, METAS, NI_UNA_PITADA, TRAMOS } from '../data/guia.js';
import { MOMENTOS } from '../data/momentos.js';
import { MOMENTO_SIN_ELEGIR } from './ganas.js';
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

/** Hace falta este mínimo de ganas registradas para hablar de "tus horas difíciles". */
export const MIN_GANAS_HORAS = 3;

/**
 * Tus horas difíciles: la franja del día y el momento con más ganas en los últimos 30 días.
 * @param {any} datos
 * @param {number} [ahora]
 * @returns {null | { franja: string, momento: null | { id: string, etiqueta: string }, plan: string | null, total: number }}
 */
export function horasDificiles(datos, ahora = Date.now()) {
  const limite = ahora - 30 * DIA;
  const ganas = datos.ganas.filter((g) => new Date(g.t).getTime() >= limite);
  if (ganas.length < MIN_GANAS_HORAS) return null;

  const porFranja = new Map();
  const porMomento = new Map();
  for (const g of ganas) {
    const hora = Number(g.t.slice(11, 13)); // la hora local en que se guardó
    const franja = FRANJAS.find((f) => hora >= f.desde && hora < f.hasta);
    porFranja.set(franja.id, (porFranja.get(franja.id) ?? 0) + 1);
    if (g.d && g.d !== MOMENTO_SIN_ELEGIR) porMomento.set(g.d, (porMomento.get(g.d) ?? 0) + 1);
  }
  const mayor = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0];
  const [franjaId] = mayor(porFranja);
  const topMomento = porMomento.size ? mayor(porMomento) : null;
  const momento = topMomento && topMomento[1] >= 2 ? MOMENTOS.find((m) => m.id === topMomento[0]) ?? null : null;
  return {
    franja: FRANJAS.find((f) => f.id === franjaId).texto,
    momento: momento ? { id: momento.id, etiqueta: momento.etiqueta } : null,
    plan: momento ? datos.planes?.[momento.id] || null : null,
    total: ganas.length,
  };
}
