import { describe, expect, it } from 'vitest';
import { columnasContador, textoContador } from './Contador.jsx';
import { DIA, HORA, MINUTO, SEGUNDO } from '../lib/tiempo.js';

const ver = (ms) => columnasContador(ms).map((c) => `${c.etiqueta} ${c.valor}`).join(' · ');

describe('tablero del contador', () => {
  it('primer mes: días, horas, minutos y segundos', () => {
    expect(ver(2 * DIA + 14 * HORA + 32 * MINUTO + 8 * SEGUNDO)).toBe('Días 02 · Horas 14 · Min 32 · Seg 08');
    expect(ver(5 * MINUTO)).toBe('Días 00 · Horas 00 · Min 05 · Seg 00');
    expect(ver(29 * DIA + 23 * HORA)).toBe('Días 29 · Horas 23 · Min 00 · Seg 00');
  });
  it('al cumplir el mes aparece Meses', () => {
    expect(ver(30 * DIA)).toBe('Mes 01 · Días 00 · Horas 00 · Min 00 · Seg 00');
    expect(ver(75 * DIA + HORA)).toBe('Meses 02 · Días 15 · Hora 01 · Min 00 · Seg 00');
  });
  it('al cumplir el año aparece Años, y nunca "12 meses"', () => {
    expect(ver(362 * DIA)).toBe('Meses 11 · Días 32 · Horas 00 · Min 00 · Seg 00');
    expect(ver(365 * DIA)).toBe('Año 01 · Meses 00 · Días 00 · Horas 00 · Min 00 · Seg 00');
    expect(ver(800 * DIA)).toBe('Años 02 · Meses 02 · Días 10 · Horas 00 · Min 00 · Seg 00');
  });
  it('texto para lectores de pantalla', () => {
    expect(textoContador(2 * DIA + 14 * HORA + 32 * MINUTO)).toBe('2 días, 14 horas y 32 minutos sin fumar');
    expect(textoContador(31 * DIA + 60 * MINUTO)).toBe('1 mes, 1 día, 1 hora y 0 minutos sin fumar');
  });
});
