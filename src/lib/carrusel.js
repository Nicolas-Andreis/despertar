// Orden de las tarjetas del carrusel de "Tengo ganas" (FUNCIONAMIENTO.md §6).

import { consejosPara } from '../data/consejos.js';
import { FRASES_ANCLA } from '../data/frasesAncla.js';

/**
 * @typedef {'plan' | 'consejo' | 'frase' | 'razon'} TipoTarjeta
 * @typedef {{ tipo: TipoTarjeta, id: string, texto: string, emoji?: string }} Tarjeta
 */

/** Patrón de una tanda: consejo → consejo → frase → consejo → razón → frase → … */
export const PATRON = /** @type {const} */ (['consejo', 'consejo', 'frase', 'consejo', 'razon', 'frase']);

/** El plan propio vuelve a aparecer cada esta cantidad de tarjetas. */
export const CADA_PLAN = 6;

/**
 * Mezcla una lista (Fisher-Yates). `azar` devuelve un número en [0, 1).
 * @template T
 * @param {T[]} lista
 * @param {() => number} azar
 * @returns {T[]}
 */
export function mezclar(lista, azar) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/**
 * "Bolsa": saca elementos mezclados sin repetir hasta agotarlos, después vuelve a mezclar.
 * Al volver a mezclar evita que el primero nuevo sea igual al último que salió.
 * @template T
 * @param {T[]} lista
 * @param {() => number} azar
 * @returns {() => T | null}
 */
export function crearBolsa(lista, azar) {
  let pila = [];
  let ultimo = null;
  return () => {
    if (lista.length === 0) return null;
    if (pila.length === 0) {
      pila = mezclar(lista, azar);
      if (pila.length > 1 && pila[pila.length - 1] === ultimo) {
        [pila[0], pila[pila.length - 1]] = [pila[pila.length - 1], pila[0]];
      }
    }
    ultimo = pila.pop();
    return ultimo;
  };
}

/**
 * Crea el carrusel para un momento. Devuelve `tarjeta(i)`: la tarjeta número i (desde 0).
 * Las tarjetas se generan en orden y se guardan, así pedir la misma i siempre da la misma
 * (sirve para volver atrás con swipe y para que React pueda renderizar dos veces sin problema).
 * @param {{
 *   momento: string | null,                      // null si se tocó "Saltar"
 *   plan?: string,                               // plan propio para ese momento (§6c)
 *   razones?: { id: string, emoji: string, texto: string }[],
 *   azar?: () => number,
 * }} opciones
 * @returns {(i: number) => Tarjeta}
 */
export function crearCarrusel({ momento, plan, razones = [], azar = Math.random }) {
  const consejos = crearBolsa(consejosPara(momento), azar);
  const frases = crearBolsa(FRASES_ANCLA, azar);
  const bolsaRazones = crearBolsa(razones, azar);
  const tienePlan = Boolean(plan && plan.trim());

  let n = 0; // tarjetas entregadas
  let paso = 0; // posición en PATRON

  /** @returns {Tarjeta} */
  const generar = () => {
    const indice = n++;
    if (tienePlan && indice % CADA_PLAN === 0) {
      return { tipo: 'plan', id: `plan-${momento}`, texto: plan.trim() };
    }

    let tipo = PATRON[paso % PATRON.length];
    paso++;
    if (tipo === 'razon' && razones.length === 0) tipo = 'consejo';

    if (tipo === 'consejo') {
      const c = consejos();
      return { tipo, id: c.id, texto: c.texto };
    }
    if (tipo === 'frase') {
      const f = frases();
      return { tipo, id: f.id, texto: f.texto };
    }
    const r = bolsaRazones();
    return { tipo: 'razon', id: r.id, texto: r.texto, emoji: r.emoji };
  };

  /** @type {Tarjeta[]} */
  const generadas = [];
  return (i) => {
    while (generadas.length <= i) generadas.push(generar());
    return generadas[i];
  };
}
