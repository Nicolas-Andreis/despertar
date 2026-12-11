// Cálculos de Inicio, Cuerpo y Progreso (FUNCIONAMIENTO.md §3, §3b, §4 y §5).
// Todo se calcula desde las fechas guardadas: nunca se guarda un contador.

import { BENEFICIOS, BENEFICIOS_TEMA, TEMAS } from '../data/beneficios.js';
import { ETAPAS } from '../data/etapas.js';
import { DIA, MINUTO } from './tiempo.js';

/**
 * @typedef {{ cigsPorDia: number, cigsPorAtado: number, minutosPorCigarrillo: number,
 *   precios: { desde: string, precioAtado: number }[] }} Config
 */

const ms = (iso) => new Date(iso).getTime();

/**
 * Plata ahorrada entre dos momentos, con el precio que regía en cada tramo.
 * Antes del primer precio cargado se usa ese primer precio.
 * @param {Config} config
 * @param {number} desdeMs
 * @param {number} hastaMs
 */
export function plataEntre(config, desdeMs, hastaMs) {
  if (hastaMs <= desdeMs || !config.precios.length) return 0;
  const precios = [...config.precios].sort((a, b) => ms(a.desde) - ms(b.desde));
  let total = 0;
  precios.forEach((p, i) => {
    const ini = i === 0 ? -Infinity : ms(p.desde);
    const fin = i + 1 < precios.length ? ms(precios[i + 1].desde) : Infinity;
    const tramo = Math.min(hastaMs, fin) - Math.max(desdeMs, ini);
    if (tramo > 0) total += (tramo / DIA) * config.cigsPorDia * (p.precioAtado / config.cigsPorAtado);
  });
  return total;
}

/**
 * Plata de una cantidad de días con el precio actual (para "Tu primera semana vale $14.000").
 * @param {Config} config
 * @param {number} dias
 */
export function plataEnDias(config, dias) {
  const ultimo = [...config.precios].sort((a, b) => ms(a.desde) - ms(b.desde)).at(-1);
  if (!ultimo) return 0;
  return dias * config.cigsPorDia * (ultimo.precioAtado / config.cigsPorAtado);
}

/**
 * Cigarrillos no fumados (hacia abajo).
 * @param {Config} config
 * @param {number} msSinFumar
 */
export function noFumados(config, msSinFumar) {
  return Math.floor((Math.max(0, msSinFumar) / DIA) * config.cigsPorDia);
}

/**
 * Tiempo recuperado, en ms: lo que antes se iba en fumar.
 * @param {Config} config
 * @param {number} msSinFumar
 */
export function tiempoRecuperado(config, msSinFumar) {
  return (Math.max(0, msSinFumar) / DIA) * config.cigsPorDia * config.minutosPorCigarrillo * MINUTO;
}

/**
 * Etapa actual de la barra de Inicio.
 * Pasados los 15 años queda la última etapa completa.
 * @param {number} msSinFumar
 */
export function etapaActual(msSinFumar) {
  const min = Math.max(0, msSinFumar) / MINUTO;
  const indice = ETAPAS.findIndex((e) => min < e.hasta);
  if (indice === -1) {
    return { indice: ETAPAS.length - 1, etapa: ETAPAS.at(-1), progreso: 1, msFaltan: 0, completas: ETAPAS.length };
  }
  const etapa = ETAPAS[indice];
  return {
    indice,
    etapa,
    progreso: (min - etapa.desde) / (etapa.hasta - etapa.desde),
    msFaltan: (etapa.hasta - min) * MINUTO,
    completas: indice,
  };
}

/**
 * Estado de los beneficios con plazo (los de §1 más los de §1b que tienen `minutos`).
 * @param {number} msSinFumar
 * @param {string | null} [temaId] para filtrar por tema
 */
export function estadoBeneficios(msSinFumar, temaId = null) {
  const min = Math.max(0, msSinFumar) / MINUTO;
  const tema = temaId ? TEMAS.find((t) => t.id === temaId) : null;
  const delTiempo = tema ? BENEFICIOS.filter((b) => tema.hitos.includes(b.id)) : BENEFICIOS;
  const propios = BENEFICIOS_TEMA.filter((b) => !tema || b.tema === tema.id);
  const conPlazo = [...delTiempo, ...propios.filter((b) => b.minutos !== null)].sort((a, b) => a.minutos - b.minutos);
  const logrados = conPlazo.filter((b) => min >= b.minutos);
  const proximo = conPlazo.find((b) => min < b.minutos) ?? null;
  return {
    total: conPlazo.length,
    logrados,
    proximo: proximo && { ...proximo, msFaltan: (proximo.minutos - min) * MINUTO },
    lista: conPlazo.map((b) => ({ ...b, logrado: min >= b.minutos })),
    conElTiempo: propios.filter((b) => b.minutos === null),
  };
}

