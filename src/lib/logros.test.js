import { describe, expect, it } from 'vitest';
import { datosIniciales } from './storage.js';
import { DIA, HORA } from './tiempo.js';
import { LOGROS, caminoNoFumador, guardarLogros, listaLogros, logrosNuevos, mejorRachaCompromisos } from './logros.js';

const AHORA = new Date('2026-12-13T12:00:00-03:00').getTime();
const datos = (msSinFumar, extra = {}) => ({
  ...datosIniciales(),
  config: { ...datosIniciales().config, cigsPorDia: 20, cigsPorAtado: 20 },
  intentoActual: { inicio: new Date(AHORA - msSinFumar).toISOString() },
  ...extra,
});

describe('logros', () => {
  it('ids únicos y Ex fumador / No fumador a los 6 meses y al año', () => {
    expect(new Set(LOGROS.map((l) => l.id)).size).toBe(LOGROS.length);
    expect(LOGROS.find((l) => l.titulo === 'Ex fumador').meta).toBe(180 * DIA);
    expect(LOGROS.find((l) => l.titulo === 'No fumador').meta).toBe(365 * DIA);
  });
  it('2d 14h: 24 y 48 horas ganadas, 72 horas falta', () => {
    const l = listaLogros(datos(2 * DIA + 14 * HORA), AHORA);
    const por = (t) => l.find((x) => x.titulo === t);
    expect(por('24 horas').ganado).toBe(true);
    expect(por('48 horas').ganado).toBe(true);
    expect(por('72 horas')).toMatchObject({ ganado: false, falta: 10 * HORA });
    expect(por('5 atados').ganado).toBe(false); // 52 no fumados = 2,6 atados
  });
  it('las nuevas se festejan una vez y quedan aunque haya un desliz', () => {
    let d = datos(2 * DIA);
    const nuevos = logrosNuevos(d, AHORA).map((l) => l.id);
    expect(nuevos).toEqual(['t-1440', 't-2880']);
    d = guardarLogros(d, nuevos, AHORA);
    expect(logrosNuevos(d, AHORA)).toEqual([]);
    const despues = { ...d, intentoActual: { inicio: new Date(AHORA).toISOString() } };
    expect(listaLogros(despues, AHORA).find((l) => l.id === 't-2880').ganado).toBe(true);
  });
  it('racha de "Hoy no fumo" y medalla de constancia', () => {
    const c = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05', '2026-12-06'];
    expect(mejorRachaCompromisos(c)).toBe(3);
    expect(mejorRachaCompromisos(['2026-12-31', '2027-01-01'])).toBe(2);
    expect(listaLogros(datos(DIA, { compromisos: c }), AHORA).find((l) => l.id === 'c-3').ganado).toBe(true);
  });
  it('primer paso al armar el plan', () => {
    const d = datos(0, { preparacionVista: true, razones: [{ id: 'r1', emoji: '', texto: 'x' }] });
    expect(listaLogros(d, AHORA).find((l) => l.id === 'plan').ganado).toBe(true);
  });
  it('camino a no fumador', () => {
    expect(caminoNoFumador(10 * DIA)).toEqual({ titulo: 'ex fumador', msFaltan: 170 * DIA });
    expect(caminoNoFumador(200 * DIA)).toEqual({ titulo: 'no fumador', msFaltan: 165 * DIA });
    expect(caminoNoFumador(400 * DIA)).toBeNull();
  });
});
