import { describe, expect, it } from 'vitest';
import {
  actualizarPrecio, agregarEvento, borrarTodo, cambiarInicio, errorEvento, errorNuevoInicio, errorPrecio, erroresMisDatos,
  guardarMisDatos, leerRespaldo, nombreRespaldo, precioActual, quitarEvento, textoRespaldo,
} from './ajustes.js';
import { completarOnboarding } from './onboarding.js';
import { datosIniciales } from './storage.js';
import { DIA } from './tiempo.js';

const INICIO = '2026-03-01T08:00:00-03:00';
const T0 = new Date(INICIO).getTime();
const base = completarOnboarding(datosIniciales(), {
  nombre: '', inicio: INICIO, cigsPorDia: 20, cigsPorAtado: 20, precioAtado: 2000, minutosPorCigarrillo: 5,
});

describe('mis datos', () => {
  it('valida enteros dentro de los límites', () => {
    expect(erroresMisDatos({ cigsPorDia: 20, cigsPorAtado: 20, minutosPorCigarrillo: 5 })).toEqual({});
    expect(Object.keys(erroresMisDatos({ cigsPorDia: 0, cigsPorAtado: null, minutosPorCigarrillo: 2.5 }))).toHaveLength(3);
  });
  it('guarda sin tocar los precios', () => {
    const d = guardarMisDatos(base, { nombre: '  Ana ', cigsPorDia: 10, cigsPorAtado: 20, minutosPorCigarrillo: 4 });
    expect(d.nombre).toBe('Ana');
    expect(d.config.cigsPorDia).toBe(10);
    expect(d.config.precios).toEqual(base.config.precios);
  });
});

describe('corregir el inicio', () => {
  const conIntento = { ...base, intentos: [{ inicio: '2026-02-01T08:00:00-03:00', fin: '2026-02-20T08:00:00-03:00' }] };
  it('no en el futuro ni antes del último cigarrillo', () => {
    expect(errorNuevoInicio(conIntento, '2026-02-10T08:00:00-03:00', T0)).toMatch(/último cigarrillo/);
    expect(errorNuevoInicio(conIntento, '2026-03-05T08:00:00-03:00', T0)).toMatch(/futuro/);
    expect(errorNuevoInicio(conIntento, '2026-02-25T08:00:00-03:00', T0)).toBeNull();
  });
  it('cambia solo el inicio del intento actual', () => {
    expect(cambiarInicio(conIntento, '2026-02-25T08:00:00-03:00', T0).intentoActual.inicio).toBe('2026-02-25T08:00:00-03:00');
  });
});

describe('precio', () => {
  it('agrega al historial desde ahora, sin pisar el anterior', () => {
    const d = actualizarPrecio(base, 2500, new Date(T0 + 10 * DIA));
    expect(d.config.precios).toHaveLength(2);
    expect(precioActual(d.config).precioAtado).toBe(2500);
    expect(d.config.precios[0].precioAtado).toBe(2000);
  });
  it('el mismo precio o uno inválido no cambia nada', () => {
    expect(actualizarPrecio(base, 2000)).toBe(base);
    expect(actualizarPrecio(base, 0)).toBe(base);
    expect(errorPrecio(null)).toBeTruthy();
  });
});

describe('eventos propios', () => {
  const hoy = new Date(2026, 11, 12, 10);
  it('valida nombre y fecha', () => {
    expect(errorEvento('', '2026-12-20', hoy)).toBe('Poné un nombre');
    expect(errorEvento('Cumple', '2026-12-01', hoy)).toBe('Esa fecha ya pasó');
    expect(errorEvento('Cumple', '2026-12-12', hoy)).toBeNull();
  });
  it('agrega ordenado por fecha y se puede quitar', () => {
    let e = agregarEvento([], 'Casamiento', '2027-02-01', hoy);
    e = agregarEvento(e, 'Asado', '2026-12-20', new Date(hoy.getTime() + 1));
    expect(e.map((x) => x.nombre)).toEqual(['Asado', 'Casamiento']);
    expect(quitarEvento(e, e[0].id).map((x) => x.nombre)).toEqual(['Casamiento']);
  });
});

describe('respaldo', () => {
  it('nombre del archivo con la fecha local', () => {
    expect(nombreRespaldo(new Date(2026, 11, 3))).toBe('despertar-respaldo-2026-12-03.json');
  });
  it('exportar e importar devuelve lo mismo', () => {
    const r = leerRespaldo(textoRespaldo(base));
    expect(r.datos).toEqual(base);
  });
  it('rechaza archivos que no son respaldos', () => {
    expect(leerRespaldo('hola').error).toMatch(/no es un respaldo/);
    expect(leerRespaldo('{"a":1}').error).toMatch(/no es un respaldo/);
    expect(leerRespaldo(JSON.stringify({ ...base, version: 99 })).error).toMatch(/más nueva/);
    expect(leerRespaldo(JSON.stringify({ ...base, intentoActual: null })).error).toMatch(/incompleto/);
  });
  it('borrar todo deja la app vacía', () => {
    expect(borrarTodo()).toEqual(datosIniciales());
  });
});
