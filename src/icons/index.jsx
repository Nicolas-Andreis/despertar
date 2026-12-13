// Íconos de línea estilo Lucide (trazo 1,8, puntas redondeadas). Solo los que se usan.
import { SIMBOLOS } from './simbolos.js';

/** @param {{ children: React.ReactNode }} props */
function Icono({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const IconoInicio = () => (
  <Icono><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" /></Icono>
);

export const IconoCuerpo = () => (
  <Icono>
    <path d="M11 20A7 7 0 0 1 4 13c0-5 4-9 16-9 0 12-4 16-9 16z" />
    <path d="M4 20c4-4 7-6 11-8" />
  </Icono>
);

export const IconoRazones = () => (
  <Icono><path d="M12 21s-7-4.5-9.3-9A5 5 0 0 1 12 6a5 5 0 0 1 9.3 6c-2.3 4.5-9.3 9-9.3 9z" /></Icono>
);

export const IconoProgreso = () => (
  <Icono><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Icono>
);

/**
 * Ícono de línea por nombre (de `simbolos.js`). Mismo estilo que los del dock.
 * @param {{ nombre: string, tamano?: number, grosor?: number, className?: string }} props
 */
export function Simbolo({ nombre, tamano = 20, grosor = 1.8, className }) {
  const partes = SIMBOLOS[nombre] ?? SIMBOLOS.sparkles;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width={tamano}
      height={tamano}
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {partes.map(([Etiqueta, attrs], i) => (
        <Etiqueta key={i} {...attrs} />
      ))}
    </svg>
  );
}

/** Qué ícono lleva cada momento, razón y tema (los emojis quedan solo en CONTENIDO.md). */
export const SIMBOLO_MOMENTO = {
  aburrido: 'meh', comida: 'utensils', manana: 'sunrise', trabajo: 'briefcase', irritado: 'frown',
  cafe: 'coffee', alcohol: 'wine', social: 'users', estres: 'activity', otro: 'ellipsis',
};
export const SIMBOLO_RAZON = {
  r1: 'target', r2: 'waves', r3: 'heart-pulse', r4: 'piggy-bank', r5: 'flower-2', r6: 'battery-charging', r7: 'leaf', r8: 'hourglass',
};
export const SIMBOLO_TEMA = {
  piel: 'sparkles', resistencia: 'footprints', boca: 'smile', sentidos: 'wind', sueno: 'moon', sexual: 'flame', mente: 'brain',
};

/** Ícono de una razón (las propias llevan destellos). @param {string} id */
export const simboloRazon = (id) => SIMBOLO_RAZON[id] ?? 'sparkles';
