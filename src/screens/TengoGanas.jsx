import { useMemo, useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import Carrusel from '../components/Carrusel.jsx';
import Glass from '../components/Glass.jsx';
import Intensidad from '../components/Intensidad.jsx';
import Orbe from '../components/Orbe.jsx';
import { FRASES_ANCLA, GUIA_OLA } from '../data/frasesAncla.js';
import { MOMENTOS, buscarMomento } from '../data/momentos.js';
import { TEXTOS } from '../data/textos.js';
import { useAhora } from '../hooks/useAhora.js';
import { crearCarrusel } from '../lib/carrusel.js';
import { formatoCrono, textoIntensidad, ultimoMomento } from '../lib/ganas.js';
import './TengoGanas.css';
import { Simbolo, SIMBOLO_MOMENTO } from '../icons/index.jsx';

const CRONO_MS = 5 * 60 * 1000;
const OLA_CADA_MS = 10000;
const ANCLA_CADA_MS = 8000;
const BRILLO_MS = 200;

const PRINCIPALES = MOMENTOS.filter((m) => m.grupo === 'principal');
const OTROS = MOMENTOS.filter((m) => m.grupo === 'otros');
const T = TEXTOS.ganas;

/**
 * Pantalla de crisis "Tengo ganas" (FUNCIONAMIENTO.md §6). Siempre en modo noche.
 * Pasos: momento → respirar ⇄ mente → después ("¿Y ahora?").
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   onCerrar: () => void,  // ✕: se va sin registrar nada
 *   onYaPaso: (gana: { momento: string | null, i0: number | null, i1: number | null }) => void,
 * }} props
 */
export default function TengoGanas({ datos, onCerrar, onYaPaso }) {
  const [paso, setPaso] = useState(/** @type {'momento' | 'respirar' | 'mente' | 'despues'} */ ('momento'));
  const [momento, setMomento] = useState(/** @type {string | null} */ (null));
  const [tocado, setTocado] = useState(/** @type {string | null} */ (null));
  const [verOtros, setVerOtros] = useState(false);
  const [i0, setI0] = useState(/** @type {number | null} */ (null));
  const [i1, setI1] = useState(/** @type {number | null} */ (null));
  const [inicioCrono, setInicioCrono] = useState(/** @type {number | null} */ (null));
  const [adelantar, setAdelantar] = useState(0);
  const [mente, setMente] = useState({ desde: 0, offset: 0 });

  const ahora = useAhora(1000);
  const ultimo = ultimoMomento(datos);

  const tarjeta = useMemo(
    () => crearCarrusel({ momento, plan: datos.planes?.[momento ?? ''], razones: datos.razones }),
    [momento, datos.planes, datos.razones]
  );

  const elegir = (id) => {
    setTocado(id);
    setTimeout(() => {
      setMomento(id);
      setTocado(null);
      setInicioCrono((c) => c ?? Date.now()); // si ya estaba respirando, el cronómetro sigue
      setPaso('respirar');
    }, id ? BRILLO_MS : 0);
  };

  const sigueFuerte = () => {
    setInicioCrono(Date.now());
    setAdelantar((n) => n + 1);
  };

  const irAMente = () => {
    setMente({ desde: Date.now(), offset: Math.floor(Math.random() * FRASES_ANCLA.length) });
    setPaso('mente');
  };

  const terminar = (conI1) => onYaPaso({ momento, i0, i1: conI1 ? i1 : null });

  // ---------- Paso 1: ¿Dónde te agarró? ----------
  if (paso === 'momento') {
    return (
      <Pantalla onCerrar={onCerrar}>
        <h1 className="ganas__titulo">
          ¿Dónde te <em>agarró</em>?
        </h1>
        <p className="ganas__sub">{T.subtitulo}</p>

        <div className="ganas__momentos">
          {PRINCIPALES.map((m) => (
            <TarjetaMomento key={m.id} m={m} tocado={tocado === m.id} ultimo={ultimo === m.id} onElegir={elegir} />
          ))}
          <button
            type="button"
            className={`ganas__momento ganas__momento--otro${verOtros ? ' ganas__momento--abierto' : ''}`}
            aria-expanded={verOtros}
            onClick={() => setVerOtros((v) => !v)}
          >
            <Simbolo nombre="plus" tamano={24} grosor={1.6} className="ganas__emoji" />
            Otro momento
          </button>
        </div>

        {verOtros && (
          <div className="ganas__chips">
            {OTROS.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`ganas__chip${tocado === m.id ? ' ganas__chip--on' : ''}${ultimo === m.id ? ' ganas__chip--ultimo' : ''}`}
                onClick={() => elegir(m.id)}
              >
                <Simbolo nombre={SIMBOLO_MOMENTO[m.id]} tamano={16} className="simbolo-en-linea" />
                {m.etiqueta}
              </button>
            ))}
          </div>
        )}

        <div className="ganas__pie">
          <button type="button" className="ganas__enlace" onClick={() => elegir(null)}>
            {T.saltar}
          </button>
        </div>
      </Pantalla>
    );
  }

  // ---------- Paso 3: No le contestes ----------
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

  // ---------- Después de "Ya pasó": ¿Y ahora? ----------
  if (paso === 'despues') {
    const resultado = textoIntensidad(i0, i1);
    return (
      <Pantalla>
        <div className="ganas__centro">
          <div className="ganas__ola"><Simbolo nombre="waves" tamano={40} grosor={1.4} /></div>
          <h1 className="ganas__titulo">
            ¿Y <em>ahora?</em>
          </h1>
          <div className="ganas__intensidad-grande">
            <Intensidad grande valor={i1} onCambiar={setI1} etiqueta={TEXTOS.intensidad.preguntaSalida} />
          </div>
          {resultado && (
            <Glass noche className="ganas__resultado" aria-live="polite">
              <p className="ganas__resultado-texto">{resultado.resultado}</p>
              <p className="ganas__sub">{resultado.detalle}</p>
            </Glass>
          )}
        </div>
        <div className="ganas__pie">
          <button type="button" className="boton boton--aqua" onClick={() => terminar(true)}>
            Listo
          </button>
          <button type="button" className="ganas__enlace" onClick={() => terminar(false)}>
            {T.saltar}
          </button>
        </div>
      </Pantalla>
    );
  }

  // ---------- Paso 2: Respirar ----------
  const pasado = inicioCrono ? ahora - inicioCrono : 0;
  const terminado = pasado >= CRONO_MS;
  const m = momento ? buscarMomento(momento) : null;
  const ola = Math.floor(pasado / OLA_CADA_MS) % GUIA_OLA.length;

  return (
    <Pantalla onCerrar={onCerrar}
      extra={
        <button type="button" className="ganas__chip ganas__chip--on ganas__chip--chico" onClick={() => setPaso('momento')}>
          {m && <Simbolo nombre={SIMBOLO_MOMENTO[m.id]} tamano={15} className="simbolo-en-linea" />}
          {m ? m.etiqueta : 'Elegir momento'}
        </button>
      }
    >
      <div className="ganas__fuerza">
        <span>{TEXTOS.intensidad.preguntaEntrada}</span>
        <Intensidad valor={i0} onCambiar={setI0} etiqueta={TEXTOS.intensidad.preguntaEntrada} />
      </div>

      <Orbe progreso={pasado / CRONO_MS} quieto={terminado} />
      <div className="ganas__crono" aria-label="Tiempo restante">
        {formatoCrono(CRONO_MS - pasado)}
      </div>
      <p key={terminado ? 'fin' : ola} className={`ganas__guia${terminado ? ' ganas__guia--fin' : ''}`}>
        {terminado ? T.comoEstas : GUIA_OLA[ola]}
      </p>

      <Carrusel key={momento ?? 'sin-momento'} tarjeta={tarjeta} adelantar={adelantar} />

      <button type="button" className="ganas__mi-cabeza" onClick={irAMente}>
        <Simbolo nombre="brain" tamano={17} className="simbolo-en-linea" />
        {T.miCabeza.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, '')}
      </button>

      <div className="ganas__pie ganas__pie--dos">
        <button type="button" className="boton boton--aqua" onClick={() => setPaso('despues')}>
          {T.yaPaso}
        </button>
        <button type="button" className="boton boton--contorno" onClick={sigueFuerte}>
          {T.sigueFuerte}
        </button>
      </div>
    </Pantalla>
  );
}

/**
 * Marco común de las pantallas de noche.
 * @param {{ children: React.ReactNode, onCerrar?: () => void, onVolver?: () => void, extra?: React.ReactNode, profunda?: boolean }} props
 */
function Pantalla({ children, onCerrar, onVolver, extra, profunda = false }) {
  return (
    <div className={`ganas${profunda ? ' ganas--profunda' : ''}`} role="dialog" aria-modal="true" aria-label="Tengo ganas">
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

/** @param {{ m: import('../data/momentos.js').Momento, tocado: boolean, ultimo: boolean, onElegir: (id: string) => void }} props */
function TarjetaMomento({ m, tocado, ultimo, onElegir }) {
  return (
    <button
      type="button"
      className={`ganas__momento${tocado ? ' ganas__momento--tocado' : ''}`}
      onClick={() => onElegir(m.id)}
    >
      <Simbolo nombre={SIMBOLO_MOMENTO[m.id]} tamano={24} grosor={1.6} className="ganas__emoji" />
      {m.etiqueta}
      {ultimo && <i className="ganas__ultimo" aria-label="(el último que elegiste)" />}
    </button>
  );
}
