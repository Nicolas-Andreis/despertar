// Ajustes (FUNCIONAMIENTO.md §11, §12 y §13): editar datos, precio, eventos y respaldo.

import { LIMITES, NOMBRE_MAX, errorInicio } from './onboarding.js';
import { VERSION, datosIniciales, migrar } from './storage.js';
import { isoLocal } from './tiempo.js';

export const EVENTO_NOMBRE_MAX = 40;

/**
 * Errores al editar "Mis datos". Objeto vacío = todo bien.
 * @param {{ cigsPorDia: number | null, cigsPorAtado: number | null, minutosPorCigarrillo: number | null }} r
 */
export function erroresMisDatos(r) {
  /** @type {Record<string, string>} */
  const errores = {};
  for (const campo of ['cigsPorDia', 'cigsPorAtado', 'minutosPorCigarrillo']) {
    const { min, max } = LIMITES[campo];
    const v = r[campo];
    if (v === null || v === undefined) errores[campo] = 'Falta completar';
    else if (!Number.isInteger(v) || v < min || v > max) errores[campo] = `Tiene que estar entre ${min} y ${max}`;
  }
  return errores;
}

/**
 * Guarda nombre y consumo (sin tocar el precio ni el historial).
 * @param {import('./storage.js').Datos} datos
 * @param {{ nombre: string, cigsPorDia: number, cigsPorAtado: number, minutosPorCigarrillo: number }} r
 */
export function guardarMisDatos(datos, r) {
  if (Object.keys(erroresMisDatos(r)).length) return datos;
  return {
    ...datos,
    nombre: r.nombre.trim().slice(0, NOMBRE_MAX),
    config: { ...datos.config, cigsPorDia: r.cigsPorDia, cigsPorAtado: r.cigsPorAtado, minutosPorCigarrillo: r.minutosPorCigarrillo },
  };
}

/**
 * Error al corregir el inicio del intento actual: no en el futuro ni antes de que terminara el intento anterior.
 * @param {import('./storage.js').Datos} datos
 * @param {string} inicioIso
 * @param {number} [ahora]
 */
export function errorNuevoInicio(datos, inicioIso, ahora = Date.now()) {
  const error = errorInicio(inicioIso, ahora);
  if (error) return error;
  const ultimo = datos.intentos.at(-1);
  if (ultimo && new Date(inicioIso).getTime() < new Date(ultimo.fin).getTime()) {
    return 'No puede ser antes de tu último cigarrillo registrado';
  }
  return null;
}

/**
 * Corrige la fecha y hora de inicio del intento actual.
 * @param {import('./storage.js').Datos} datos
 * @param {string} inicioIso
 * @param {number} [ahora]
 */
export function cambiarInicio(datos, inicioIso, ahora = Date.now()) {
  if (errorNuevoInicio(datos, inicioIso, ahora)) return datos;
  return { ...datos, intentoActual: { ...datos.intentoActual, inicio: inicioIso } };
}

/** Precio que rige ahora (el último del historial). @param {{ precios: { desde: string, precioAtado: number }[] }} config */
export const precioActual = (config) =>
  [...config.precios].sort((a, b) => new Date(a.desde).getTime() - new Date(b.desde).getTime()).at(-1) ?? null;

/** @param {number | null} precio */
export function errorPrecio(precio) {
  const { min, max } = LIMITES.precioAtado;
  if (precio === null || precio === undefined) return 'Escribí el precio nuevo';
  if (precio < min || precio > max) return `Tiene que estar entre ${min} y ${max.toLocaleString('es-AR')}`;
  return null;
}

/**
 * Actualizar precio: no pisa el anterior, agrega un tramo nuevo desde ahora (FUNCIONAMIENTO.md §3).
 * @param {import('./storage.js').Datos} datos
 * @param {number} precioAtado
 * @param {Date} [ahora]
 */
export function actualizarPrecio(datos, precioAtado, ahora = new Date()) {
  if (errorPrecio(precioAtado)) return datos;
  if (precioActual(datos.config)?.precioAtado === precioAtado) return datos;
  return {
    ...datos,
    config: { ...datos.config, precios: [...datos.config.precios, { desde: isoLocal(ahora), precioAtado }] },
  };
}

/** Fecha local "AAAA-MM-DD". @param {Date} d */
export const diaLocal = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Error al agregar un evento propio.
 * @param {string} nombre
 * @param {string} fecha "AAAA-MM-DD"
 * @param {Date} [ahora]
 */
export function errorEvento(nombre, fecha, ahora = new Date()) {
  if (!nombre.trim()) return 'Poné un nombre';
  if (nombre.trim().length > EVENTO_NOMBRE_MAX) return `Máximo ${EVENTO_NOMBRE_MAX} caracteres`;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return 'Elegí la fecha';
  if (fecha < diaLocal(ahora)) return 'Esa fecha ya pasó';
  return null;
}

/**
 * Agrega un evento propio, ordenado por fecha.
 * @param {{ id: string, nombre: string, fecha: string }[]} eventos
 * @param {string} nombre
 * @param {string} fecha
 * @param {Date} [ahora]
 */
export function agregarEvento(eventos, nombre, fecha, ahora = new Date()) {
  if (errorEvento(nombre, fecha, ahora)) return eventos;
  const nuevo = { id: `e-${ahora.getTime().toString(36)}`, nombre: nombre.trim(), fecha };
  return [...eventos, nuevo].sort((a, b) => a.fecha.localeCompare(b.fecha));
}

/** @param {{ id: string }[]} eventos @param {string} id */
export const quitarEvento = (eventos, id) => eventos.filter((e) => e.id !== id);

/** Nombre del archivo de respaldo: despertar-respaldo-AAAA-MM-DD.json. @param {Date} [ahora] */
export const nombreRespaldo = (ahora = new Date()) => `despertar-respaldo-${diaLocal(ahora)}.json`;

/** Contenido del respaldo (los mismos datos que guarda la app). @param {import('./storage.js').Datos} datos */
export const textoRespaldo = (datos) => JSON.stringify(datos, null, 2);

/**
 * Lee un archivo de respaldo. Valida que sea de Despertar y de una versión que la app entiende.
 * @param {string} texto
 * @returns {{ datos: import('./storage.js').Datos } | { error: string }}
 */
export function leerRespaldo(texto) {
  let obj;
  try {
    obj = JSON.parse(texto);
  } catch {
    return { error: 'Ese archivo no es un respaldo de Despertar.' };
  }
  const valido =
    obj && typeof obj === 'object' && !Array.isArray(obj) &&
    typeof obj.version === 'number' &&
    obj.config && typeof obj.config === 'object' &&
    Array.isArray(obj.config.precios) && Array.isArray(obj.intentos ?? []) && Array.isArray(obj.ganas ?? []);
  if (!valido) return { error: 'Ese archivo no es un respaldo de Despertar.' };
  if (obj.version > VERSION) return { error: 'El respaldo es de una versión más nueva de la app. Actualizala y probá de nuevo.' };
  const datos = migrar(obj);
  if (!datos.onboardingHecho || !datos.intentoActual?.inicio || Number.isNaN(new Date(datos.intentoActual.inicio).getTime())) {
    return { error: 'El respaldo está incompleto.' };
  }
  return { datos };
}

/** Borrar todo: la app vuelve a quedar vacía, como recién instalada. */
export const borrarTodo = () => datosIniciales();
