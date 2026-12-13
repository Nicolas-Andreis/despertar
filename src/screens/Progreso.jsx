import { useState } from 'react';
import Compartir from '../components/Compartir.jsx';
import Glass from '../components/Glass.jsx';
import Tile from '../components/Tile.jsx';
import { useAhora } from '../hooks/useAhora.js';
import { etapaActual, mejorRacha, numerosDePorVida } from '../lib/calculos.js';
import { formatoPlata } from '../lib/formato.js';
import { etapasCompletadas, historialIntentos } from '../lib/progreso.js';
import { listaLogros } from '../lib/logros.js';
import Medalla, { textoFaltaLogro } from '../components/Medalla.jsx';
import { formatoDuracion, formatoEn, msDesde } from '../lib/tiempo.js';
import './Progreso.css';
import { Simbolo } from '../icons/index.jsx';

const entero = new Intl.NumberFormat('es-AR');
const fecha = (t) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(t).replace('.', '');
const fechaAnio = (t) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).format(t).replace('.', '');

/**
 * Progreso (DISENO.md §7.6, FUNCIONAMIENTO.md §3b, §6b y §15).
 * @param {{ datos: import('../lib/storage.js').Datos, onFume: () => void }} props
 */
export default function Progreso({ datos, onFume }) {
  const ahora = useAhora(30 * 1000);
  const [todas, setTodas] = useState(false);
  const [compartir, setCompartir] = useState(/** @type {false | { logro?: any }} */ (false));
  const vida = numerosDePorVida(datos, ahora);
  const intentos = datos.intentos.length + 1;
  const etapas = etapasCompletadas(datos, ahora);
  const proxima = etapaActual(msDesde(datos.intentoActual.inicio, ahora));
  const logros = listaLogros(datos, ahora);
  const ganados = logros.filter((l) => l.ganado).length;
  // Se ven las ganadas y las 6 más cerca; el resto con "Ver todas".
  const cerca = new Set(logros.filter((l) => !l.ganado).sort((a, b) => b.progreso - a.progreso).slice(0, 6).map((l) => l.id));
  const visibles = todas ? logros : logros.filter((l) => l.ganado || cerca.has(l.id));
  const historial = historialIntentos(datos, ahora);

  return (
    <main className="contenido progreso">
      <h1 className="titulo">
        Tu
        <span>progreso</span>
      </h1>

      <button type="button" className="glass progreso__contar" onClick={() => setCompartir({})}>
        <span className="progreso__contar-emoji"><Simbolo nombre="share-2" tamano={20} /></span>
        <span>
          <b>Contale a alguien</b>
          <span className="chico">Armá una imagen con tu logro para mandar por WhatsApp.</span>
        </span>
        <span aria-hidden="true">›</span>
      </button>

      <div className="inicio__grilla progreso__grilla">
        <Tile icono={<Simbolo nombre="trophy" tamano={18} />} tono="oro" valor={formatoDuracion(mejorRacha(datos, ahora))} etiqueta="mejor racha" />
        <Tile icono={<Simbolo nombre="repeat" tamano={18} />} tono="cielo" valor={entero.format(intentos)} etiqueta={intentos === 1 ? 'intento' : 'intentos'} />
      </div>

      <div className="progreso__logros-arriba">
        <h2 className="eyebrow progreso__subtitulo">Tus logros</h2>
        <span className="chico">{ganados} de {logros.length}</span>
      </div>
      <Glass className="progreso__logros">
        <div className="progreso__logros-barra" aria-hidden="true"><b style={{ width: `${(ganados / logros.length) * 100}%` }} /></div>
        <ul>
          {visibles.map((l) => (
            <li key={l.id}>
              {l.ganado ? (
                <button type="button" className="logro" onClick={() => setCompartir({ logro: l })} aria-label={`${l.titulo}: ${l.detalle}. Compartir`}>
                  <Medalla logro={l} tamano={54} />
                  <span className="logro__titulo">{l.titulo}</span>
                  <span className="logro__detalle">{l.categoria === 'tiempo' ? 'sin fumar' : l.detalle}</span>
                </button>
              ) : (
                <div className="logro logro--bloqueado">
                  <Medalla logro={l} tamano={54} />
                  <span className="logro__titulo">{l.titulo}</span>
                  <span className="logro__detalle">{textoFaltaLogro(l)}</span>
                </div>
              )}
            </li>
          ))}
        </ul>
        {visibles.length < logros.length || todas ? (
          <button type="button" className="enlace progreso__logros-todas" onClick={() => setTodas(!todas)}>
            {todas ? 'Ver menos' : `Ver todas (${logros.length})`}
          </button>
        ) : null}
        <p className="chico progreso__logros-ayuda">Tocá una medalla ganada para compartirla.</p>
      </Glass>

      <Glass className="progreso__vida">
        <p className="eyebrow">De por vida · no se reinician</p>
        <dl>
          <div>
            <dt>Sin fumar en total</dt>
            <dd>{formatoDuracion(vida.msSinFumar)}</dd>
          </div>
          <div>
            <dt>Plata ahorrada en total</dt>
            <dd>{formatoPlata(vida.plata)}</dd>
          </div>
        </dl>
      </Glass>

      <h2 className="eyebrow progreso__subtitulo">Etapas de este intento</h2>
      <Glass className="progreso__etapas">
        <ol>
          {etapas.map((e) => (
            <li key={e.numero} className="progreso__etapa">
              <span className="progreso__tilde" aria-hidden="true">✓</span>
              <span>{e.nombre}</span>
              <span className="chico">{fecha(e.fecha)}</span>
            </li>
          ))}
          {proxima.progreso < 1 && (
            <li className="progreso__etapa progreso__etapa--prox">
              <span className="progreso__tilde" aria-hidden="true" />
              <span>{proxima.etapa.nombre}</span>
              <span className="chico">{formatoEn(proxima.msFaltan)}</span>
            </li>
          )}
        </ol>
      </Glass>

      <h2 className="eyebrow progreso__subtitulo">Tus intentos</h2>
      <ol className="progreso__intentos">
        {historial.map((i) => (
          <li key={i.inicio}>
            <Glass className={`progreso__intento${i.actual ? ' progreso__intento--actual' : ''}`}>
              <div>
                <b>{formatoDuracion(i.duracion)}</b>
                <span className="chico">
                  {i.actual ? `Desde el ${fechaAnio(i.inicio)} · en curso` : `${fecha(i.inicio)} → ${fechaAnio(i.fin)}`}
                  {i.disparador && ` · ${i.disparador}`}
                </span>
              </div>
              <span className="progreso__plata">{formatoPlata(i.plata)}</span>
            </Glass>
          </li>
        ))}
      </ol>

      {compartir && <Compartir datos={datos} logro={compartir.logro} onCerrar={() => setCompartir(false)} />}
      <p className="progreso__fume">
        ¿Fumaste? Sin culpa, lo registramos y seguís.{' '}
        <button type="button" className="enlace" onClick={onFume}>Registrar un cigarrillo</button>
      </p>
    </main>
  );
}
