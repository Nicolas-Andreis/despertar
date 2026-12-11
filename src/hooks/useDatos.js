import { useCallback, useState } from 'react';
import { compactarGanas, guardar, leer } from '../lib/storage.js';

/** Lee una sola vez al abrir la app y compacta las ganas viejas. */
function cargar() {
  const { datos, aviso } = leer();
  const compactados = compactarGanas(datos);
  if (compactados !== datos || aviso) guardar(compactados);
  return { datos: compactados, aviso };
}

/**
 * Datos de la app + función para cambiarlos. Guarda en localStorage solo cuando algo cambia.
 * @returns {{
 *   datos: import('../lib/storage.js').Datos,
 *   aviso: null | 'json-roto' | 'migrado',
 *   actualizar: (cambio: (d: import('../lib/storage.js').Datos) => import('../lib/storage.js').Datos) => void,
 * }}
 */
export function useDatos() {
  const [estado, setEstado] = useState(cargar);

  const actualizar = useCallback((cambio) => {
    setEstado((prev) => {
      const datos = cambio(prev.datos);
      if (datos !== prev.datos) guardar(datos);
      return { ...prev, datos };
    });
  }, []);

  return { datos: estado.datos, aviso: estado.aviso, actualizar };
}
