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

/**
 * Etiqueta corta del final de una fase, para las marcas debajo de la barra del detalle.
 * Ej.: 20 → "20 min", 720 → "12 h", 4320 → "3 d", 20160 → "2 sem", 259200 → "6 meses", 525600 → "1 año".
 * @param {number} minutos
 */
export function etiquetaFase(minutos) {
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 1440) return `${Math.round(minutos / 60)} h`;
  const dias = Math.round(minutos / 1440);
  if (dias % 365 === 0) return dias === 365 ? '1 año' : `${dias / 365} años`;
  if (dias < 7) return `${dias} d`;
  if (dias % 7 === 0 && dias <= 84) return `${dias / 7} sem`;
  if (dias % 30 === 0) return dias === 30 ? '1 mes' : `${dias / 30} meses`;
  return `${dias} d`;
}

/**
 * Todo lo que muestra el detalle de una razón con fases (DISENO.md §7.5b, FUNCIONAMIENTO.md §8).
 * Devuelve null para las razones propias y para r8.
 * @param {string} id
 * @param {Parameters<typeof estadoRazon>[1]} datos
 * @param {number} [ahora]
 */
export function detalleRazon(id, datos, ahora = Date.now()) {
  const estado = estadoRazon(id, datos, ahora);
  if (!estado) return null;
  const { razon } = estado;
  const fases = razon.fases.map((f, i) => {
    let texto = f.texto;
    if (razon.tipo === 'plata') texto = textoPlata(texto, datos.config);
    if (razon.tipo === 'vida') {
      // La fase actual muestra lo recuperado hasta ahora; una completa, lo que se juntó en ella.
      const min = i === estado.faseActual ? estado.recuperado / MINUTO : f.hasta;
      texto = texto.replace('{tiempo}', formatoDuracion(min * MINUTO));
    }
    const situacion = i < estado.completas ? 'ok' : i === estado.faseActual ? 'actual' : 'futura';
    return { texto, fuente: f.fuente ?? '', marca: etiquetaFase(f.hasta), situacion, avance: estado.segmentos[i] };
  });
  return { ...estado, fases, final: razon.final };
}

/**
 * Las razones del usuario con su estado (null si no tiene barra), en el orden en que las eligió.
 * @param {{ razones: { id: string, emoji: string, texto: string }[] } & Parameters<typeof estadoRazon>[1]} datos
 * @param {number} [ahora]
 */
export function listaRazones(datos, ahora = Date.now()) {
  return datos.razones.map((r) => ({ ...r, estado: estadoRazon(r.id, datos, ahora) }));
}
