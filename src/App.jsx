import { useEffect, useState } from 'react';
import Aurora from './components/Aurora.jsx';
import Dock from './components/Dock.jsx';
import Festejo, { FestejoLogro } from './components/Festejo.jsx';
import { TEXTOS } from './data/textos.js';
import { useAhora } from './hooks/useAhora.js';
import { useDatos } from './hooks/useDatos.js';
import { etapaParaFestejar, marcarVistos } from './lib/festejos.js';
import { guardarLogros, logrosNuevos } from './lib/logros.js';
import { completarOnboarding } from './lib/onboarding.js';
import { guardarPreparacion } from './lib/preparacion.js';
import { registrarRecaida } from './lib/recaida.js';
import Ajustes from './screens/Ajustes.jsx';
import Cuerpo from './screens/Cuerpo.jsx';
import Inicio from './screens/Inicio.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Preparacion from './screens/Preparacion.jsx';
import Progreso from './screens/Progreso.jsx';
import Razones from './screens/Razones.jsx';
import Recaida from './screens/Recaida.jsx';
import TengoGanas from './screens/TengoGanas.jsx';

/**
 * Aplica el tema en <html data-tema="..."> (los colores salen de tokens.css).
 * @param {'claro' | 'oscuro' | 'auto'} tema
 */
function useTema(tema) {
  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);
}

const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];

export default function App() {
  const { datos, actualizar } = useDatos();
  const [pestana, setPestana] = useState('inicio');
  const [pantalla, setPantalla] = useState(/** @type {null | 'ganas' | 'preparacion' | 'recaida' | 'ajustes'} */ (null));
  const [razonAbierta, setRazonAbierta] = useState(/** @type {string | null} */ (null));
  const [mensaje, setMensaje] = useState(/** @type {string | null} */ (null));
  useTema(datos.config.tema);
  // Para ver si se completó una etapa (al abrir la app o mientras está abierta).
  const ahora = useAhora(60 * 1000);

  // El mensaje de "Una menos." se muestra una sola vez.
  useEffect(() => {
    if (!mensaje) return;
    const id = setTimeout(() => setMensaje(null), 4000);
    return () => clearTimeout(id);
  }, [mensaje]);

  // La app arranca vacía: hasta completar el onboarding no se muestra nada más.
  if (!datos.onboardingHecho || !datos.intentoActual) {
    return (
      <Onboarding
        onTerminar={(r) => {
          actualizar((d) => completarOnboarding(d, r));
          // Sigue directo con razones, plan y entorno (se pueden saltear).
          setPantalla('preparacion');
        }}
      />
    );
  }

  if (pantalla === 'preparacion') {
    return (
      <Preparacion
        datos={datos}
        onTerminar={(r) => {
          actualizar((d) => guardarPreparacion(d, r));
          setPantalla(null);
        }}
      />
    );
  }

  if (pantalla === 'ajustes') {
    return (
      <Ajustes
        datos={datos}
        actualizar={actualizar}
        onVolver={() => setPantalla(null)}
        onFume={() => setPantalla('recaida')}
        onRazones={() => {
          setRazonAbierta(null);
          setPestana('razones');
          setPantalla(null);
        }}
      />
    );
  }

  if (pantalla === 'recaida') {
    return (
      <Recaida
        datos={datos}
        onCancelar={() => setPantalla(null)}
        onEmpezar={({ cuando, disparador }) => {
          actualizar((d) => registrarRecaida(d, { cuando, disparador }));
          setPestana('inicio');
          setPantalla(null);
        }}
      />
    );
  }

  if (pantalla === 'ganas') {
    return (
      <TengoGanas
        datos={datos}
        onCerrar={() => setPantalla(null)}
        onListo={() => {
          setMensaje(alAzar(TEXTOS.alVolver));
          setPestana('inicio');
          setPantalla(null);
        }}
      />
    );
  }

  const festejo = etapaParaFestejar(datos, ahora);
  const nuevos = logrosNuevos(datos, ahora);
  const guardarNuevos = (d) => guardarLogros(d, nuevos.map((l) => l.id), ahora);
  if (festejo) {
    return (
      <Festejo
        festejo={festejo}
        datos={datos}
        logros={nuevos}
        onSeguir={() => actualizar((d) => guardarNuevos(marcarVistos(d, festejo.claves)))}
      />
    );
  }
  if (nuevos.length) {
    return <FestejoLogro logros={nuevos} datos={datos} onSeguir={() => actualizar(guardarNuevos)} />;
  }

  return (
    <div className="app">
      <Aurora />
      {pestana === 'cuerpo' ? (
        <Cuerpo datos={datos} />
      ) : pestana === 'progreso' ? (
        <Progreso datos={datos} onFume={() => setPantalla('recaida')} />
      ) : pestana === 'razones' ? (
        <Razones datos={datos} actualizar={actualizar} abierta={razonAbierta} onAbrir={setRazonAbierta} />
      ) : (
        <Inicio
          datos={datos}
          mensaje={mensaje}
          onPreparar={() => setPantalla('preparacion')}
          onAjustes={() => setPantalla('ajustes')}
          onAbrirRazon={(id) => {
            setRazonAbierta(id);
            setPestana('razones');
          }}
          actualizar={actualizar}
        />
      )}
      <Dock
        activa={pestana}
        onCalma={() => setPantalla('ganas')}
        onCambiar={(id) => {
          setRazonAbierta(null);
          setPestana(id);
        }}
      />
    </div>
  );
}
