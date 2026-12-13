import { useEffect, useState } from 'react';
import BarraEtapa from '../components/BarraEtapa.jsx';
import BarraSegmentada from '../components/BarraSegmentada.jsx';
import Contador from '../components/Contador.jsx';
import Glass from '../components/Glass.jsx';
import { GuiaHoy, HoyNoFumo, ProximaMeta } from '../components/Guia.jsx';
import Tile from '../components/Tile.jsx';
import { CHECK_EVENTO, ENTORNO } from '../data/listas.js';
import { useAhora } from '../hooks/useAhora.js';
import { resumenActual } from '../lib/calculos.js';
import { eventoCercano } from '../lib/eventos.js';
import { comprometerHoy, estadoCompromiso } from '../lib/guia.js';
import { listaLogros } from '../lib/logros.js';
import { formatoPlata, inicial, textoMinutos } from '../lib/formato.js';
import { fasesParaFestejar, marcarVistos, textoFases } from '../lib/festejos.js';
import { ENTORNO_CERRADO, mostrarEntorno, razonDelDia } from '../lib/inicio.js';
import { alternarItem } from '../lib/preparacion.js';
import { estadoRazon } from '../lib/razones.js';
import { formatoDuracion, formatoEn, formatoLibreDesde } from '../lib/tiempo.js';
import './Inicio.css';
import { Simbolo, simboloRazon } from '../icons/index.jsx';

const MENSAJE_MS = 3500;
const entero = new Intl.NumberFormat('es-AR');

/**
 * Inicio (DISENO.md §7.2): contador, etapa, indicadores y tarjetas del día.
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   mensaje: string | null,         // "Una menos." al volver de una gana superada
 *   onPreparar: () => void,        // abre razones, plan y entorno si todavía no se vieron
 *   onAbrirRazon: (id: string | null) => void, // abre el detalle de una razón (o la lista con null)
 *   onAjustes: () => void,         // el avatar abre Ajustes
 *   actualizar: (fn: (d: any) => any) => void,
 * }} props
 */
export default function Inicio({ datos, mensaje, onPreparar, onAbrirRazon, onAjustes, actualizar }) {
  const ahora = useAhora(1000);
  const inicio = datos.intentoActual.inicio;
  const [verMensaje, setVerMensaje] = useState(Boolean(mensaje));

  useEffect(() => {
    if (!mensaje) return;
    setVerMensaje(true);
    const id = setTimeout(() => setVerMensaje(false), MENSAJE_MS);
    return () => clearTimeout(id);
  }, [mensaje]);

  const r = resumenActual(datos, ahora);
  const evento = eventoCercano(datos.eventos, new Date(ahora));
  const razon = razonDelDia(datos.razones, ahora);
  const fases = fasesParaFestejar(datos, ahora);
  const hito = textoFases(fases);
  const compromiso = estadoCompromiso(datos, ahora);
  const medallas = listaLogros(datos, ahora).filter((l) => l.ganado).length;
  const verHito = () => actualizar((d) => marcarVistos(d, fases.map((f) => f.clave)));

  return (
    <>
      <main className="contenido inicio">
        <header className="inicio__arriba">
          <div>
            <p className="eyebrow">Libre desde</p>
            <p className="inicio__fecha">{formatoLibreDesde(inicio)}</p>
          </div>
          <button type="button" className="inicio__avatar" onClick={onAjustes} aria-label="Ajustes">
            {inicial(datos.nombre) || <IconoPersona />}
          </button>
        </header>

        <Contador ms={r.msSinFumar} />
        <ProximaMeta ms={r.msSinFumar} />

        <p className={`inicio__mensaje${verMensaje && mensaje ? ' inicio__mensaje--ver' : ''}`} aria-live="polite">
          {verMensaje ? mensaje : ''}
        </p>

        {hito && (
          <Glass className="inicio__hito" role="status">
            <span className="inicio__hito-emoji"><Simbolo nombre={hito.razonId ? simboloRazon(hito.razonId) : 'party-popper'} tamano={22} /></span>
            <button
              type="button"
              className="inicio__hito-texto"
              onClick={() => {
                verHito();
                if (hito.razonId) onAbrirRazon(hito.razonId);
                else onAbrirRazon(null);
              }}
            >
              <b>{hito.titulo}</b>
              <span className="chico">{hito.detalle} · Ver ›</span>
            </button>
            <button type="button" className="inicio__hito-cerrar" aria-label="Cerrar" onClick={verHito}>×</button>
          </Glass>
        )}

        {!datos.preparacionVista && (
          <button type="button" className="glass inicio__preparar" onClick={onPreparar}>
            <span className="inicio__preparar-emoji"><Simbolo nombre="compass" tamano={20} /></span>
            <span>
              <b>Armá tu plan</b>
              <span className="chico">Tus razones, qué hacer cuando aparezcan las ganas y cómo preparar tu casa.</span>
            </span>
            <span className="inicio__preparar-flecha" aria-hidden="true">›</span>
          </button>
        )}

        <HoyNoFumo {...compromiso} onComprometer={() => actualizar((d) => comprometerHoy(d))} />

        <GuiaHoy ms={r.msSinFumar} />

        <BarraEtapa etapa={r.etapa} />

        <div className="inicio__grilla">
          <Tile icono={<Simbolo nombre="piggy-bank" tamano={18} />} tono="oro" valor={formatoPlata(r.plata)} etiqueta="ahorrados" />
          <Tile icono={<Simbolo nombre="hourglass" tamano={18} />} tono="cielo" valor={formatoDuracion(r.recuperado)} etiqueta="de vida recuperada" />
          <Tile icono={<Simbolo nombre="leaf" tamano={18} />} tono="salvia" valor={entero.format(r.noFumados)} etiqueta="no fumados" />
          <Tile icono={<Simbolo nombre="medal" tamano={18} />} tono="agua" valor={entero.format(medallas)} etiqueta={medallas === 1 ? 'medalla ganada' : 'medallas ganadas'} />
        </div>

        {evento && (
          <Checklist
            titulo={evento.titulo}
            subtitulo="Juntá un par de cosas a tu favor."
            simbolo="party-popper"
            items={CHECK_EVENTO}
            tildados={datos.eventosChecks[evento.clave] ?? []}
            onTildar={(id) =>
              actualizar((d) => ({
                ...d,
                eventosChecks: { ...d.eventosChecks, [evento.clave]: alternarItem(d.eventosChecks[evento.clave] ?? [], id) },
              }))
            }
          />
        )}

        {mostrarEntorno(datos, r.msSinFumar) && (
          <Checklist
            titulo="Sacá las tentaciones del camino"
            subtitulo="Una sola vez, y te ahorra muchas ganas."
            simbolo="brush-cleaning"
            items={ENTORNO}
            tildados={datos.entorno}
            onTildar={(id) => actualizar((d) => ({ ...d, entorno: alternarItem(d.entorno, id) }))}
            onCerrar={() => actualizar((d) => ({ ...d, hitosVistos: [...d.hitosVistos, ENTORNO_CERRADO] }))}
          />
        )}

        {razon && <RazonDeHoy razon={razon} datos={datos} ahora={ahora} recuperado={r.recuperado} onAbrir={() => onAbrirRazon(razon.id)} />}

        {r.beneficios.proximo && (
          <Glass className="inicio__beneficio">
            <span className="inicio__nodo" aria-hidden="true" />
            <div>
              <p className="eyebrow">Próximo beneficio · {formatoEn(r.beneficios.proximo.msFaltan)}</p>
              <b>{r.beneficios.proximo.titulo}</b>
              <p className="inicio__beneficio-texto">{r.beneficios.proximo.texto}</p>
              <p className="inicio__fuente">Fuente: {r.beneficios.proximo.fuente}</p>
            </div>
          </Glass>
        )}
      </main>
    </>
  );
}

