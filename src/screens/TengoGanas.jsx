import { useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import Orbe from '../components/Orbe.jsx';
import { useAhora } from '../hooks/useAhora.js';
import { formatoCrono } from '../lib/ganas.js';
import './TengoGanas.css';

const CRONO_MS = 5 * 60 * 1000;

/**
 * Calma (FUNCIONAMIENTO.md §6): solo respirar. La X para salir, el orbe grande en el medio y el contador.
 * Nada más en pantalla para no distraer (Nico, 13/12/2026). No guarda nada.
 * El orbe espera "Tocá para respirar"; al terminar los 5 minutos se puede tocar otra vez.
 * @param {{ onCerrar: (respiro: boolean) => void }} props  respiro: si llegó a tocar "Tocá para respirar"
 */
export default function TengoGanas({ onCerrar }) {
  const [inicio, setInicio] = useState(/** @type {number | null} */ (null));
  const ahora = useAhora(1000);
  const pasado = inicio === null ? 0 : Math.max(0, ahora - inicio);
  const terminado = inicio !== null && pasado >= CRONO_MS;
  const esperando = inicio === null || terminado;

  return (
    <div className="ganas" role="dialog" aria-modal="true" aria-label="Calma">
      <Aurora clima="noche" />
      <div className="ganas__contenido ganas__contenido--calma">
        <div className="ganas__barra">
          <button type="button" className="ganas__x" aria-label="Salir" onClick={() => onCerrar(inicio !== null)}>✕</button>
        </div>
        <div className="ganas__centro-calma">
          <Orbe
            grande
            progreso={pasado / CRONO_MS}
            quieto={terminado}
            onEmpezar={esperando ? () => setInicio(Date.now()) : undefined}
            textoEmpezar={terminado ? 'Otra vez' : 'Tocá para respirar'}
          />
          <div className="ganas__crono ganas__crono--grande" aria-label="Tiempo restante">
            {formatoCrono(CRONO_MS - Math.min(pasado, CRONO_MS))}
          </div>
        </div>
      </div>
    </div>
  );
}
