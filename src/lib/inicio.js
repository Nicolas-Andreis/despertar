// Qué tarjetas muestra Inicio y con qué datos (FUNCIONAMIENTO.md §4, §13, §14; DISENO.md §7.2).

import { ETAPAS } from '../data/etapas.js';
import { ENTORNO } from '../data/listas.js';
import { DIA } from './tiempo.js';

/** Etiquetas cortas de las etapas, debajo de la barra. */
const MARCAS = ['3d', '1s', '2s', '1m', '3m', '6m', '1a', '2a', '5a', '10a', '15a'];
/** Las primeras 7 etapas son el primer año; después vienen las de años. */
const PRIMER_ANIO = 7;

/** Se guarda en `hitosVistos` cuando se cierra la tarjeta del entorno con "Listo por ahora". */
export const ENTORNO_CERRADO = 'entorno-cerrado';

/**
 * Encabezado y marcas de la barra de etapa.
 * Primer año: "ETAPA 3 DE 7" con 3d … 1a. Después: "AÑOS LIBRE" con 2a … 15a.
 * @param {number} indice índice en ETAPAS
 */
export function encabezadoEtapa(indice) {
  const primerAnio = indice < PRIMER_ANIO;
  const desde = primerAnio ? 0 : PRIMER_ANIO;
  const hasta = primerAnio ? PRIMER_ANIO : ETAPAS.length;
  return {
    eyebrow: primerAnio ? `Etapa ${indice + 1} de ${PRIMER_ANIO}` : 'Años libre',
    marcas: MARCAS.slice(desde, hasta).map((texto, i) => ({ texto, completa: desde + i < indice })),
  };
}

/**
 * Una razón por día, siempre la misma durante ese día (no cambia en cada segundo ni al volver a Inicio).
 * @param {{ id: string }[]} razones
 * @param {number} ahora
 */
export function razonDelDia(razones, ahora) {
  if (!razones.length) return null;
  const fecha = new Date(ahora);
  const dia = Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / DIA);
  return razones[dia % razones.length];
}

/**
 * La tarjeta del entorno se ve en la etapa 1, hasta que esté todo tildado o se cierre.
 * @param {{ entorno: string[], hitosVistos: string[] }} datos
 * @param {number} msSinFumar
 */
export function mostrarEntorno(datos, msSinFumar) {
  if (msSinFumar >= 3 * DIA) return false;
  if (datos.hitosVistos.includes(ENTORNO_CERRADO)) return false;
  return ENTORNO.some((item) => !datos.entorno.includes(item.id));
}
