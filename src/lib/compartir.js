// Datos de la imagen para compartir un logro (FUNCIONAMIENTO.md §15, DISENO.md §7.9).
// Solo arma los textos: el dibujo está en components/imagenLogro.js. El nombre no aparece nunca.

import { noFumados, plataEntre } from './calculos.js';
import { formatoPlata } from './formato.js';
import { DIA, HORA } from './tiempo.js';

const entero = new Intl.NumberFormat('es-AR');

/**
 * El número grande y su unidad: horas el primer día, días hasta el año y después años.
 * @param {number} msSinFumar
 */
export function numeroLogro(msSinFumar) {
  const ms = Math.max(0, msSinFumar);
  if (ms < DIA) {
    const h = Math.floor(ms / HORA);
    return { numero: String(h), unidad: h === 1 ? 'hora sin fumar' : 'horas sin fumar' };
  }
  const dias = Math.floor(ms / DIA);
  if (dias < 365) return { numero: entero.format(dias), unidad: dias === 1 ? 'día sin fumar' : 'días sin fumar' };
  const anios = Math.floor(dias / 365);
  return { numero: String(anios), unidad: anios === 1 ? 'año sin fumar' : 'años sin fumar' };
}

/**
 * Todo lo que va en la imagen y en el texto que acompaña al compartir.
 * @param {{ config: any, intentoActual: { inicio: string } }} datos
 * @param {{ plata?: boolean, noFumados?: boolean }} opciones las dos casillas (destildadas por defecto)
 * @param {number} [ahora]
 */
export function logroParaCompartir(datos, opciones = {}, ahora = Date.now()) {
  const inicio = new Date(datos.intentoActual.inicio).getTime();
  const ms = Math.max(0, ahora - inicio);
  const { numero, unidad } = numeroLogro(ms);
  const extras = [];
  if (opciones.plata) extras.push(`${formatoPlata(plataEntre(datos.config, inicio, ahora))} ahorrados`);
  if (opciones.noFumados) {
    const n = noFumados(datos.config, ms);
    extras.push(`${entero.format(n)} ${n === 1 ? 'cigarrillo no fumado' : 'no fumados'}`);
  }
  const extra = extras.join(' · ');
  return {
    numero,
    unidad,
    extra,
    texto: `Llevo ${numero} ${unidad}${extra ? ` (${extra})` : ''}. Un día a la vez.`,
  };
}
