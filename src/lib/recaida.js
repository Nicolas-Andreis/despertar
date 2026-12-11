// Recaída (FUNCIONAMIENTO.md §7): un cigarrillo reinicia el contador, pero nada de lo logrado se borra.

import { CONSEJOS_POR_MOMENTO, CONSEJOS_GENERALES } from '../data/consejos.js';
import { estadoBeneficios, mejorRacha, numerosDePorVida } from './calculos.js';
import { estadoRazon } from './razones.js';
import { DIA, HORA, MINUTO, isoLocal, plural } from './tiempo.js';

/** Cuánto hay que mantener apretado "Mantené presionado". */
export const MANTENER_MS = 2000;
const CONSEJOS_EN_APOYO = 3;

/**
 * Duración en la unidad más grande: "5 días", "14 horas", "40 minutos".
 * @param {number} ms
 */
export function duracionLarga(ms) {
  const m = Math.max(0, ms);
  if (m >= DIA) return plural(Math.floor(m / DIA), 'día', 'días');
  if (m >= HORA) return plural(Math.floor(m / HORA), 'hora', 'horas');
  return plural(Math.floor(m / MINUTO), 'minuto', 'minutos');
}

/**
 * Todo lo que muestra la pantalla de apoyo, calculado antes de reiniciar.
 * @param {any} datos
 * @param {string | null} disparador momento elegido (o null si se salteó)
 * @param {number} [ahora]
 */
export function apoyoRecaida(datos, disparador, ahora = Date.now()) {
  const msLogrado = Math.max(0, ahora - new Date(datos.intentoActual.inicio).getTime());
  const recuperando = datos.razones.filter((r) => {
    const e = estadoRazon(r.id, datos, ahora);
    return e && e.completas > 0;
  });
  const propios = (disparador && CONSEJOS_POR_MOMENTO[disparador]) || [];
  const consejos = (propios.length ? propios : CONSEJOS_GENERALES).slice(0, CONSEJOS_EN_APOYO);
  const porVida = numerosDePorVida(datos, ahora);
  return {
    msLogrado,
    beneficios: estadoBeneficios(msLogrado).logrados.length,
    mejorRacha: mejorRacha(datos, ahora),
    diasTotales: porVida.msSinFumar,
    ganasTotales: porVida.ganas,
    recuperando,
    consejos,
  };
}

/**
 * Límites para "Fue a otra hora": entre el inicio del intento y ahora.
 * Devuelve la fecha válida más cercana (ms).
 * @param {any} datos
 * @param {number} cuandoMs
 * @param {number} [ahora]
 */
export function horaValida(datos, cuandoMs, ahora = Date.now()) {
  const inicio = new Date(datos.intentoActual.inicio).getTime();
  if (!Number.isFinite(cuandoMs)) return ahora;
  return Math.min(ahora, Math.max(inicio, cuandoMs));
}

/**
 * Cierra el intento actual (guardándolo en el historial) y empieza uno nuevo desde `cuando`.
 * @param {any} datos
 * @param {{ cuando?: number, disparador?: string | null }} r
 * @param {number} [ahora]
 */
export function registrarRecaida(datos, { cuando, disparador = null } = {}, ahora = Date.now()) {
  const fin = isoLocal(new Date(horaValida(datos, cuando ?? ahora, ahora)));
  const terminado = { inicio: datos.intentoActual.inicio, fin, ...(disparador ? { disparador } : {}) };
  return {
    ...datos,
    intentos: [...(datos.intentos ?? []), terminado],
    intentoActual: { inicio: fin },
  };
}
