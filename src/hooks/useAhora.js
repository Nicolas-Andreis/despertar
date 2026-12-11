import { useEffect, useState } from 'react';

/**
 * Devuelve Date.now() y se actualiza cada `cadaMs`.
 * Se pausa con la pestaña oculta (no gasta batería) y se pone al día al volver.
 * @param {number} [cadaMs]
 */
export function useAhora(cadaMs = 1000) {
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    let id = null;
    const arrancar = () => {
      setAhora(Date.now());
      id = setInterval(() => setAhora(Date.now()), cadaMs);
    };
    const parar = () => clearInterval(id);
    const alCambiarVisibilidad = () => (document.hidden ? parar() : arrancar());

    if (!document.hidden) arrancar();
    document.addEventListener('visibilitychange', alCambiarVisibilidad);
    return () => {
      parar();
      document.removeEventListener('visibilitychange', alCambiarVisibilidad);
    };
  }, [cadaMs]);

  return ahora;
}
