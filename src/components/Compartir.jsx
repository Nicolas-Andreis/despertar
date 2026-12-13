import { useEffect, useState } from 'react';
import Hoja from './Hoja.jsx';
import { logroParaCompartir } from '../lib/compartir.js';
import { aBlob, compartirImagen, dibujarLogro } from '../lib/imagenLogro.js';
import './Compartir.css';

/**
 * "Contale a alguien" (FUNCIONAMIENTO.md §15): vista previa de la imagen, dos casillas y compartir.
 * La imagen se arma antes de tocar "Compartir" para que el menú del celular se abra en el mismo toque.
 * @param {{ datos: any, logro?: any, onCerrar: () => void }} props  `logro`: medalla para compartir (si no, el tiempo)
 */
export default function Compartir({ datos, logro: medalla = null, onCerrar }) {
  const [opciones, setOpciones] = useState({ plata: false, noFumados: false });
  const [imagen, setImagen] = useState(/** @type {null | { url: string, blob: Blob, texto: string }} */ (null));
  const [estado, setEstado] = useState(/** @type {null | string} */ (null));

  useEffect(() => {
    let vigente = true;
    setImagen(null);
    const logro = logroParaCompartir(datos, opciones, Date.now(), medalla);
    dibujarLogro(logro).then(async (canvas) => {
      const blob = await aBlob(canvas);
      if (vigente) setImagen({ url: canvas.toDataURL('image/png'), blob, texto: logro.texto });
    });
    return () => {
      vigente = false;
    };
    // La imagen se arma al abrir y cuando cambian las casillas (no cada segundo).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opciones]);

  const compartir = async () => {
    if (!imagen) return;
    const r = await compartirImagen(imagen.blob, imagen.texto);
    if (r === 'descargada') setEstado('Guardada. Mandala desde WhatsApp.');
    else if (r === 'compartida') onCerrar();
  };

  const casilla = (clave, texto) => (
    <label className="compartir__casilla">
      <input
        type="checkbox"
        checked={opciones[clave]}
        onChange={(e) => {
          setEstado(null);
          setOpciones({ ...opciones, [clave]: e.target.checked });
        }}
      />
      <span>{texto}</span>
    </label>
  );

  return (
    <Hoja titulo="Contale a alguien" onCerrar={onCerrar}>
      <div className="compartir__vista">
        {imagen ? <img src={imagen.url} alt="Vista previa de la imagen que vas a compartir" /> : <span className="chico">Armando la imagen…</span>}
      </div>
      {casilla('plata', 'Mostrar la plata ahorrada')}
      {casilla('noFumados', 'Mostrar los no fumados')}
      <p className="chico compartir__nota">Tu nombre no aparece. La imagen se arma en tu teléfono.</p>
      <button type="button" className="compartir__boton" onClick={compartir} disabled={!imagen}>
        Compartir
      </button>
      {estado && <p className="compartir__estado" role="status">{estado}</p>}
    </Hoja>
  );
}
