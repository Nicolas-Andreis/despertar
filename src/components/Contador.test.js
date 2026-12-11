import { describe, expect, it } from 'vitest';
import { vistaContador } from './Contador.jsx';
import { DIA, HORA, MINUTO, SEGUNDO } from '../lib/tiempo.js';

describe('vistaContador: nunca un 0 en grande', () => {
  it('primeros minutos: minutos en grande', () => {
    expect(vistaContador(12 * MINUTO + 5 * SEGUNDO)).toEqual({ grande: 12, unidad: 'minutos sin fumar', chips: ['05 s'] });
    expect(vistaContador(MINUTO).unidad).toBe('minuto sin fumar');
  });
  it('primer día: horas en grande', () => {
    expect(vistaContador(15 * HORA + 53 * MINUTO + 8 * SEGUNDO)).toEqual({ grande: 15, unidad: 'horas sin fumar', chips: ['53 m', '08 s'] });
    expect(vistaContador(HORA).unidad).toBe('hora sin fumar');
  });
  it('desde las 24 h: días en grande con horas, minutos y segundos', () => {
    expect(vistaContador(DIA + 2 * HORA + 3 * MINUTO + 4 * SEGUNDO)).toEqual({ grande: 1, unidad: 'día sin fumar', chips: ['02 h', '03 m', '04 s'] });
    expect(vistaContador(2 * DIA + 14 * HORA).unidad).toBe('días sin fumar');
  });
});
