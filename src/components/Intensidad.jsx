import { INTENSIDADES } from '../lib/ganas.js';
import './Intensidad.css';

/**
 * Fila de 5 puntitos para la intensidad de las ganas (1 = leve, 5 = muy fuerte). Opcional.
 * @param {{ valor: number | null, onCambiar: (v: number) => void, grande?: boolean, etiqueta: string }} props
 */
export default function Intensidad({ valor, onCambiar, grande = false, etiqueta }) {
  return (
    <div className={`intensidad${grande ? ' intensidad--grande' : ''}`} role="radiogroup" aria-label={etiqueta}>
      {INTENSIDADES.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={valor === n}
          aria-label={`${n} de 5`}
          className={`intensidad__punto${valor !== null && n <= valor ? ' intensidad__punto--on' : ''}`}
          onClick={() => onCambiar(n)}
        >
          {grande && <span>{n}</span>}
        </button>
      ))}
    </div>
  );
}
