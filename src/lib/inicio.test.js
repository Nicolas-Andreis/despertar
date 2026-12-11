import { describe, expect, it } from 'vitest';
import { ENTORNO_CERRADO, encabezadoEtapa, mostrarEntorno, razonDelDia } from './inicio.js';
import { ENTORNO } from '../data/listas.js';
import { DIA } from './tiempo.js';

describe('encabezadoEtapa', () => {
  it('primer año: 7 marcas, las anteriores completas', () => {
    const e = encabezadoEtapa(2);
    expect(e.eyebrow).toBe('Etapa 3 de 7');
    expect(e.marcas.map((m) => m.texto)).toEqual(['3d', '1s', '2s', '1m', '3m', '6m', '1a']);
    expect(e.marcas.filter((m) => m.completa).map((m) => m.texto)).toEqual(['3d', '1s']);
  });
  it('después del año: marcas de años', () => {
    const e = encabezadoEtapa(8);
    expect(e.eyebrow).toBe('Años libre');
    expect(e.marcas.map((m) => m.texto)).toEqual(['2a', '5a', '10a', '15a']);
    expect(e.marcas[0].completa).toBe(true);
  });
});

describe('razonDelDia', () => {
  const razones = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  it('es la misma todo el día y cambia al día siguiente', () => {
    const manana = new Date('2026-03-02T08:00:00').getTime();
    const noche = new Date('2026-03-02T23:59:00').getTime();
    const otroDia = new Date('2026-03-03T08:00:00').getTime();
    expect(razonDelDia(razones, manana)).toBe(razonDelDia(razones, noche));
    expect(razonDelDia(razones, otroDia)).not.toBe(razonDelDia(razones, manana));
  });
  it('sin razones → null', () => expect(razonDelDia([], Date.now())).toBeNull());
});

describe('mostrarEntorno', () => {
  const base = { entorno: [], hitosVistos: [] };
  it('solo en la etapa 1 y con algo sin tildar', () => {
    expect(mostrarEntorno(base, DIA)).toBe(true);
    expect(mostrarEntorno(base, 3 * DIA)).toBe(false);
    expect(mostrarEntorno({ ...base, entorno: ENTORNO.map((i) => i.id) }, DIA)).toBe(false);
  });
  it('no vuelve después de "Listo por ahora"', () => {
    expect(mostrarEntorno({ ...base, hitosVistos: [ENTORNO_CERRADO] }, DIA)).toBe(false);
  });
});
