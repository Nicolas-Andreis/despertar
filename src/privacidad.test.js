import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { datosIniciales } from './lib/storage.js';

// La app no sube datos a internet: el código no puede tener llamadas de red ni direcciones externas.
function archivos(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? archivos(p) : [p];
  });
}

const codigo = archivos('src').filter((p) => /\.(js|jsx|css)$/.test(p) && !p.endsWith('.test.js'));

describe('privacidad', () => {
  it('ningún archivo hace llamadas de red', () => {
    for (const p of codigo) {
      const txt = readFileSync(p, 'utf8');
      expect(txt, p).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/);
    }
  });

  it('la app arranca vacía: sin datos precargados de nadie', () => {
    const d = datosIniciales();
    expect(d.nombre).toBe('');
    expect(d.intentoActual).toBeNull();
    expect(d.razones).toEqual([]);
    expect(d.config.cigsPorDia).toBeNull();
    expect(d.config.precios).toEqual([]);
  });

  it('ningún archivo apunta a un servidor externo', () => {
    for (const p of codigo) {
      const txt = readFileSync(p, 'utf8').replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '');
      expect(txt, p).not.toMatch(/https?:\/\//);
    }
  });
});
