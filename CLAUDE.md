# CLAUDE.md — App "Despertar" para dejar de fumar

Vas a construir una **PWA** (app web instalable) para acompañar a quien deja de fumar.
La app es **para cualquier persona**: no trae datos de nadie. Cada uno carga los suyos en el onboarding y quedan solo en su teléfono.
El código tiene que ser **claro y fácil de mantener** (lo mantiene un desarrollador junior fuerte en React).

## Leé primero, en este orden
1. `docs/FUNCIONAMIENTO.md` — reglas, cálculos y almacenamiento. **Es la fuente de verdad de la lógica.**
2. `docs/DISENO.md` — paleta, tipografía, pantallas, animaciones.
3. `docs/mockup.html` — abrilo y replicá el look and feel.
4. `docs/CONTENIDO.md` — beneficios, consejos y textos. No inventes contenido de salud: usá solo lo que está ahí.

Si algo de estos documentos se contradice, preguntá antes de decidir.

## Stack (no agregar otras dependencias sin preguntar)
- **Vite + React 18 + JavaScript** (sin TypeScript, para que se lea fácil; usar JSDoc en la lógica).
- **CSS plano con variables** (un `tokens.css` con los colores de DISENO.md). Sin Tailwind, sin librerías de UI.
- **vite-plugin-pwa** para manifest + service worker (offline completo).
- Fuente **Poppins** vía `@fontsource/poppins`, solo subset latin y pesos 300, 400, 500, 600 y 700 (~40 KB en total).
  **Ojo:** Poppins no tiene números de ancho fijo (el "1" es mucho más angosto). En el contador, cada dígito va en su propia placa de ancho fijo (`<Placa>` dentro de `Contador.jsx`, tablero tipo aeropuerto) para que no "baile".
- Sin librerías de fechas: usar `Date` e `Intl`. Sin librerías de gráficos: barras en CSS.
- Sin router externo: estado simple de pestaña activa + pantallas a pantalla completa.
- Tests: **Vitest** para la lógica pura (`src/lib`).

Objetivo de peso: build total **< 300 KB** (con la fuente). Verificalo al final con `npm run build`.

## Estructura
```
src/
  main.jsx, App.jsx
  styles/tokens.css, base.css
  data/beneficios.js, consejos.js, etapas.js, momentos.js, frasesAncla.js, razones.js, textos.js, fuentes.js   ← generados desde CONTENIDO.md
  data/listas.js  ← checklist del entorno, eventos fijos y checklist de eventos (también desde CONTENIDO.md)
  lib/
    storage.js      ← leer/guardar `despertar:v1`, migraciones, compactación de ganas
    tiempo.js       ← duración, formato "2 días 14:32:08", "en 9 h 27 min"
    calculos.js     ← plata ahorrada (con historial de precios), no fumados, etapa actual, beneficios
    respaldo.js     ← exportar/importar JSON
    carrusel.js     ← orden de las tarjetas del carrusel
    razones.js      ← barras segmentadas por razón
    eventos.js      ← qué evento mostrar y cuándo
  hooks/useAhora.js (tick cada 1 s, pausa con la pestaña oculta), useDatos.js
  screens/Onboarding, Inicio, TengoGanas, Cuerpo, Razones, RazonDetalle, Progreso, Recaida, Ajustes
  icons/index.jsx (Simbolo + qué ícono lleva cada cosa), icons/simbolos.js (generado con scripts/iconos.py)
  components/Aurora, Glass, Dock, BarraEtapa, BarraSegmentada, Contador, Tile, Hoja, Compartir, Festejo, LineaTiempo, Orbe, Chips
  icons/ (solo los SVG que se usan)
```

## Orden de trabajo (hacé un commit por paso)

Prioridad: tener **"Tengo ganas" andando en el celular lo antes posible** (pasos 1 a 6 = versión mínima).
Después se completa el resto.

