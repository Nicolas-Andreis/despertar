// Leer y guardar los datos de la app en localStorage, con migraciones y compactación.
// Todo vive en un solo key: `despertar:v1` (FUNCIONAMIENTO.md §10).

import { DIA } from './tiempo.js';

export const CLAVE = 'despertar:v1';
export const VERSION = 1;

/** Las ganas de más de 60 días se pasan a `ganasResumen`. */
export const DIAS_DETALLE_GANAS = 60;

/**
 * @typedef {{ t: string, d: string, i0?: number, i1?: number }} Gana
 * @typedef {{ inicio: string, fin: string, disparador?: string }} Intento
 * @typedef {{ desde: string, precioAtado: number }} Precio
 * @typedef {{
 *   version: number,
 *   config: { cigsPorDia: number | null, cigsPorAtado: number, minutosPorCigarrillo: number, precios: Precio[], tema: 'claro'|'oscuro'|'auto' },
 *   nombre: string,
 *   razones: { id: string, emoji: string, texto: string }[],
 *   intentoActual: { inicio: string } | null,
 *   intentos: Intento[],
 *   ganas: Gana[],
 *   ganasResumen: Record<string, Record<string, number>>,
 *   hitosVistos: string[],
 *   planes: Record<string, string>,
 *   entorno: string[],
 *   eventos: { id: string, nombre: string, fecha: string }[],
 *   eventosChecks: Record<string, string[]>,
 *   onboardingHecho: boolean,
 *   preparacionVista: boolean,   // ya pasó (o salteó) razones, plan y entorno
 *   compromisos: string[],       // días con "Hoy no fumo" ("2026-12-13")
 *   logros: Record<string, string>, // medallas ganadas → fecha (no se pierden con un desliz)
 * }} Datos
 */

/**
 * Datos de un usuario nuevo: la app arranca vacía (FUNCIONAMIENTO.md §1).
 * Cada uno carga lo suyo en el onboarding; hasta entonces `intentoActual` es null.
 * @returns {Datos}
 */
export function datosIniciales() {
  return {
    version: VERSION,
    config: {
      cigsPorDia: null,
      cigsPorAtado: 20,
      minutosPorCigarrillo: 3,
      precios: [],
      tema: 'auto',
    },
    nombre: '',
    razones: [],
    intentoActual: null,
    intentos: [],
    ganas: [],
    ganasResumen: {},
    hitosVistos: [],
    planes: {},
    entorno: [],
    eventos: [],
    eventosChecks: {},
    onboardingHecho: false,
    preparacionVista: false,
    compromisos: [],
    logros: {},
  };
}

/**
 * Lleva datos viejos a la versión actual. Completa lo que falte con los valores iniciales.
 * Cuando haya una versión 2, se agrega acá un `if (datos.version < 2) { ... }`.
 * @param {any} viejos
 * @returns {Datos}
 */
export function migrar(viejos) {
  const base = datosIniciales();
  const datos = { ...base, ...viejos, config: { ...base.config, ...(viejos.config ?? {}) } };
  datos.version = VERSION;
  return datos;
}

/**
 * Lee los datos guardados. Nunca tira error: si algo está mal, empieza de cero y avisa.
 * @param {Pick<Storage, 'getItem'>} [storage]
 * @returns {{ datos: Datos, aviso: null | 'json-roto' | 'migrado' }}
 */
export function leer(storage = globalThis.localStorage) {
  let crudo = null;
  try {
    crudo = storage.getItem(CLAVE);
  } catch {
    return { datos: datosIniciales(), aviso: null };
  }
  if (crudo === null) return { datos: datosIniciales(), aviso: null };

  let obj;
  try {
    obj = JSON.parse(crudo);
  } catch {
    return { datos: datosIniciales(), aviso: 'json-roto' };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { datos: datosIniciales(), aviso: 'json-roto' };
  }
  if (typeof obj.version !== 'number' || obj.version < VERSION) {
    return { datos: migrar(obj), aviso: 'migrado' };
  }
  return { datos: migrar(obj), aviso: null };
}

/**
 * Guarda los datos. Llamarla solo cuando algo cambia (nunca en cada tick).
 * @param {Datos} datos
 * @param {Pick<Storage, 'setItem'>} [storage]
 * @returns {boolean} false si no se pudo guardar (ej. almacenamiento lleno o modo privado)
 */
export function guardar(datos, storage = globalThis.localStorage) {
  try {
    storage.setItem(CLAVE, JSON.stringify(datos));
    return true;
  } catch {
    return false;
  }
}

/**
 * Pasa las ganas de más de 60 días a `ganasResumen`, agrupadas por mes ("2026-10").
 * El mes sale de la fecha tal como se guardó (hora local de ese momento).
 * Devuelve un objeto nuevo; no modifica el original.
 * @param {Datos} datos
 * @param {number} [ahora]
 * @returns {Datos}
 */
export function compactarGanas(datos, ahora = Date.now()) {
  const limite = ahora - DIAS_DETALLE_GANAS * DIA;
  const quedan = [];
  const resumen = structuredClone(datos.ganasResumen ?? {});
  let cambio = false;

  for (const g of datos.ganas) {
    if (new Date(g.t).getTime() >= limite) {
      quedan.push(g);
      continue;
    }
    cambio = true;
    const mes = g.t.slice(0, 7);
    const m = (resumen[mes] ??= { total: 0 });
    m.total += 1;
    m[g.d] = (m[g.d] ?? 0) + 1;
  }

  return cambio ? { ...datos, ganas: quedan, ganasResumen: resumen } : datos;
}
