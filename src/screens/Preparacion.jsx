import { useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import { NiUnaPitada } from '../components/Guia.jsx';
import Glass from '../components/Glass.jsx';
import { CONSEJOS_POR_MOMENTO } from '../data/consejos.js';
import { ENTORNO } from '../data/listas.js';
import { MOMENTOS } from '../data/momentos.js';
import { RAZONES_SUGERIDAS } from '../data/razones.js';
import { TEXTOS } from '../data/textos.js';
import {
  RAZONES_MAX, TEXTO_MAX, agregarRazonPropia, alternarItem, alternarRazon, errorRazonPropia,
} from '../lib/preparacion.js';
import './Onboarding.css';
import './Preparacion.css';
import { Simbolo, SIMBOLO_MOMENTO, simboloRazon } from '../icons/index.jsx';

const PASOS = ['razones', 'plan', 'entorno'];
const PRINCIPALES = MOMENTOS.filter((m) => m.grupo === 'principal');
const SUGERENCIAS_POR_MOMENTO = 2;

/**
 * Segunda parte del onboarding (DISENO.md §7.1, pasos 5 a 7): por qué lo hacés, mi plan y preparar el entorno.
 * Todo se puede saltear. Al terminar o cerrar se guarda lo que se haya cargado.
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   onTerminar: (r: { razones: any[], planes: Record<string, string>, entorno: string[] }) => void,
 * }} props
 */
export default function Preparacion({ datos, onTerminar }) {
  const [paso, setPaso] = useState(0);
  const [razones, setRazones] = useState(datos.razones);
  const [planes, setPlanes] = useState(/** @type {Record<string, string>} */ (datos.planes));
  const [entorno, setEntorno] = useState(datos.entorno);
  const [propia, setPropia] = useState('');
  const [errorPropia, setErrorPropia] = useState(/** @type {string | null} */ (null));

  const id = PASOS[paso];
  const terminar = () => onTerminar({ razones, planes, entorno });
  const siguiente = () => (paso === PASOS.length - 1 ? terminar() : setPaso(paso + 1));
  const atras = () => setPaso(Math.max(0, paso - 1));

  const agregar = () => {
    const error = errorRazonPropia(razones, propia);
    setErrorPropia(error);
    if (error) return;
    setRazones(agregarRazonPropia(razones, propia));
    setPropia('');
  };

  const propias = razones.filter((r) => !RAZONES_SUGERIDAS.some((s) => s.id === r.id));
  const tieneAlgo = { razones: razones.length > 0, plan: Object.values(planes).some((t) => t.trim()), entorno: entorno.length > 0 }[id];

  return (
    <div className="app onboarding">
      <Aurora />
      <main className="contenido onboarding__contenido">
        <div className="onboarding__arriba">
          {paso > 0 ? (
            <button type="button" className="onboarding__atras" aria-label="Atrás" onClick={atras}>‹</button>
          ) : (
            <span className="onboarding__atras onboarding__atras--vacio" aria-hidden="true" />
          )}
          <div className="onboarding__progreso" aria-hidden="true">
            {PASOS.map((p, i) => (
              <b key={p} className={i <= paso ? 'on' : ''} />
            ))}
          </div>
          <button type="button" className="preparacion__cerrar" onClick={terminar}>
            Listo por ahora
          </button>
        </div>

        <section key={id} className="onboarding__paso">
          {id === 'razones' && (
            <>
              <h1 className="titulo">
                ¿Por qué
                <span>lo hacés?</span>
              </h1>
              <p className="chico onboarding__ayuda">
                Elegí las que son tuyas. Las vas a ver cuando tengas ganas y en tu progreso.
              </p>
              <ul className="preparacion__lista">
                {RAZONES_SUGERIDAS.map((r) => {
                  const on = razones.some((x) => x.id === r.id);
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        className={`glass preparacion__opcion${on ? ' preparacion__opcion--on' : ''}`}
                        aria-pressed={on}
                        onClick={() => setRazones(alternarRazon(razones, r))}
                      >
                        <span className="preparacion__emoji"><Simbolo nombre={simboloRazon(r.id)} tamano={20} /></span>
                        <span className="preparacion__texto">{r.texto}</span>
                        <span className="preparacion__tilde" aria-hidden="true">{on ? '✓' : ''}</span>
                      </button>
                    </li>
                  );
                })}
                {propias.map((r) => (
                  <li key={r.id}>
                    <div className="glass preparacion__opcion preparacion__opcion--on">
                      <span className="preparacion__emoji"><Simbolo nombre={simboloRazon(r.id)} tamano={20} /></span>
                      <span className="preparacion__texto">{r.texto}</span>
                      <button
                        type="button"
                        className="preparacion__quitar"
                        aria-label={`Quitar "${r.texto}"`}
                        onClick={() => setRazones(razones.filter((x) => x.id !== r.id))}
                      >
                        ×
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <Glass className={`onboarding__campo preparacion__propia${errorPropia ? ' onboarding__campo--error' : ''}`}>
                <label htmlFor="prep-propia">Agregar la mía</label>
                <div className="preparacion__fila">
                  <input
                    id="prep-propia"
                    value={propia}
                    maxLength={TEXTO_MAX}
                    placeholder="Ej.: Subir la escalera sin agitarme"
                    onChange={(e) => { setPropia(e.target.value); setErrorPropia(null); }}
                    onKeyDown={(e) => e.key === 'Enter' && agregar()}
                    aria-invalid={Boolean(errorPropia)}
                  />
                  <button type="button" className="preparacion__agregar" onClick={agregar} disabled={razones.length >= RAZONES_MAX}>
                    Agregar
                  </button>
                </div>
                {errorPropia && <span className="onboarding__error" role="alert">{errorPropia}</span>}
              </Glass>
            </>
          )}

          {id === 'plan' && (
            <>
              <h1 className="titulo">
                ¿Qué vas a hacer
                <span>cuando aparezcan?</span>
              </h1>
              <p className="chico onboarding__ayuda">{TEXTOS.plan.subtitulo}</p>
              {PRINCIPALES.map((m) => (
                <Glass key={m.id} className="onboarding__campo preparacion__plan">
                  <label htmlFor={`prep-plan-${m.id}`}>
                    <Simbolo nombre={SIMBOLO_MOMENTO[m.id]} tamano={15} className="simbolo-en-linea" /> {m.etiqueta}
                  </label>
                  <textarea
                    id={`prep-plan-${m.id}`}
                    rows={3}
                    maxLength={TEXTO_MAX}
                    value={planes[m.id] ?? ''}
                    placeholder={m.id === 'comida' ? TEXTOS.plan.placeholder : 'Mi plan…'}
                    onChange={(e) => setPlanes({ ...planes, [m.id]: e.target.value })}
                  />
                  {!(planes[m.id] ?? '').trim() && (
                    <div className="preparacion__ideas" aria-label="Ideas para empezar">
                      {(CONSEJOS_POR_MOMENTO[m.id] ?? []).slice(0, SUGERENCIAS_POR_MOMENTO).map((c) => (
                        <button key={c.id} type="button" className="preparacion__idea" onClick={() => setPlanes({ ...planes, [m.id]: c.texto })}>
                          {c.texto}
                        </button>
                      ))}
                    </div>
                  )}
                </Glass>
              ))}
            </>
          )}

          {id === 'entorno' && (
            <>
              <h1 className="titulo">
                Sacá las tentaciones
                <span>del camino</span>
              </h1>
              <p className="chico onboarding__ayuda">Una sola vez, y te ahorra muchas ganas.</p>
              <ul className="preparacion__lista">
                {ENTORNO.map((item) => {
                  const on = entorno.includes(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        className={`glass preparacion__opcion preparacion__check${on ? ' preparacion__opcion--on' : ''}`}
                        onClick={() => setEntorno(alternarItem(entorno, item.id))}
                      >
                        <span className="preparacion__caja" aria-hidden="true">{on ? '✓' : ''}</span>
                        <span className="preparacion__texto">{item.texto}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="chico preparacion__nota">Lo que te falte lo vas a ver en Inicio durante los primeros días.</p>
              <NiUnaPitada />
            </>
          )}
        </section>

        <div className="onboarding__pie">
          <button type="button" className="onboarding__boton" onClick={siguiente}>
            {paso === PASOS.length - 1 ? 'Listo' : 'Seguir'}
          </button>
          {!tieneAlgo && paso < PASOS.length - 1 && (
            <button type="button" className="onboarding__enlace" onClick={siguiente}>
              Saltar
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
