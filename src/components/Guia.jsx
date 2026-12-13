import { useState } from 'react';
import Glass from './Glass.jsx';
import Hoja from './Hoja.jsx';
import { Simbolo } from '../icons/index.jsx';
import { NI_UNA_PITADA } from '../data/guia.js';
import { guiaDelDia, mapaDificultad, proximaMeta } from '../lib/guia.js';
import { caminoNoFumador } from '../lib/logros.js';
import { DIA, HORA, formatoEn } from '../lib/tiempo.js';

/** "9 h 28 min", "1 día y 6 h", "2 semanas". */
export function textoFalta(ms) {
  if (ms < DIA || ms >= 14 * DIA) return formatoEn(ms).replace(/^en /, '');
  const dias = Math.floor(ms / DIA);
  const horas = Math.floor((ms % DIA) / HORA);
  return `${dias} ${dias === 1 ? 'día' : 'días'}${horas ? ` y ${horas} h` : ''}`;
}
import './Guia.css';

/**
 * Puntitos de dificultad (1 a 5).
 * @param {{ nivel: number }} props
 */
function Nivel({ nivel }) {
  return (
    <span className="nivel" role="img" aria-label={`Dificultad ${nivel} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= nivel ? `nivel__punto nivel__punto--on nivel--${nivel}` : 'nivel__punto'} />
      ))}
    </span>
  );
}

/**
 * "Tu próxima meta": barra fina debajo del contador (FUNCIONAMIENTO.md §16).
 * @param {{ ms: number }} props
 */
export function ProximaMeta({ ms }) {
  const m = proximaMeta(ms);
  return (
    <div className="meta">
      <div className="meta__fila">
        <span className="meta__texto">
          <Simbolo nombre="flag" tamano={14} className="meta__icono" />
          Próxima meta: <b>{m.texto}</b>
        </span>
        <span className="meta__falta">faltan {textoFalta(m.msFaltan)}</span>
      </div>
      <div className="meta__barra" role="progressbar" aria-label={`Hacia ${m.texto}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor(m.progreso * 100)}>
        <span style={{ width: `${Math.max(2, m.progreso * 100)}%` }} />
      </div>
      <CaminoNoFumador ms={ms} />
      {m.cumplida && (
        <p className="meta__cumplida" role="status">
          <Simbolo nombre="check" tamano={14} /> Cumpliste {m.cumplida}. Vamos por la próxima.
        </p>
      )}
    </div>
  );
}

/**
 * "Te faltan 5 meses para ser ex fumador" (6 meses, criterio de Russell) y después "no fumador" (1 año).
 * @param {{ ms: number }} props
 */
function CaminoNoFumador({ ms }) {
  const c = caminoNoFumador(ms);
  return (
    <p className="meta__camino">
      {c ? (
        <>Te faltan <b>{textoFalta(c.msFaltan)}</b> para ser {c.titulo}</>
      ) : (
        <>Sos <b>no fumador</b>. Más de un año libre.</>
      )}
    </p>
  );
}

/**
 * "Hoy no fumo": un toque por día.
 * @param {{ hecho: boolean, seguidos: number, onComprometer: () => void }} props
 */
export function HoyNoFumo({ hecho, seguidos, onComprometer }) {
  if (hecho) {
    return (
      <p className="hoynofumo__hecho">
        <Simbolo nombre="shield-check" tamano={16} /> Hoy no fumo
        {seguidos > 1 && <span> · {seguidos} días seguidos</span>}
      </p>
    );
  }
  return (
    <Glass className="hoynofumo">
      <div>
        <b>¿Hoy?</b>
        <p className="chico">Un día a la vez. Solo por hoy, ni una pitada.</p>
      </div>
      <button type="button" className="hoynofumo__boton" onClick={onComprometer}>
        Hoy no fumo
      </button>
    </Glass>
  );
}

/**
 * Guía "Hoy": en qué etapa estás, qué aguantar, que no es para siempre y qué hacer.
 * @param {{ ms: number }} props
 */
export function GuiaHoy({ ms }) {
  const [verMapa, setVerMapa] = useState(false);
  const g = guiaDelDia(ms);
  return (
    <Glass className="guia">
      <div className="guia__arriba">
        <p className="eyebrow">Hoy · día {g.dia}</p>
        <Nivel nivel={g.tramo.nivel} />
      </div>
      <b className="guia__titulo">{g.tramo.nombre} <span className="guia__dias">({g.tramo.dias})</span></b>

      <p className="guia__seccion">Qué podés sentir</p>
      <p>{g.tramo.sentir}</p>
      <p className="guia__pasa">
        <Simbolo nombre="sunrise" tamano={16} /> <span>{g.tramo.pasa}</span>
      </p>

      <p className="guia__seccion">Qué hacer hoy</p>
      <p>{g.consejo}</p>

      {g.niUnaPitada && (
        <p className="guia__pitada">
          <Simbolo nombre="shield-check" tamano={16} />
          <span><b>{g.niUnaPitada.titulo}.</b> {g.niUnaPitada.texto}</span>
        </p>
      )}

      <div className="guia__pie">
        <span className="guia__fuente">Fuente: {g.tramo.fuente}</span>
        <button type="button" className="enlace" onClick={() => setVerMapa(true)}>
          Ver los días difíciles ›
        </button>
      </div>

      {verMapa && (
        <Hoja titulo="Los días más difíciles" onCerrar={() => setVerMapa(false)}>
          <MapaDificil ms={ms} />
        </Hoja>
      )}
    </Glass>
  );
}

/**
 * Todos los tramos con su dificultad, marcando dónde estás.
 * @param {{ ms: number }} props
 */
export function MapaDificil({ ms }) {
  const mapa = mapaDificultad(ms);
  return (
    <div className="mapa">
      <p className="chico mapa__intro">
        Lo más duro son los primeros días, sobre todo los 3 primeros. Después baja. Ninguna de estas sensaciones es para siempre.
      </p>
      <ol>
        {mapa.map((t) => (
          <li key={t.id} className={`mapa__tramo mapa__tramo--${t.estado}`}>
            <div className="mapa__fila">
              <span className="mapa__dias">{t.dias}</span>
              <Nivel nivel={t.nivel} />
            </div>
            <b>
              {t.nombre}
              {t.estado === 'actual' && <span className="mapa__aca">Estás acá</span>}
              {t.estado === 'pasado' && <span className="mapa__pasado"><Simbolo nombre="check" tamano={13} /> Superado</span>}
            </b>
            <p>{t.sentir}</p>
            <p className="mapa__pasa">{t.pasa}</p>
          </li>
        ))}
      </ol>
      <p className="chico mapa__fuente">Fuentes: NHS, Manual MSD, Drugs.com, Quit (Australia), NCSCT.</p>
    </div>
  );
}

/**
 * Recuadro "Ni una pitada" (preparación y después de un desliz).
 * @param {{ desliz?: boolean, className?: string }} props
 */
export function NiUnaPitada({ desliz = false, className = '' }) {
  return (
    <Glass className={`pitada ${className}`}>
      <Simbolo nombre="shield-check" tamano={20} />
      <div>
        <b>{NI_UNA_PITADA.titulo}</b>
        <p>{desliz ? NI_UNA_PITADA.despuesDeDesliz : NI_UNA_PITADA.texto}</p>
        <p className="pitada__fuente">Fuente: {NI_UNA_PITADA.fuente}</p>
      </div>
    </Glass>
  );
}
