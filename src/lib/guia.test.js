import { describe, expect, it } from 'vitest';
import { guiaDelDia, mapaDificultad, tramoActual } from './guia.js';
import { DIA, HORA } from './tiempo.js';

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
