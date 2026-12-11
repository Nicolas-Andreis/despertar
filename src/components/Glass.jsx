import './Glass.css';

/**
 * Tarjeta de vidrio esmerilado.
 * @param {{
 *   as?: keyof JSX.IntrinsicElements,
 *   noche?: boolean,      // vidrio nocturno (pantalla de crisis)
 *   className?: string,
 *   children?: React.ReactNode,
 * } & Record<string, any>} props
 */
export default function Glass({ as: Tag = 'div', noche = false, className = '', children, ...resto }) {
  const clases = ['glass', noche && 'glass--noche', className].filter(Boolean).join(' ');
  return (
    <Tag className={clases} {...resto}>
      {children}
    </Tag>
  );
}
