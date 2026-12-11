import { describe, expect, it } from 'vitest';
import { MOMENTOS, buscarMomento } from './momentos.js';
import { CONSEJOS_GENERALES, CONSEJOS_POR_MOMENTO, consejosPara } from './consejos.js';
import { FRASES_ANCLA, GUIA_OLA } from './frasesAncla.js';
import { RAZONES_SUGERIDAS } from './razones.js';
import { TEXTOS } from './textos.js';

// Chequea que los datos generados coinciden con CONTENIDO.md.
describe('datos de CONTENIDO.md', () => {
  it('10 momentos, los 5 principales primero', () => {
    expect(MOMENTOS).toHaveLength(10);
    expect(MOMENTOS.slice(0, 5).map((m) => m.id)).toEqual(['aburrido', 'comida', 'manana', 'trabajo', 'irritado']);
    expect(MOMENTOS.slice(0, 5).every((m) => m.grupo === 'principal')).toBe(true);
    expect(buscarMomento('cafe').etiqueta).toBe('Con el café o el mate');
    expect(buscarMomento('nada')).toBeNull();
  });

  it('cantidad de consejos por momento', () => {
    const cantidades = Object.fromEntries(Object.entries(CONSEJOS_POR_MOMENTO).map(([k, v]) => [k, v.length]));
    expect(cantidades).toEqual({ aburrido: 8, comida: 10, manana: 8, trabajo: 7, irritado: 7, cafe: 4, alcohol: 4, social: 3, estres: 3 });
    expect(CONSEJOS_GENERALES).toHaveLength(3);
  });

  it('todos los momentos con consejos existen, y los ids son únicos', () => {
    const idsMomentos = new Set(MOMENTOS.map((m) => m.id));
    Object.keys(CONSEJOS_POR_MOMENTO).forEach((k) => expect(idsMomentos.has(k)).toBe(true));
    const ids = [...Object.values(CONSEJOS_POR_MOMENTO).flat(), ...CONSEJOS_GENERALES].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('consejosPara suma los generales', () => {
    expect(consejosPara('cafe')).toHaveLength(4 + 3);
    expect(consejosPara(null)).toHaveLength(3);
  });

  it('frases ancla, guía de la ola y razones', () => {
    expect(FRASES_ANCLA).toHaveLength(10);
    expect(GUIA_OLA).toHaveLength(5);
    expect(RAZONES_SUGERIDAS.map((r) => r.id)).toEqual(['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8']);
  });

  it('ningún texto queda vacío ni con restos de markdown', () => {
    const todos = [
      ...Object.values(CONSEJOS_POR_MOMENTO).flat(), ...CONSEJOS_GENERALES, ...FRASES_ANCLA, ...RAZONES_SUGERIDAS,
    ].map((x) => x.texto);
    todos.forEach((t) => {
      expect(t.length).toBeGreaterThan(3);
      expect(t).not.toMatch(/\||\*\*/);
    });
  });

  it('textos de la crisis', () => {
    expect(TEXTOS.intensidad.resultado).toBe('Entraste en {i0}, salís en {i1}.');
    expect(TEXTOS.alVolver).toHaveLength(4);
  });
});
