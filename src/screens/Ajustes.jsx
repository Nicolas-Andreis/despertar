import { useRef, useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import Glass from '../components/Glass.jsx';
import { EVENTOS_FIJOS } from '../data/listas.js';
import { AVISO_MEDICO, FUENTES } from '../data/fuentes.js';
import { MOMENTOS } from '../data/momentos.js';
import {
  EVENTO_NOMBRE_MAX, actualizarPrecio, agregarEvento, borrarTodo, cambiarInicio, diaLocal, errorEvento, errorNuevoInicio,
  errorPrecio, erroresMisDatos, guardarMisDatos, leerRespaldo, nombreRespaldo, precioActual, quitarEvento, textoRespaldo,
} from '../lib/ajustes.js';
import { formatoPlata } from '../lib/formato.js';
import { NOMBRE_MAX, aNumero } from '../lib/onboarding.js';
import { TEXTO_MAX, limpiarPlanes } from '../lib/preparacion.js';
import { formatoLibreDesde, isoLocal } from '../lib/tiempo.js';
import './Ajustes.css';

/** Valor para <input type="datetime-local"> en hora del dispositivo. */
const aInputFecha = (iso) => isoLocal(new Date(iso)).slice(0, 16);
const fechaCorta = (iso) =>
  new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)).replace('.', '');
const fechaEvento = (f) => {
  const [a, m, d] = f.split('-').map(Number);
  return new Intl.DateTimeFormat('es-AR', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(a, m - 1, d)).replace('.', '');
};
const MOMENTOS_PLAN = MOMENTOS.filter((m) => m.id !== 'otro');

/**
 * Ajustes (FUNCIONAMIENTO.md §11 y §12, DISENO.md §7.8). Se abre desde el avatar de Inicio.
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   actualizar: (f: (d: any) => any) => void,
 *   onVolver: () => void,
 *   onRazones: () => void,
 * }} props
 */
export default function Ajustes({ datos, actualizar, onVolver, onRazones, onFume }) {
  // Al importar un respaldo, los formularios se vuelven a armar con los datos nuevos.
  const [version, setVersion] = useState(0);
  return (
    <div className="app">
      <Aurora />
      <main className="contenido ajustes">
        <button type="button" className="ajustes__volver" onClick={onVolver}>
          ‹ Volver
        </button>
        <h1 className="titulo">Ajustes</h1>

        <div key={version}>
        <MisDatos datos={datos} actualizar={actualizar} />
        <UltimoCigarrillo datos={datos} actualizar={actualizar} />
        <Precio datos={datos} actualizar={actualizar} />

        <Seccion titulo="Lo que te ayuda">
          <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={onRazones}>
            <span>Mis razones</span>
            <span className="chico">{datos.razones.length} ›</span>
          </button>
          <Planes datos={datos} actualizar={actualizar} />
          <Eventos datos={datos} actualizar={actualizar} />
          <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={onFume}>
            <span>Registrar un cigarrillo</span>
            <span className="chico">›</span>
          </button>
        </Seccion>

        <Apariencia datos={datos} actualizar={actualizar} />
        <Respaldo datos={datos} actualizar={actualizar} onReemplazado={() => setVersion((v) => v + 1)} />
        <AcercaDe />
        </div>
      </main>
    </div>
  );
}

/** Tarjeta de vidrio con título. */
function Seccion({ titulo, children }) {
  return (
    <section className="ajustes__seccion">
      <h2 className="eyebrow">{titulo}</h2>
      <Glass className="ajustes__tarjeta">{children}</Glass>
    </section>
  );
}

/** Campo de texto con etiqueta y error. */
function Campo({ id, etiqueta, error, children }) {
  return (
    <div className={`ajustes__campo${error ? ' ajustes__campo--error' : ''}`}>
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {error && <span className="ajustes__error" role="alert">{error}</span>}
    </div>
  );
}

/** Mensaje corto de "Guardado" que se va solo. */
function useAviso() {
  const [aviso, setAviso] = useState(/** @type {string | null} */ (null));
  const timer = useRef(/** @type {any} */ (null));
  const mostrar = (texto) => {
    setAviso(texto);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(null), 2500);
  };
  return [aviso, mostrar];
}

