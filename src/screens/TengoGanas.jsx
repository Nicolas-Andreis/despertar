import { useMemo, useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import Carrusel from '../components/Carrusel.jsx';
import Orbe from '../components/Orbe.jsx';
import { FRASES_ANCLA, GUIA_OLA } from '../data/frasesAncla.js';
import { MOMENTOS } from '../data/momentos.js';
import { TEXTOS } from '../data/textos.js';
import { useAhora } from '../hooks/useAhora.js';
import { crearCarrusel } from '../lib/carrusel.js';
import { formatoCrono } from '../lib/ganas.js';
import './TengoGanas.css';
import { Simbolo, SIMBOLO_MOMENTO } from '../icons/index.jsx';

const CRONO_MS = 5 * 60 * 1000;
const OLA_CADA_MS = 10000;
const ANCLA_CADA_MS = 8000;

const T = TEXTOS.ganas;

/**
 * Calma (FUNCIONAMIENTO.md §6). Espera a que toquen "Tocá para respirar" y no guarda nada:
 * ni el momento, ni la intensidad, ni si pasó (Nico, 13/12/2026: registrar las ganas daba culpa).
 * "Un consejo para este momento" cambia las tarjetas del carrusel según dónde estás.
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   onCerrar: () => void,
 *   onListo: () => void,   // "Ya pasó": vuelve a Inicio con un mensaje
 * }} props
 */
export default function TengoGanas({ datos, onCerrar, onListo }) {
  const [paso, setPaso] = useState(/** @type {'respirar' | 'mente'} */ ('respirar'));
  const [momento, setMomento] = useState(/** @type {string | null} */ (null));
  const [inicioCrono, setInicioCrono] = useState(/** @type {number | null} */ (null)); // arranca al tocar el orbe
  const [adelantar, setAdelantar] = useState(0);
  const [mente, setMente] = useState({ desde: 0, offset: 0 });

  const ahora = useAhora(1000);

  const tarjeta = useMemo(
    () => crearCarrusel({ momento, plan: datos.planes?.[momento ?? ''], razones: datos.razones }),
    [momento, datos.planes, datos.razones]
  );

  const sigueFuerte = () => {
    setInicioCrono(Date.now());
    setAdelantar((n) => n + 1);
  };

  const irAMente = () => {
    setMente({ desde: Date.now(), offset: Math.floor(Math.random() * FRASES_ANCLA.length) });
    setPaso('mente');
  };

  // ---------- No le contestes ----------
  if (paso === 'mente') {
    const nlc = TEXTOS.noLeContestes;
    const i = (mente.offset + Math.floor((ahora - mente.desde) / ANCLA_CADA_MS)) % FRASES_ANCLA.length;
    return (
      <Pantalla profunda onVolver={() => setPaso('respirar')}>
        <p className="ganas__sub ganas__sub--arriba">{nlc.arriba}</p>
        <h1 className="ganas__titulo ganas__titulo--lila">
          Es la adicción <em>hablando.</em>
        </h1>
        <ol className="ganas__pasos">
          {nlc.pasos.map((p, n) => (
            <li key={p.titulo}>
              <b aria-hidden="true">{n + 1}</b>
              <div>
                <strong>{p.titulo}</strong>
                <span>{p.texto}</span>
              </div>
            </li>
          ))}
        </ol>
        <p key={i} className="ganas__ancla" aria-live="polite">
          {FRASES_ANCLA[i].texto}
        </p>
        <div className="ganas__pie">
          <button type="button" className="boton boton--contorno boton--lila" onClick={() => setPaso('respirar')}>
            {nlc.volver}
          </button>
        </div>
      </Pantalla>
    );
  }

  // ---------- Respirar ----------
  const esperando = inicioCrono === null;
  const pasado = esperando ? 0 : Math.max(0, ahora - inicioCrono);
  const terminado = pasado >= CRONO_MS;
  const ola = Math.floor(pasado / OLA_CADA_MS) % GUIA_OLA.length;

  return (
    <Pantalla onCerrar={onCerrar} extra={<span className="ganas__barra-titulo">Calma</span>}>
      <Orbe progreso={pasado / CRONO_MS} quieto={terminado} onEmpezar={esperando ? () => setInicioCrono(Date.now()) : undefined} />
      <div className="ganas__crono" aria-label="Tiempo restante">
        {formatoCrono(CRONO_MS - pasado)}
      </div>
      <p key={esperando ? 'espera' : terminado ? 'fin' : ola} className={`ganas__guia${terminado ? ' ganas__guia--fin' : ''}`}>
        {esperando ? 'Una respiración guiada de 5 minutos. Las ganas suben, llegan arriba y bajan solas.' : terminado ? T.comoEstas : GUIA_OLA[ola]}
      </p>

      <Carrusel key={momento ?? 'sin-momento'} tarjeta={tarjeta} adelantar={adelantar} />

      <button type="button" className="ganas__mi-cabeza" onClick={irAMente}>
        <Simbolo nombre="brain" tamano={17} className="simbolo-en-linea" />
        {T.miCabeza.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}
      </button>

      <section className="ganas__consejo" aria-label="Un consejo para este momento">
        <p className="ganas__consejo-titulo">Un consejo para este momento</p>
        <div className="ganas__chips">
          {MOMENTOS.filter((m) => m.id !== 'otro').map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={momento === m.id}
              className={`ganas__chip${momento === m.id ? ' ganas__chip--on' : ''}`}
              onClick={() => {
                setMomento((actual) => (actual === m.id ? null : m.id));
                setAdelantar(0);
              }}
            >
              <Simbolo nombre={SIMBOLO_MOMENTO[m.id]} tamano={15} className="simbolo-en-linea" />
              {m.etiqueta}
            </button>
          ))}
        </div>
      </section>

      {esperando ? (
        <div className="ganas__pie">
          <button type="button" className="boton boton--aqua" onClick={() => setInicioCrono(Date.now())}>
            Tocá para respirar
          </button>
        </div>
      ) : (
      <div className="ganas__pie ganas__pie--dos">
        <button type="button" className="boton boton--aqua" onClick={onListo}>
          {T.yaPaso}
        </button>
        <button type="button" className="boton boton--contorno" onClick={sigueFuerte}>
          {T.sigueFuerte}
        </button>
      </div>
      )}
    </Pantalla>
  );
}

/**
 * Marco común de Calma.
 * @param {{ children: React.ReactNode, onCerrar?: () => void, onVolver?: () => void, extra?: React.ReactNode, profunda?: boolean }} props
 */
function Pantalla({ children, onCerrar, onVolver, extra, profunda = false }) {
  return (
    <div className={`ganas${profunda ? ' ganas--profunda' : ''}`} role="dialog" aria-modal="true" aria-label="Calma">
      <Aurora clima="noche" />
      <div className="ganas__contenido">
        {(onCerrar || onVolver || extra) && (
          <div className="ganas__barra">
            {onCerrar && (
              <button type="button" className="ganas__x" aria-label="Cerrar" onClick={onCerrar}>✕</button>
            )}
            {onVolver && (
              <button type="button" className="ganas__x" aria-label="Volver a respirar" onClick={onVolver}>‹</button>
            )}
            {extra}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
