import Glass from './Glass.jsx';

/**
 * Indicador chico: ícono de línea en un chip de color suave, valor y etiqueta.
 * @param {{ icono: React.ReactNode, tono: 'oro' | 'cielo' | 'salvia' | 'agua', valor: string, etiqueta: string }} props
 */
export default function Tile({ icono, tono, valor, etiqueta }) {
  return (
    <Glass className="tile">
      <span className={`tile__icono tile__icono--${tono}`} aria-hidden="true">{icono}</span>
      <span className="tile__valor">{valor}</span>
      <span className="tile__etiqueta">{etiqueta}</span>
    </Glass>
  );
}
