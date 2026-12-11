import { describe, expect, it } from 'vitest';
import { DIA, HORA, MINUTO, SEGUNDO, formatoContador, formatoDuracion, formatoEn, formatoLibreDesde, isoLocal, msDesde, partes } from './tiempo.js';

// Caso de referencia de CLAUDE.md: 2 días 14:32:08
const CASO = 2 * DIA + 14 * HORA + 32 * MINUTO + 8 * SEGUNDO;

describe('msDesde', () => {
  it('calcula desde la fecha guardada con zona', () => {
    const inicio = '2026-03-01T08:00:00-03:00';
    const ahora = new Date('2026-03-03T22:32:08-03:00').getTime();
    expect(msDesde(inicio, ahora)).toBe(CASO);
  });
  it('nunca da negativo (fecha en el futuro)', () => {
    expect(msDesde('2030-01-01T00:00:00-03:00', 0)).toBe(0);
  });
});

describe('partes', () => {
  it('parte el caso de referencia', () => {
    expect(partes(CASO)).toEqual({ dias: 2, horas: 14, minutos: 32, segundos: 8 });
  });
});

describe('formatoContador', () => {
  it('"2 días 14:32:08"', () => expect(formatoContador(CASO)).toBe('2 días 14:32:08'));
  it('singular con 1 día', () => expect(formatoContador(DIA + 5 * SEGUNDO)).toBe('1 día 00:00:05'));
  it('cero', () => expect(formatoContador(0)).toBe('0 días 00:00:00'));
});

describe('formatoDuracion', () => {
  it('menos de un día: "4 h 20 min"', () => expect(formatoDuracion(4 * HORA + 20 * MINUTO)).toBe('4 h 20 min'));
  it('un día justo de tiempo recuperado: "2 h"', () => expect(formatoDuracion(2 * HORA)).toBe('2 h'));
  it('solo minutos', () => expect(formatoDuracion(45 * MINUTO)).toBe('45 min'));
  it('más de 24 h: "3 días 4 h"', () => expect(formatoDuracion(3 * DIA + 4 * HORA + 59 * MINUTO)).toBe('3 días 4 h'));
  it('1 día justo', () => expect(formatoDuracion(DIA)).toBe('1 día'));
});

describe('formatoEn (FUNCIONAMIENTO.md §5)', () => {
  it('menos de 1 día: "en 9 h 27 min" (hacia abajo)', () => {
    const faltan = 3 * DIA - CASO; // 9:27:52
    expect(formatoEn(faltan)).toBe('en 9 h 27 min');
  });
  it('menos de una hora', () => expect(formatoEn(12 * MINUTO)).toBe('en 12 min'));
  it('1 a 13 días', () => {
    expect(formatoEn(DIA)).toBe('en 1 día');
    expect(formatoEn(5 * DIA + 3 * HORA)).toBe('en 5 días');
    expect(formatoEn(13 * DIA + 23 * HORA)).toBe('en 13 días');
  });
  it('14 a 59 días: semanas enteras hacia abajo', () => {
    expect(formatoEn(14 * DIA)).toBe('en 2 semanas');
    expect(formatoEn(20 * DIA)).toBe('en 2 semanas');
    expect(formatoEn(59 * DIA)).toBe('en 8 semanas');
  });
  it('60 días a 1 año: meses de 30 días', () => {
    expect(formatoEn(60 * DIA)).toBe('en 2 meses');
    expect(formatoEn(150 * DIA)).toBe('en 5 meses');
  });
  it('más de 1 año', () => {
    expect(formatoEn(366 * DIA)).toBe('en 1 año');
    expect(formatoEn(3 * 365 * DIA + 10 * DIA)).toBe('en 3 años');
  });
});

describe('isoLocal', () => {
  it('representa el mismo instante y tiene zona', () => {
    const fecha = new Date('2026-12-11T18:02:00Z');
    const iso = isoLocal(fecha);
    expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/);
    expect(new Date(iso).getTime()).toBe(fecha.getTime());
  });
});

describe('formatoLibreDesde', () => {
  it('"1 mar · 08:00" en hora de Argentina', () => {
    expect(formatoLibreDesde('2026-03-01T08:00:00-03:00', 'America/Argentina/Buenos_Aires')).toBe('1 mar · 08:00');
  });
  it('mes sin punto y hora con dos dígitos', () => {
    expect(formatoLibreDesde('2027-09-03T07:05:00-03:00', 'America/Argentina/Buenos_Aires')).toBe('3 sept · 07:05');
  });
});