function MisDatos({ datos, actualizar }) {
  const c = datos.config;
  const [f, setF] = useState({
    nombre: datos.nombre,
    cigsPorDia: String(c.cigsPorDia ?? ''),
    cigsPorAtado: String(c.cigsPorAtado ?? ''),
    minutosPorCigarrillo: String(c.minutosPorCigarrillo ?? ''),
  });
  const [errores, setErrores] = useState({});
  const [aviso, mostrar] = useAviso();
  const numeros = {
    cigsPorDia: aNumero(f.cigsPorDia),
    cigsPorAtado: aNumero(f.cigsPorAtado),
    minutosPorCigarrillo: aNumero(f.minutosPorCigarrillo),
  };
  const cambio =
    f.nombre.trim() !== datos.nombre || numeros.cigsPorDia !== c.cigsPorDia ||
    numeros.cigsPorAtado !== c.cigsPorAtado || numeros.minutosPorCigarrillo !== c.minutosPorCigarrillo;

  const guardar = () => {
    const e = erroresMisDatos(numeros);
    setErrores(e);
    if (Object.keys(e).length) return;
    actualizar((d) => guardarMisDatos(d, { nombre: f.nombre, ...numeros }));
    mostrar('Guardado.');
  };
  const set = (k) => (e) => {
    setF({ ...f, [k]: e.target.value });
    setErrores({ ...errores, [k]: undefined });
  };

  return (
    <Seccion titulo="Mis datos">
      <Campo id="aj-nombre" etiqueta="Nombre (para el avatar, opcional)">
        <input id="aj-nombre" value={f.nombre} maxLength={NOMBRE_MAX} onChange={set('nombre')} autoComplete="off" />
      </Campo>
      <div className="ajustes__grilla">
        <Campo id="aj-dia" etiqueta="Cigarrillos por día" error={errores.cigsPorDia}>
          <input id="aj-dia" inputMode="numeric" value={f.cigsPorDia} onChange={set('cigsPorDia')} />
        </Campo>
        <Campo id="aj-atado" etiqueta="Por atado" error={errores.cigsPorAtado}>
          <input id="aj-atado" inputMode="numeric" value={f.cigsPorAtado} onChange={set('cigsPorAtado')} />
        </Campo>
      </div>
      <Campo id="aj-min" etiqueta="Minutos que dura un cigarrillo" error={errores.minutosPorCigarrillo}>
        <input id="aj-min" inputMode="numeric" value={f.minutosPorCigarrillo} onChange={set('minutosPorCigarrillo')} />
      </Campo>
      <p className="chico ajustes__nota">Si cambiás el consumo, se recalculan la plata, los no fumados y el tiempo de todos tus intentos.</p>
      <div className="ajustes__acciones">
        {aviso && <span className="ajustes__ok" role="status">{aviso}</span>}
        <button type="button" className="ajustes__boton" onClick={guardar} disabled={!cambio}>Guardar</button>
      </div>
    </Seccion>
  );
}

function UltimoCigarrillo({ datos, actualizar }) {
  const [valor, setValor] = useState(aInputFecha(datos.intentoActual.inicio));
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [aviso, mostrar] = useAviso();
  const iso = valor ? isoLocal(new Date(valor)) : '';
  const cambio = valor !== aInputFecha(datos.intentoActual.inicio);

  const guardar = () => {
    const e = errorNuevoInicio(datos, iso);
    setError(e);
    if (e) return;
    actualizar((d) => cambiarInicio(d, iso));
    mostrar('Guardado.');
  };

  return (
    <Seccion titulo="Último cigarrillo">
      <Campo id="aj-inicio" etiqueta="Fecha y hora (por si la cargaste mal)" error={error}>
        <input
          id="aj-inicio"
          type="datetime-local"
          value={valor}
          max={aInputFecha(new Date().toISOString())}
          onChange={(e) => { setValor(e.target.value); setError(null); }}
        />
      </Campo>
      <p className="chico ajustes__nota">Para registrar que fumaste, usá "Registrar un cigarrillo" (abajo, en Lo que te ayuda): así se guarda tu racha.</p>
      <div className="ajustes__acciones">
        {aviso && <span className="ajustes__ok" role="status">{aviso}</span>}
        <button type="button" className="ajustes__boton" onClick={guardar} disabled={!cambio}>Guardar</button>
      </div>
    </Seccion>
  );
}

