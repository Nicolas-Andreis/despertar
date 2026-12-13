import { useState } from 'react';
import { DIA, partes } from '../lib/tiempo.js';
import './Contador.css';

const dos = (n) => String(n).padStart(2, '0');
/** Mismas unidades que las etapas (FUNCIONAMIENTO.md §4): 1 mes = 30 días, 1 año = 365 días. */
const DIAS_MES = 30;
const DIAS_ANIO = 365;

/**
 * Columnas del tablero: Días · Horas · Min · Seg. Desde el mes aparece Meses y desde el año, Años.
 * Los días que sobran después de los meses van de 0 a 29 (los últimos 5 días del año, hasta 34,
 * para no mostrar nunca "12 meses").
 * @param {number} ms
 * @returns {{ id: string, valor: string, etiqueta: string }[]}
 */
export function columnasContador(ms) {
  const p = partes(ms);
  const totalDias = Math.floor(Math.max(0, ms) / DIA);
  const anios = Math.floor(totalDias / DIAS_ANIO);
  const resto = totalDias - anios * DIAS_ANIO;
  const meses = totalDias >= DIAS_MES ? Math.min(11, Math.floor(resto / DIAS_MES)) : 0;
  const dias = resto - meses * DIAS_MES;
  const columnas = [];
  if (anios > 0) columnas.push({ id: 'anios', valor: dos(anios), etiqueta: anios === 1 ? 'Año' : 'Años' });
  if (totalDias >= DIAS_MES) columnas.push({ id: 'meses', valor: dos(meses), etiqueta: meses === 1 ? 'Mes' : 'Meses' });
  columnas.push(
    { id: 'dias', valor: dos(dias), etiqueta: dias === 1 ? 'Día' : 'Días' },
    { id: 'horas', valor: dos(p.horas), etiqueta: p.horas === 1 ? 'Hora' : 'Horas' },
    { id: 'min', valor: dos(p.minutos), etiqueta: 'Min' },
    { id: 'seg', valor: dos(p.segundos), etiqueta: 'Seg' },
  );
  return columnas;
}

/** Texto para lectores de pantalla: "2 meses, 3 días, 4 horas y 5 minutos sin fumar". */
export function textoContador(ms) {
  const nombres = { anios: ['año', 'años'], meses: ['mes', 'meses'], dias: ['día', 'días'], horas: ['hora', 'horas'], min: ['minuto', 'minutos'] };
  const partesTexto = columnasContador(ms)
    .filter((c) => c.id !== 'seg')
    .map((c) => {
      const n = Number(c.valor);
      return `${n} ${nombres[c.id][n === 1 ? 0 : 1]}`;
    });
  return `${partesTexto.slice(0, -1).join(', ')} y ${partesTexto.at(-1)} sin fumar`;
}

/**
 * Una placa del tablero que se da vuelta cuando cambia el número (como los carteles de aeropuerto).
 * Arriba queda el número nuevo, abajo el viejo; encima, la mitad de arriba del viejo cae
 * y la mitad de abajo del nuevo termina de bajar y lo tapa.
 * @param {{ c: string }} props
 */
function Placa({ c }) {
  const [e, setE] = useState({ antes: c, ahora: c, vuelta: 0 });
  if (e.ahora !== c) setE({ antes: e.ahora, ahora: c, vuelta: e.vuelta + 1 });
  return (
    <span className="placa">
      <span className="placa__mitad placa__mitad--arriba"><span>{e.ahora}</span></span>
      <span className="placa__mitad placa__mitad--abajo"><span>{e.antes}</span></span>
      {e.vuelta > 0 && (
        <>
          <span key={`a${e.vuelta}`} className="placa__mitad placa__mitad--arriba placa__cae"><span>{e.antes}</span></span>
          <span key={`b${e.vuelta}`} className="placa__mitad placa__mitad--abajo placa__baja"><span>{e.ahora}</span></span>
        </>
      )}
    </span>
  );
}

/**
 * Tablero en línea: [Años] [Meses] Días · Horas · Min · Seg.
 * @param {{ ms: number }} props tiempo sin fumar
 */
export default function Contador({ ms }) {
  const columnas = columnasContador(ms);
  return (
    <div className="contador" role="timer" aria-label={textoContador(ms)}>
      <div className="tablero" data-columnas={columnas.length} aria-hidden="true">
        {columnas.map((col) => (
          <div key={col.id} className="tablero__col">
            <div className="tablero__placas">
              {col.valor.split('').map((d, i) => <Placa key={i} c={d} />)}
            </div>
            <span className="tablero__etiqueta">{col.etiqueta}</span>
          </div>
        ))}
      </div>
      <div className="contador__unidad" aria-hidden="true">sin fumar</div>
    </div>
  );
}
