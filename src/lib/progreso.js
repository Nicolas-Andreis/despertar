// Pantalla Progreso (FUNCIONAMIENTO.md §3, §3b, §6b y DISENO.md §7.6).

import { ETAPAS } from '../data/etapas.js';
import { MOMENTOS, buscarMomento } from '../data/momentos.js';
import { plataEntre } from './calculos.js';
import { DIA, MINUTO } from './tiempo.js';

const ms = (iso) => new Date(iso).getTime();

/**
 * Etapas completadas en el intento actual, con la fecha en que se completaron.
 * Solo las etapas con nombre de la barra (hasta "Un año libre" y después las de años).
 * @param {{ intentoActual: { inicio: string } }} datos
 * @param {number} [ahora]
 * @returns {{ numero: number, nombre: string, fecha: number }[]}
 */
export function etapasCompletadas(datos, ahora = Date.now()) {
  const inicio = ms(datos.intentoActual.inicio);
  return ETAPAS.filter((e) => inicio + e.hasta * MINUTO <= ahora).map((e) => ({
    numero: e.numero,
    nombre: e.nombre,
    fecha: inicio + e.hasta * MINUTO,
  }));
}

/**
 * Ganas superadas por momento ("¿cuándo te dan más ganas?"), de mayor a menor.
 * Suma el detalle y lo compactado por mes. Los momentos sin ganas no aparecen.
 * @param {{ ganas: { d: string }[], ganasResumen?: Record<string, Record<string, number>> }} datos
 */
export function ganasPorMomento(datos) {
  /** @type {Record<string, number>} */
  const cuenta = {};
  for (const g of datos.ganas) cuenta[g.d] = (cuenta[g.d] ?? 0) + 1;
  for (const mes of Object.values(datos.ganasResumen ?? {})) {
    for (const [id, n] of Object.entries(mes)) if (id !== 'total') cuenta[id] = (cuenta[id] ?? 0) + n;
  }
  const orden = (id) => MOMENTOS.findIndex((m) => m.id === id);
  return Object.entries(cuenta)
    .map(([id, total]) => {
      const m = buscarMomento(id);
      return { id, total, etiqueta: m?.etiqueta ?? 'Otro momento', emoji: m?.emoji ?? '✨' };
    })
    .sort((a, b) => b.total - a.total || orden(a.id) - orden(b.id));
}

/**
 * Ganas de las últimas `semanas` semanas (ventanas de 7 días hacia atrás desde ahora),
 * de la más vieja a la más nueva, con la intensidad promedio al entrar (si se cargó).
 * Alcanza con el detalle: las ganas se guardan con detalle 60 días.
 * @param {{ ganas: { t: string, i0?: number }[] }} datos
 * @param {number} [ahora]
 * @param {number} [semanas]
 */
export function ganasPorSemana(datos, ahora = Date.now(), semanas = 8) {
  const lista = Array.from({ length: semanas }, (_, i) => {
    const hasta = ahora - (semanas - 1 - i) * 7 * DIA;
    return { desde: hasta - 7 * DIA, hasta, total: 0, sumaI0: 0, conI0: 0 };
  });
  for (const g of datos.ganas) {
    const t = ms(g.t);
    const s = lista.find((x) => t > x.desde && t <= x.hasta);
    if (!s) continue;
    s.total += 1;
    if (g.i0) {
      s.sumaI0 += g.i0;
      s.conI0 += 1;
    }
  }
  return lista.map(({ desde, hasta, total, sumaI0, conI0 }) => ({
    desde, hasta, total, intensidad: conI0 ? sumaI0 / conI0 : null,
  }));
}

/**
 * Historial de intentos, del más nuevo al más viejo (el actual primero, sin `fin`).
 * @param {{ intentos: { inicio: string, fin: string, disparador?: string }[], intentoActual: { inicio: string }, config: any }} datos
 * @param {number} [ahora]
 */
export function historialIntentos(datos, ahora = Date.now()) {
  const todos = [...datos.intentos, { ...datos.intentoActual, actual: true }];
  return todos
    .map((i) => {
      const fin = i.fin ? ms(i.fin) : ahora;
      return {
        inicio: ms(i.inicio),
        fin: i.fin ? fin : null,
        actual: Boolean(i.actual),
        duracion: Math.max(0, fin - ms(i.inicio)),
        plata: plataEntre(datos.config, ms(i.inicio), fin),
        disparador: i.disparador ? buscarMomento(i.disparador)?.etiqueta ?? null : null,
      };
    })
    .reverse();
}
