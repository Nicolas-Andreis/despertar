import { partes } from '../lib/tiempo.js';
import Digito from './Digito.jsx';
import './Contador.css';

const dos = (n) => String(n).padStart(2, '0');

/**
 * Qué número va en grande y qué va en los chips.
 * Para que nunca se vea un "0" que desmotive:
 * - menos de 1 hora → minutos en grande (chip: segundos)
 * - menos de 1 día  → horas en grande (chips: minutos y segundos)
 * - desde 1 día     → días en grande (chips: horas, minutos y segundos)
 * @param {number} ms
 */
export function vistaContador(ms) {
  const p = partes(ms);
  if (p.dias > 0) {
    return {
      grande: p.dias,
      unidad: p.dias === 1 ? 'día sin fumar' : 'días sin fumar',
      chips: [`${dos(p.horas)} h`, `${dos(p.minutos)} m`, `${dos(p.segundos)} s`],
    };
  }
  if (p.horas > 0) {
    return {
      grande: p.horas,
      unidad: p.horas === 1 ? 'hora sin fumar' : 'horas sin fumar',
      chips: [`${dos(p.minutos)} m`, `${dos(p.segundos)} s`],
    };
  }
  return {
    grande: p.minutos,
    unidad: p.minutos === 1 ? 'minuto sin fumar' : 'minutos sin fumar',
    chips: [`${dos(p.segundos)} s`],
  };
}

/**
 * Contador grande + chips con el resto del tiempo.
 * @param {{ ms: number }} props tiempo sin fumar
 */
export default function Contador({ ms }) {
  const p = partes(ms);
  const v = vistaContador(ms);
  return (
    <div className="contador" role="timer" aria-label={`${p.dias} días, ${p.horas} horas y ${p.minutos} minutos sin fumar`}>
      <div className="contador__grande" aria-hidden="true">
        {String(v.grande).split('').map((d, i) => (
          <Digito key={i}>{d}</Digito>
        ))}
      </div>
      <div className="contador__unidad" aria-hidden="true">{v.unidad}</div>
      <div className="contador__reloj" aria-hidden="true">
        {v.chips.map((c) => (
          <span key={c.slice(-1)}>{c}</span>
        ))}
      </div>
    </div>
  );
}
