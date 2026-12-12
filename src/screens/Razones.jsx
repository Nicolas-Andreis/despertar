import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import BarraSegmentada from '../components/BarraSegmentada.jsx';
import Glass from '../components/Glass.jsx';
import { RAZONES_SUGERIDAS } from '../data/razones.js';
import { useAhora } from '../hooks/useAhora.js';
import { useMantener } from '../hooks/useMantener.js';
import { tiempoRecuperado } from '../lib/calculos.js';
import { textoMinutos } from '../lib/formato.js';
import {
  RAZONES_MAX, TEXTO_MAX, agregarRazonPropia, alternarRazon, editarRazonPropia, errorEdicion, errorRazonPropia,
  esPropia, quitarRazon,
} from '../lib/preparacion.js';
import { detalleRazon, listaRazones } from '../lib/razones.js';
import { formatoDuracion, formatoEn, msDesde } from '../lib/tiempo.js';
import { formatoPlata } from '../lib/formato.js';
import './Razones.css';

/**
 * Mis razones (DISENO.md §7.5 y §7.5b, FUNCIONAMIENTO.md §8).
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   actualizar: (f: (d: any) => any) => void,
 *   abierta: string | null,                 // id de la razón cuyo detalle se está viendo
 *   onAbrir: (id: string | null) => void,
 * }} props
 */
export default function Razones({ datos, actualizar, abierta, onAbrir }) {
  const ahora = useAhora(30 * 1000);
  const [hoja, setHoja] = useState(/** @type {null | { tipo: 'agregar' } | { tipo: 'acciones', id: string }} */ (null));
  const lista = listaRazones(datos, ahora);
  const razonAbierta = lista.find((r) => r.id === abierta) ?? null;
  const cambiarRazones = (f) => actualizar((d) => ({ ...d, razones: f(d.razones) }));

  // Al abrir o cerrar un detalle, la vista vuelve arriba.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [abierta]);

  const hojaAbierta = hoja && (
    <Hoja onCerrar={() => setHoja(null)} titulo={hoja.tipo === 'agregar' ? 'Agregar razón' : 'Tu razón'}>
      {hoja.tipo === 'agregar' ? (
        <Agregar
          razones={datos.razones}
          onAgregar={(nueva) => cambiarRazones(() => nueva)}
        />
      ) : (
        <Acciones
          razon={datos.razones.find((r) => r.id === hoja.id)}
          razones={datos.razones}
          onGuardar={(texto) => {
            cambiarRazones((l) => editarRazonPropia(l, hoja.id, texto));
            setHoja(null);
          }}
          onQuitar={() => {
            cambiarRazones((l) => quitarRazon(l, hoja.id));
            setHoja(null);
            onAbrir(null);
          }}
        />
      )}
    </Hoja>
  );

  if (razonAbierta) {
    return (
      <>
        <Detalle razon={razonAbierta} datos={datos} ahora={ahora} onVolver={() => onAbrir(null)} onAcciones={() => setHoja({ tipo: 'acciones', id: razonAbierta.id })} />
        {hojaAbierta}
      </>
    );
  }

  return (
    <main className="contenido razones">
      <h1 className="titulo">
        Por qué
        <span>lo hago</span>
      </h1>

      {lista.length === 0 ? (
        <Glass className="razones__vacio">
          <p>Todavía no elegiste tus razones.</p>
          <p className="chico">Tenerlas a mano ayuda mucho cuando aparecen las ganas.</p>
        </Glass>
      ) : (
        <>
          <p className="chico razones__ayuda">Tocá una para ver sus fases. Mantené presionado para editarla o quitarla.</p>
          <ul className="razones__lista">
            {lista.map((r) => (
              <li key={r.id}>
                <Tarjeta razon={r} datos={datos} ahora={ahora} onAbrir={() => onAbrir(r.id)} onAcciones={() => setHoja({ tipo: 'acciones', id: r.id })} />
              </li>
            ))}
          </ul>
        </>
      )}

      {lista.length < RAZONES_MAX && (
        <button type="button" className="razones__agregar" onClick={() => setHoja({ tipo: 'agregar' })}>
          + Agregar razón
        </button>
      )}
      {hojaAbierta}
    </main>
  );
}

/** Texto de r8 (CONTENIDO.md §5): "5 min × 20 = 1 h 40 min por día · 4 h 20 min recuperadas hasta ahora". */
function textoContador(datos, ahora) {
  const { cigsPorDia, minutosPorCigarrillo } = datos.config;
  const recuperado = tiempoRecuperado(datos.config, msDesde(datos.intentoActual.inicio, ahora));
  return {
    cuenta: `${minutosPorCigarrillo} min × ${cigsPorDia} = ${textoMinutos(cigsPorDia * minutosPorCigarrillo)} por día`,
    recuperado: `${formatoDuracion(recuperado)} recuperadas hasta ahora`,
  };
}

