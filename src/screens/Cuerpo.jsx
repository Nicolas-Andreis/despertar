import { useEffect, useRef, useState } from 'react';
import Glass from '../components/Glass.jsx';
import { DATO_EXTRA, TEMAS } from '../data/beneficios.js';
import { useAhora } from '../hooks/useAhora.js';
import { cuandoDesdeMinutos, estadoBeneficios } from '../lib/calculos.js';
import { DIA, formatoEn, msDesde } from '../lib/tiempo.js';
import './Cuerpo.css';
import { Simbolo, SIMBOLO_TEMA } from '../icons/index.jsx';

/**
 * Cuerpo (DISENO.md §7.4, FUNCIONAMIENTO.md §5): beneficios en línea de tiempo, con filtro por tema.
 * @param {{ datos: import('../lib/storage.js').Datos }} props
 */
export default function Cuerpo({ datos }) {
  const ahora = useAhora(30 * 1000);
  const [tema, setTema] = useState(/** @type {string | null} */ (null));
  const ms = msDesde(datos.intentoActual.inicio, ahora);
  const b = estadoBeneficios(ms, tema);
  const temaActual = TEMAS.find((t) => t.id === tema) ?? null;
  const proximoRef = useRef(/** @type {HTMLLIElement | null} */ (null));

  // Al entrar (o al cambiar de tema), lleva la vista al próximo beneficio.
  useEffect(() => {
    proximoRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [tema]);

  const r = 19;
  const largo = 2 * Math.PI * r;
  const fraccion = b.total ? b.logrados.length / b.total : 0;
  const hilo = b.total ? Math.min(100, ((b.logrados.length + (b.proximo ? 0.5 : 0)) / b.total) * 100) : 0;

  return (
    <main className="contenido cuerpo">
      <p className="chico cuerpo__dato">
        “{DATO_EXTRA.texto}” <span>— {DATO_EXTRA.fuente}</span>
      </p>
      <h1 className="titulo">
        Tu cuerpo,
        <span>recuperándose</span>
      </h1>

      <Glass className="cuerpo__anillo">
        <svg width="52" height="52" viewBox="0 0 46 46" aria-hidden="true">
          <circle cx="23" cy="23" r={r} fill="none" stroke="rgba(47,85,67,.12)" strokeWidth="5" />
          <circle
            cx="23" cy="23" r={r} fill="none" stroke="var(--sage)" strokeWidth="5" strokeLinecap="round"
            strokeDasharray={largo} strokeDashoffset={largo * (1 - fraccion)} transform="rotate(-90 23 23)"
          />
        </svg>
        <div>
          <b>{b.logrados.length} de {b.total}</b>
          <p className="chico">{temaActual ? `beneficios de ${temaActual.nombre.toLocaleLowerCase('es')} ya logrados` : 'beneficios ya logrados'}</p>
        </div>
      </Glass>

      <div className="cuerpo__chips" role="tablist" aria-label="Filtrar por tema">
        <Chip on={tema === null} onClick={() => setTema(null)}>Todos</Chip>
        {TEMAS.map((t) => (
          <Chip key={t.id} on={tema === t.id} onClick={() => setTema(t.id)}>
            <Simbolo nombre={SIMBOLO_TEMA[t.id]} tamano={15} className="simbolo-en-linea" /> {t.nombre}
          </Chip>
        ))}
      </div>

      {temaActual?.nota && <Glass className="cuerpo__nota">{temaActual.nota}</Glass>}

      {b.lista.length > 0 && (
        <ol className="cuerpo__linea" style={{ '--hilo': `${hilo}%` }}>
          {b.lista.map((x) => {
            const esProximo = b.proximo?.id === x.id;
            const clase = x.logrado ? 'ok' : esProximo ? 'prox' : 'futuro';
            const cuando = x.cuando ?? cuandoDesdeMinutos(x.minutos);
            return (
              <li key={x.id} className={`cuerpo__item cuerpo__item--${clase}`} ref={esProximo ? proximoRef : undefined}>
                <span className="cuerpo__nodo" aria-hidden="true">{x.logrado ? '✓' : ''}</span>
                <div className="cuerpo__tarjeta">
                  <span className="cuerpo__cuando">
                    {cuando}
                    {esProximo && ` · ${formatoEn(b.proximo.msFaltan)}`}
                    {x.logrado && <span className="sr"> · logrado</span>}
                  </span>
                  <b>{x.titulo}</b>
                  <p>{x.texto}</p>
                  <p className="cuerpo__fuente">Fuente: {x.fuente}</p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {b.conElTiempo.length > 0 && (
        <section className="cuerpo__tiempo">
          <p className="eyebrow">Con el tiempo</p>
          {b.conElTiempo.map((x) => (
            <Glass key={x.id} className="cuerpo__tiempo-item">
              <b>{x.titulo}</b>
              <p>{x.texto}</p>
              <p className="cuerpo__fuente">Fuente: {x.fuente}</p>
            </Glass>
          ))}
        </section>
      )}

      {ms < DIA && !tema && <p className="chico cuerpo__pie">Cada beneficio se ilumina cuando llegás a su tiempo.</p>}
    </main>
  );
}

/** @param {{ on: boolean, onClick: () => void, children: React.ReactNode }} props */
function Chip({ on, onClick, children }) {
  return (
    <button type="button" role="tab" aria-selected={on} className={`cuerpo__chip${on ? ' cuerpo__chip--on' : ''}`} onClick={onClick}>
      {children}
    </button>
  );
}
