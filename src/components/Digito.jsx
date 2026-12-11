/**
 * Un dígito en una caja de ancho fijo. Poppins no tiene números de ancho fijo
 * (el "1" es más angosto), así el contador no "baila" al cambiar.
 * @param {{ children: string }} props
 */
export default function Digito({ children }) {
  return <span className="digito">{children}</span>;
}
