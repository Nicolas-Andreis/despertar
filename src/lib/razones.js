// Barras segmentadas de "Mis razones" (FUNCIONAMIENTO.md §8, CONTENIDO.md §5).
// Un segmento por fase, todos del mismo ancho: la barra se mueve desde el primer día.

import { buscarRazon } from '../data/razones.js';
import { MINUTO, formatoDuracion } from './tiempo.js';
import { plataEnDias, plataEntre, tiempoRecuperado } from './calculos.js';
import { formatoPlata } from './formato.js';

/**
 * Avance sobre una lista de fases, con el valor medido en la misma unidad que `desde`/`hasta`.
 * @param {{ desde: number, hasta: number }[]} fases
 * @param {number} valor
 */
export function avanceFases(fases, valor) {
  const segmentos = fases.map((f) => Math.min(1, Math.max(0, (valor - f.desde) / (f.hasta - f.desde))));
  const completas = segmentos.filter((s) => s >= 1).length;
  const total = segmentos.reduce((s, x) => s + x, 0) / fases.length;
  const actual = completas < fases.length ? completas : null;
  return {
    segmentos,
    porcentaje: total,
    completas,
    terminada: actual === null,
    faseActual: actual,
    faltaParaProxima: actual === null ? 0 : fases[actual].hasta - valor,
  };
}

/** Los textos de r4 se completan con la plata del usuario. */
function textoPlata(texto, config) {
  return texto
    .replace('{plata7d}', formatoPlata(plataEnDias(config, 7)))
    .replace('{plata30d}', formatoPlata(plataEnDias(config, 30)))
    .replace('{plata365d}', formatoPlata(plataEnDias(config, 365)));
}

/**
 * Estado de una razón para mostrar su barra.
 * Devuelve null para las razones propias (sin fases) y para r8 (solo contador).
 * @param {string} id
 * @param {{ config: import('./calculos.js').Config, intentoActual: { inicio: string } }} datos
 * @param {number} [ahora]
 */
export function estadoRazon(id, datos, ahora = Date.now()) {
  const razon = buscarRazon(id);
  if (!razon || !razon.fases.length) return null;
  const inicio = new Date(datos.intentoActual.inicio).getTime();
  const msSinFumar = Math.max(0, ahora - inicio);
  const valor =
    razon.tipo === 'vida' ? tiempoRecuperado(datos.config, msSinFumar) / MINUTO : msSinFumar / MINUTO;
  const avance = avanceFases(razon.fases, valor);

  // Lo que falta para la próxima fase, en ms de tiempo sin fumar.
  // En r7 la meta es vida recuperada: se pasa a tiempo real con lo que se recupera por día.
  const porMinuto = razon.tipo === 'vida' ? (datos.config.cigsPorDia * datos.config.minutosPorCigarrillo) / 1440 : 1;
  const msFaltan = porMinuto > 0 ? (avance.faltaParaProxima / porMinuto) * MINUTO : 0;

  const fase = avance.faseActual === null ? null : razon.fases[avance.faseActual];
  let texto = fase ? fase.texto : razon.final?.texto ?? razon.fases.at(-1).texto;
  if (razon.tipo === 'plata') texto = textoPlata(texto, datos.config);
  if (razon.tipo === 'vida') texto = texto.replace('{tiempo}', formatoDuracion(valor * MINUTO));

  return {
    razon,
    ...avance,
    msFaltan,
    texto,
    fuente: fase?.fuente ?? razon.final?.fuente ?? '',
    plata: razon.tipo === 'plata' ? plataEntre(datos.config, inicio, ahora) : null,
    recuperado: razon.tipo === 'vida' ? valor * MINUTO : null,
  };
}
