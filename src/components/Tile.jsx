import Glass from './Glass.jsx';

/**
 * Indicador chico de la grilla de Inicio: ícono en chip de color, valor y etiqueta.
 * @param {{ icono: string, fondo: string, valor: string, etiqueta: string }} props
 */
export default function Tile({ icono, fondo, valor, etiqueta }) {
  return (
    <Glass className="tile">
      <span className="tile__icono" style={{ background: fondo }} aria-hidden="true">{icono}</span>
      <span className="tile__valor">{valor}</span>
      <span className="tile__etiqueta">{etiqueta}</span>
    </Glass>
  );
}
