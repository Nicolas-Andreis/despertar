import { useRef } from 'react';

/**
 * Mantener presionado (DISENO.md §7.5): llama a `alMantener` después de `ms`.
 * Si el dedo se mueve (scroll) se cancela. Devuelve los handlers y `fueLargo()`
 * para ignorar el click que llega al soltar.
 * @param {() => void} alMantener
 * @param {number} [ms]
 */
export function useMantener(alMantener, ms = 500) {
  const timer = useRef(/** @type {ReturnType<typeof setTimeout> | null} */ (null));
  const inicio = useRef({ x: 0, y: 0 });
  const largo = useRef(false);

  const cancelar = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  return {
    fueLargo: () => {
      const v = largo.current;
      largo.current = false;
      return v;
    },
    handlers: {
      onPointerDown: (/** @type {React.PointerEvent} */ e) => {
        largo.current = false;
        inicio.current = { x: e.clientX, y: e.clientY };
        cancelar();
        timer.current = setTimeout(() => {
          largo.current = true;
          navigator.vibrate?.(15);
          alMantener();
        }, ms);
      },
      onPointerMove: (/** @type {React.PointerEvent} */ e) => {
        if (Math.hypot(e.clientX - inicio.current.x, e.clientY - inicio.current.y) > 10) cancelar();
      },
      onPointerUp: cancelar,
      onPointerLeave: cancelar,
      onPointerCancel: cancelar,
      // En Android, mantener presionado abre el menú del navegador: lo evitamos.
      onContextMenu: (/** @type {React.MouseEvent} */ e) => e.preventDefault(),
    },
  };
}
