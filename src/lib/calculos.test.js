import { describe, expect, it } from 'vitest';
import {
  estadoBeneficios, etapaActual, ganasDelIntento, ganasTotales, mejorRacha, noFumados,
  numerosDePorVida, plataEntre, plataEnDias, resumenActual, tiempoRecuperado,
} from './calculos.js';
import { detalleRazon, estadoRazon, etiquetaFase, listaRazones } from './razones.js';
import { formatoPlata } from './formato.js';
import { DIA, HORA, MINUTO, SEGUNDO, formatoDuracion } from './tiempo.js';

// Caso de ejemplo de los docs: 20 por día, $2.000 por atado de 20, 5 min, 2 días 14:32:08 sin fumar.
const INICIO = '2026-03-01T08:00:00-03:00';
const T0 = new Date(INICIO).getTime();
const EJEMPLO_MS = 2 * DIA + 14 * HORA + 32 * MINUTO + 8 * SEGUNDO;
const AHORA = T0 + EJEMPLO_MS;
const config = { cigsPorDia: 20, cigsPorAtado: 20, minutosPorCigarrillo: 5, precios: [{ desde: INICIO, precioAtado: 2000 }] };
const datos = { config, intentoActual: { inicio: INICIO }, intentos: [], ganas: [], ganasResumen: {} };

describe('indicadores del ejemplo', () => {
  it('plata: $5.211', () => expect(formatoPlata(plataEntre(config, T0, AHORA))).toBe('$5.211'));
  it('no fumados: 52', () => expect(noFumados(config, EJEMPLO_MS)).toBe(52));
  it('tiempo recuperado: 4 h 20 min', () => expect(formatoDuracion(tiempoRecuperado(config, EJEMPLO_MS))).toBe('4 h 20 min'));
  it('un día completo recupera 1 h 40 min', () => expect(formatoDuracion(tiempoRecuperado(config, DIA))).toBe('1 h 40 min'));
  it('etapa 1, 86,9 %, faltan 9 h 27 min', () => {
    const e = etapaActual(EJEMPLO_MS);
    expect(e.etapa.numero).toBe(1);
    expect(e.progreso * 100).toBeCloseTo(86.9, 1);
    expect(formatoDuracion(e.msFaltan)).toBe('9 h 27 min');
  });
  it('beneficios logrados al día 5: 6 de 18', () => {
    const b = estadoBeneficios(5 * DIA);
    expect(b.logrados).toHaveLength(6);
    expect(b.total).toBe(18);
    expect(b.proximo.id).toBe('b-2s');
    expect(b.proximo.msFaltan).toBe(9 * DIA);
  });
  it('resumen junto', () => {
    const r = resumenActual(datos, AHORA);
    expect(r.noFumados).toBe(52);
    expect(r.etapa.indice).toBe(0);
  });
});

describe('plata con historial de precios', () => {
  it('cada tramo con su precio', () => {
    const c = { ...config, precios: [{ desde: INICIO, precioAtado: 2000 }, { desde: '2026-03-02T08:00:00-03:00', precioAtado: 3000 }] };
    expect(plataEntre(c, T0, T0 + 2 * DIA)).toBeCloseTo(2000 + 3000);
  });
  it('el orden en que se guardaron no importa', () => {
    const c = { ...config, precios: [{ desde: '2026-03-02T08:00:00-03:00', precioAtado: 3000 }, { desde: INICIO, precioAtado: 2000 }] };
    expect(plataEntre(c, T0, T0 + 2 * DIA)).toBeCloseTo(5000);
  });
  it('antes del primer precio usa ese precio', () => expect(plataEntre(config, T0 - DIA, T0)).toBeCloseTo(2000));
  it('sin precios o tiempo negativo → 0', () => {
    expect(plataEntre({ ...config, precios: [] }, T0, AHORA)).toBe(0);
    expect(plataEntre(config, AHORA, T0)).toBe(0);
  });
  it('plata de N días con el precio actual', () => expect(plataEnDias(config, 7)).toBe(14000));
});

describe('etapas', () => {
  it('cambia justo al llegar al límite', () => {
    expect(etapaActual(3 * DIA - 1).etapa.numero).toBe(1);
    expect(etapaActual(3 * DIA).etapa.numero).toBe(2);
    expect(etapaActual(400 * DIA).etapa.nombre).toBe('2 años');
  });
  it('después de 15 años queda la última completa', () => {
    const e = etapaActual(16 * 365 * DIA);
    expect(e.etapa.nombre).toBe('15 años');
    expect(e.progreso).toBe(1);
  });
});

describe('beneficios por tema', () => {
  it('piel: 1 hito con plazo y 3 "con el tiempo"', () => {
    const b = estadoBeneficios(0, 'piel');
    expect(b.total).toBe(1);
    expect(b.conElTiempo).toHaveLength(3);
  });
  it('sueño: logrado al año', () => {
    expect(estadoBeneficios(364 * DIA, 'sueno').logrados).toHaveLength(0);
    expect(estadoBeneficios(365 * DIA, 'sueno').logrados).toHaveLength(1);
  });
});

