import { describe, expect, it } from 'vitest';
import { formatoCrono, registrarGana, textoIntensidad, ultimoMomento } from './ganas.js';
import { datosIniciales } from './storage.js';

describe('registrarGana', () => {
  const cuando = new Date('2026-12-11T18:02:00Z');

  it('guarda momento e intensidades', () => {
    const d = registrarGana(datosIniciales(), { momento: 'cafe', i0: 4, i1: 2 }, cuando);
    expect(d.ganas).toHaveLength(1);
    expect(d.ganas[0]).toMatchObject({ d: 'cafe', i0: 4, i1: 2 });
    expect(new Date(d.ganas[0].t).getTime()).toBe(cuando.getTime());
  });

  it('sin intensidad no guarda esos campos (pesa menos)', () => {
    const d = registrarGana(datosIniciales(), { momento: 'comida', i0: null }, cuando);
    expect(Object.keys(d.ganas[0]).sort()).toEqual(['d', 't']);
  });

  it('ignora intensidades fuera de 1 a 5', () => {
    const d = registrarGana(datosIniciales(), { momento: 'comida', i0: 9, i1: 0 }, cuando);
    expect(d.ganas[0].i0).toBeUndefined();
    expect(d.ganas[0].i1).toBeUndefined();
  });

  it('"Saltar" se guarda como "otro"', () => {
    expect(registrarGana(datosIniciales(), { momento: null }, cuando).ganas[0].d).toBe('otro');
  });

  it('no modifica el original', () => {
    const original = datosIniciales();
    registrarGana(original, { momento: 'cafe' }, cuando);
    expect(original.ganas).toHaveLength(0);
  });
});

describe('ultimoMomento', () => {
  it('el de la última gana, salvo "otro"', () => {
    const d = { ...datosIniciales(), ganas: [{ t: 'x', d: 'cafe' }, { t: 'y', d: 'comida' }] };
    expect(ultimoMomento(d)).toBe('comida');
    expect(ultimoMomento({ ...d, ganas: [...d.ganas, { t: 'z', d: 'otro' }] })).toBeNull();
    expect(ultimoMomento(datosIniciales())).toBeNull();
  });
});

describe('textoIntensidad', () => {
  it('"Entraste en 4, salís en 2." + "La ola bajó."', () => {
    expect(textoIntensidad(4, 2)).toEqual({ resultado: 'Entraste en 4, salís en 2.', detalle: 'La ola bajó.' });
  });
  it('si no bajó, igual reconoce', () => {
    expect(textoIntensidad(3, 3).detalle).toBe('Igual no fumaste. Eso es lo que cuenta.');
  });
  it('sin las dos, nada', () => {
    expect(textoIntensidad(4, null)).toBeNull();
    expect(textoIntensidad(undefined, 2)).toBeNull();
  });
});

describe('formatoCrono', () => {
  it('5:00, 4:32, 0:00', () => {
    expect(formatoCrono(5 * 60 * 1000)).toBe('5:00');
    expect(formatoCrono(272 * 1000)).toBe('4:32');
    expect(formatoCrono(271.2 * 1000)).toBe('4:32'); // redondea hacia arriba: no muestra 0:00 antes de tiempo
    expect(formatoCrono(-5)).toBe('0:00');
  });
});
