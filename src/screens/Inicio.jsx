import { useEffect, useState } from 'react';
import Contador from '../components/Contador.jsx';
import { useAhora } from '../hooks/useAhora.js';
import { inicial } from '../lib/formato.js';
import { formatoLibreDesde, msDesde } from '../lib/tiempo.js';
import './Inicio.css';

const MENSAJE_MS = 3500;

/**
 * Inicio (versión mínima): contador y botón "Tengo ganas".
 * Los indicadores, la etapa y el resto llegan en el paso 8.
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   mensaje: string | null,         // "Una menos." al volver de una gana superada
 *   onTengoGanas: () => void,
 *   onPreparar: () => void,        // abre razones, plan y entorno si todavía no se vieron
 * }} props
 */
export default function Inicio({ datos, mensaje, onTengoGanas, onPreparar }) {
  const ahora = useAhora(1000);
  const inicio = datos.intentoActual.inicio;
  const [verMensaje, setVerMensaje] = useState(Boolean(mensaje));

  useEffect(() => {
    if (!mensaje) return;
    setVerMensaje(true);
    const id = setTimeout(() => setVerMensaje(false), MENSAJE_MS);
    return () => clearTimeout(id);
  }, [mensaje]);

  return (
    <>
      <main className="contenido inicio">
        <header className="inicio__arriba">
          <div>
            <p className="eyebrow">Libre desde</p>
            <p className="inicio__fecha">{formatoLibreDesde(inicio)}</p>
          </div>
          {/* En el paso 13 el avatar abre Ajustes. */}
          <div className="inicio__avatar" aria-hidden="true">
            {inicial(datos.nombre) || <IconoPersona />}
          </div>
        </header>

        <Contador ms={msDesde(inicio, ahora)} />

        <p className={`inicio__mensaje${verMensaje && mensaje ? ' inicio__mensaje--ver' : ''}`} aria-live="polite">
          {verMensaje ? mensaje : ''}
        </p>

        {!datos.preparacionVista && (
          <button type="button" className="glass inicio__preparar" onClick={onPreparar}>
            <span className="inicio__preparar-emoji" aria-hidden="true">🧭</span>
            <span>
              <b>Armá tu plan</b>
              <span className="chico">Tus razones, qué hacer cuando aparezcan las ganas y cómo preparar tu casa.</span>
            </span>
            <span className="inicio__preparar-flecha" aria-hidden="true">›</span>
          </button>
        )}
      </main>

      <div className="inicio__cta">
        <button type="button" className="inicio__boton" onClick={onTengoGanas}>
          Tengo ganas
        </button>
      </div>
    </>
  );
}

/** Ícono de persona para el avatar cuando no hay nombre. */
function IconoPersona() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
