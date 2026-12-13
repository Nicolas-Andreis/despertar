// Dibuja la imagen del logro (1080 × 1350, DISENO.md §7.9) y la comparte desde el teléfono.
// Todo pasa en el navegador: no hay servidor ni nada que salga por internet.

const ANCHO = 1080;
const ALTO = 1350;
import { SIMBOLOS } from '../icons/simbolos.js';
import { COLORES_MEDALLA } from './compartir.js';

export const NOMBRE_ARCHIVO = 'despertar-logro.png';

/** Carga una imagen del mismo sitio (el ícono). */
function cargarImagen(src) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = mal;
    img.src = src;
  });
}

/** Mancha de aurora: un círculo con degradé radial que se desvanece. */
function mancha(x, cx, cy, r, color) {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
}

/** Rectángulo con puntas redondeadas (roundRect no está en todos los navegadores). */
function redondeado(x, left, top, w, h, r) {
  x.beginPath();
  x.moveTo(left + r, top);
  x.arcTo(left + w, top, left + w, top + h, r);
  x.arcTo(left + w, top + h, left, top + h, r);
  x.arcTo(left, top + h, left, top, r);
  x.arcTo(left, top, left + w, top, r);
  x.closePath();
}

/** Texto centrado con espaciado entre letras (para el "DESPERTAR"). */
function textoEspaciado(x, texto, cy, espacio) {
  const anchos = [...texto].map((l) => x.measureText(l).width);
  const total = anchos.reduce((s, a) => s + a, 0) + espacio * (texto.length - 1);
  let left = (ANCHO - total) / 2;
  x.textAlign = 'left';
  [...texto].forEach((l, i) => {
    x.fillText(l, left, cy);
    left += anchos[i] + espacio;
  });
  x.textAlign = 'center';
}

/**
 * Dibuja un ícono de Lucide (de `simbolos.js`) centrado en (cx, cy), del tamaño pedido.
 * @param {CanvasRenderingContext2D} x
 */
function dibujarSimbolo(x, nombre, cx, cy, tamano, color, grosor) {
  const partes = SIMBOLOS[nombre] ?? SIMBOLOS.sparkles;
  const k = tamano / 24;
  x.save();
  x.translate(cx - tamano / 2, cy - tamano / 2);
  x.scale(k, k);
  x.strokeStyle = color;
  x.lineWidth = grosor / k;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  for (const [tag, a] of partes) {
    const p = new Path2D();
    if (tag === 'path') p.addPath(new Path2D(a.d));
    else if (tag === 'circle') p.arc(+a.cx, +a.cy, +a.r, 0, Math.PI * 2);
    else if (tag === 'line') { p.moveTo(+a.x1, +a.y1); p.lineTo(+a.x2, +a.y2); }
    else if (tag === 'rect') p.roundRect?.(+(a.x ?? 0), +(a.y ?? 0), +a.width, +a.height, +(a.rx ?? 0));
    x.stroke(p);
  }
  x.restore();
}

/** Medalla grande: brillo, degradé de su categoría, aro y su ícono. */
function dibujarMedalla(x, cx, cy, r, categoria, simbolo) {
  const [c1, c2] = COLORES_MEDALLA[categoria] ?? COLORES_MEDALLA.tiempo;
  mancha(x, cx, cy, r * 1.9, `${c1}99`);
  x.save();
  x.shadowColor = `${c2}88`;
  x.shadowBlur = 50;
  x.shadowOffsetY = 18;
  const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
  x.fillStyle = g;
  x.fill();
  x.restore();
  const brillo = x.createRadialGradient(cx - r * 0.35, cy - r * 0.45, 0, cx - r * 0.35, cy - r * 0.45, r * 0.9);
  brillo.addColorStop(0, 'rgba(255,255,255,.6)');
  brillo.addColorStop(1, 'rgba(255,255,255,0)');
  x.beginPath();
  x.arc(cx, cy, r, 0, Math.PI * 2);
  x.fillStyle = brillo;
  x.fill();
  x.beginPath();
  x.arc(cx, cy, r - 16, 0, Math.PI * 2);
  x.lineWidth = 4;
  x.strokeStyle = 'rgba(255,255,255,.6)';
  x.stroke();
  dibujarSimbolo(x, simbolo, cx, cy, r * 0.95, '#FFFFFF', 9);
}

