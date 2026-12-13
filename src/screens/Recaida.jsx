import { useEffect, useRef, useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import Glass from '../components/Glass.jsx';
import { NiUnaPitada } from '../components/Guia.jsx';
import { MOMENTOS } from '../data/momentos.js';
import { MANTENER_MS, apoyoRecaida, duracionLarga, horaValida } from '../lib/recaida.js';
import { listaLogros } from '../lib/logros.js';
import { isoLocal } from '../lib/tiempo.js';
import './Recaida.css';
import { Simbolo, SIMBOLO_MOMENTO, simboloRazon } from '../icons/index.jsx';

/** Valor para <input type="datetime-local"> en hora del dispositivo. */
const aInputFecha = (ms) => isoLocal(new Date(ms)).slice(0, 16);

/**
 * Recaída (FUNCIONAMIENTO.md §7, DISENO.md §7.7). Sin culpa, en tonos de atardecer.
 * 1. Mantener presionado 2 s (evita toques sin querer).
 * 2. ¿Dónde te agarró? (opcional).
 * 3. Apoyo: lo logrado no se borra. Empezar de nuevo ahora o desde otra hora.
 * @param {{
 *   datos: any,
 *   onCancelar: () => void,
 *   onEmpezar: (r: { cuando: number, disparador: string | null }) => void,
 * }} props
 */
export default function Recaida({ datos, onCancelar, onEmpezar }) {
  const [paso, setPaso] = useState(/** @type {'confirmar' | 'momento' | 'apoyo'} */ ('confirmar'));
  const [disparador, setDisparador] = useState(/** @type {string | null} */ (null));
  const [ahora] = useState(() => Date.now()); // los números de apoyo se calculan una vez
  const [otraHora, setOtraHora] = useState(/** @type {string | null} */ (null));

  return (
    <div className="recaida">
      <Aurora clima="atardecer" />
      <main className="recaida__contenido">
        {paso !== 'apoyo' && (
          <div className="recaida__barra">
            <button type="button" className="recaida__x" aria-label="Volver" onClick={onCancelar}>✕</button>
          </div>
        )}

        {paso === 'confirmar' && <Confirmar onListo={() => setPaso('momento')} />}

        {paso === 'momento' && (
          <section className="recaida__paso" key="momento">
            <h1 className="recaida__titulo">
              ¿Dónde
              <span>te agarró?</span>
            </h1>
            <p className="recaida__sub">Sirve para prepararte mejor la próxima.</p>
            <div className="recaida__chips">
              {MOMENTOS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="recaida__chip"
                  onClick={() => {
                    setDisparador(m.id);
                    setPaso('apoyo');
                  }}
                >
                  <Simbolo nombre={SIMBOLO_MOMENTO[m.id]} tamano={15} className="simbolo-en-linea" /> {m.etiqueta}
                </button>
              ))}
            </div>
            <button type="button" className="recaida__enlace" onClick={() => setPaso('apoyo')}>
              Prefiero no decir
            </button>
          </section>
        )}

        {paso === 'apoyo' && (
          <Apoyo
            datos={datos}
            disparador={disparador}
            ahora={ahora}
            otraHora={otraHora}
            setOtraHora={setOtraHora}
            onEmpezar={onEmpezar}
          />
        )}
      </main>
    </div>
  );
}

/**
 * Botón que hay que mantener apretado 2 segundos. Funciona con el dedo, el mouse y el teclado.
 * @param {{ onListo: () => void }} props
 */
function Confirmar({ onListo }) {
  const [apretando, setApretando] = useState(false);
  const timer = useRef(/** @type {any} */ (null));

  const empezar = () => {
    setApretando(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(onListo, MANTENER_MS);
  };
  const soltar = () => {
    setApretando(false);
    clearTimeout(timer.current);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section className="recaida__paso recaida__confirmar" key="confirmar">
      <h1 className="recaida__titulo">
        ¿Fumaste?
        <span>Está bien decirlo.</span>
      </h1>
      <p className="recaida__sub">Lo que lograste no se borra. Vamos a empezar de nuevo, juntos.</p>
      <button
        type="button"
        className={`recaida__mantener${apretando ? ' recaida__mantener--on' : ''}`}
        style={{ '--mantener': `${MANTENER_MS}ms` }}
        onPointerDown={empezar}
        onPointerUp={soltar}
        onPointerLeave={soltar}
        onPointerCancel={soltar}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && (e.preventDefault(), empezar())}
        onKeyUp={soltar}
        aria-describedby="recaida-ayuda"
      >
        <span className="recaida__mantener-relleno" aria-hidden="true" />
        <span className="recaida__mantener-texto">Mantené presionado</span>
      </button>
      <p id="recaida-ayuda" className="recaida__ayuda">Mantenelo apretado 2 segundos.</p>
    </section>
  );
}

