import { useEffect, useState } from 'react';
import { TEXTOS } from '../data/textos.js';
import './Orbe.css';

const INHALAR_MS = 4000;
const EXHALAR_MS = 6000;
const RADIO = 90;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

/**
 * Orbe de respiración (inhalá 4 s / exhalá 6 s) dentro del anillo del cronómetro.
 * @param {{ progreso: number, quieto: boolean, onEmpezar?: () => void, textoEmpezar?: string, grande?: boolean }} props
 *   progreso: 0 a 1, cuánto del cronómetro ya pasó (el anillo se va vaciando)
 *   quieto: true cuando terminaron los 5 minutos
 *   onEmpezar: si está, el orbe espera quieto con "Tocá para respirar" hasta que lo toquen
 */
export default function Orbe({ progreso, quieto, onEmpezar, textoEmpezar = 'Tocá para respirar', grande = false }) {
  if (onEmpezar) {
    return (
      <div className={`orbe orbe--esperando${grande ? ' orbe--grande' : ''}`}>
        <svg viewBox="0 0 190 190" aria-hidden="true">
          <circle cx="95" cy="95" r={RADIO} fill="none" stroke="var(--aqua)" strokeOpacity=".5" strokeWidth="3" />
        </svg>
        <button type="button" className="orbe__bola orbe__bola--boton" onClick={onEmpezar}>
          <span>{textoEmpezar}</span>
        </button>
      </div>
    );
  }
  return <OrbeRespirando progreso={progreso} quieto={quieto} grande={grande} />;
}

/** @param {{ progreso: number, quieto: boolean, grande: boolean }} props */
function OrbeRespirando({ progreso, quieto, grande }) {
  const [fase, setFase] = useState(/** @type {'inhala' | 'exhala'} */ ('inhala'));

  // El texto sigue la misma secuencia que la animación CSS (las dos arrancan al montar).
  useEffect(() => {
    if (quieto) return;
    let id;
    const inhalar = () => {
      setFase('inhala');
      id = setTimeout(exhalar, INHALAR_MS);
    };
    const exhalar = () => {
      setFase('exhala');
      id = setTimeout(inhalar, EXHALAR_MS);
    };
    inhalar();
    return () => clearTimeout(id);
  }, [quieto]);

  const offset = CIRCUNFERENCIA * Math.min(1, Math.max(0, progreso));

  return (
    <div className={`orbe${quieto ? ' orbe--quieto' : ''}${grande ? ' orbe--grande' : ''}`}>
      <svg viewBox="0 0 190 190" aria-hidden="true">
        <circle cx="95" cy="95" r={RADIO} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="3" />
        <circle
          className="orbe__anillo"
          cx="95"
          cy="95"
          r={RADIO}
          fill="none"
          stroke="var(--aqua)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRCUNFERENCIA}
          strokeDashoffset={offset}
          transform="rotate(-90 95 95)"
        />
      </svg>
      {!quieto && (
        <>
          <div className="orbe__onda" />
          <div className="orbe__onda orbe__onda--2" />
        </>
      )}
      <div className="orbe__bola" aria-live="polite">
        <span>{quieto ? '' : fase === 'inhala' ? TEXTOS.ganas.inhala : TEXTOS.ganas.exhala}</span>
      </div>
    </div>
  );
}