/**
 * Duración de un intento (el actual no tiene `fin`).
 * @param {{ inicio: string, fin?: string }} intento
 * @param {number} ahora
 */
const duracion = (intento, ahora) => Math.max(0, (intento.fin ? ms(intento.fin) : ahora) - ms(intento.inicio));

/**
 * Todos los intentos: el historial más el actual.
 * @param {{ intentos?: { inicio: string, fin: string }[], intentoActual: { inicio: string } | null }} datos
 */
const todos = (datos) => [...(datos.intentos ?? []), ...(datos.intentoActual ? [datos.intentoActual] : [])];

/**
 * Mejor racha, en ms (incluye el intento actual).
 * @param {any} datos
 * @param {number} [ahora]
 */
export function mejorRacha(datos, ahora = Date.now()) {
  return Math.max(0, ...todos(datos).map((i) => duracion(i, ahora)));
}

/**
 * Ganas superadas en total: las del detalle más las compactadas por mes.
 * @param {any} datos
 */
export function ganasTotales(datos) {
  const resumidas = Object.values(datos.ganasResumen ?? {}).reduce((s, m) => s + (m.total ?? 0), 0);
  return (datos.ganas ?? []).length + resumidas;
}

/**
 * Números de por vida (§3b): suman todos los intentos y no se reinician con un cigarrillo.
 * @param {any} datos
 * @param {number} [ahora]
 */
export function numerosDePorVida(datos, ahora = Date.now()) {
  const intentos = todos(datos);
  return {
    msSinFumar: intentos.reduce((s, i) => s + duracion(i, ahora), 0),
    plata: intentos.reduce((s, i) => s + plataEntre(datos.config, ms(i.inicio), i.fin ? ms(i.fin) : ahora), 0),
    ganas: ganasTotales(datos),
  };
}

/**
 * Todo lo del intento actual, junto (para Inicio).
 * @param {any} datos
 * @param {number} [ahora]
 */
export function resumenActual(datos, ahora = Date.now()) {
  const inicio = ms(datos.intentoActual.inicio);
  const msSinFumar = Math.max(0, ahora - inicio);
  return {
    msSinFumar,
    plata: plataEntre(datos.config, inicio, ahora),
    noFumados: noFumados(datos.config, msSinFumar),
    recuperado: tiempoRecuperado(datos.config, msSinFumar),
    ganas: ganasDelIntento(datos),
    etapa: etapaActual(msSinFumar),
    beneficios: estadoBeneficios(msSinFumar),
  };
}

/**
 * Ganas superadas en el intento actual (indicador de Inicio).
 * Las compactadas por mes cuentan si el mes es el del inicio o posterior.
 * @param {any} datos
 */
export function ganasDelIntento(datos) {
  if (!datos.intentoActual) return 0;
  const inicio = ms(datos.intentoActual.inicio);
  const mesInicio = datos.intentoActual.inicio.slice(0, 7);
  const detalle = (datos.ganas ?? []).filter((g) => ms(g.t) >= inicio).length;
  const resumidas = Object.entries(datos.ganasResumen ?? {})
    .filter(([mes]) => mes >= mesInicio)
    .reduce((s, [, m]) => s + (m.total ?? 0), 0);
  return detalle + resumidas;
}

/**
 * "Cuándo" de un beneficio que no trae texto propio (los de §1b): "1 año", "3 meses"…
 * @param {number} minutos
 */
export function cuandoDesdeMinutos(minutos) {
  const dias = minutos / 1440;
  if (dias >= 365) return dias / 365 === 1 ? '1 año' : `${Math.floor(dias / 365)} años`;
  if (dias >= 30) return dias / 30 === 1 ? '1 mes' : `${Math.floor(dias / 30)} meses`;
  if (dias >= 1) return dias === 1 ? '1 día' : `${Math.floor(dias)} días`;
  return `${Math.floor(minutos / 60)} horas`;
}
