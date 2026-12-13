import { useEffect, useRef, useState } from 'react';
import { TEXTOS } from '../data/textos.js';
import Glass from './Glass.jsx';
import './Carrusel.css';
import { Simbolo, simboloRazon } from '../icons/index.jsx';

export const DURACION_TARJETA_MS = 12000;
const PASO_MS = 100;
const PUNTOS = 6;
const UMBRAL_SWIPE = 40;

/**
 * Carrusel de "Tengo ganas": pasa solo cada 12 s, se pausa al tocar y se puede deslizar.
 * @param {{
 *   tarjeta: (i: number) => import('../lib/carrusel.js').Tarjeta,  // de crearCarrusel()
 *   adelantar: number,  // cuando cambia este número, pasa a la tarjeta siguiente ("Sigue fuerte")
 * }} props
 */
export default function Carrusel({ tarjeta: tarjetaEn, adelantar }) {
  const [pos, setPos] = useState(0);
  const [transcurrido, setTranscurrido] = useState(0);
  const [pausado, setPausado] = useState(false);
  const inicioToque = useRef(null);

  const avanzar = () => {
    setTranscurrido(0);
    setPos((p) => p + 1);
  };
  const retroceder = () => {
    setTranscurrido(0);
    setPos((p) => Math.max(0, p - 1));
  };

  // Reloj del carrusel (con JS, así respeta los 12 s aunque el sistema pida menos movimiento).
  useEffect(() => {
    if (pausado) return;
    const id = setInterval(() => setTranscurrido((t) => t + PASO_MS), PASO_MS);
    return () => clearInterval(id);
  }, [pausado]);

  useEffect(() => {
    if (transcurrido >= DURACION_TARJETA_MS) avanzar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcurrido]);

  // "Sigue fuerte" adelanta el carrusel.
  const adelantarAnterior = useRef(adelantar);
  useEffect(() => {
    if (adelantarAnterior.current === adelantar) return;
    adelantarAnterior.current = adelantar;
    avanzar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adelantar]);

  const alBajar = (e) => {
    inicioToque.current = e.clientX;
  };
  const alSubir = (e) => {
    if (inicioToque.current === null) return;
    const dx = e.clientX - inicioToque.current;
    inicioToque.current = null;
    if (dx < -UMBRAL_SWIPE) avanzar();
    else if (dx > UMBRAL_SWIPE) retroceder();
    else if (Math.abs(dx) < 10) setPausado((p) => !p);
  };

  const tarjeta = tarjetaEn(pos);
  const etiqueta = TEXTOS.ganas.etiquetas[tarjeta.tipo];

  return (
    <Glass
      noche
      className={`carrusel carrusel--${tarjeta.tipo}`}
      onPointerDown={alBajar}
      onPointerUp={alSubir}
      onPointerCancel={() => (inicioToque.current = null)}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Consejos"
    >
      <div key={pos} className="carrusel__tarjeta">
        <div className="carrusel__cabeza">
          <span className="eyebrow carrusel__etiqueta">{etiqueta}</span>
          {pausado && <span className="carrusel__pausa" aria-label="En pausa">❚❚</span>}
        </div>
        <p className="carrusel__texto" aria-live="polite">
          {tarjeta.tipo === 'razon' && <Simbolo nombre={simboloRazon(tarjeta.id)} tamano={18} className="simbolo-en-linea" />}
          {tarjeta.texto}
        </p>
      </div>
      <div className="carrusel__progreso">
        <i style={{ width: `${Math.min(100, (transcurrido / DURACION_TARJETA_MS) * 100)}%` }} />
      </div>
      <div className="carrusel__puntos" aria-hidden="true">
        {Array.from({ length: PUNTOS }, (_, i) => (
          <b key={i} className={i === pos % PUNTOS ? 'on' : ''} />
        ))}
      </div>
    </Glass>
  );
}
