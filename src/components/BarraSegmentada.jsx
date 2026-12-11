/**
 * Barra con un segmento por fase, todos del mismo ancho (FUNCIONAMIENTO.md §8).
 * @param {{ segmentos: number[], dorada?: boolean, etiqueta: string }} props
 */
export default function BarraSegmentada({ segmentos, dorada = false, etiqueta }) {
  const total = segmentos.reduce((s, x) => s + x, 0) / segmentos.length;
  return (
    <div
      className={`segmentos${dorada ? ' segmentos--dorada' : ''}`}
      role="progressbar"
      aria-label={etiqueta}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.floor(total * 100)}
    >
      {segmentos.map((s, i) => (
        <span key={i}>
          <b style={{ width: `${Math.min(100, s * 100)}%` }} />
        </span>
      ))}
    </div>
  );
}
