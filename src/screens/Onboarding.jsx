import { useState } from 'react';
import Aurora from '../components/Aurora.jsx';
import Glass from '../components/Glass.jsx';
import { formatoPlata, textoMinutos } from '../lib/formato.js';
import { NOMBRE_MAX, aNumero, derivados, errorInicio, erroresConsumo } from '../lib/onboarding.js';
import { isoLocal } from '../lib/tiempo.js';
import './Onboarding.css';

const PASOS = ['bienvenida', 'nombre', 'fecha', 'consumo'];

/** Valor para <input type="datetime-local"> ("2026-03-01T08:00") en hora del dispositivo. */
const aInputFecha = (fecha) => isoLocal(fecha).slice(0, 16);

/**
 * Onboarding mínimo (DISENO.md §7.1, pasos 1 a 4). La app no trae datos de nadie:
 * cada uno carga los suyos y quedan solo en su teléfono.
 * @param {{ onTerminar: (r: import('../lib/onboarding.js').Respuestas) => void }} props
 */
export default function Onboarding({ onTerminar }) {
  const [paso, setPaso] = useState(0);
  const [nombre, setNombre] = useState('');
  const [fecha, setFecha] = useState(() => aInputFecha(new Date()));
  const [campos, setCampos] = useState({ cigsPorDia: '', cigsPorAtado: '20', precioAtado: '', minutosPorCigarrillo: '3' });
  const [tocados, setTocados] = useState(/** @type {Record<string, boolean>} */ ({}));

  const inicio = fecha ? isoLocal(new Date(fecha)) : '';
  const errFecha = errorInicio(inicio);
  const numeros = {
    cigsPorDia: aNumero(campos.cigsPorDia),
    cigsPorAtado: aNumero(campos.cigsPorAtado),
    precioAtado: aNumero(campos.precioAtado),
    minutosPorCigarrillo: aNumero(campos.minutosPorCigarrillo),
  };
  const errores = erroresConsumo(numeros);
  const vivo = derivados(numeros);

  const siguiente = () => setPaso((p) => Math.min(PASOS.length - 1, p + 1));
  const atras = () => setPaso((p) => Math.max(0, p - 1));
  const cambiar = (campo) => (e) => setCampos((c) => ({ ...c, [campo]: e.target.value }));
  const tocar = (campo) => () => setTocados((t) => ({ ...t, [campo]: true }));

  const terminar = () => {
    if (errFecha || vivo === null) return;
    onTerminar({ nombre, inicio, ...numeros });
  };

  const id = PASOS[paso];

  return (
    <div className="app onboarding">
      <Aurora />
      <main className="contenido onboarding__contenido">
        {paso > 0 && (
          <div className="onboarding__arriba">
            <button type="button" className="onboarding__atras" aria-label="Atrás" onClick={atras}>‹</button>
            <div className="onboarding__progreso" aria-hidden="true">
              {PASOS.slice(1).map((p, i) => (
                <b key={p} className={i < paso ? 'on' : ''} />
              ))}
            </div>
          </div>
        )}

        <section key={id} className="onboarding__paso">
          {id === 'bienvenida' && (
            <div className="onboarding__bienvenida">
              <img src={`${import.meta.env.BASE_URL}icono.svg`} alt="" width="88" height="88" />
              <h1 className="titulo">
                Respirá.
                <span>Este es tu lugar.</span>
              </h1>
              <p className="chico onboarding__privado">Tus datos quedan solo en este teléfono.</p>
            </div>
          )}

          {id === 'nombre' && (
            <>
              <h1 className="titulo">
                ¿Cómo te
                <span>llamás?</span>
              </h1>
              <p className="chico onboarding__ayuda">Es opcional. Solo se usa para tu avatar.</p>
              <Glass className="onboarding__campo">
                <label htmlFor="ob-nombre">Nombre</label>
                <input
                  id="ob-nombre"
                  value={nombre}
                  maxLength={NOMBRE_MAX}
                  autoComplete="given-name"
                  onChange={(e) => setNombre(e.target.value)}
                />
              </Glass>
            </>
          )}

          {id === 'fecha' && (
            <>
              <h1 className="titulo">
                ¿Cuándo fumaste
                <span>el último?</span>
              </h1>
              <p className="chico onboarding__ayuda">Desde ahí cuenta tu tiempo libre.</p>
              <Glass className="onboarding__campo">
                <label htmlFor="ob-fecha">Fecha y hora</label>
                <input
                  id="ob-fecha"
                  type="datetime-local"
                  value={fecha}
                  max={aInputFecha(new Date())}
                  onChange={(e) => setFecha(e.target.value)}
                  aria-invalid={Boolean(errFecha)}
                />
              </Glass>
              <button type="button" className="onboarding__enlace" onClick={() => setFecha(aInputFecha(new Date()))}>
                Fue recién
              </button>
              {errFecha && <p className="onboarding__error" role="alert">{errFecha}</p>}
            </>
          )}

          {id === 'consumo' && (
            <>
              <h1 className="titulo">
                ¿Cuánto
                <span>fumabas?</span>
              </h1>
              <div className="onboarding__grilla">
                <Numero id="cigsPorDia" etiqueta="Cigarrillos por día" valor={campos.cigsPorDia} onChange={cambiar('cigsPorDia')} onBlur={tocar('cigsPorDia')} error={tocados.cigsPorDia && errores.cigsPorDia} />
                <Numero id="cigsPorAtado" etiqueta="Por atado" valor={campos.cigsPorAtado} onChange={cambiar('cigsPorAtado')} onBlur={tocar('cigsPorAtado')} error={tocados.cigsPorAtado && errores.cigsPorAtado} />
                <Numero id="precioAtado" etiqueta="Precio del atado ($)" valor={campos.precioAtado} decimal onChange={cambiar('precioAtado')} onBlur={tocar('precioAtado')} error={tocados.precioAtado && errores.precioAtado} />
                <Numero id="minutosPorCigarrillo" etiqueta="Minutos cada uno" valor={campos.minutosPorCigarrillo} onChange={cambiar('minutosPorCigarrillo')} onBlur={tocar('minutosPorCigarrillo')} error={tocados.minutosPorCigarrillo && errores.minutosPorCigarrillo} />
              </div>
              <p className="onboarding__vivo" aria-live="polite">
                {vivo ? (
                  <>
                    Eso eran <b>{textoMinutos(vivo.minutosPorDia)} por día</b> y <b>{formatoPlata(vivo.gastoPorDia)} por día</b>.
                  </>
                ) : (
                  'Completá los cuatro datos.'
                )}
              </p>
            </>
          )}
        </section>

        <div className="onboarding__pie">
          {id === 'consumo' ? (
            <button type="button" className="onboarding__boton" disabled={!vivo || Boolean(errFecha)} onClick={terminar}>
              Empezar
            </button>
          ) : (
            <button type="button" className="onboarding__boton" disabled={id === 'fecha' && Boolean(errFecha)} onClick={siguiente}>
              {id === 'bienvenida' ? 'Empezar' : 'Seguir'}
            </button>
          )}
          {id === 'nombre' && (
            <button type="button" className="onboarding__enlace" onClick={() => { setNombre(''); siguiente(); }}>
              Saltar
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

/**
 * Campo numérico del paso de consumo.
 * @param {{ id: string, etiqueta: string, valor: string, decimal?: boolean, error?: string | false,
 *   onChange: (e: any) => void, onBlur: () => void }} props
 */
function Numero({ id, etiqueta, valor, decimal = false, error, onChange, onBlur }) {
  return (
    <Glass className={`onboarding__campo${error ? ' onboarding__campo--error' : ''}`}>
      <label htmlFor={`ob-${id}`}>{etiqueta}</label>
      <input
        id={`ob-${id}`}
        inputMode={decimal ? 'decimal' : 'numeric'}
        value={valor}
        onChange={onChange}
        onBlur={onBlur}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `ob-${id}-error` : undefined}
      />
      {error && <span id={`ob-${id}-error`} className="onboarding__error">{error}</span>}
    </Glass>
  );
}
