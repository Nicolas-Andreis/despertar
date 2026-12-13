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

/** Colores de cada medalla (los mismos que Medalla.css). */
export const COLORES_MEDALLA = {
  tiempo: ['#A9CBB6', '#4F7F66'],
  especial: ['#F2D399', '#B9853C'],
  constancia: ['#B8D6E6', '#5F8EAD'],
  ahorro: ['#F1CDB3', '#C28A62'],
  plan: ['#CFCBF0', '#7E78C2'],
};

/**
 * Número y unidad de una medalla: "24" + "horas sin fumar", "6" + "meses sin fumar", "20" + "atados que no compré".
 * @param {{ id: string, categoria: string, titulo: string, detalle: string, meta: number }} m
 */
export function numeroMedalla(m) {
  if (m.categoria === 'tiempo' || m.categoria === 'especial') {
    const [numero, ...resto] = m.detalle.split(' ');
    return { numero, unidad: resto.join(' ') };
  }
  if (m.categoria === 'constancia') return { numero: String(m.meta), unidad: 'días seguidos sin fumar' };
  if (m.categoria === 'ahorro') return { numero: String(m.meta), unidad: 'atados que no compré' };
  return { numero: '', unidad: 'Armé mi plan para dejar de fumar' };
}

/**
 * Todo lo que va en la imagen y en el texto que acompaña al compartir.
 * Con `medalla`, la imagen es de esa medalla; sin ella, del tiempo que lleva.
 * @param {{ config: any, intentoActual: { inicio: string } }} datos
 * @param {{ plata?: boolean, noFumados?: boolean }} opciones las dos casillas (destildadas por defecto)
 * @param {number} [ahora]
 * @param {null | { id: string, categoria: string, titulo: string, detalle: string, simbolo: string, meta: number }} [medalla]
 */
export function logroParaCompartir(datos, opciones = {}, ahora = Date.now(), medalla = null) {
  const inicio = new Date(datos.intentoActual.inicio).getTime();
  const ms = Math.max(0, ahora - inicio);
  const { numero, unidad } = medalla ? numeroMedalla(medalla) : numeroLogro(ms);
  const extras = [];
  if (opciones.plata) extras.push(`${formatoPlata(plataEntre(datos.config, inicio, ahora))} ahorrados`);
  if (opciones.noFumados) {
    const n = noFumados(datos.config, ms);
    extras.push(`${entero.format(n)} ${n === 1 ? 'cigarrillo no fumado' : 'no fumados'}`);
  }
  const extra = extras.join(' · ');
  const base = medalla
    ? `Gané la medalla "${medalla.titulo}": ${medalla.detalle.charAt(0).toLowerCase()}${medalla.detalle.slice(1)}`
    : `Llevo ${numero} ${unidad}`;
  return {
    numero,
    unidad,
    extra,
    extras,
    titulo: medalla ? medalla.titulo : null,
    categoria: medalla ? medalla.categoria : 'tiempo',
    simbolo: medalla ? medalla.simbolo : 'sprout',
    texto: `${base}${extra ? ` (${extra})` : ''}. Un día a la vez.`,
  };
}
