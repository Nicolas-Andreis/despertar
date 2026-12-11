// Onboarding mínimo: validar lo que carga el usuario y guardarlo (FUNCIONAMIENTO.md §1).

/**
 * @typedef {{
 *   nombre: string,
 *   inicio: string,            // ISO con zona
 *   cigsPorDia: number | null,
 *   cigsPorAtado: number | null,
 *   precioAtado: number | null,
 *   minutosPorCigarrillo: number | null,
 * }} Respuestas
 */

export const LIMITES = {
  cigsPorDia: { min: 1, max: 200 },
  cigsPorAtado: { min: 1, max: 100 },
  precioAtado: { min: 1, max: 100_000_000 },
  minutosPorCigarrillo: { min: 1, max: 60 },
};

export const NOMBRE_MAX = 30;

/**
 * Convierte lo que se escribió en un input a número (acepta "2.500" y "2500,50"). Vacío → null.
 * @param {string} texto
 * @returns {number | null}
 */
export function aNumero(texto) {
  const limpio = String(texto).trim().replace(/\./g, '').replace(',', '.');
  if (limpio === '') return null;
  const n = Number(limpio);
  return Number.isFinite(n) ? n : null;
}

/**
 * Errores del paso "¿Cuánto fumabas?". Objeto vacío = todo bien.
 * @param {Pick<Respuestas, 'cigsPorDia' | 'cigsPorAtado' | 'precioAtado' | 'minutosPorCigarrillo'>} r
 * @returns {Partial<Record<keyof LIMITES, string>>}
 */
export function erroresConsumo(r) {
  /** @type {Partial<Record<keyof LIMITES, string>>} */
  const errores = {};
  for (const [campo, { min, max }] of Object.entries(LIMITES)) {
    const v = r[campo];
    if (v === null || v === undefined) errores[campo] = 'Falta completar';
    else if (v < min || v > max) errores[campo] = `Tiene que estar entre ${min} y ${max.toLocaleString('es-AR')}`;
  }
  return errores;
}

/**
 * Error de la fecha del último cigarrillo (no puede ser en el futuro).
 * @param {string} inicioIso
 * @param {number} [ahora]
 * @returns {string | null}
 */
export function errorInicio(inicioIso, ahora = Date.now()) {
  const t = new Date(inicioIso).getTime();
  if (Number.isNaN(t)) return 'Elegí una fecha y hora';
  if (t > ahora + 60_000) return 'No puede ser en el futuro';
  return null;
}

/**
 * Lo que se muestra en vivo debajo del consumo: "Eso eran 1 hora 40 min por día y $2.000 por día."
 * @param {Pick<Respuestas, 'cigsPorDia' | 'cigsPorAtado' | 'precioAtado' | 'minutosPorCigarrillo'>} r
 * @returns {{ minutosPorDia: number, gastoPorDia: number } | null}
 */
export function derivados(r) {
  if (Object.keys(erroresConsumo(r)).length > 0) return null;
  return {
    minutosPorDia: r.cigsPorDia * r.minutosPorCigarrillo,
    gastoPorDia: (r.cigsPorDia * r.precioAtado) / r.cigsPorAtado,
  };
}

/**
 * Guarda las respuestas del onboarding mínimo. Devuelve datos nuevos.
 * @param {import('./storage.js').Datos} datos
 * @param {Respuestas} r
 */
export function completarOnboarding(datos, r) {
  return {
    ...datos,
    nombre: r.nombre.trim().slice(0, NOMBRE_MAX),
    config: {
      ...datos.config,
      cigsPorDia: r.cigsPorDia,
      cigsPorAtado: r.cigsPorAtado,
      minutosPorCigarrillo: r.minutosPorCigarrillo,
      precios: [{ desde: r.inicio, precioAtado: r.precioAtado }],
    },
    intentoActual: { inicio: r.inicio },
    onboardingHecho: true,
  };
}