/**
 * Una razón en la lista: emoji, texto, %, barra segmentada y "Ahora: …".
 * @param {{ razon: ReturnType<typeof listaRazones>[number], datos: any, ahora: number, onAbrir: () => void, onAcciones: () => void }} props
 */
function Tarjeta({ razon, datos, ahora, onAbrir, onAcciones }) {
  const { fueLargo, handlers } = useMantener(onAcciones);
  const { estado } = razon;
  let ahoraTexto = null;
  if (estado) ahoraTexto = estado.texto;
  else if (razon.id === 'r8') {
    const c = textoContador(datos, ahora);
    ahoraTexto = `${c.cuenta} · ${c.recuperado}`;
  }
  return (
    <button
      type="button"
      className="glass razones__tarjeta"
      onClick={() => !fueLargo() && onAbrir()}
      {...handlers}
    >
      <span className="razones__fila">
        <span className="razones__emoji" aria-hidden="true">{razon.emoji}</span>
        <b>{razon.texto}</b>
        {estado && <em>{Math.floor(estado.porcentaje * 100)}%</em>}
      </span>
      {estado && (
        <BarraSegmentada segmentos={estado.segmentos} dorada={estado.razon.tipo !== 'tiempo'} etiqueta={`Avance de "${razon.texto}"`} />
      )}
      {ahoraTexto && (
        <span className="razones__ahora">
          <strong>Ahora:</strong> {ahoraTexto}
        </span>
      )}
    </button>
  );
}

/**
 * Detalle de una razón: barra con marcas, tarjeta "Ahora" y todas las fases.
 * @param {{ razon: ReturnType<typeof listaRazones>[number], datos: any, ahora: number, onVolver: () => void, onAcciones: () => void }} props
 */