/**
 * "Tu razón de hoy": una de sus razones, con su barra si tiene fases.
 * @param {{ razon: { id: string, emoji: string, texto: string }, datos: any, ahora: number, recuperado: number, onAbrir: () => void }} props
 */
function RazonDeHoy({ razon, datos, ahora, recuperado, onAbrir }) {
  const estado = estadoRazon(razon.id, datos, ahora);
  const { cigsPorDia, minutosPorCigarrillo } = datos.config;
  let detalle = null;
  if (estado) {
    detalle = (
      <>
        <BarraSegmentada
          segmentos={estado.segmentos}
          dorada={estado.razon.tipo !== 'tiempo'}
          etiqueta={`Avance de "${razon.texto}"`}
        />
        <p className="inicio__razon-ahora">
          <strong>Ahora:</strong> {estado.texto}
        </p>
      </>
    );
  } else if (razon.id === 'r8') {
    detalle = (
      <p className="inicio__razon-ahora">
        {minutosPorCigarrillo} min × {cigsPorDia} = <strong>{textoMinutos(cigsPorDia * minutosPorCigarrillo)} por día</strong> ·{' '}
        {formatoDuracion(recuperado)} recuperadas hasta ahora
      </p>
    );
  }
  return (
    <Glass as="button" type="button" className="inicio__razon" onClick={onAbrir}>
      <span className="eyebrow inicio__razon-arriba">
        Tu razón de hoy <span aria-hidden="true">Ver más ›</span>
      </span>
      <div className="inicio__razon-fila">
        <span className="inicio__razon-emoji"><Simbolo nombre={simboloRazon(razon.id)} tamano={18} /></span>
        <b>{razon.texto}</b>
        {estado && <em>{Math.floor(estado.porcentaje * 100)}%</em>}
      </div>
      {detalle}
    </Glass>
  );
}

/**
 * Tarjeta con un checklist corto (evento cercano o preparar el entorno).
 * @param {{ titulo: string, subtitulo: string, simbolo: string, items: { id: string, texto: string }[],
 *   tildados: string[], onTildar: (id: string) => void, onCerrar?: () => void }} props
 */
function Checklist({ titulo, subtitulo, simbolo, items, tildados, onTildar, onCerrar }) {
  return (
    <Glass className="inicio__check">
      <div className="inicio__check-arriba">
        <span className="inicio__check-emoji"><Simbolo nombre={simbolo} tamano={20} /></span>
        <div>
          <b>{titulo}</b>
          <p className="chico">{subtitulo}</p>
        </div>
      </div>
      <ul>
        {items.map((item) => {
          const on = tildados.includes(item.id);
          return (
            <li key={item.id}>
              <button type="button" role="checkbox" aria-checked={on} className={on ? 'on' : ''} onClick={() => onTildar(item.id)}>
                <span className="inicio__caja" aria-hidden="true">{on ? '✓' : ''}</span>
                <span>{item.texto}</span>
              </button>
            </li>
          );
        })}
      </ul>
      {onCerrar && (
        <button type="button" className="inicio__check-cerrar" onClick={onCerrar}>
          Listo por ahora
        </button>
      )}
    </Glass>
  );
}

/** Ícono de persona para el avatar cuando no hay nombre. */
function IconoPersona() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </svg>
  );
}