/**
 * Pantalla de apoyo, sin culpa (CONTENIDO.md §4 "Pantalla de recaída").
 * @param {{ datos: any, disparador: string | null, ahora: number, otraHora: string | null,
 *   setOtraHora: (v: string | null) => void, onEmpezar: (r: { cuando: number, disparador: string | null }) => void }} props
 */
function Apoyo({ datos, disparador, ahora, otraHora, setOtraHora, onEmpezar }) {
  const a = apoyoRecaida(datos, disparador, ahora);
  const medallas = listaLogros(datos, ahora).filter((l) => l.ganado).length;
  const momento = MOMENTOS.find((m) => m.id === disparador);
  const min = aInputFecha(new Date(datos.intentoActual.inicio).getTime());
  const max = aInputFecha(ahora);

  return (
    <section className="recaida__paso recaida__apoyo" key="apoyo">
      <h1 className="recaida__titulo">
        Está bien.
        <span>Volvamos a empezar.</span>
      </h1>

      <Glass className="recaida__logrado">
        <p className="recaida__chico">Llegaste a</p>
        <p className="recaida__grande">{duracionLarga(a.msLogrado)}</p>
        <p>
          Eso no se borra: tu cuerpo ya ganó{' '}
          <b>{a.beneficios === 1 ? '1 beneficio' : `${a.beneficios} beneficios`}</b>.
        </p>
        <p className="recaida__chico">Tu mejor racha: <b>{duracionLarga(a.mejorRacha)}</b>.</p>
      </Glass>

      <NiUnaPitada desliz className="recaida__card" />

      <Glass className="recaida__card recaida__card--dorada">
        <p className="eyebrow recaida__eyebrow">En total, de por vida</p>
        <p>
          Ya llevás <b>{duracionLarga(a.diasTotales)}</b> sin fumar
          {medallas > 0 && (
            <>
              {' '}y {medallas === 1 ? 'tu medalla sigue siendo tuya' : <>tus <b>{medallas} medallas</b> siguen siendo tuyas</>}
            </>
          )}
          . Nada de eso se borra.
        </p>
      </Glass>

      {a.recuperando.length > 0 && (
        <Glass className="recaida__card">
          <p className="eyebrow recaida__eyebrow">Esto ya lo estabas recuperando</p>
          <ul className="recaida__lista">
            {a.recuperando.map((r) => (
              <li key={r.id}>
                <Simbolo nombre={simboloRazon(r.id)} tamano={15} className="simbolo-en-linea" /> {r.texto}
              </li>
            ))}
          </ul>
        </Glass>
      )}

      <Glass className="recaida__card">
        <p className="eyebrow recaida__eyebrow">
          {momento ? `Para la próxima: ${momento.etiqueta.toLocaleLowerCase('es')}` : 'Para la próxima'}
        </p>
        <ul className="recaida__lista recaida__consejos">
          {a.consejos.map((c) => (
            <li key={c.id}>{c.texto}</li>
          ))}
        </ul>
      </Glass>

      <p className="recaida__nota">La mayoría de las personas que dejan lo intentan más de una vez. Seguís en el camino.</p>

      <div className="recaida__pie">
        {otraHora === null ? (
          <>
            <button type="button" className="recaida__boton" onClick={() => onEmpezar({ cuando: Date.now(), disparador })}>
              Empezar de nuevo ahora
            </button>
            <button type="button" className="recaida__enlace" onClick={() => setOtraHora(max)}>
              Fue a otra hora
            </button>
          </>
        ) : (
          <>
            <Glass className="recaida__hora">
              <label htmlFor="recaida-hora">¿A qué hora fue?</label>
              <input
                id="recaida-hora"
                type="datetime-local"
                value={otraHora}
                min={min}
                max={max}
                onChange={(e) => setOtraHora(e.target.value)}
              />
            </Glass>
            <button
              type="button"
              className="recaida__boton"
              disabled={!otraHora}
              onClick={() => onEmpezar({ cuando: horaValida(datos, new Date(otraHora).getTime(), Date.now()), disparador })}
            >
              Empezar desde esa hora
            </button>
            <button type="button" className="recaida__enlace" onClick={() => setOtraHora(null)}>
              Fue recién
            </button>
          </>
        )}
      </div>
    </section>
  );
}
