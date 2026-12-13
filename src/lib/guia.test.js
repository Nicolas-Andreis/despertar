import { describe, expect, it } from 'vitest';
import { datosIniciales } from './storage.js';
import {
  claveDia,
  comprometerHoy,
  estadoCompromiso,
  guiaDelDia,
  horasDificiles,
  mapaDificultad,
  proximaMeta,
  tramoActual,
} from './guia.js';
import { DIA, HORA, MINUTO } from './tiempo.js';

describe('proximaMeta', () => {
  it('2d 14:32 → próxima 72 horas, faltan 9:28', () => {
    const ms = 2 * DIA + 14 * HORA + 32 * MINUTO;
    const m = proximaMeta(ms);
    expect(m.texto).toBe('72 horas');
    expect(m.msFaltan).toBe(9 * HORA + 28 * MINUTO);
    expect(m.progreso).toBeCloseTo((14 * 60 + 32) / (24 * 60));
    expect(m.cumplida).toBeNull();
  });
  it('recién cumplida muestra la anterior unas horas', () => {
    expect(proximaMeta(3 * DIA + HORA).cumplida).toBe('72 horas');
    expect(proximaMeta(3 * DIA + 7 * HORA).cumplida).toBeNull();
  });
  it('al empezar, la meta es 24 horas', () => {
    expect(proximaMeta(0)).toMatchObject({ texto: '24 horas', progreso: 0, cumplida: null });
  });
  it('después del año sigue año a año', () => {
    expect(proximaMeta(400 * DIA).texto).toBe('2 años');
    expect(proximaMeta(800 * DIA).texto).toBe('3 años');
  });
});

describe('tramos y guía', () => {
  it('días 1 a 3 son lo más duro (nivel 5)', () => {
    expect(tramoActual(2 * DIA).nivel).toBe(5);
    expect(tramoActual(3 * DIA).id).toBe('t2');
    expect(tramoActual(500 * DIA).id).toBe('t6');
  });
  it('cada tramo aclara que no es para siempre', () => {
    for (const t of mapaDificultad(0).slice(0, 5)) expect(t.pasa).toMatch(/No es para siempre/);
  });
  it('guía del día 3: ni una pitada y consejo que cambia por día', () => {
    const g = guiaDelDia(2 * DIA + HORA);
    expect(g.dia).toBe(3);
    expect(g.niUnaPitada?.titulo).toBe('Ni una pitada');
    expect(guiaDelDia(DIA).consejo).not.toBe(guiaDelDia(0).consejo);
    expect(guiaDelDia(20 * DIA).niUnaPitada).toBeNull();
  });
  it('mapa marca pasados, actual y futuros', () => {
    const m = mapaDificultad(8 * DIA);
    expect(m.map((t) => t.estado)).toEqual(['pasado', 'pasado', 'actual', 'futuro', 'futuro', 'futuro']);
  });
});

describe('Hoy no fumo', () => {
  const base = () => ({ ...datosIniciales(), intentoActual: { inicio: '2026-12-10T08:00:00-03:00' } });
  const dia = (d, h = 12) => new Date(2026, 11, d, h).getTime();
  it('marca hoy una sola vez', () => {
    const a = comprometerHoy(base(), dia(13));
    expect(a.compromisos).toEqual(['2026-12-13']);
    expect(comprometerHoy(a, dia(13, 20))).toBe(a);
  });
  it('cuenta días seguidos y no cuenta antes del intento', () => {
    let d = base();
    d = { ...d, compromisos: ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'] };
    expect(estadoCompromiso(d, dia(13))).toEqual({ hecho: false, seguidos: 3 });
    d = comprometerHoy(d, dia(13));
    expect(estadoCompromiso(d, dia(13))).toEqual({ hecho: true, seguidos: 4 });
  });
  it('claveDia usa el día local', () => {
    expect(claveDia(new Date(2026, 0, 5, 23, 59).getTime())).toBe('2026-01-05');
  });
});

describe('horasDificiles', () => {
  const ahora = new Date('2026-12-13T12:00:00-03:00').getTime();
  const gana = (t, d) => ({ t, d });
  it('pide al menos 3 ganas', () => {
    const d = { ...datosIniciales(), ganas: [gana('2026-12-12T21:00:00-03:00', 'comida')] };
    expect(horasDificiles(d, ahora)).toBeNull();
  });
  it('encuentra la franja y el momento con más ganas, con su plan', () => {
    const d = {
      ...datosIniciales(),
      planes: { comida: 'Me lavo los dientes y salgo a caminar' },
      ganas: [
        gana('2026-12-11T21:10:00-03:00', 'comida'),
        gana('2026-12-12T22:00:00-03:00', 'comida'),
        gana('2026-12-12T10:00:00-03:00', 'otro'),
        gana('2026-12-12T20:30:00-03:00', 'aburrido'),
        gana('2026-10-01T09:00:00-03:00', 'manana'), // más de 30 días: no cuenta
      ],
    };
    expect(horasDificiles(d, ahora)).toEqual({
      franja: 'a la noche',
      momento: { id: 'comida', etiqueta: 'Terminé de comer' },
      plan: 'Me lavo los dientes y salgo a caminar',
      total: 4,
    });
  });
});
