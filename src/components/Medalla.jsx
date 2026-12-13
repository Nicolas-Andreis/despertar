import { Simbolo } from '../icons/index.jsx';
import { textoFalta } from './Guia.jsx';
import './Medalla.css';

/**
 * Medalla redonda (DISENO.md §7.10). Bloqueada: gris con candado.
 * @param {{ logro: { categoria: string, simbolo: string, ganado: boolean }, tamano?: number, className?: string }} props
 */
export default function Medalla({ logro, tamano = 60, className = '' }) {
  const clase = `medalla medalla--${logro.categoria}${logro.ganado ? '' : ' medalla--bloqueada'} ${className}`;
  return (
    <span className={clase} style={{ width: tamano, height: tamano }} aria-hidden="true">
      <span className="medalla__aro" />
      <Simbolo nombre={logro.ganado ? logro.simbolo : 'lock'} tamano={Math.round(tamano * 0.42)} grosor={1.7} />
    </span>
  );
}

/**
 * "faltan 3 días", "faltan 12 atados"…
 * @param {{ unidad: string, falta: number }} logro
 */
export function textoFaltaLogro(logro) {
  if (logro.unidad === 'ms') return `faltan ${textoFalta(logro.falta)}`;
  if (logro.unidad === 'dias') return `faltan ${logro.falta} ${logro.falta === 1 ? 'día' : 'días'}`;
  if (logro.unidad === 'atados') {
    const n = Math.ceil(logro.falta);
    return `faltan ${n} ${n === 1 ? 'atado' : 'atados'}`;
  }
  return 'Armá tu plan';
}