### Versión mínima
1. ✅ **Setup**: Vite + React, tokens.css, fuentes, tema claro/oscuro/auto, layout de ancho máx. 480px, y los componentes base del estilo "aurora calma": `<Aurora>` (fondo), `<Glass>` (tarjeta de vidrio), `<Dock>` (navegación flotante).
2. ✅ **Lógica mínima + tests**: `tiempo.js`, `storage.js` (esquema, migración, JSON roto, compactación de ganas), `carrusel.js`, y los datos de la crisis en `src/data`.
3. ✅ **Tengo ganas** en 3 pasos (FUNCIONAMIENTO.md §6), con la intensidad opcional (§6b).
4. ✅ **Inicio mínimo**: contador (días grandes + `hh:mm:ss`), botón "Tengo ganas" y avatar.
5. ✅ **Sin datos precargados + onboarding mínimo** (FUNCIONAMIENTO.md §1, DISENO.md §7.1):
   la app arranca vacía; el onboarding pide nombre (opcional), cuándo fumó el último, cuántos por día, por atado, precio y minutos por cigarrillo.
   Hasta completarlo no se muestra nada más. Las razones, el plan y el checklist del entorno se pueden saltear.
6. ✅ **PWA**: manifest (nombre "Despertar", colores `#F5F2EC` / `#2F5543`, íconos en `public/`: 192, 512, maskable 512 y apple-touch-icon 180), offline con service worker (solo guarda archivos de la app), instalable. Deploy en **GitHub Pages** con GitHub Actions (`.github/workflows/deploy.yml`): corre los tests y, si pasan, publica. La URL base sale del nombre del repo (`BASE=/<repo>/`).

### Versión completa
7. ✅ **Lógica completa + tests**:
   - Etapas: 0–3 d, 3–7 d, 7–14 d, 14–30 d, 30–90 d, 90–180 d, 180–365 d, luego 1→2, 2→5, 5→10, 10→15 años. Pasados los 15 años queda la última completa.
   - Unidades: 1 mes = 30 días, 1 año = 365 días.
   - Caso de ejemplo para los tests: 20 cigs/día, $2.000 por atado de 20, 5 min por cigarrillo, **2 días 14:32:08** sin fumar.
   - Plata ahorrada con historial de precios. Ejemplo → **$5.211** (redondear siempre hacia abajo).
   - No fumados: ejemplo → **52**.
   - Tiempo recuperado: ejemplo → **4 h 20 min**. Un día completo → **1 h 40 min**.
   - Etapa: ejemplo → etapa 1, **86,9 %**, faltan **9 h 27 min**.
   - Beneficios logrados al día 5 → **6**.
   - Barras segmentadas por razón (ejemplo): concentración **21,7 %**, ansiedad **9,3 %**, circulación **35,9 %**, plata **12,4 %**, olfato **56,1 %**, cansancio **21,7 %**, presente **6,0 %**. La lógica va en `src/lib/razones.js`.
   - Números de por vida (FUNCIONAMIENTO.md §3b): días, plata y ganas superadas sumando todos los intentos.
   - Eventos (FUNCIONAMIENTO.md §13): cuándo se muestra la tarjeta de un evento. La lógica va en `src/lib/eventos.js`.
