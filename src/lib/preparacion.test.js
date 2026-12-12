import { describe, expect, it } from 'vitest';
import {
  RAZONES_MAX, agregarRazonPropia, alternarItem, alternarRazon, editarRazonPropia, errorEdicion, errorRazonPropia,
  guardarPreparacion, limpiarPlanes, quitarRazon,
} from './preparacion.js';
import { RAZONES_SUGERIDAS } from '../data/razones.js';
import { datosIniciales, migrar } from './storage.js';

const [r1, r2] = RAZONES_SUGERIDAS;

describe('razones', () => {
  it('tildar y destildar una sugerida guarda solo id, emoji y texto', () => {
    const una = alternarRazon([], r1);
    expect(una).toEqual([{ id: 'r1', emoji: '🎯', texto: 'Recuperar mi concentración' }]);
    expect(alternarRazon(una, r1)).toEqual([]);
  });
  it('agregar una propia', () => {
    const l = agregarRazonPropia([], '  Jugar al fútbol con mi hija  ', 1000);
    expect(l).toEqual([{ id: 'p-rs', emoji: '✨', texto: 'Jugar al fútbol con mi hija' }]);
  });
  it('no deja vacías, repetidas, largas ni más de 12', () => {
    const una = alternarRazon([], r1);
    expect(errorRazonPropia(una, '   ')).toBe('Escribí tu razón');
    expect(errorRazonPropia(una, 'recuperar mi CONCENTRACIÓN')).toBe('Ya la tenés');
    expect(errorRazonPropia(una, 'x'.repeat(141))).toBe('Máximo 140 caracteres');
    const llena = Array.from({ length: RAZONES_MAX }, (_, i) => ({ id: `p${i}`, emoji: '✨', texto: `r${i}` }));
    expect(errorRazonPropia(llena, 'otra')).toBe('Podés tener hasta 12 razones');
    expect(alternarRazon(llena, r2)).toBe(llena);
    expect(agregarRazonPropia(una, '  ')).toBe(una);
  });
});

describe('planes y checklist', () => {
  it('limpia espacios y vacíos, y corta en 140', () => {
    expect(limpiarPlanes({ comida: '  Me lavo los dientes ', manana: '   ', trabajo: 'y'.repeat(200) }))
      .toEqual({ comida: 'Me lavo los dientes', trabajo: 'y'.repeat(140) });
  });
  it('alternarItem', () => {
    expect(alternarItem(['a'], 'b')).toEqual(['a', 'b']);
    expect(alternarItem(['a', 'b'], 'a')).toEqual(['b']);
  });
});

describe('guardarPreparacion', () => {
  it('guarda todo y marca la preparación como vista', () => {
    const d = guardarPreparacion(datosIniciales(), {
      razones: alternarRazon([], r1),
      planes: { comida: ' Me lavo los dientes ' },
      entorno: ['cigarrillos', 'cigarrillos', 'ceniceros'],
    });
    expect(d.razones).toHaveLength(1);
    expect(d.planes).toEqual({ comida: 'Me lavo los dientes' });
    expect(d.entorno).toEqual(['cigarrillos', 'ceniceros']);
    expect(d.preparacionVista).toBe(true);
  });
  it('quien ya usaba la app la ve como pendiente', () => {
    const viejos = { ...datosIniciales(), onboardingHecho: true };
    delete viejos.preparacionVista;
    expect(migrar(viejos).preparacionVista).toBe(false);
  });
});

describe('editar y quitar razones', () => {
  const lista = [{ id: 'r1', emoji: r1.emoji, texto: r1.texto }, { id: 'p-a', emoji: '✨', texto: 'Jugar con mis hijos' }];
  it('edita el texto de una propia', () => {
    expect(editarRazonPropia(lista, 'p-a', '  Correr con mis hijos ')[1].texto).toBe('Correr con mis hijos');
  });
  it('no edita las sugeridas', () => {
    expect(editarRazonPropia(lista, 'r1', 'Otra cosa')).toBe(lista);
  });
  it('no deja textos vacíos ni repetidos', () => {
    expect(errorEdicion(lista, 'p-a', '  ')).toBe('Escribí tu razón');
    expect(errorEdicion(lista, 'p-a', r1.texto.toUpperCase())).toBe('Ya la tenés');
    expect(errorEdicion(lista, 'p-a', 'Jugar con mis hijos')).toBeNull();
    expect(editarRazonPropia(lista, 'p-a', '')).toBe(lista);
  });
  it('quita una razón', () => {
    expect(quitarRazon(lista, 'r1').map((r) => r.id)).toEqual(['p-a']);
  });
});
