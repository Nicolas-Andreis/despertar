import { describe, expect, it } from 'vitest';
import { claveEtapa, etapaParaFestejar, fasesParaFestejar, marcarVistos, mensajeEtapa, textoFases } from './festejos.js';
import { registrarRecaida } from './recaida.js';
import { DIA, HORA } from './tiempo.js';

const INICIO = '2026-03-01T08:00:00-03:00';
const T0 = new Date(INICIO).getTime();
const config = { cigsPorDia: 20, cigsPorAtado: 20, minutosPorCigarrillo: 5, precios: [{ desde: INICIO, precioAtado: 2000 }] };
const base = { config, intentoActual: { inicio: INICIO }, intentos: [], hitosVistos: [], razones: [] };

describe('festejo de etapas', () => {
  it('nada antes de las 72 horas', () => expect(etapaParaFestejar(base, T0 + 71 * HORA)).toBeNull());
  it('a las 72 horas, la etapa 1 con su mensaje', () => {
    const f = etapaParaFestejar(base, T0 + 3 * DIA);
    expect(f.etapa.numero).toBe(1);
    expect(f.mensaje).toMatch(/Pasaste lo más difícil/);
    expect(f.siguiente.nombre).toBe('Primera semana');
    expect(f.varias).toBe(false);
  });
  it('si se completaron varias, festeja la última y marca todas', () => {
    const f = etapaParaFestejar(base, T0 + 20 * DIA);
    expect(f.etapa.nombre).toBe('Dos semanas');
    expect(f.claves).toHaveLength(3);
    const visto = marcarVistos(base, f.claves);
    expect(etapaParaFestejar(visto, T0 + 20 * DIA)).toBeNull();
    expect(etapaParaFestejar(visto, T0 + 31 * DIA).etapa.nombre).toBe('Tu primer mes');
  });
  it('mensajes de años', () => {
    expect(mensajeEtapa(7)).toBe('Un año. Lo hiciste.');
    expect(mensajeEtapa(8)).toBe('2 años libre.');
    expect(mensajeEtapa(11)).toBe('15 años libre.');
  });
  it('después de una recaída se vuelve a festejar, y se limpian las marcas viejas', () => {
    const visto = marcarVistos(base, etapaParaFestejar(base, T0 + 5 * DIA).claves);
    const nuevo = registrarRecaida(visto, { cuando: T0 + 5 * DIA }, T0 + 5 * DIA);
    const f = etapaParaFestejar(nuevo, T0 + 8 * DIA + HORA);
    expect(f.etapa.numero).toBe(1);
    const limpio = marcarVistos(nuevo, f.claves);
    expect(limpio.hitosVistos).toEqual([claveEtapa(nuevo.intentoActual.inicio, 1)]);
  });
  it('no toca otros hitos (ej. la tarjeta del entorno)', () => {
    const d = { ...base, hitosVistos: ['entorno-cerrado', 'etapa-1@viejo'] };
    expect(marcarVistos(d, []).hitosVistos).toEqual(['entorno-cerrado']);
  });
});

describe('fases de las razones', () => {
  const datos = { ...base, razones: [{ id: 'r5', emoji: '🌸', texto: 'Oler mejor' }, { id: 'p-x', emoji: '✨', texto: 'Mía' }] };
  it('al día 3 de "Oler mejor" se completó la fase 1', () => {
    const f = fasesParaFestejar(datos, T0 + 3 * DIA);
    expect(f.map((x) => x.fase)).toEqual([1]);
    expect(textoFases(f)).toMatchObject({ titulo: 'Completaste la fase 1', razonId: 'r5' });
  });
  it('al terminar todas, lo dice; las vistas no se repiten', () => {
    const f = fasesParaFestejar(datos, T0 + 8 * DIA);
    expect(textoFases(f).titulo).toBe('Completaste 2 fases de tus razones');
    expect(fasesParaFestejar(marcarVistos(datos, [f[0].clave]), T0 + 8 * DIA)).toHaveLength(1);
    expect(textoFases(fasesParaFestejar(marcarVistos(datos, [f[0].clave]), T0 + 8 * DIA)).titulo).toBe('Completaste todas las fases');
  });
  it('sin nada nuevo, null', () => expect(textoFases([])).toBeNull());
});