8. ✅ **Onboarding completo**: razones sugeridas para elegir (CONTENIDO.md §5) y propias, **mi plan para cada momento** (§6c) y el **checklist para preparar el entorno** (§14).
9. ✅ **Inicio completo** (barra de etapa, 4 indicadores en grilla: plata, no fumados, tiempo recuperado, ganas superadas, próximo beneficio, tarjeta de evento cercano, tarjeta del checklist del entorno en la etapa 1, "Tu razón de hoy"). El enlace "Fumé" va con el paso 10.
10. ✅ **Recaída** (enlace "Fumé un cigarrillo" debajo de "Tengo ganas", mantener presionado 2 s → disparador → apoyo con los números de por vida → reiniciar ahora o elegir hora).
11. ✅ **Cuerpo** (beneficios en línea de tiempo, scroll al próximo, filtro por tema: CONTENIDO.md §1b).
11b. ✅ **Mis razones** (lista con barra segmentada y "Ahora: …" por razón + pantalla de detalle con todas las fases).
12. ✅ **Progreso** (mejor racha, intentos, etapas completadas, ganas por disparador, ganas por semana con su intensidad, números de por vida, botón "Contale a alguien").
13. ✅ **Ajustes** (se abre desde el avatar de Inicio; datos, actualizar precio con historial, razones, mis planes, eventos, tema, exportar/importar/borrar, acerca de con fuentes y aviso).
14. ✅ **Festejos** de etapa al abrir la app (usar `hitosVistos` para no repetir), con el botón "Contale a alguien" que comparte una **imagen** del logro (FUNCIONAMIENTO.md §15, DISENO.md §7.9).
14b. ✅ **Guía para dejar**: Calma en el dock (sin botones grandes en Inicio), próxima meta, "Hoy no fumo", guía "Hoy" con días difíciles, horas difíciles y "ni una pitada" (FUNCIONAMIENTO.md §16).
14c. ✅ **Calma y logros**: Calma sin registrar ganas (con tema claro y consejo por momento), medallas (Ex fumador 6 meses, No fumador 1 año), imagen nueva para compartir (FUNCIONAMIENTO.md §17).
14d. ✅ **Inicio limpio**: contador, etapa (con la guía plegada), cuatro números y próximo beneficio plegado (FUNCIONAMIENTO.md §16).
15. ✅ **Pulido**: `prefers-reduced-motion`, accesibilidad (contraste AA, áreas táctiles 44px), probar en 360px de ancho.

## Reglas importantes
- **Privacidad: la app no manda ningún dato a internet.** Nada de `fetch` a servidores, analytics, telemetría, servicios de errores (Sentry, etc.), CDNs ni fuentes externas: todo se sirve desde el propio origen.
  - El build agrega un Content-Security-Policy que hace que el navegador bloquee cualquier conexión externa (`vite.config.js`).
  - `src/privacidad.test.js` falla si el código tiene llamadas de red o direcciones externas.
  - **Nada de datos personales en el código, los docs ni el historial de git** (el repo es público). Los valores de ejemplo de los tests son solo ejemplos.
  - Lo único que sale del teléfono es lo que el usuario decide sacar: el archivo de respaldo (se descarga localmente) y el texto de "Contale a alguien" (por el menú de compartir del celular).
- El tiempo se calcula **siempre** desde la fecha de inicio guardada (`Date.now() - inicio`), nunca con un contador incremental.
- **Un cigarrillo reinicia el contador**. El intento anterior va al historial.
- **No** incluir líneas telefónicas de ayuda ni enlaces `tel:` (decisión del proyecto).
- Nada de rojo ni palabras de culpa. Recaída = color `--clay`.
- No pedir permisos de notificaciones (no hay push en v1).
- **No** sugerir parches, chicles de nicotina ni medicación (decisión del proyecto, por ahora). El aviso de "Acerca de" queda como está.
- **No** agregar atajos (`shortcuts`) al manifest (decisión del proyecto).
- Todo el texto de la UI en **español rioplatense** (voseo).
- Guardar en `localStorage` con un solo key `despertar:v1`. Escribir solo cuando algo cambia (no en cada tick).
- Los textos de salud salen **solo** de `CONTENIDO.md`, con su fuente.
- **Nunca** escribir textos que discutan o rebatan los argumentos de la adicción ("uno solo no te calma porque…"). La app solo los nombra y los deja pasar (CONTENIDO.md §3b).
- El carrusel respeta `prefers-reduced-motion`: sin deslizamiento, solo cambio con fundido.

## Para correr
```
npm install
npm run dev      # desarrollo
npm test         # tests de la lógica
npm run build    # verificar peso final
```

Para probar en el celular en la misma red: `npm run dev -- --host` y abrir la IP que muestra.
Para probar la versión instalable en la compu: `npm run build` y `npm run preview`.

## Publicar en GitHub Pages
1. En el repo de GitHub: Settings → Pages → Source: **GitHub Actions**.
2. Cada push a `main` corre los tests y publica en `https://<usuario>.github.io/<repo>/`.
3. En el celular: abrir esa URL y "Agregar a pantalla de inicio" (Android: "Instalar app").

Ojo: el repo es público. Nunca commitear datos personales (el test de privacidad revisa `src/`).
