import { describe, expect, it } from 'vitest';
import { eventoCercano, limpiarEventos } from './eventos.js';

const dia = (iso) => new Date(`${iso}T12:00:00`);

describe('eventoCercano', () => {
  it('aparece 5 días antes de Nochebuena', () => {
    expect(eventoCercano([], dia('2026-12-18'))).toBeNull();
    expect(eventoCercano([], dia('2026-12-19')).titulo).toBe('Nochebuena es en 5 días');
    expect(eventoCercano([], dia('2026-12-23')).titulo).toBe('Nochebuena es mañana');
  });
  it('el mismo día dice hoy, y la clave lleva el año', () => {
    const e = eventoCercano([], dia('2026-12-24'));
    expect(e.titulo).toBe('Nochebuena es hoy');
    expect(e.clave).toBe('navidad-2026');
  });
  it('después pasa al siguiente', () => {
    expect(eventoCercano([], dia('2026-12-26')).titulo).toBe('Año Nuevo es en 5 días');
    expect(eventoCercano([], dia('2027-01-01'))).toBeNull();
  });
  it('un evento propio más cercano gana', () => {
    const propios = [{ id: 'e1', nombre: 'El cumple de Juli', fecha: '2026-12-21' }];
    expect(eventoCercano(propios, dia('2026-12-20')).titulo).toBe('El cumple de Juli es mañana');
  });
});

describe('limpiarEventos', () => {
  it('borra los propios 1 día después', () => {
    const propios = [{ id: 'e1', nombre: 'A', fecha: '2027-03-14' }];
    expect(limpiarEventos(propios, dia('2027-03-15'))).toHaveLength(1);
    expect(limpiarEventos(propios, dia('2027-03-16'))).toHaveLength(0);
  });
});