function Precio({ datos, actualizar }) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [aviso, mostrar] = useAviso();
  const actual = precioActual(datos.config);
  const historial = [...datos.config.precios].reverse();

  const guardar = () => {
    const precio = aNumero(texto);
    const e = errorPrecio(precio);
    setError(e);
    if (e) return;
    if (precio === actual?.precioAtado) {
      setError('Es el mismo precio que ya tenés');
      return;
    }
    actualizar((d) => actualizarPrecio(d, precio));
    setTexto('');
    mostrar('Precio actualizado.');
  };

  return (
    <Seccion titulo="Precio del atado">
      <div className="ajustes__fila">
        <span>Precio actual</span>
        <b>{actual ? formatoPlata(actual.precioAtado) : '—'}</b>
      </div>
      <Campo id="aj-precio" etiqueta="Precio nuevo" error={error}>
        <div className="ajustes__en-linea">
          <input
            id="aj-precio"
            inputMode="decimal"
            placeholder="Ej.: 2.500"
            value={texto}
            onChange={(e) => { setTexto(e.target.value); setError(null); }}
            onKeyDown={(e) => e.key === 'Enter' && guardar()}
          />
          <button type="button" className="ajustes__boton" onClick={guardar} disabled={!texto.trim()}>Actualizar</button>
        </div>
      </Campo>
      {aviso && <p className="ajustes__ok" role="status">{aviso}</p>}
      <p className="chico ajustes__nota">
        El precio viejo no se pisa: la plata ahorrada usa el precio que regía en cada momento.
      </p>
      {historial.length > 1 && (
        <ul className="ajustes__historial" aria-label="Historial de precios">
          {historial.map((p) => (
            <li key={p.desde}>
              <span>Desde el {fechaCorta(p.desde)}</span>
              <span>{formatoPlata(p.precioAtado)}</span>
            </li>
          ))}
        </ul>
      )}
    </Seccion>
  );
}

function Planes({ datos, actualizar }) {
  const [abierto, setAbierto] = useState(false);
  const [planes, setPlanes] = useState(() => ({ ...datos.planes }));
  const cuantos = Object.keys(datos.planes).length;
  const guardar = () => actualizar((d) => ({ ...d, planes: limpiarPlanes(planes) }));

  return (
    <>
      <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <span>Mis planes para cada momento</span>
        <span className="chico">{cuantos} {abierto ? '⌃' : '›'}</span>
      </button>
      {abierto && (
        <div className="ajustes__planes">
          <p className="chico">Qué vas a hacer cuando aparezcan las ganas en cada momento. Se guarda solo.</p>
          {MOMENTOS_PLAN.map((m) => (
            <Campo key={m.id} id={`aj-plan-${m.id}`} etiqueta={m.etiqueta}>
              <textarea
                id={`aj-plan-${m.id}`}
                rows={2}
                maxLength={TEXTO_MAX}
                placeholder="¿Qué vas a hacer en ese momento?"
                value={planes[m.id] ?? ''}
                onChange={(e) => setPlanes({ ...planes, [m.id]: e.target.value })}
                onBlur={guardar}
              />
            </Campo>
          ))}
        </div>
      )}
    </>
  );
}

