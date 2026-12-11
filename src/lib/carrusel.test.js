import { describe, expect, it } from 'vitest';
import { CADA_PLAN, crearBolsa, crearCarrusel, mezclar } from './carrusel.js';
import { CONSEJOS_GENERALES, CONSEJOS_POR_MOMENTO } from '../data/consejos.js';
import { FRASES_ANCLA } from '../data/frasesAncla.js';
import { RAZONES_SUGERIDAS } from '../data/razones.js';

/** Azar con semilla, para que los tests den siempre igual. */
function azarFijo(semilla = 42) {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const tomar = (sacar, n) => Array.from({ length: n }, () => sacar());
const primeras = (tarjeta, n) => Array.from({ length: n }, (_, i) => tarjeta(i));

describe('mezclar y bolsa', () => {
  it('mezclar no pierde ni repite elementos', () => {
    const lista = [1, 2, 3, 4, 5, 6, 7];
    expect([...mezclar(lista, azarFijo())].sort()).toEqual(lista);
  });

  it('la bolsa no repite hasta agotar', () => {
    const lista = ['a', 'b', 'c', 'd', 'e'];
    const sacar = crearBolsa(lista, azarFijo());
    const primeraVuelta = tomar(sacar, 5);
    expect([...primeraVuelta].sort()).toEqual(lista);
    const segundaVuelta = tomar(sacar, 5);
    expect([...segundaVuelta].sort()).toEqual(lista);
  });

  it('al volver a mezclar no repite el último de la vuelta anterior', () => {
    for (let semilla = 1; semilla < 200; semilla++) {
      const sacar = crearBolsa(['a', 'b', 'c'], azarFijo(semilla));
      const salida = tomar(sacar, 30);
      for (let i = 1; i < salida.length; i++) expect(salida[i]).not.toBe(salida[i - 1]);
    }
  });

  it('lista vacía devuelve null', () => {
    expect(crearBolsa([], azarFijo())()).toBeNull();
  });
});

describe('crearCarrusel', () => {
  const razones = RAZONES_SUGERIDAS;

  it('sin plan, sigue el patrón consejo → consejo → frase → consejo → razón → frase', () => {
    const sig = crearCarrusel({ momento: 'aburrido', razones, azar: azarFijo() });
    const tipos = primeras(sig, 12).map((t) => t.tipo);
    expect(tipos).toEqual([
      'consejo', 'consejo', 'frase', 'consejo', 'razon', 'frase',
      'consejo', 'consejo', 'frase', 'consejo', 'razon', 'frase',
    ]);
  });

  it('con plan, la primera tarjeta es "tu plan" y vuelve cada 6', () => {
    const plan = 'Me levanto y me lavo los dientes.';
    const sig = crearCarrusel({ momento: 'comida', plan, razones, azar: azarFijo() });
    const tarjetas = primeras(sig, 19);
    expect(tarjetas[0]).toEqual({ tipo: 'plan', id: 'plan-comida', texto: plan });
    tarjetas.forEach((t, i) => expect(t.tipo === 'plan').toBe(i % CADA_PLAN === 0));
    // entre planes sigue el patrón normal
    expect(tarjetas.slice(1, 6).map((t) => t.tipo)).toEqual(['consejo', 'consejo', 'frase', 'consejo', 'razon']);
  });

  it('un plan vacío o con espacios no cuenta', () => {
    const sig = crearCarrusel({ momento: 'comida', plan: '   ', razones, azar: azarFijo() });
    expect(sig(0).tipo).toBe('consejo');
  });

  it('los consejos son del momento o generales', () => {
    const validos = new Set([...CONSEJOS_POR_MOMENTO.comida, ...CONSEJOS_GENERALES].map((c) => c.id));
    const sig = crearCarrusel({ momento: 'comida', razones, azar: azarFijo() });
    primeras(sig, 60)
      .filter((t) => t.tipo === 'consejo')
      .forEach((t) => expect(validos.has(t.id)).toBe(true));
  });

  it('no repite consejos hasta agotarlos', () => {
    const total = CONSEJOS_POR_MOMENTO.aburrido.length + CONSEJOS_GENERALES.length; // 11
    const sig = crearCarrusel({ momento: 'aburrido', razones, azar: azarFijo() });
    const consejos = primeras(sig, 40).filter((t) => t.tipo === 'consejo').slice(0, total);
    expect(new Set(consejos.map((t) => t.id)).size).toBe(total);
  });

  it('"Saltar" (sin momento) y "Otro momento": solo consejos generales', () => {
    const generales = new Set(CONSEJOS_GENERALES.map((c) => c.id));
    for (const momento of [null, 'otro']) {
      const sig = crearCarrusel({ momento, razones, azar: azarFijo() });
      primeras(sig, 30)
        .filter((t) => t.tipo === 'consejo')
        .forEach((t) => expect(generales.has(t.id)).toBe(true));
    }
  });

  it('sin razones, ese lugar lo ocupa un consejo', () => {
    const sig = crearCarrusel({ momento: 'trabajo', razones: [], azar: azarFijo() });
    const tipos = primeras(sig, 6).map((t) => t.tipo);
    expect(tipos).toEqual(['consejo', 'consejo', 'frase', 'consejo', 'consejo', 'frase']);
  });

  it('pedir la misma posición da la misma tarjeta (para volver atrás)', () => {
    const sig = crearCarrusel({ momento: 'comida', razones, azar: azarFijo() });
    const cinco = sig(5);
    expect(sig(2)).toBe(sig(2));
    expect(sig(5)).toBe(cinco);
  });

  it('las tarjetas de razón traen emoji y texto; las frases son frases ancla', () => {
    const sig = crearCarrusel({ momento: 'trabajo', razones, azar: azarFijo() });
    const tarjetas = primeras(sig, 12);
    const razon = tarjetas.find((t) => t.tipo === 'razon');
    expect(razon.emoji).toBeTruthy();
    const frasesIds = new Set(FRASES_ANCLA.map((f) => f.id));
    tarjetas.filter((t) => t.tipo === 'frase').forEach((t) => expect(frasesIds.has(t.id)).toBe(true));
  });
});
