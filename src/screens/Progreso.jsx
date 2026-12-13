import { useState } from 'react';
import Compartir from '../components/Compartir.jsx';
import Glass from '../components/Glass.jsx';
import Tile from '../components/Tile.jsx';
import { useAhora } from '../hooks/useAhora.js';
import { etapaActual, mejorRacha, numerosDePorVida } from '../lib/calculos.js';
import { formatoPlata } from '../lib/formato.js';
import { etapasCompletadas, ganasPorMomento, ganasPorSemana, historialIntentos } from '../lib/progreso.js';
import { formatoDuracion, formatoEn, msDesde } from '../lib/tiempo.js';
import './Progreso.css';
import { Simbolo, SIMBOLO_MOMENTO } from '../icons/index.jsx';

/** Alto máximo de una columna de "Ganas por semana", en px. */
const ALTO_COLUMNA = 90;
const entero = new Intl.NumberFormat('es-AR');
const decimal = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 });
const fecha = (t) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short' }).format(t).replace('.', '');
const fechaAnio = (t) => new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', year: 'numeric' }).format(t).replace('.', '');

/**
 * Progreso (DISENO.md §7.6, FUNCIONAMIENTO.md §3b, §6b y §15).
 * @param {{ datos: import('../lib/storage.js').Datos, onFume: () => void }} props
 */
export default function Progreso({ datos, onFume }) {
  const ahora = useAhora(30 * 1000);
  const [compartir, setCompartir] = useState(false);
  const vida = numerosDePorVida(datos, ahora);
  const intentos = datos.intentos.length + 1;
  const etapas = etapasCompletadas(datos, ahora);
  const proxima = etapaActual(msDesde(datos.intentoActual.inicio, ahora));
  const momentos = ganasPorMomento(datos);
  const semanas = ganasPorSemana(datos, ahora);
  const historial = historialIntentos(datos, ahora);

  return (
    <main className="contenido progreso">
      <h1 className="titulo">
        Tu
        <span>progreso</span>
      </h1>

      <button type="button" className="glass progreso__contar" onClick={() => setCompartir(true)}>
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
          <div>
            <dt>Ganas superadas en total</dt>
            <dd>{entero.format(vida.ganas)}</dd>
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

      <h2 className="eyebrow progreso__subtitulo">¿Cuándo te dan más ganas?</h2>
      <Glass className="progreso__momentos">
        {momentos.length === 0 ? (
          <p className="chico">Cuando uses Calma y elijas el momento, acá vas a ver cuáles te cuestan más.</p>
        ) : (
          <ul>
            {momentos.map((m) => (
              <li key={m.id}>
                <span className="progreso__momento">
                  <Simbolo nombre={SIMBOLO_MOMENTO[m.id] ?? 'ellipsis'} tamano={15} className="simbolo-en-linea" /> {m.etiqueta}
                </span>
                <span className="progreso__barra" aria-hidden="true">
                  <b style={{ width: `${(m.total / momentos[0].total) * 100}%` }} />
                </span>
                <span className="progreso__num">{entero.format(m.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </Glass>

      <h2 className="eyebrow progreso__subtitulo">Ganas por semana</h2>
      <Semanas semanas={semanas} />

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

      {compartir && <Compartir datos={datos} onCerrar={() => setCompartir(false)} />}
      <p className="progreso__fume">
        ¿Fumaste? Sin culpa, lo registramos y seguís.{' '}
        <button type="button" className="enlace" onClick={onFume}>Registrar un cigarrillo</button>
      </p>
    </main>
  );
}

/**
 * Barras de ganas por semana (una serie, un color) con la intensidad promedio debajo, como tabla.
 * @param {{ semanas: ReturnType<typeof ganasPorSemana> }} props
 */
function Semanas({ semanas }) {
  const max = Math.max(1, ...semanas.map((s) => s.total));
  const hayGanas = semanas.some((s) => s.total > 0);
  const hayIntensidad = semanas.some((s) => s.intensidad !== null);
  return (
    <Glass className="progreso__semanas">
      {!hayGanas ? (
        <p className="chico">Todavía no hay ganas registradas en las últimas 8 semanas.</p>
      ) : (
        <>
          <table>
            <caption className="sr">Ganas superadas por semana e intensidad promedio al entrar (1 a 5)</caption>
            <tbody>
              <tr className="progreso__columnas">
                {semanas.map((s) => (
                  <td key={s.hasta}>
                    <div className="progreso__pila">
                      <span className="progreso__valor">{s.total || ''}</span>
                      <span className="progreso__col" style={{ height: `${(s.total / max) * ALTO_COLUMNA}px` }} />
                    </div>
                  </td>
                ))}
              </tr>
              <tr className="progreso__fechas">
                {semanas.map((s, i) => (
                  <th key={s.hasta} scope="col">{i === semanas.length - 1 ? 'Esta' : fecha(s.desde + 1)}</th>
                ))}
              </tr>
              {hayIntensidad && (
                <tr className="progreso__intensidad">
                  {semanas.map((s) => (
                    <td key={s.hasta}>{s.intensidad === null ? '·' : decimal.format(s.intensidad)}</td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
          {hayIntensidad && <p className="chico progreso__ayuda">Abajo: qué tan fuertes eran al entrar, de 1 a 5. Si baja, la ola está aflojando.</p>}
        </>
      )}
    </Glass>
  );
}
