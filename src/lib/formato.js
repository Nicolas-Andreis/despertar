// Formatos de números para mostrar en pantalla.

const entero = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });

/**
 * Plata, siempre hacia abajo y sin decimales: "$2.000".
 * @param {number} monto
 */
export function formatoPlata(monto) {
  return `$${entero.format(Math.floor(monto))}`;
}

/**
 * Tiempo por día en palabras: "2 horas", "1 hora 30 min", "45 minutos".
 * @param {number} minutos
 */
export function textoMinutos(minutos) {
  const m = Math.round(minutos);
  if (m < 60) return `${m} ${m === 1 ? 'minuto' : 'minutos'}`;
  const h = Math.floor(m / 60);
  const resto = m % 60;
  const horas = `${h} ${h === 1 ? 'hora' : 'horas'}`;
  return resto ? `${horas} ${resto} min` : horas;
}

/**
 * Inicial del nombre para el avatar ("" si no hay nombre).
 * @param {string} nombre
 */
export function inicial(nombre) {
  return (nombre.trim()[0] ?? '').toLocaleUpperCase('es-AR');
}
