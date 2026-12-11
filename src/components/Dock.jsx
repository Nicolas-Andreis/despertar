import Glass from './Glass.jsx';
import { IconoInicio, IconoCuerpo, IconoRazones, IconoProgreso } from '../icons/index.jsx';
import './Dock.css';

/** Pestañas del dock, en orden. */
export const PESTANAS = [
  { id: 'inicio', texto: 'Inicio', Icono: IconoInicio },
  { id: 'cuerpo', texto: 'Cuerpo', Icono: IconoCuerpo },
  { id: 'razones', texto: 'Razones', Icono: IconoRazones },
  { id: 'progreso', texto: 'Progreso', Icono: IconoProgreso },
];

/**
 * Barra de navegación flotante.
 * @param {{ activa: string, onCambiar: (id: string) => void }} props
 */
export default function Dock({ activa, onCambiar }) {
  return (
    <div className="dock-lugar">
      <Glass as="nav" className="dock" aria-label="Secciones">
        {PESTANAS.map(({ id, texto, Icono }) => (
          <button
            key={id}
            type="button"
            className={`dock__item${id === activa ? ' dock__item--activa' : ''}`}
            aria-current={id === activa ? 'page' : undefined}
            onClick={() => onCambiar(id)}
          >
            <Icono />
            <span>{texto}</span>
          </button>
        ))}
      </Glass>
    </div>
  );
}
