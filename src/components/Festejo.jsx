import { useState } from 'react';
import Aurora from './Aurora.jsx';
import Compartir from './Compartir.jsx';
import Glass from './Glass.jsx';
import Medalla from './Medalla.jsx';
import './Festejo.css';
import { Simbolo } from '../icons/index.jsx';

/** Burbujas que suben lento (DISENO.md §6): posición, tamaño, demora y duración fijas, sin azar. */
export const BURBUJAS = [
  [8, 10, 0, 9], [20, 16, 2.4, 11], [33, 8, 1.1, 8], [46, 14, 3.6, 12], [58, 9, .5, 9],
  [69, 18, 2.9, 13], [80, 11, 1.7, 10], [90, 7, 4.2, 9], [27, 12, 5.1, 11], [74, 9, 6, 10],
];

/**
 * Festejo de una etapa completada (FUNCIONAMIENTO.md §4 y §9). Se muestra una sola vez, al abrir la app.
 * @param {{
 *   festejo: NonNullable<ReturnType<typeof import('../lib/festejos.js').etapaParaFestejar>>,
 *   datos: any,
 *   logros?: any[],   // medallas nuevas que se festejan junto con la etapa
 *   onSeguir: () => void,
 * }} props
 */
export default function Festejo({ festejo, datos, logros = [], onSeguir }) {
  const [compartir, setCompartir] = useState(false);
  const { etapa, mensaje, siguiente, varias } = festejo;
  const eyebrow = varias ? 'Mientras no estabas' : etapa.numero <= 7 ? `Etapa ${etapa.numero} de 7 completada` : 'Un año más';

  return (
    <div className="app festejo" role="dialog" aria-modal="true" aria-labelledby="festejo-titulo">
      <Aurora />
      <div className="festejo__burbujas" aria-hidden="true">
        {BURBUJAS.map(([x, t, d, dur], i) => (
          <span key={i} style={{ left: `${x}%`, width: t, height: t, animationDelay: `${d}s`, animationDuration: `${dur}s` }} />
        ))}
      </div>
      <main className="contenido festejo__contenido">
        <div className="festejo__sol"><Simbolo nombre="sun" tamano={38} grosor={1.5} /></div>
        <p className="eyebrow festejo__eyebrow">{eyebrow}</p>
        <h1 className="festejo__titulo" id="festejo-titulo">
          {varias ? 'Completaste' : '¡Lo lograste!'}
          <span>{etapa.nombre}</span>
        </h1>
        <div className="festejo__barra" aria-hidden="true"><b /></div>
        <p className="festejo__mensaje">{mensaje}</p>

        {logros.length > 0 && <MedallasNuevas logros={logros} />}

        {siguiente && (
          <Glass className="festejo__sigue">
            <p className="eyebrow">Lo que viene · {siguiente.nombre}</p>
            <p>{siguiente.normal}</p>
            {siguiente.fuente && <p className="festejo__fuente">Fuente: {siguiente.fuente}</p>}
          </Glass>
        )}

        <div className="festejo__botones">
          <button type="button" className="festejo__contar" onClick={() => setCompartir(true)}>
            <Simbolo nombre="share-2" tamano={18} className="simbolo-en-linea" /> Contale a alguien
          </button>
          <button type="button" className="festejo__seguir" onClick={onSeguir}>
            Seguir
          </button>
        </div>
      </main>
      {compartir && <Compartir datos={datos} onCerrar={() => setCompartir(false)} />}
    </div>
  );
}

/**
 * Fila de medallas nuevas.
 * @param {{ logros: any[], titulo?: string }} props
 */
function MedallasNuevas({ logros, titulo }) {
  return (
    <div className="festejo__medallas">
      <p className="eyebrow">{titulo ?? (logros.length === 1 ? 'Medalla nueva' : 'Medallas nuevas')}</p>
      <ul>
        {logros.map((l) => (
          <li key={l.id}>
            <Medalla logro={l} tamano={52} className="medalla--entra" />
            <span>{l.titulo}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Festejo de medallas nuevas (sin etapa completada): la medalla entra girando (FUNCIONAMIENTO.md §17).
 * @param {{ logros: any[], datos: any, onSeguir: () => void }} props
 */
export function FestejoLogro({ logros, datos, onSeguir }) {
  const [compartir, setCompartir] = useState(false);
  const principal = logros[logros.length - 1];
  const otros = logros.slice(0, -1);
  return (
    <div className="app festejo" role="dialog" aria-modal="true" aria-labelledby="festejo-titulo">
      <Aurora />
      <div className="festejo__burbujas" aria-hidden="true">
        {BURBUJAS.map(([x, t, d, dur], i) => (
          <span key={i} style={{ left: `${x}%`, width: t, height: t, animationDelay: `${d}s`, animationDuration: `${dur}s` }} />
        ))}
      </div>
      <main className="contenido festejo__contenido">
        <Medalla logro={principal} tamano={124} className="medalla--entra festejo__medalla" />
        <p className="eyebrow festejo__eyebrow">{principal.categoria === 'especial' ? 'Un antes y un después' : '¡Medalla nueva!'}</p>
        <h1 className="festejo__titulo" id="festejo-titulo">
          {principal.titulo}
          <span className="festejo__subtitulo">{principal.detalle}</span>
        </h1>
        {otros.length > 0 && <MedallasNuevas logros={otros} titulo="También ganaste" />}
        <div className="festejo__botones">
          <button type="button" className="festejo__contar" onClick={() => setCompartir(true)}>
            <Simbolo nombre="share-2" tamano={18} className="simbolo-en-linea" /> Contale a alguien
          </button>
          <button type="button" className="festejo__seguir" onClick={onSeguir}>
            Seguir
          </button>
        </div>
      </main>
      {compartir && <Compartir datos={datos} logro={principal} onCerrar={() => setCompartir(false)} />}
    </div>
  );
}
