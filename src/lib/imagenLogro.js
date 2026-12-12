// Dibuja la imagen del logro (1080 × 1080, DISENO.md §7.9) y la comparte desde el teléfono.
// Todo pasa en el navegador: no hay servidor ni nada que salga por internet.

const LADO = 1080;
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
  let left = (LADO - total) / 2;
  x.textAlign = 'left';
  [...texto].forEach((l, i) => {
    x.fillText(l, left, cy);
    left += anchos[i] + espacio;
  });
  x.textAlign = 'center';
}

/**
 * Dibuja el logro en un canvas nuevo.
 * @param {{ numero: string, unidad: string, extra: string }} logro
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function dibujarLogro(logro) {
  const c = document.createElement('canvas');
  c.width = LADO;
  c.height = LADO;
  const x = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));

  // Que la tipografía esté cargada antes de dibujar (si no, sale con la del sistema).
  await Promise.all(
    ['300 380px Poppins', '400 56px Poppins', '600 40px Poppins', '600 30px Poppins'].map((f) => document.fonts?.load(f).catch(() => null)),
  );

  // Fondo de amanecer y aurora
  const fondo = x.createLinearGradient(0, 0, 0, LADO);
  fondo.addColorStop(0, '#CFE3EC');
  fondo.addColorStop(0.5, '#F5F2EC');
  fondo.addColorStop(1, '#F1CDB3');
  x.fillStyle = fondo;
  x.fillRect(0, 0, LADO, LADO);
  mancha(x, 160, 240, 420, 'rgba(169,203,182,.55)');
  mancha(x, 940, 360, 380, 'rgba(207,227,236,.8)');
  mancha(x, 760, 980, 460, 'rgba(241,205,179,.7)');

  // Ícono y "DESPERTAR"
  try {
    const icono = await cargarImagen(`${import.meta.env.BASE_URL}icono.svg`);
    x.save();
    redondeado(x, 480, 80, 120, 120, 28);
    x.clip();
    x.drawImage(icono, 480, 80, 120, 120);
    x.restore();
  } catch {
    // Sin ícono la imagen sigue sirviendo.
  }
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  x.fillStyle = '#66756D';
  x.font = '600 30px Poppins, sans-serif';
  textoEspaciado(x, 'DESPERTAR', 252, 9);

  // Número grande (se achica si no entra)
  let tam = 380;
  x.font = `300 ${tam}px Poppins, sans-serif`;
  while (x.measureText(logro.numero).width > 900 && tam > 160) {
    tam -= 20;
    x.font = `300 ${tam}px Poppins, sans-serif`;
  }
  x.fillStyle = '#2F5543';
  x.fillText(logro.numero, LADO / 2, 610);

  x.font = '400 56px Poppins, sans-serif';
  x.fillStyle = '#5E8C73';
  x.fillText(logro.unidad, LADO / 2, 700);

  // Línea opcional en tarjeta de vidrio
  if (logro.extra) {
    x.font = '600 40px Poppins, sans-serif';
    const w = Math.min(980, x.measureText(logro.extra).width + 80);
    redondeado(x, (LADO - w) / 2, 760, w, 92, 46);
    x.fillStyle = 'rgba(255,255,255,.58)';
    x.fill();
    x.lineWidth = 2;
    x.strokeStyle = 'rgba(255,255,255,.85)';
    x.stroke();
    x.fillStyle = '#22302B';
    x.fillText(logro.extra, LADO / 2, 820, 920);
  }

  x.font = '300 36px Poppins, sans-serif';
  x.fillStyle = '#66756D';
  x.fillText('Un día a la vez.', LADO / 2, 990);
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
