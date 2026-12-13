import { useEffect, useState } from 'react';
import BarraEtapa from '../components/BarraEtapa.jsx';
import Contador from '../components/Contador.jsx';
import Glass from '../components/Glass.jsx';
import Tile from '../components/Tile.jsx';
import { useAhora } from '../hooks/useAhora.js';
import { resumenActual } from '../lib/calculos.js';
import { formatoPlata, inicial } from '../lib/formato.js';
import { listaLogros } from '../lib/logros.js';
import { formatoDuracion, formatoEn, formatoLibreDesde } from '../lib/tiempo.js';
import { Simbolo } from '../icons/index.jsx';
import './Inicio.css';

const MENSAJE_MS = 3500;
const entero = new Intl.NumberFormat('es-AR');

/**
 * Inicio (DISENO.md §7.2): limpio y corto. Contador, etapa (con la guía plegada), cuatro números
 * y el próximo beneficio plegado. Lo demás vive en su sección (Nico, 13/12/2026).
 * @param {{
 *   datos: import('../lib/storage.js').Datos,
 *   mensaje: string | null,  // "Una menos." al volver de Calma
 *   onPreparar: () => void,  // "Armá tu plan" si todavía no lo vio
 *   onAjustes: () => void,   // el avatar abre Ajustes
 * }} props
 */
export default function Inicio({ datos, mensaje, onPreparar, onAjustes }) {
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
  const medallas = listaLogros(datos, ahora).filter((l) => l.ganado).length;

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

        <p className={`inicio__mensaje${verMensaje && mensaje ? ' inicio__mensaje--ver' : ''}`} aria-live="polite">
          {verMensaje ? mensaje : ''}
        </p>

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

        <BarraEtapa etapa={r.etapa} ms={r.msSinFumar} />

        <div className="inicio__grilla">
          <Tile icono={<Simbolo nombre="piggy-bank" tamano={18} />} tono="oro" valor={formatoPlata(r.plata)} etiqueta="ahorrados" />
          <Tile icono={<Simbolo nombre="hourglass" tamano={18} />} tono="cielo" valor={formatoDuracion(r.recuperado)} etiqueta="de vida recuperada" />
          <Tile icono={<Simbolo nombre="leaf" tamano={18} />} tono="salvia" valor={entero.format(r.noFumados)} etiqueta="no fumados" />
          <Tile icono={<Simbolo nombre="medal" tamano={18} />} tono="agua" valor={entero.format(medallas)} etiqueta={medallas === 1 ? 'medalla ganada' : 'medallas ganadas'} />
        </div>

        {r.beneficios.proximo && <ProximoBeneficio proximo={r.beneficios.proximo} />}
      </main>
    </>
  );
}

/**
 * Próximo beneficio, plegado: se ve el título y al tocar se abre el texto con la fuente.
 * @param {{ proximo: { titulo: string, texto: string, fuente: string, msFaltan: number } }} props
 */
function ProximoBeneficio({ proximo }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <Glass className="inicio__beneficio">
      <button type="button" className="inicio__beneficio-boton" aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <span className="inicio__nodo" aria-hidden="true" />
        <span className="inicio__beneficio-cabeza">
          <span className="eyebrow">Próximo beneficio · {formatoEn(proximo.msFaltan)}</span>
          <b>{proximo.titulo}</b>
        </span>
        <span className={`inicio__beneficio-flecha${abierto ? ' inicio__beneficio-flecha--abierta' : ''}`} aria-hidden="true">›</span>
      </button>
      {abierto && (
        <div className="inicio__beneficio-detalle">
          <p className="inicio__beneficio-texto">{proximo.texto}</p>
          <p className="inicio__fuente">Fuente: {proximo.fuente}</p>
        </div>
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
