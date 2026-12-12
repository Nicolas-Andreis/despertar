import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import './Hoja.css';

/**
 * Hoja que sube desde abajo, sobre un fondo que la cierra al tocarlo.
 * @param {{ titulo: string, onCerrar: () => void, children: React.ReactNode }} props
 */
export default function Hoja({ titulo, onCerrar, children }) {
  useEffect(() => {
    const alTeclear = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [onCerrar]);
  // Va directo en <body> para quedar por encima del dock.
  return createPortal(
    <div className="hoja" role="dialog" aria-modal="true" aria-label={titulo}>
      <button type="button" className="hoja__fondo" aria-label="Cerrar" onClick={onCerrar} />
      <div className="hoja__panel">
        <div className="hoja__arriba">
          <b>{titulo}</b>
          <button type="button" className="hoja__cerrar" onClick={onCerrar}>
            Listo
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
