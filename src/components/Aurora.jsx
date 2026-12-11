import './Aurora.css';

/**
 * Fondo "aurora calma": 3 manchas desenfocadas que flotan lento + grano.
 * @param {{ clima?: 'amanecer' | 'noche' | 'atardecer' }} props
 *   amanecer = pantallas normales (sigue el tema claro/oscuro)
 *   noche    = crisis "Tengo ganas" (siempre oscura)
 *   atardecer = recaída
 */
export default function Aurora({ clima = 'amanecer' }) {
  return (
    <div className={`aurora aurora--${clima}`} aria-hidden="true">
      {clima !== 'noche' && (
        <div className="aurora__manchas">
          <i />
          <i />
          <i />
        </div>
      )}
      {clima === 'noche' && <div className="aurora__estrellas" />}
      <div className="aurora__grano" />
    </div>
  );
}
