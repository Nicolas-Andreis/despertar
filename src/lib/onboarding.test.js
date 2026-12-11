import { describe, expect, it } from 'vitest';
import { aNumero, completarOnboarding, derivados, errorInicio, erroresConsumo } from './onboarding.js';
import { formatoPlata, inicial, textoMinutos } from './formato.js';
import { datosIniciales } from './storage.js';

// Ejemplo de los docs: 20 por día, 20 por atado, $2.000, 5 min.
const EJEMPLO = { cigsPorDia: 20, cigsPorAtado: 20, precioAtado: 2000, minutosPorCigarrillo: 5 };

describe('aNumero', () => {
  it('acepta formatos argentinos', () => {
    expect(aNumero('2.500')).toBe(2500);
    expect(aNumero('2500,5')).toBe(2500.5);
    expect(aNumero(' 20 ')).toBe(20);
  });
  it('vacío o basura → null', () => {
    expect(aNumero('')).toBeNull();
    expect(aNumero('abc')).toBeNull();
  });
});

describe('erroresConsumo', () => {
  it('todo bien', () => expect(erroresConsumo(EJEMPLO)).toEqual({}));
  it('faltantes y fuera de rango', () => {
    const e = erroresConsumo({ ...EJEMPLO, cigsPorDia: null, minutosPorCigarrillo: 0 });
    expect(Object.keys(e).sort()).toEqual(['cigsPorDia', 'minutosPorCigarrillo']);
    expect(e.cigsPorDia).toBe('Falta completar');
  });
});

describe('errorInicio', () => {
  const ahora = new Date('2026-03-02T10:00:00-03:00').getTime();
  it('pasado está bien', () => expect(errorInicio('2026-03-01T08:00:00-03:00', ahora)).toBeNull());
  it('futuro no', () => expect(errorInicio('2026-03-03T08:00:00-03:00', ahora)).toBe('No puede ser en el futuro'));
  it('fecha inválida', () => expect(errorInicio('nada', ahora)).toBe('Elegí una fecha y hora'));
});

describe('derivados', () => {
  it('ejemplo: 1 hora 40 min y $2.000 por día', () => {
    const d = derivados(EJEMPLO);
    expect(d).toEqual({ minutosPorDia: 100, gastoPorDia: 2000 });
    expect(textoMinutos(d.minutosPorDia)).toBe('1 hora 40 min');
    expect(formatoPlata(d.gastoPorDia)).toBe('$2.000');
  });
  it('incompleto → null', () => expect(derivados({ ...EJEMPLO, precioAtado: null })).toBeNull());
});

describe('completarOnboarding', () => {
  it('guarda el intento, el precio desde esa fecha y marca el onboarding', () => {
    const inicio = '2026-03-01T08:00:00-03:00';
    const d = completarOnboarding(datosIniciales(), { nombre: '  Ana  ', inicio, ...EJEMPLO });
    expect(d.nombre).toBe('Ana');
    expect(d.intentoActual).toEqual({ inicio });
    expect(d.config).toMatchObject({ cigsPorDia: 20, cigsPorAtado: 20, minutosPorCigarrillo: 5 });
    expect(d.config.precios).toEqual([{ desde: inicio, precioAtado: 2000 }]);
    expect(d.onboardingHecho).toBe(true);
  });
});

describe('formato', () => {
  it('textoMinutos', () => {
    expect(textoMinutos(45)).toBe('45 minutos');
    expect(textoMinutos(60)).toBe('1 hora');
    expect(textoMinutos(90)).toBe('1 hora 30 min');
  });
  it('formatoPlata redondea hacia abajo', () => {
    expect(formatoPlata(5211.99)).toBe('$5.211');
    expect(formatoPlata(1234567)).toBe('$1.234.567');
  });
  it('inicial', () => {
    expect(inicial('ana')).toBe('A');
    expect(inicial('  ')).toBe('');
  });
});
