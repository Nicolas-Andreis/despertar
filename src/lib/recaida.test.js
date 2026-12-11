import { describe, expect, it } from 'vitest';
import { apoyoRecaida, duracionLarga, horaValida, registrarRecaida } from './recaida.js';
import { numerosDePorVida } from './calculos.js';
import { DIA, HORA, MINUTO } from './tiempo.js';

const INICIO = '2026-03-01T08:00:00-03:00';
const T0 = new Date(INICIO).getTime();
const datos = {
  config: { cigsPorDia: 20, cigsPorAtado: 20, minutosPorCigarrillo: 5, precios: [{ desde: INICIO, precioAtado: 2000 }] },
  intentoActual: { inicio: INICIO },
  intentos: [{ inicio: '2026-02-01T08:00:00-03:00', fin: '2026-02-03T08:00:00-03:00' }],
  razones: [
    { id: 'r5', emoji: '🌸', texto: 'Oler mejor' },
    { id: 'r1', emoji: '🎯', texto: 'Recuperar mi concentración' },
    { id: 'p-1', emoji: '✨', texto: 'Una propia' },
  ],
  ganas: [{ t: '2026-03-02T10:00:00-03:00', d: 'cafe' }],
  ganasResumen: { '2026-01': { total: 4 } },
};

describe('duracionLarga', () => {
  it('usa la unidad más grande', () => {
    expect(duracionLarga(5 * DIA + 3 * HORA)).toBe('5 días');
    expect(duracionLarga(DIA)).toBe('1 día');
    expect(duracionLarga(14 * HORA)).toBe('14 horas');
    expect(duracionLarga(40 * MINUTO)).toBe('40 minutos');
  });
});

describe('apoyoRecaida (5 días)', () => {
  const a = apoyoRecaida(datos, 'cafe', T0 + 5 * DIA);
  it('lo logrado, los beneficios y la mejor racha', () => {
    expect(a.msLogrado).toBe(5 * DIA);
    expect(a.beneficios).toBe(6);
    expect(a.mejorRacha).toBe(5 * DIA);
  });
  it('números de por vida', () => {
    expect(a.diasTotales).toBe(7 * DIA);
    expect(a.ganasTotales).toBe(5);
  });
  it('razones que ya se estaban recuperando (con alguna fase completa)', () => {
    expect(a.recuperando.map((r) => r.id)).toEqual(['r5', 'r1']);
    expect(apoyoRecaida(datos, null, T0 + DIA).recuperando).toEqual([]);
  });
  it('3 consejos del disparador, o generales si no eligió', () => {
    expect(a.consejos).toHaveLength(3);
    expect(a.consejos[0].id).toMatch(/^cf/);
    expect(apoyoRecaida(datos, null, T0 + DIA).consejos[0].id).toMatch(/^g/);
  });
});

describe('registrarRecaida', () => {
  const ahora = T0 + 5 * DIA;
  it('guarda el intento y empieza otro ahora', () => {
    const d = registrarRecaida(datos, { disparador: 'cafe' }, ahora);
    expect(d.intentos).toHaveLength(2);
    expect(d.intentos[1]).toMatchObject({ inicio: INICIO, disparador: 'cafe' });
    expect(new Date(d.intentos[1].fin).getTime()).toBe(ahora);
    expect(new Date(d.intentoActual.inicio).getTime()).toBe(ahora);
  });
  it('"Fue a otra hora": el intento termina y el nuevo empieza a esa hora', () => {
    const d = registrarRecaida(datos, { cuando: ahora - 3 * HORA }, ahora);
    expect(new Date(d.intentoActual.inicio).getTime()).toBe(ahora - 3 * HORA);
    expect(d.intentos[1].disparador).toBeUndefined();
  });
  it('la hora no puede ser antes del inicio ni en el futuro', () => {
    expect(horaValida(datos, T0 - DIA, ahora)).toBe(T0);
    expect(horaValida(datos, ahora + DIA, ahora)).toBe(ahora);
    expect(horaValida(datos, NaN, ahora)).toBe(ahora);
  });
  it('los números de por vida no se pierden', () => {
    const antes = numerosDePorVida(datos, ahora);
    const despues = numerosDePorVida(registrarRecaida(datos, {}, ahora), ahora);
    expect(despues.msSinFumar).toBe(antes.msSinFumar);
    expect(Math.floor(despues.plata)).toBe(Math.floor(antes.plata));
  });
});