/**
 * Dibuja el logro en un canvas nuevo (1080 × 1350, vertical para WhatsApp e Instagram).
 * @param {{ numero: string, unidad: string, extras?: string[], titulo?: string | null, categoria?: string, simbolo?: string }} logro
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function dibujarLogro(logro) {
  const c = document.createElement('canvas');
  c.width = ANCHO;
  c.height = ALTO;
  const x = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));

  // Que la tipografía esté cargada antes de dibujar (si no, sale con la del sistema).
  await Promise.all(
    ['300 300px Poppins', '400 52px Poppins', '600 36px Poppins', '600 30px Poppins', '300 40px Poppins'].map((f) => document.fonts?.load(f).catch(() => null)),
  );

  // Fondo de amanecer con aurora
  const fondo = x.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, '#D7E8E0');
  fondo.addColorStop(0.55, '#F5F2EC');
  fondo.addColorStop(1, '#F2D6C2');
  x.fillStyle = fondo;
  x.fillRect(0, 0, ANCHO, ALTO);
  mancha(x, 120, 200, 520, 'rgba(169,203,182,.6)');
  mancha(x, 980, 420, 460, 'rgba(207,227,236,.85)');
  mancha(x, 820, 1260, 560, 'rgba(241,205,179,.75)');

  // Tarjeta de vidrio
  x.save();
  x.shadowColor = 'rgba(34,48,43,.16)';
  x.shadowBlur = 60;
  x.shadowOffsetY = 24;
  redondeado(x, 70, 110, ANCHO - 140, 1030, 64);
  x.fillStyle = 'rgba(255,255,255,.55)';
  x.fill();
  x.restore();
  redondeado(x, 70, 110, ANCHO - 140, 1030, 64);
  x.lineWidth = 3;
  x.strokeStyle = 'rgba(255,255,255,.9)';
  x.stroke();

  // Medalla
  dibujarMedalla(x, ANCHO / 2, 370, 150, logro.categoria ?? 'tiempo', logro.simbolo ?? 'sprout');

  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';

  // Encabezado: nombre de la medalla o "MI LOGRO"
  x.font = '600 30px Poppins, sans-serif';
  x.fillStyle = '#9A6B2C';
  const eyebrow = logro.categoria === 'especial' ? `Medalla · ${logro.titulo}` : logro.titulo ? 'Medalla' : 'Mi logro';
  textoEspaciado(x, eyebrow.toLocaleUpperCase('es'), 590, 6);

  const y = 860;
  if (logro.numero) {
    let tam = 300;
    x.font = `300 ${tam}px Poppins, sans-serif`;
    while (x.measureText(logro.numero).width > 820 && tam > 140) {
      tam -= 20;
      x.font = `300 ${tam}px Poppins, sans-serif`;
    }
    x.fillStyle = '#2F5543';
    x.fillText(logro.numero, ANCHO / 2, y);
  } else if (logro.titulo) {
    x.font = '300 120px Poppins, sans-serif';
    x.fillStyle = '#2F5543';
    x.fillText(logro.titulo, ANCHO / 2, 790, 860);
  }
  x.font = '400 52px Poppins, sans-serif';
  x.fillStyle = '#5E8C73';
  x.fillText(logro.unidad, ANCHO / 2, y + 78, 860);

  // Extras en píldoras
  const extras = logro.extras ?? [];
  if (extras.length) {
    x.font = '600 34px Poppins, sans-serif';
    const anchos = extras.map((e) => x.measureText(e).width + 64);
    const total = anchos.reduce((s, a) => s + a, 0) + 20 * (extras.length - 1);
    const escala = total > 860 ? 860 / total : 1;
    let left = (ANCHO - total * escala) / 2;
    extras.forEach((e, i) => {
      const w = anchos[i] * escala;
      redondeado(x, left, 968, w, 76, 38);
      x.fillStyle = 'rgba(255,255,255,.75)';
      x.fill();
      x.lineWidth = 2;
      x.strokeStyle = 'rgba(94,140,115,.25)';
      x.stroke();
      x.fillStyle = '#22302B';
      x.fillText(e, left + w / 2, 1018, w - 40);
      left += w + 20 * escala;
    });
  }

  // Pie de la tarjeta
  x.font = '300 40px Poppins, sans-serif';
  x.fillStyle = '#66756D';
  x.fillText('Un día a la vez.', ANCHO / 2, extras.length ? 1112 : 1060);

  // Marca abajo
  try {
    const icono = await cargarImagen(`${import.meta.env.BASE_URL}icono.svg`);
    x.save();
    redondeado(x, ANCHO / 2 - 150, 1206, 64, 64, 16);
    x.clip();
    x.drawImage(icono, ANCHO / 2 - 150, 1206, 64, 64);
    x.restore();
  } catch {
    // Sin ícono la imagen sigue sirviendo.
  }
  x.font = '600 30px Poppins, sans-serif';
  x.fillStyle = '#4C5E55';
  x.textAlign = 'left';
  x.fillText('D E S P E R T A R', ANCHO / 2 - 68, 1250);
  x.textAlign = 'center';
  return c;
}

/** @param {HTMLCanvasElement} canvas */
export const aBlob = (canvas) =>
  new Promise((ok, mal) => canvas.toBlob((b) => (b ? ok(b) : mal(new Error('No se pudo armar la imagen'))), 'image/png'));

/**
 * Abre el menú de compartir del celular con la imagen. Si el navegador no puede compartir
 * archivos, la descarga.
 * @param {Blob} blob
 * @param {string} texto
 * @returns {Promise<'compartida' | 'cancelada' | 'descargada'>}
 */
export async function compartirImagen(blob, texto) {
  const archivo = new File([blob], NOMBRE_ARCHIVO, { type: 'image/png' });
  if (navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], text: texto });
      return 'compartida';
    } catch (e) {
      if (e?.name === 'AbortError') return 'cancelada';
      // Si falló por otra cosa, seguimos con la descarga.
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = NOMBRE_ARCHIVO;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'descargada';
}
