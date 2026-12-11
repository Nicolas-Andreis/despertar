// Duraciones y formatos de tiempo. Sin librerías: solo Date e Intl.

export const SEGUNDO = 1000;
export const MINUTO = 60 * SEGUNDO;
export const HORA = 60 * MINUTO;
export const DIA = 24 * HORA;

/**
 * Milisegundos entre una fecha guardada y ahora.
 * El tiempo se calcula SIEMPRE así (nunca con un contador que se incrementa).
 * @param {string} inicioIso fecha ISO con zona, ej. "2026-03-01T08:00:00-03:00"
 * @param {number} [ahora] Date.now() por defecto
 * @returns {number} ms (nunca negativo)
 */
export function msDesde(inicioIso, ahora = Date.now()) {
  return Math.max(0, ahora - new Date(inicioIso).getTime());
}

/**
 * Parte una duración en días, horas, minutos y segundos (hacia abajo).
 * @param {number} ms
 * @returns {{ dias: number, horas: number, minutos: number, segundos: number }}
 */
export function partes(ms) {
  const total = Math.max(0, Math.floor(ms / SEGUNDO));
  return {
    dias: Math.floor(total / 86400),
    horas: Math.floor((total % 86400) / 3600),
    minutos: Math.floor((total % 3600) / 60),
    segundos: total % 60,
  };
}

const dosDigitos = (n) => String(n).padStart(2, '0');

/** @param {number} n @param {string} uno @param {string} varios */
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/**
 * Formato del contador: "2 días 14:32:08".
 * @param {number} ms
 */
export function formatoContador(ms) {
  const p = partes(ms);
  return `${plural(p.dias, 'día', 'días')} ${dosDigitos(p.horas)}:${dosDigitos(p.minutos)}:${dosDigitos(p.segundos)}`;
}

/**
 * Horas y minutos: "9 h 27 min", "9 h", "5 min".
 * @param {number} horas @param {number} minutos
 */
function horasMinutos(horas, minutos) {
  if (horas === 0) return `${minutos} min`;
  if (minutos === 0) return `${horas} h`;
  return `${horas} h ${minutos} min`;
}

/**
 * Duración corta para indicadores (FUNCIONAMIENTO.md §3, tiempo recuperado):
 * menos de 1 día → "4 h 20 min"; desde 1 día → "3 días 4 h" (días de reloj).
 * @param {number} ms
 */
export function formatoDuracion(ms) {
  const p = partes(ms);
  if (p.dias === 0) return horasMinutos(p.horas, p.minutos);
  const dias = plural(p.dias, 'día', 'días');
  return p.horas === 0 ? dias : `${dias} ${p.horas} h`;
}

/**
 * Cuenta regresiva "en X" (FUNCIONAMIENTO.md §5).
 * @param {number} msFaltan
 */
export function formatoEn(msFaltan) {
  const ms = Math.max(0, msFaltan);
  const dias = Math.floor(ms / DIA);
  if (dias < 1) {
    const p = partes(ms);
    return `en ${horasMinutos(p.horas, p.minutos)}`;
  }
  if (dias < 14) return `en ${plural(dias, 'día', 'días')}`;
  if (dias < 60) return `en ${plural(Math.floor(dias / 7), 'semana', 'semanas')}`;
  if (dias <= 365) return `en ${plural(Math.floor(dias / 30), 'mes', 'meses')}`;
  return `en ${plural(Math.floor(dias / 365), 'año', 'años')}`;
}

/**
 * Fecha ISO con la zona horaria del dispositivo: "2026-12-11T15:02:00-03:00".
 * Así se guardan todas las fechas (FUNCIONAMIENTO.md §2).
 * @param {Date} [fecha]
 */
export function isoLocal(fecha = new Date()) {
  const off = -fecha.getTimezoneOffset();
  const signo = off >= 0 ? '+' : '-';
  const abs = Math.abs(off);
  return (
    `${fecha.getFullYear()}-${dosDigitos(fecha.getMonth() + 1)}-${dosDigitos(fecha.getDate())}` +
    `T${dosDigitos(fecha.getHours())}:${dosDigitos(fecha.getMinutes())}:${dosDigitos(fecha.getSeconds())}` +
    `${signo}${dosDigitos(Math.floor(abs / 60))}:${dosDigitos(abs % 60)}`
  );
}

/**
 * "1 mar · 08:00" (arriba del Inicio, "Libre desde").
 * @param {string} iso
 * @param {string} [timeZone] por defecto, la del dispositivo
 */
export function formatoLibreDesde(iso, timeZone) {
  const fecha = new Date(iso);
  const dia = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'short', timeZone })
    .format(fecha)
    .replace('.', '');
  const hora = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(fecha);
  return `${dia} · ${hora}`;
}