function Eventos({ datos, actualizar }) {
  const [abierto, setAbierto] = useState(false);
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState('');
  const [error, setError] = useState(/** @type {string | null} */ (null));

  const agregar = () => {
    const e = errorEvento(nombre, fecha);
    setError(e);
    if (e) return;
    actualizar((d) => ({ ...d, eventos: agregarEvento(d.eventos, nombre, fecha) }));
    setNombre('');
    setFecha('');
  };

  return (
    <>
      <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
        <span>Fiestas y salidas</span>
        <span className="chico">{datos.eventos.length} {abierto ? '⌃' : '›'}</span>
      </button>
      {abierto && (
        <div className="ajustes__eventos">
          <p className="chico">
            Cinco días antes te aparece en Inicio una lista para prepararte. {EVENTOS_FIJOS.map((e) => e.nombre).join(' y ')} ya están siempre.
          </p>
          {datos.eventos.length > 0 && (
            <ul className="ajustes__lista-eventos">
              {datos.eventos.map((e) => (
                <li key={e.id}>
                  <span>
                    <b>{e.nombre}</b>
                    <span className="chico">{fechaEvento(e.fecha)}</span>
                  </span>
                  <button
                    type="button"
                    className="ajustes__quitar"
                    aria-label={`Borrar "${e.nombre}"`}
                    onClick={() => actualizar((d) => ({ ...d, eventos: quitarEvento(d.eventos, e.id) }))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Campo id="aj-evento" etiqueta="Tengo un evento" error={error}>
            <input
              id="aj-evento"
              placeholder="Ej.: Cumple de un amigo"
              maxLength={EVENTO_NOMBRE_MAX}
              value={nombre}
              onChange={(e) => { setNombre(e.target.value); setError(null); }}
            />
            <div className="ajustes__en-linea">
              <input
                type="date"
                aria-label="Fecha del evento"
                min={diaLocal(new Date())}
                value={fecha}
                onChange={(e) => { setFecha(e.target.value); setError(null); }}
              />
              <button type="button" className="ajustes__boton" onClick={agregar}>Agregar</button>
            </div>
          </Campo>
        </div>
      )}
    </>
  );
}

const TEMAS = [
  { id: 'claro', texto: 'Claro' },
  { id: 'oscuro', texto: 'Oscuro' },
  { id: 'auto', texto: 'Automático' },
];

function Apariencia({ datos, actualizar }) {
  return (
    <Seccion titulo="Apariencia">
      <div className="ajustes__segmentos" role="radiogroup" aria-label="Tema">
        {TEMAS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={datos.config.tema === t.id}
            className={datos.config.tema === t.id ? 'on' : ''}
            onClick={() => actualizar((d) => ({ ...d, config: { ...d.config, tema: t.id } }))}
          >
            {t.texto}
          </button>
        ))}
      </div>
      <p className="chico ajustes__nota">Automático sigue el modo de tu teléfono.</p>
    </Seccion>
  );
}

function Respaldo({ datos, actualizar, onReemplazado }) {
  const archivo = useRef(/** @type {HTMLInputElement | null} */ (null));
  const [importado, setImportado] = useState(/** @type {null | import('../lib/storage.js').Datos} */ (null));
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const [borrar, setBorrar] = useState(0); // 0 nada, 1 primera confirmación, 2 segunda
  const [aviso, mostrar] = useAviso();

  const exportar = () => {
    const blob = new Blob([textoRespaldo(datos)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombreRespaldo();
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    mostrar('Respaldo descargado. Guardalo en un lugar seguro.');
  };

  const elegir = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const r = leerRespaldo(await f.text());
    if ('error' in r) {
      setError(r.error);
      setImportado(null);
    } else {
      setError(null);
      setImportado(r.datos);
    }
  };

  return (
    <Seccion titulo="Respaldo">
      <p className="chico ajustes__nota ajustes__nota--arriba">
        Todo vive solo en este teléfono. Si cambiás de celular, exportá un respaldo y abrilo en el nuevo.
      </p>
      <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={exportar}>
        <span>Exportar respaldo</span>
        <span className="chico">.json</span>
      </button>
      <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={() => archivo.current?.click()}>
        <span>Importar respaldo</span>
        <span className="chico">›</span>
      </button>
      <input ref={archivo} type="file" accept=".json,application/json" hidden onChange={elegir} />
      {aviso && <p className="ajustes__ok" role="status">{aviso}</p>}
      {error && <p className="ajustes__error" role="alert">{error}</p>}
      {importado && (
        <div className="ajustes__confirmar" role="alertdialog" aria-label="Confirmar importación">
          <p>
            El respaldo es de un intento que empezó el {formatoLibreDesde(importado.intentoActual.inicio)}.
            <b> Reemplaza todo lo que hay ahora en este teléfono.</b>
          </p>
          <div className="ajustes__en-linea">
            <button type="button" className="ajustes__boton ajustes__boton--suave" onClick={() => setImportado(null)}>Cancelar</button>
            <button
              type="button"
              className="ajustes__boton"
              onClick={() => {
                actualizar(() => importado);
                onReemplazado();
              }}
            >
              Reemplazar
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        className={`ajustes__borrar${borrar ? ' ajustes__borrar--seguro' : ''}`}
        onClick={() => (borrar < 2 ? setBorrar(borrar + 1) : actualizar(borrarTodo))}
      >
        {['Borrar todo', '¿Seguro? Se borran tus intentos, ganas y razones', 'Tocá una vez más: no se puede deshacer'][borrar]}
      </button>
      {borrar > 0 && (
        <button type="button" className="ajustes__cancelar" onClick={() => setBorrar(0)}>
          No, dejalo como está
        </button>
      )}
    </Seccion>
  );
}

function AcercaDe() {
  const [fuentes, setFuentes] = useState(false);
  return (
    <Seccion titulo="Acerca de">
      <p className="ajustes__texto">
        <b>Despertar</b> te acompaña a dejar de fumar. Funciona sin internet y tus datos no salen de este teléfono:
        no hay cuentas, ni servidores, ni publicidad.
      </p>
      <p className="ajustes__texto ajustes__aviso">{AVISO_MEDICO}</p>
      <button type="button" className="ajustes__fila ajustes__fila--boton" onClick={() => setFuentes(!fuentes)} aria-expanded={fuentes}>
        <span>Fuentes de la información</span>
        <span className="chico">{fuentes ? '⌃' : '›'}</span>
      </button>
      {fuentes && (
        <ul className="ajustes__fuentes">
          {FUENTES.map((f) => <li key={f}>{f}</li>)}
        </ul>
      )}
    </Seccion>
  );
}
