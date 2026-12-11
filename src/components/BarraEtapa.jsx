import { useId, useState } from 'react';
import Glass from './Glass.jsx';
import { encabezadoEtapa } from '../lib/inicio.js';
import { formatoDuracion } from '../lib/tiempo.js';
import './BarraEtapa.css';

const pct = (x) => `${Math.floor(x * 100)}%`;

/**
 * Tarjeta de la etapa actual (FUNCIONAMIENTO.md §4, DISENO.md §7.2).
 * @param {{ etapa: ReturnType<typeof import('../lib/calculos.js').etapaActual> }} props
 */
export default function BarraEtapa({ etapa }) {
  const [abierta, setAbierta] = useState(false);
  const idTexto = useId();
  const { eyebrow, marcas } = encabezadoEtapa(etapa.indice);
  const completa = etapa.progreso >= 1;

  return (
    <Glass className="etapa">
      <div className="etapa__arriba">
        <p className="eyebrow">{eyebrow}</p>
        {/* Puntitos con todas las etapas: las completas, rellenas; la actual, con borde */}
        <div className="etapa__marcas" aria-hidden="true">
          {marcas.map((m, i) => (
            <span key={m.texto} className={m.completa ? 'on' : marcas.findIndex((x) => !x.completa) === i ? 'actual' : ''} title={m.texto} />
          ))}
        </div>
      </div>
      <div className="etapa__titulo">
        <b>{etapa.etapa.nombre}</b>
        <em>{pct(etapa.progreso)}</em>
      </div>
      <div
        className="etapa__barra"
        role="progressbar"
        aria-label={`Avance de la etapa ${etapa.etapa.nombre}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.floor(etapa.progreso * 100)}
      >
        <div className="etapa__relleno" style={{ width: pct(etapa.progreso) }} />
      </div>
      {!completa && <p className="chico etapa__falta">Faltan {formatoDuracion(etapa.msFaltan)} para completar esta etapa</p>}
      <button type="button" className="etapa__normal" aria-expanded={abierta} aria-controls={idTexto} onClick={() => setAbierta(!abierta)}>
        ¿Qué es normal sentir ahora? <span aria-hidden="true">{abierta ? '⌃' : '›'}</span>
      </button>
      <div id={idTexto} hidden={!abierta} className="etapa__texto">
        <p>{etapa.etapa.normal}</p>
        {etapa.etapa.fuente && <p className="etapa__fuente">Fuente: {etapa.etapa.fuente}</p>}
      </div>
    </Glass>
  );
}
