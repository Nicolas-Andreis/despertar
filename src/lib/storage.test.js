import { describe, expect, it } from 'vitest';
import { CLAVE, VERSION, compactarGanas, datosIniciales, guardar, leer, migrar } from './storage.js';

/** localStorage de mentira para los tests. */
function storageFalso(inicial = {}) {
  const mapa = new Map(Object.entries(inicial));
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    mapa,
  };
}

describe('datosIniciales', () => {
  it('arranca vacía: sin datos de nadie', () => {
    const d = datosIniciales();
    expect(d.version).toBe(VERSION);
    expect(d.nombre).toBe('');
    expect(d.intentoActual).toBeNull();
    expect(d.onboardingHecho).toBe(false);
    expect(d.config).toMatchObject({ cigsPorDia: null, cigsPorAtado: 20, minutosPorCigarrillo: 3, precios: [], tema: 'auto' });
    expect(d.razones).toEqual([]);
  });
  it('cada llamada devuelve un objeto nuevo', () => {
    const a = datosIniciales();
    a.config.precios.push({ desde: 'x', precioAtado: 1 });
    expect(datosIniciales().config.precios).toEqual([]);
  });
});

describe('leer', () => {
  it('sin nada guardado: datos iniciales, sin aviso', () => {
    const { datos, aviso } = leer(storageFalso());
    expect(aviso).toBeNull();
    expect(datos).toEqual(datosIniciales());
  });

  it('JSON roto: no rompe, empieza de cero y avisa', () => {
    const { datos, aviso } = leer(storageFalso({ [CLAVE]: '{esto no es json' }));
    expect(aviso).toBe('json-roto');
    expect(datos).toEqual(datosIniciales());
  });

  it('JSON válido pero no es un objeto: también avisa', () => {
    expect(leer(storageFalso({ [CLAVE]: '[1,2]' })).aviso).toBe('json-roto');
    expect(leer(storageFalso({ [CLAVE]: 'null' })).aviso).toBe('json-roto');
  });

  it('sin versión: migra y conserva lo que había', () => {
    const viejo = { config: { cigsPorDia: 30 }, ganas: [{ t: '2026-12-11T10:00:00-03:00', d: 'cafe' }] };
    const { datos, aviso } = leer(storageFalso({ [CLAVE]: JSON.stringify(viejo) }));
    expect(aviso).toBe('migrado');
    expect(datos.version).toBe(VERSION);
    expect(datos.config.cigsPorDia).toBe(30);
    expect(datos.config.cigsPorAtado).toBe(20); // completado
    expect(datos.ganas).toHaveLength(1);
    expect(datos.planes).toEqual({}); // campo nuevo completado
  });

  it('versión vieja: migra', () => {
    const { aviso } = leer(storageFalso({ [CLAVE]: JSON.stringify({ version: 0 }) }));
    expect(aviso).toBe('migrado');
  });

  it('si localStorage no está disponible, no rompe', () => {
    const roto = { getItem: () => { throw new Error('bloqueado'); } };
    expect(leer(roto).datos).toEqual(datosIniciales());
  });
});

describe('guardar', () => {
  it('ida y vuelta', () => {
    const s = storageFalso();
    const d = { ...datosIniciales(), planes: { comida: 'Me levanto y me lavo los dientes.' } };
    expect(guardar(d, s)).toBe(true);
    const { datos, aviso } = leer(s);
    expect(aviso).toBeNull();
    expect(datos).toEqual(d);
  });
  it('si no se puede guardar devuelve false', () => {
    expect(guardar(datosIniciales(), { setItem: () => { throw new Error('lleno'); } })).toBe(false);
  });
});

describe('migrar', () => {
  it('no pisa una config parcial', () => {
    const d = migrar({ version: 1, config: { tema: 'oscuro' } });
    expect(d.config.tema).toBe('oscuro');
    expect(d.config.cigsPorAtado).toBe(20);
  });
});

describe('compactarGanas', () => {
  const ahora = new Date('2026-12-31T12:00:00-03:00').getTime();

  it('pasa a resumen por mes las de más de 60 días y deja el resto', () => {
    const d = {
      ...datosIniciales(),
      ganas: [
        { t: '2026-10-01T10:00:00-03:00', d: 'cafe', i0: 4 }, // 91 días: se compacta
        { t: '2026-10-15T10:00:00-03:00', d: 'cafe' }, // se compacta
        { t: '2026-10-20T10:00:00-03:00', d: 'estres' }, // se compacta
        { t: '2026-11-01T13:00:00-03:00', d: 'comida' }, // 59,96 días: queda
        { t: '2026-12-30T10:00:00-03:00', d: 'aburrido' }, // queda
      ],
    };
    const r = compactarGanas(d, ahora);
    expect(r.ganas.map((g) => g.d)).toEqual(['comida', 'aburrido']);
    expect(r.ganasResumen).toEqual({ '2026-10': { total: 3, cafe: 2, estres: 1 } });
  });

  it('suma al resumen que ya existía', () => {
    const d = {
      ...datosIniciales(),
      ganas: [{ t: '2026-10-05T10:00:00-03:00', d: 'cafe' }],
      ganasResumen: { '2026-10': { total: 42, cafe: 20, estres: 22 } },
    };
    expect(compactarGanas(d, ahora).ganasResumen['2026-10']).toEqual({ total: 43, cafe: 21, estres: 22 });
  });

  it('no modifica el original y devuelve el mismo objeto si no hay nada para compactar', () => {
    const d = { ...datosIniciales(), ganas: [{ t: '2026-12-30T10:00:00-03:00', d: 'cafe' }] };
    expect(compactarGanas(d, ahora)).toBe(d);

    const viejo = { ...datosIniciales(), ganas: [{ t: '2026-01-01T10:00:00-03:00', d: 'cafe' }] };
    compactarGanas(viejo, ahora);
    expect(viejo.ganas).toHaveLength(1);
    expect(viejo.ganasResumen).toEqual({});
  });
});