describe('números de por vida', () => {
  const conHistorial = {
    ...datos,
    intentos: [{ inicio: '2026-02-01T08:00:00-03:00', fin: '2026-02-11T08:00:00-03:00', disparador: 'estres' }],
    ganas: [{ t: '2026-03-02T10:00:00-03:00', d: 'cafe' }, { t: '2026-02-05T10:00:00-03:00', d: 'cafe' }],
    ganasResumen: { '2025-12': { total: 40 }, '2026-01': { total: 2 } },
  };
  it('suman todos los intentos', () => {
    const v = numerosDePorVida(conHistorial, AHORA);
    expect(v.msSinFumar).toBe(10 * DIA + EJEMPLO_MS);
    expect(Math.floor(v.plata)).toBe(20000 + 5211);
    expect(v.ganas).toBe(44);
  });
  it('mejor racha incluye la actual', () => {
    expect(mejorRacha(conHistorial, AHORA)).toBe(10 * DIA);
    expect(mejorRacha(conHistorial, T0 + 11 * DIA)).toBe(11 * DIA);
  });
  it('ganas del intento: solo desde el inicio', () => {
    expect(ganasDelIntento(conHistorial)).toBe(1);
    expect(ganasTotales(conHistorial)).toBe(44);
  });
});

describe('razones (ejemplo 2 días 14:32:08)', () => {
  const pct = (id) => Math.round(estadoRazon(id, datos, AHORA).porcentaje * 1000) / 10;
  it.each([
    ['r1', 21.7], ['r2', 9.3], ['r3', 35.9], ['r4', 12.4], ['r5', 56.1], ['r6', 21.7], ['r7', 6.0],
  ])('%s → %s %%', (id, esperado) => expect(pct(id)).toBe(esperado));
  it('r8 y las razones propias no tienen barra', () => {
    expect(estadoRazon('r8', datos, AHORA)).toBeNull();
    expect(estadoRazon('propia-1', datos, AHORA)).toBeNull();
  });
  it('segmentos y fase actual', () => {
    const r = estadoRazon('r5', datos, AHORA);
    expect(r.segmentos[0]).toBe(1);
    expect(r.faseActual).toBe(1);
    expect(r.msFaltan).toBeCloseTo(7 * DIA - EJEMPLO_MS);
  });
  it('r4 completa la plata en el texto', () => {
    expect(estadoRazon('r4', datos, AHORA).texto).toBe('Tu primera semana vale $14.000.');
  });
  it('r7 completa el tiempo y calcula cuándo llega la próxima fase', () => {
    const r = estadoRazon('r7', datos, AHORA);
    expect(r.texto).toContain('4 h 20 min');
    expect(r.msFaltan).toBeCloseTo(14.4 * DIA - EJEMPLO_MS, -3);
  });
  it('terminada: texto final', () => {
    const r = estadoRazon('r5', datos, T0 + 8 * DIA);
    expect(r.terminada).toBe(true);
    expect(r.porcentaje).toBe(1);
    expect(r.texto).toMatch(/olfato ya volvió/);
  });
});

describe('detalle de una razón', () => {
  it('marcas de las fases de circulación', () => {
    expect(detalleRazon('r3', datos, AHORA).fases.map((f) => f.marca)).toEqual(['20 min', '12 h', '2 sem', '12 sem', '6 meses', '1 año']);
  });
  it('etiquetas cortas', () => {
    expect([4320, 10080, 43200, 60480, 129600, 388800, 1440].map(etiquetaFase)).toEqual(['3 d', '1 sem', '1 mes', '6 sem', '3 meses', '9 meses', '1 d']);
  });
  it('fases completas, actual y futuras', () => {
    const d = detalleRazon('r3', datos, AHORA);
    expect(d.fases.map((f) => f.situacion)).toEqual(['ok', 'ok', 'actual', 'futura', 'futura', 'futura']);
    expect(d.fases[2].avance).toBeGreaterThan(0);
  });
  it('r4 pone la plata en todas las fases', () => {
    expect(detalleRazon('r4', datos, AHORA).fases.map((f) => f.texto)).toEqual([
      'Tu primera semana vale $14.000.', 'Un mes sin fumar son $60.000.', 'En un año juntás $730.000.',
    ]);
  });
  it('r7: la fase actual muestra lo recuperado y una completa lo que se juntó', () => {
    expect(detalleRazon('r7', datos, AHORA).fases[0].texto).toContain('4 h 20 min');
    expect(detalleRazon('r7', datos, T0 + 20 * DIA).fases[0]).toMatchObject({ situacion: 'ok', texto: expect.stringContaining('1 día') });
  });
  it('r8 y las propias no tienen detalle de fases', () => {
    expect(detalleRazon('r8', datos, AHORA)).toBeNull();
    expect(detalleRazon('p-abc', datos, AHORA)).toBeNull();
  });
  it('lista en el orden elegido, con estado solo para las que tienen fases', () => {
    const razones = [{ id: 'p-x', emoji: '✨', texto: 'Mía' }, { id: 'r5', emoji: '👃', texto: 'Oler mejor' }];
    const l = listaRazones({ ...datos, razones }, AHORA);
    expect(l.map((r) => r.id)).toEqual(['p-x', 'r5']);
    expect(l[0].estado).toBeNull();
    expect(Math.round(l[1].estado.porcentaje * 1000) / 10).toBe(56.1);
  });
});

describe('cuandoDesdeMinutos', () => {
  it('formatos', async () => {
    const { cuandoDesdeMinutos } = await import('./calculos.js');
    expect(cuandoDesdeMinutos(525600)).toBe('1 año');
    expect(cuandoDesdeMinutos(129600)).toBe('3 meses');
    expect(cuandoDesdeMinutos(4320)).toBe('3 días');
  });
});
