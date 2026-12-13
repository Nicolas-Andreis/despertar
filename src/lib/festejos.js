// Festejos al abrir la app (FUNCIONAMIENTO.md §4, §8 y §9): etapas completadas y fases de las razones.
// No hay notificaciones: los logros se festejan la próxima vez que se abre la app, una sola vez.

import { ETAPAS, FESTEJOS_ETAPA, FESTEJO_ANIOS } from '../data/etapas.js';
import { estadoRazon } from './razones.js';
import { MINUTO } from './tiempo.js';

/** Sufijo que ata un hito al intento actual: después de una recaída se vuelve a festejar. */
const sufijo = (inicio) => `@${new Date(inicio).getTime().toString(36)}`;

/** @param {string} inicio @param {number} numero */
export const claveEtapa = (inicio, numero) => `etapa-${numero}${sufijo(inicio)}`;
/** @param {string} inicio @param {string} razonId @param {number} fase número de fase completada, desde 1 */
export const claveFase = (inicio, razonId, fase) => `razon-${razonId}-fase-${fase}${sufijo(inicio)}`;

/** Mensaje del festejo de una etapa (CONTENIDO.md §4). @param {number} numero */
export function mensajeEtapa(numero) {
  if (numero <= FESTEJOS_ETAPA.length) return FESTEJOS_ETAPA[numero - 1];
  const anios = Math.round(ETAPAS[numero - 1].hasta / 525600);
  return FESTEJO_ANIOS.replace('X', String(anios));
}

/**
 * La etapa para festejar, o null. Si se completaron varias mientras la app estaba cerrada,
 * se festeja solo la última y se marcan todas como vistas.
 * @param {{ intentoActual: { inicio: string }, hitosVistos: string[] }} datos
 * @param {number} [ahora]
 */
export function etapaParaFestejar(datos, ahora = Date.now()) {
  const { inicio } = datos.intentoActual;
  const min = (ahora - new Date(inicio).getTime()) / MINUTO;
  const nuevas = ETAPAS.filter((e) => e.hasta <= min && !datos.hitosVistos.includes(claveEtapa(inicio, e.numero)));
  if (!nuevas.length) return null;
  const etapa = nuevas.at(-1);
  const siguiente = ETAPAS[etapa.numero] ?? null;
  return {
    etapa,
    varias: nuevas.length > 1,
    mensaje: mensajeEtapa(etapa.numero),
    siguiente,
    claves: nuevas.map((e) => claveEtapa(inicio, e.numero)),
  };
}

/**
 * Fases de las razones completadas y todavía no festejadas (hito chico en Inicio).
 * @param {{ intentoActual: { inicio: string }, hitosVistos: string[], razones: { id: string, emoji: string, texto: string }[], config: any }} datos
 * @param {number} [ahora]
 * @returns {{ razon: { id: string, emoji: string, texto: string }, fase: number, terminada: boolean, clave: string }[]}
 */
export function fasesParaFestejar(datos, ahora = Date.now()) {
  const { inicio } = datos.intentoActual;
  const lista = [];
  for (const r of datos.razones) {
    const e = estadoRazon(r.id, datos, ahora);
    if (!e) continue;
    for (let fase = 1; fase <= e.completas; fase++) {
      const clave = claveFase(inicio, r.id, fase);
      if (!datos.hitosVistos.includes(clave)) lista.push({ razon: r, fase, terminada: fase === e.razon.fases.length, clave });
    }
  }
  return lista;
}

/**
 * Marca hitos como vistos. De paso borra los de intentos anteriores, así la lista no crece.
 * @param {import('./storage.js').Datos} datos
 * @param {string[]} claves
 */
export function marcarVistos(datos, claves) {
  const actual = sufijo(datos.intentoActual.inicio);
  const viejos = (h) => /^(etapa|razon)-/.test(h) && h.includes('@') && !h.endsWith(actual);
  const quedan = datos.hitosVistos.filter((h) => !viejos(h));
  const nuevos = claves.filter((c) => !quedan.includes(c));
  if (!nuevos.length && quedan.length === datos.hitosVistos.length) return datos;
  return { ...datos, hitosVistos: [...quedan, ...nuevos] };
}

/**
 * Texto del hito chico de las razones: una sola tarjeta aunque haya varias fases.
 * @param {ReturnType<typeof fasesParaFestejar>} fases
 */
export function textoFases(fases) {
  if (!fases.length) return null;
  const ultima = fases.at(-1);
  if (fases.length === 1) {
    return {
      titulo: ultima.terminada ? 'Completaste todas las fases' : `Completaste la fase ${ultima.fase}`,
      detalle: ultima.razon.texto,
      razonId: ultima.razon.id,
      emoji: ultima.razon.emoji,
    };
  }
  const razones = [...new Set(fases.map((f) => f.razon.id))];
  return {
    titulo: `Completaste ${fases.length} fases de tus razones`,
    detalle: razones.length === 1 ? ultima.razon.texto : `En ${razones.length} de tus razones.`,
    razonId: razones.length === 1 ? ultima.razon.id : null,
    emoji: '🎉',
  };
}