function Detalle({ razon, datos, ahora, onVolver, onAcciones }) {
  const d = detalleRazon(razon.id, datos, ahora);
  const propia = esPropia(razon.id);

  return (
    <main className="contenido razones razon">
      <button type="button" className="razon__volver" onClick={onVolver}>
        ‹ Mis razones
      </button>

      <div className="razon__arriba">
        <span className="razon__emoji" aria-hidden="true">{razon.emoji}</span>
        <h1 className="razon__titulo">{razon.texto}</h1>
        {d && <p className="razon__pct">{Math.floor(d.porcentaje * 100)}%</p>}
      </div>

      {d && (
        <>
          <BarraSegmentada segmentos={d.segmentos} dorada={d.razon.tipo !== 'tiempo'} etiqueta={`Avance de "${razon.texto}"`} />
          <div className="razon__marcas" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${d.fases.length}, 1fr)` }}>
            {d.fases.map((f, i) => <span key={i}>{f.marca}</span>)}
          </div>
          {d.plata !== null && <p className="chico razon__extra">Llevás ahorrados <b>{formatoPlata(d.plata)}</b>.</p>}
          {d.recuperado !== null && (
            <p className="chico razon__extra">
              Llevás <b>{formatoDuracion(d.recuperado)}</b> de vida recuperada. Las fases se miden en vida recuperada, no en días sin fumar.
            </p>
          )}

          <div className="razon__ahora">
            <p className="eyebrow">Ahora</p>
            <p>{d.texto}</p>
            <p className="razon__prox">{d.terminada ? 'Completaste todas las fases.' : `Próxima fase ${formatoEn(d.msFaltan)}`}</p>
          </div>

          <h2 className="eyebrow razon__subtitulo">{d.razon.tipo === 'tiempo' ? 'Lo que podés notar en cada fase' : 'Las fases'}</h2>
          <ol className="razon__fases">
            {d.fases.map((f, i) => (
              <li key={i} className={`razon__fase razon__fase--${f.situacion}`}>
                <span className="razon__nodo" aria-hidden="true">{f.situacion === 'ok' ? '✓' : ''}</span>
                <div>
                  <span className="razon__cuando">
                    {i === 0 ? 'Hasta' : `${d.fases[i - 1].marca} →`} {f.marca}
                    <span className="sr">{{ ok: ' · completa', actual: ' · fase actual', futura: '' }[f.situacion]}</span>
                  </span>
                  <p>{f.texto}</p>
                  {f.fuente && <p className="razon__fuente">Fuente: {f.fuente}</p>}
                </div>
              </li>
            ))}
            {d.final && (
              <li className={`razon__fase razon__fase--${d.terminada ? 'actual' : 'futura'}`}>
                <span className="razon__nodo" aria-hidden="true" />
                <div>
                  <span className="razon__cuando">Después de {d.fases.at(-1).marca}</span>
                  <p>{d.final.texto}</p>
                  {d.final.fuente && <p className="razon__fuente">Fuente: {d.final.fuente}</p>}
                </div>
              </li>
            )}
          </ol>
        </>
      )}

      {razon.id === 'r8' && (
        <div className="razon__ahora">
          <p className="eyebrow">Ahora</p>
          <p>{textoContador(datos, ahora).cuenta}.</p>
          <p className="razon__prox">{textoContador(datos, ahora).recuperado}.</p>
        </div>
      )}

      {propia && (
        <Glass className="razon__propia">
          Esta razón es tuya: no tiene fases. Está acá para recordarte por qué empezaste.
        </Glass>
      )}

      <button type="button" className="razon__editar" onClick={onAcciones}>
        {propia ? 'Editar o quitar' : 'Quitar de mis razones'}
      </button>
    </main>
  );
}

/**
 * Hoja que sube desde abajo, sobre un fondo que la cierra al tocarlo.
 * @param {{ titulo: string, onCerrar: () => void, children: React.ReactNode }} props
 */
function Hoja({ titulo, onCerrar, children }) {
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

/**
 * Agregar una razón: las sugeridas que faltan y una propia.
 * @param {{ razones: any[], onAgregar: (nueva: any[]) => void }} props
 */
function Agregar({ razones, onAgregar }) {
  const [propia, setPropia] = useState('');
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const faltan = RAZONES_SUGERIDAS.filter((s) => !razones.some((r) => r.id === s.id));
  const lleno = razones.length >= RAZONES_MAX;

  const agregar = () => {
    const e = errorRazonPropia(razones, propia);
    setError(e);
    if (e) return;
    onAgregar(agregarRazonPropia(razones, propia));
    setPropia('');
  };

  return (
    <>
      {lleno && <p className="chico">Ya tenés {RAZONES_MAX} razones, el máximo.</p>}
      {!lleno && faltan.length > 0 && (
        <ul className="hoja__lista">
          {faltan.map((s) => (
            <li key={s.id}>
              <button type="button" className="hoja__opcion" onClick={() => onAgregar(alternarRazon(razones, s))}>
                <span aria-hidden="true">{s.emoji}</span>
                <span>{s.texto}</span>
                <span className="hoja__mas" aria-hidden="true">+</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!lleno && (
        <div className={`hoja__campo${error ? ' hoja__campo--error' : ''}`}>
          <label htmlFor="razon-propia">Escribir la mía</label>
          <div className="hoja__fila">
            <input
              id="razon-propia"
              value={propia}
              maxLength={TEXTO_MAX}
              placeholder="Ej.: Subir la escalera sin agitarme"
              onChange={(e) => { setPropia(e.target.value); setError(null); }}
              onKeyDown={(e) => e.key === 'Enter' && agregar()}
              aria-invalid={Boolean(error)}
            />
            <button type="button" className="hoja__boton" onClick={agregar}>Agregar</button>
          </div>
          {error && <span className="hoja__error" role="alert">{error}</span>}
        </div>
      )}
    </>
  );
}

/**
 * Editar (solo las propias) o quitar una razón. Quitar pide un segundo toque.
 * @param {{ razon: any, razones: any[], onGuardar: (texto: string) => void, onQuitar: () => void }} props
 */
function Acciones({ razon, razones, onGuardar, onQuitar }) {
  const [texto, setTexto] = useState(razon?.texto ?? '');
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [seguro, setSeguro] = useState(false);
  if (!razon) return null;
  const propia = esPropia(razon.id);

  const guardar = () => {
    const e = errorEdicion(razones, razon.id, texto);
    setError(e);
    if (!e) onGuardar(texto);
  };

  return (
    <>
      <p className="hoja__razon">
        <span aria-hidden="true">{razon.emoji}</span> {razon.texto}
      </p>
      {propia && (
        <div className={`hoja__campo${error ? ' hoja__campo--error' : ''}`}>
          <label htmlFor="razon-editar">Cambiar el texto</label>
          <div className="hoja__fila">
            <input
              id="razon-editar"
              value={texto}
              maxLength={TEXTO_MAX}
              onChange={(e) => { setTexto(e.target.value); setError(null); }}
              onKeyDown={(e) => e.key === 'Enter' && guardar()}
              aria-invalid={Boolean(error)}
            />
            <button type="button" className="hoja__boton" onClick={guardar}>Guardar</button>
          </div>
          {error && <span className="hoja__error" role="alert">{error}</span>}
        </div>
      )}
      <button type="button" className={`hoja__quitar${seguro ? ' hoja__quitar--seguro' : ''}`} onClick={() => (seguro ? onQuitar() : setSeguro(true))}>
        {seguro ? 'Tocá de nuevo para quitarla' : 'Quitar de mis razones'}
      </button>
      {!propia && <p className="chico hoja__nota">Si la quitás, la podés volver a agregar cuando quieras.</p>}
    </>
  );
}
