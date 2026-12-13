import { describe, expect, it } from 'vitest';
import { etapasCompletadas, ganasPorMomento, ganasPorSemana, historialIntentos } from './progreso.js';
import { logroParaCompartir, numeroLogro } from './compartir.js';
import { DIA, HORA, MINUTO, SEGUNDO } from './tiempo.js';

const INICIO = '2026-03-01T08:00:00-03:00';
const T0 = new Date(INICIO).getTime();
const AHORA = T0 + 2 * DIA + 14 * HORA + 32 * MINUTO + 8 * SEGUNDO;
const config = { cigsPorDia: 20, cigsPorAtado: 20, minutosPorCigarrillo: 5, precios: [{ desde: '2026-01-01T00:00:00-03:00', precioAtado: 2000 }] };
const iso = (t) => new Date(t).toISOString();

describe('etapas completadas', () => {
  it('a los 2 días ninguna; a los 8 días las dos primeras con su fecha', () => {
    const datos = { intentoActual: { inicio: INICIO } };
    expect(etapasCompletadas(datos, AHORA)).toEqual([]);
    const e = etapasCompletadas(datos, T0 + 8 * DIA);
    expect(e.map((x) => x.nombre)).toEqual(['Las primeras 72 horas', 'Primera semana']);
    expect(e[0].fecha).toBe(T0 + 3 * DIA);
  });
});

describe('ganas por momento', () => {
  it('suma detalle y resumen, de mayor a menor', () => {
    const datos = {
      ganas: [{ t: INICIO, d: 'cafe' }, { t: INICIO, d: 'comida' }, { t: INICIO, d: 'cafe' }],
      ganasResumen: { '2026-01': { total: 4, comida: 3, estres: 1 } },
    };
    expect(ganasPorMomento(datos).map((m) => [m.id, m.total])).toEqual([['comida', 4], ['cafe', 2], ['estres', 1]]);
  });
  it('sin ganas, lista vacía', () => expect(ganasPorMomento({ ganas: [], ganasResumen: {} })).toEqual([]));
});

describe('ganas por semana', () => {
  it('8 ventanas de 7 días, con intensidad promedio al entrar', () => {
    const ganas = [
      { t: iso(AHORA - 1 * HORA), d: 'cafe', i0: 4 },
      { t: iso(AHORA - 2 * DIA), d: 'cafe', i0: 2 },
      { t: iso(AHORA - 3 * DIA), d: 'cafe' },
      { t: iso(AHORA - 8 * DIA), d: 'cafe', i0: 5 },
      { t: iso(AHORA - 70 * DIA), d: 'cafe', i0: 5 },
    ];
    const s = ganasPorSemana({ ganas }, AHORA);
    expect(s).toHaveLength(8);
    expect(s.at(-1)).toMatchObject({ total: 3, intensidad: 3 });
    expect(s.at(-2)).toMatchObject({ total: 1, intensidad: 5 });
    expect(s[0]).toMatchObject({ total: 0, intensidad: null });
  });
});

describe('historial de intentos', () => {
  it('el actual primero, con duración, plata y disparador', () => {
    const datos = {
      config,
      intentos: [{ inicio: iso(T0 - 10 * DIA), fin: iso(T0 - 7 * DIA), disparador: 'cafe' }],
      intentoActual: { inicio: INICIO },
    };
    const h = historialIntentos(datos, AHORA);
    expect(h[0]).toMatchObject({ actual: true, fin: null });
    expect(h[1]).toMatchObject({ actual: false, duracion: 3 * DIA, plata: 6000 });
    expect(h[1].disparador).toMatch(/café/i);
  });
});

describe('compartir un logro', () => {
  it('horas el primer día, días hasta el año y después años', () => {
    expect(numeroLogro(5 * HORA)).toEqual({ numero: '5', unidad: 'horas sin fumar' });
    expect(numeroLogro(1 * DIA)).toEqual({ numero: '1', unidad: 'día sin fumar' });
    expect(numeroLogro(400 * DIA)).toEqual({ numero: '1', unidad: 'año sin fumar' });
  });
  const datos = { config, intentoActual: { inicio: INICIO } };
  it('sin casillas: solo el tiempo', () => {
    expect(logroParaCompartir(datos, {}, AHORA)).toMatchObject({
      numero: '2', unidad: 'días sin fumar', extra: '', titulo: null, texto: 'Llevo 2 días sin fumar. Un día a la vez.',
    });
  });
  it('con plata y no fumados', () => {
    const l = logroParaCompartir(datos, { plata: true, noFumados: true }, AHORA);
    expect(l.extra).toBe('$5.211 ahorrados · 52 no fumados');
    expect(l.texto).toBe('Llevo 2 días sin fumar ($5.211 ahorrados · 52 no fumados). Un día a la vez.');
  });
  it('de una medalla', () => {
    const m = { id: 't-4320', categoria: 'tiempo', titulo: '72 horas', detalle: '72 horas sin fumar', simbolo: 'medal', meta: 0 };
    expect(logroParaCompartir(datos, {}, AHORA, m)).toMatchObject({
      numero: '72', unidad: 'horas sin fumar', titulo: '72 horas', texto: 'Gané la medalla "72 horas": 72 horas sin fumar. Un día a la vez.',
    });
    const ex = { id: 't-259200', categoria: 'especial', titulo: 'Ex fumador', detalle: '6 meses sin fumar', simbolo: 'award', meta: 0 };
    expect(logroParaCompartir(datos, {}, AHORA, ex)).toMatchObject({ numero: '6', unidad: 'meses sin fumar' });
  });
});
