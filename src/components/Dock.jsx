import Glass from './Glass.jsx';
import { IconoInicio, IconoCuerpo, IconoRazones, IconoProgreso, Simbolo } from '../icons/index.jsx';
import './Dock.css';

/** Pestañas del dock, en orden. */
export const PESTANAS = [
  { id: 'inicio', texto: 'Inicio', Icono: IconoInicio },
  { id: 'cuerpo', texto: 'Cuerpo', Icono: IconoCuerpo },
  { id: 'razones', texto: 'Razones', Icono: IconoRazones },
  { id: 'progreso', texto: 'Progreso', Icono: IconoProgreso },
];

/**
 * Barra de navegación flotante. En el medio, "Calma": abre la ayuda para cuando aparecen ganas,
 * con el mismo peso que las pestañas para no llamar la atención (DISENO.md §7.1).
 * @param {{ activa: string, onCambiar: (id: string) => void, onCalma: () => void }} props
 */
export default function Dock({ activa, onCambiar, onCalma }) {
  const boton = ({ id, texto, Icono }) => (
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
  );
  return (
    <div className="dock-lugar">
      <Glass as="nav" className="dock" aria-label="Secciones">
        {PESTANAS.slice(0, 2).map(boton)}
        <button type="button" className="dock__item dock__calma" onClick={onCalma}>
          <span className="dock__calma-icono"><Simbolo nombre="waves" tamano={20} /></span>
          <span>Calma</span>
        </button>
        {PESTANAS.slice(2).map(boton)}
      </Glass>
    </div>
  );
}
