# DISEÑO — App "Despertar" (v3 · "aurora calma" con Poppins)

El nombre y el fondo cuentan lo mismo: un **amanecer**. Dejar de fumar como un despertar de a poco.

Sensación buscada: **moderna pero en paz**. Luz suave de amanecer, vidrio esmerilado, tipografía redonda y clara.
Nada estridente, nada de rojo, todo se mueve lento.

Referencia visual: `docs/mockup.html` (abrilo en el navegador, está animado).

---

## 1. Los 4 ingredientes del estilo

1. **Fondo aurora**: 3 manchas de color (salvia, celeste, durazno) muy desenfocadas (`filter: blur(38px)`)
   que flotan lento (18–26 s, `alternate`). Encima, un grano sutil (SVG `feTurbulence`, opacidad 5 %) que le da textura.
2. **Tarjetas de vidrio**: fondo blanco al 58 %, `backdrop-filter: blur(18px) saturate(140%)`,
   borde blanco al 85 %, radio 26px, sombra suave y difusa.
3. **Una sola tipografía: Poppins**. Redonda, moderna y muy clara en textos cortos. La jerarquía se arma con pesos (300 a 700), no con fuentes distintas.
4. **Tres climas**: Inicio y pantallas normales = **amanecer** (claro). Crisis "Tengo ganas" = **noche**
   (siempre oscura, aunque el tema sea claro). Recaída = **atardecer cálido** (arena/terracota).

---

## 2. Paleta

### Base (tema claro)
| Token | Color | Uso |
|---|---|---|
| `--bg` | `#F5F2EC` | Fondo base |
| `--ink` | `#22302B` | Texto principal |
| `--ink-soft` | `#66756D` | Texto secundario |
| `--ink-faint` | `#9AA79F` | Texto terciario, íconos inactivos |
| `--sage` | `#5E8C73` | Salvia: progreso, acentos |
| `--sage-deep` | `#2F5543` | Números, títulos, botón principal |
| `--sage-light` | `#A9CBB6` | Mancha de aurora |
| `--sky` | `#86B4C9` | Próximo beneficio, inicio del degradé de la barra |
| `--sky-light` | `#CFE3EC` | Mancha de aurora |
| `--peach` | `#F1CDB3` | Mancha de aurora |
| `--gold` | `#D6A35C` | Logros, razones, festejos |
| `--clay` | `#C3826B` | Recaída (**nunca rojo**) |
| `--glass` | `rgba(255,255,255,.58)` | Fondo de tarjeta |
| `--glass-line` | `rgba(255,255,255,.85)` | Borde de tarjeta |

### Noche (pantalla de crisis, y base del tema oscuro)
| Token | Color |
|---|---|
| `--night` | `#0E1C1E` (fondo, con degradé radial hacia `#1D3A3B` arriba) |
| `--aqua` | `#7FD1C7` (orbe, anillo, botón "Ya pasó") |
| Texto | `#E3EFEC` / secundario `#93AEA9` |
| Tarjetas | `rgba(255,255,255,.06)` + borde `rgba(255,255,255,.1)` |

### Tema oscuro general
Fondo `--night`, manchas de aurora en `#1F4A44`, `#1C3A4A`, `#3A2E2A`; tarjetas como las de noche;
textos como los de noche; `--sage-deep` pasa a `#A9CBB6` para números y títulos.

### Atardecer (recaída)
Fondo degradé `#F7EEE6 → #EAD6C8`, manchas `#F4C9B4`, `#F7E3C4`, `#E9D3EC`.
Títulos `#5B3A2E`, acentos `--clay`, botón degradé `#B9765F → #9C5F4A`.

---

## 3. Tipografía
**Poppins** (`@fontsource/poppins`, subset latin, pesos 300/400/500/600/700).

Por qué Poppins: es geométrica y redonda (combina con la calma), y en botones, títulos y textos cortos se lee muy bien.
Para cuidar la legibilidad:
- Texto mínimo **12px** (Poppins es ancha y en tamaños muy chicos se cierra un poco).
- Interlineado generoso: 1,45 en párrafos.
- Letras anchas = más espacio horizontal: textos cortos, nada de párrafos largos.
- **Números**: Poppins no tiene dígitos de ancho fijo, así que el contador usa una placa de ancho fijo por dígito (ver CLAUDE.md).

| Estilo | Tamaño / peso |
|---|---|
| Placas del contador | 37px / 500 en placas de 33 × 54 px (25 y 20 px de ancho con 5 y 6 columnas), cada columna en marco de vidrio |
| "días sin fumar" | 15px / 400, color `--sage` |
| Título de pantalla | 24px / 600, segunda línea en peso 300 color `--sage` |
| Título de tarjeta | 15px / 600 |
| Eyebrow (etiquetas) | 10px / 600, MAYÚSCULAS, `letter-spacing:.12em` (única excepción al mínimo de 12px) |
| Valores de indicadores | 15–17px / 700 |
| Cuerpo | 13–14px / 400 |
| Chico | 12px / 400 |

## 4. Forma y espacio
- Radios: tarjetas 26px, tiles 18–20px, botones y chips 999px, íconos en chip 9–12px.
- Márgenes laterales 18–20px. Separación entre tarjetas 8–10px. Ancho máx. 480px centrado.
- Barra de navegación **flotante**: tarjeta de vidrio separada de los bordes (margen 14px), radio 24px.
  La pestaña activa tiene un fondo salvia al 14 %.

## 5. Movimiento (todo lento, nada rebota)
| Elemento | Animación |
|---|---|
| Aurora | Manchas que se trasladan y escalan 18–26 s, `ease-in-out`, `alternate` |
| Barra de etapa | Se llena al entrar (1,4 s). La punta es un círculo blanco con brillo salvia |
| Botón "Tengo ganas" | Halo que late cada 4 s (como una respiración tranquila) |
| Orbe de respiración | Escala 0,68 → 1 en 4 s (inhalá), 1 → 0,68 en 6 s (exhalá). Texto cambia "Inhalá / Exhalá" |
| Ondas del orbe | 2 anillos que se expanden y desvanecen, desfasados 5 s |
| Próximo beneficio | Nodo con pulso suave |
| Festejo de etapa | Barra brilla en `--gold`, mensaje con fade, 8–10 partículas tipo burbuja que suben lento |

`prefers-reduced-motion`: aurora quieta, sin halos ni partículas; el orbe cambia solo con texto y el anillo.

## 6. Navegación
Dock flotante: **Inicio · Cuerpo · Calma · Razones · Progreso**. "Calma" (ícono de viento, igual que las otras pestañas) abre la ayuda para las ganas. No hay botones grandes de "Tengo ganas" ni "Fumé" en Inicio: ver un llamado a fumar todo el día despierta ganas (Betts y otros, 2021). "Registrar un cigarrillo" es un enlace de texto al final de Progreso y en Ajustes.
Ajustes se abre desde el avatar arriba a la derecha de Inicio (la inicial del nombre, o un ícono de persona si no cargó nombre).
Calma ("Tengo ganas") y la recaída se abren a pantalla completa, sin dock.

---

## 7. Pantallas

### 7.1 Onboarding (primera vez)
Mismo fondo aurora. Un paso por pantalla, con transición deslizante suave:
1. "Respirá. Este es tu lugar." → Empezar. Debajo, chico: "Tus datos quedan solo en este teléfono."
2. "¿Cómo te llamás?" (opcional, para el avatar) → Seguir / Saltar.
3. "¿Cuándo fumaste el último?" (por defecto: ahora; se puede cambiar fecha y hora).
4. "¿Cuánto fumabas?" (por día · por atado [20] · precio del atado · minutos cada uno [3]).
   Debajo, en vivo: "Eso eran **1 hora 40 min por día** y **$2.000 por día**." (con los números que cargó).
   Con esto termina el onboarding mínimo: botón "Empezar".
5. "¿Por qué lo hacés?" → 8 razones sugeridas para tildar + "Agregar la mía" (opcional).
6. Mi plan para cada momento (opcional).
7. Preparar el entorno (opcional).

Los pasos 5 a 7 siguen solos después de "Empezar", con "Saltar" en cada uno y "Listo por ahora" arriba
(guarda lo cargado). Si alguien ya tenía la app o los cerró sin cargar nada, Inicio muestra la tarjeta
"🧭 Armá tu plan" hasta que los vea (`preparacionVista`).

### 7.2 Inicio
- Arriba: eyebrow "LIBRE DESDE" + la fecha ("1 mar · 08:00") a la izquierda; avatar a la derecha (abre Ajustes).
- **Contador**: tablero en línea como los carteles de aeropuerto (split-flap): **Días · Horas · Min · Seg**. Cada columna va en su propio marco de vidrio
  y cada número en dos placas: en claro, placas verde muy suave (`#E2EBE4`) con el número en `--sage-deep`; en oscuro, placas `#2A4446` con número claro
  (raya fina en el medio) con su etiqueta en eyebrow debajo y "sin fumar" en `--sage` abajo de todo.
  Al cumplir 1 mes (30 días) aparece adelante **Meses**, y al cumplir 1 año (365 días) **Años**. Los días que sobran van de 0 a 29
  (los últimos días del año, hasta 34: nunca se muestra "12 meses"). Las placas se achican con 5 y 6 columnas para entrar en una línea.
  Al cambiar, la mitad de arriba del número viejo cae y la de abajo del nuevo baja (0,28 s cada una). Con `prefers-reduced-motion` cambian sin girar.
- **Tarjeta de etapa**: eyebrow "ETAPA 1 DE 7", nombre (600) + % a la derecha,
  barra gruesa con degradé celeste→salvia y punta luminosa, "Faltan … para completar esta etapa"
  y el enlace "¿Qué es normal sentir ahora? ›" que despliega el texto de la etapa.
  Arriba a la derecha, puntitos con todas las etapas (completas rellenas, la actual con borde). No van marcas
  debajo de la barra: la barra es el avance dentro de la etapa, y las marcas parecían otra escala.
  Pasado el primer año: eyebrow "AÑOS LIBRE" y puntitos de 2, 5, 10 y 15 años.
- **Grilla 2×2 (bento)** de tiles de vidrio, cada una con ícono en chip de color:
  💰 Plata ahorrada · ⏳ Vida recuperada · 🚭 No fumados · 🌊 Ganas superadas.
- Debajo (con scroll): **"Tu razón de hoy"** (una razón al azar con su estado) y **Próximo beneficio**.
- Fijo abajo: botón **"Tengo ganas"** (degradé salvia oscuro, halo que late) y el enlace discreto "Fumé un cigarrillo".

### 7.3 Tengo ganas (modo noche, 3 pasos)

**Paso 1 · ¿Dónde te agarró?**
- Fondo noche con estrellas. Botón ✕ arriba a la izquierda.
- Título "¿Dónde te **agarró**?" (segunda palabra en 300 aqua) y debajo "Tocá y empezamos a respirar."
- Grilla 2×3 de tarjetas de vidrio nocturno (alto ~76px): emoji grande arriba, texto debajo (13px / 500).
  Al tocar: la tarjeta se ilumina en aqua 200 ms y pasa al paso 2 con un fundido.
- La sexta tarjeta "Otro momento" tiene borde punteado y abre chips abajo.
- Último elegido: puntito aqua en la esquina de la tarjeta.

**Paso 2 · Respirar**
- Chip arriba con el momento elegido ("😐 Aburrido", tocable para cambiar).
- Orbe aqua que respira dentro del anillo de 5 min, tiempo debajo.
- Línea de la ola en 12px, color `#93AEA9`, con fundido al cambiar.
- **Carrusel**: una tarjeta de vidrio nocturno a la vez, con eyebrow por tipo
  (PROBÁ ESTO en aqua · NO LE CONTESTES en lila suave `#B9B4E8` · TU RAZÓN en dorado),
  texto 14px, y abajo una **línea de progreso de 2px** que se llena en 12 s + puntitos.
  La frase ancla va en 16px / 500 para que se sienta distinta a un consejo.
- Botón de texto "🧠 Mi cabeza me está convenciendo" (12px, lila).
- Abajo: "Ya pasó" (aqua) y "Sigue fuerte" (contorno).

**Paso 3 · No le contestes**
- Fondo un poco más oscuro, con un brillo lila muy tenue arriba.
- "Tu cabeza está trayendo argumentos." y "Es la adicción hablando." (18px / 600).
- Tres filas numeradas: **Notar** · **Nombrar** · **Dejar pasar**, cada una con su línea de explicación.
- La frase ancla grande en el centro (20px / 300), cambia sola con fundido.
- Botón "Volver a respirar".

### 7.4 Cuerpo (beneficios)
- Título "Tu cuerpo, **recuperándose**" (segunda parte en peso 300).
- Tarjeta con anillo de progreso: "5 de 18 beneficios ya logrados" (N = beneficios con plazo).
- Debajo del anillo, chips de tema con scroll horizontal: Todos · 🌸 Piel · ⚡ Resistencia · 😁 Boca y aliento · 👃 Olfato y gusto · 🌙 Sueño · ❤️‍🔥 Vida sexual · 🧠 Cabeza y ánimo.
  Con un tema elegido: nota del tema (si tiene) en tarjeta chica, después su línea de tiempo,
  y al final los "Con el tiempo" (sin plazo) como tarjetas translúcidas sin nodo.
- Línea de tiempo vertical: el hilo se pinta salvia hasta el presente.
  Logrados = tarjeta translúcida con tilde. Próximo = tarjeta celeste destacada con nodo que late
  y cuenta regresiva. Futuros = atenuados. Cada uno con su fuente en 9px.
- Arriba de todo (antes del anillo, chico): dato de la OMS sobre dejar cerca de los 30.

### 7.5 Mis razones
- Título "Por qué **lo hago**" (segunda parte en peso 300 salvia).
- Una tarjeta de vidrio por razón:
  - fila superior: emoji en chip blanco + texto de la razón + % a la derecha,
  - **barra segmentada**: segmentos de igual ancho separados por 3px; completos en degradé celeste→salvia, el actual lleno en parte, los futuros en `rgba(47,85,67,.1)`,
  - línea chica: "**Ahora:** {lo que podés notar}" (1 línea, con puntos suspensivos si no entra).
- Plata y presente usan el degradé dorado en la barra.
- Botón "+ Agregar razón" al final: abre una hoja desde abajo con las sugeridas que faltan y "Escribir la mía".
- Mantener presionado una tarjeta abre una hoja: cambiar el texto (solo las propias) y "Quitar de mis razones" (pide un segundo toque).
  Las sugeridas no se editan porque sus fases dependen del texto.
- La tarjeta "Tu razón de hoy" de Inicio abre el detalle de esa razón.

### 7.5b Detalle de una razón
- Arriba: emoji grande, título, % grande en Poppins 300 y la barra segmentada con las marcas de cada fase debajo (`20m 12h 2s 12s 6m 1a`).
- Tarjeta destacada **"AHORA"** con el texto de la fase actual y "Próxima fase en 11 días".
- Línea de tiempo de fases: completas con ✓ y texto normal, futuras atenuadas. Cada una con su fuente chica.
  Al final, el texto de "después" (si la razón lo tiene). r4 muestra lo ahorrado y r7 la vida recuperada (sus fases se miden así).
- r8 muestra solo la cuenta ("5 min × 20 = …"). Las propias, una tarjeta que explica que no tienen fases.
- Abajo: enlace "Quitar de mis razones" (o "Editar o quitar" en las propias).

### 7.6 Progreso
- Arriba: tarjeta "Contale a alguien" (abre la hoja con la vista previa de la imagen, §7.9).
- Tiles: mejor racha e intentos.
- Tarjeta "De por vida · no se reinician": sin fumar en total, plata en total, ganas superadas en total.
- Etapas de este intento: completadas con ✓ y fecha; la que sigue con un círculo y "en X días".
- "¿Cuándo te dan más ganas?": barras horizontales salvia por momento, de mayor a menor, con el número a la derecha.
- "Ganas por semana": 8 columnas celestes (ventanas de 7 días hasta hoy) con el número arriba,
  y debajo una fila con la intensidad promedio al entrar (1 a 5). Es una tabla, así se lee también con lector de pantalla.
- "Tus intentos": el actual primero (borde salvia), cada uno con duración, fechas, disparador y plata.

### 7.7 Recaída (atardecer)
- Paso 1: botón de contorno terracota "Mantené presionado" que se llena en 2 s.
- Paso 2: chips "¿Dónde te agarró?" (los mismos momentos).
- Paso 3: "Está bien. Volvamos a empezar." (segunda frase en peso 300), tarjeta con los días logrados en Poppins 300 grande,
  "ESTO YA LO ESTABAS RECUPERANDO" (razones cuyo beneficio se había logrado),
  consejos para el disparador, botón "Empezar de nuevo ahora" y enlace "Fue a otra hora".

### 7.8 Ajustes
Pantalla completa sin dock, se abre tocando el avatar de Inicio ("‹ Volver" arriba).
Tarjetas de vidrio con título en eyebrow:
- **Mis datos**: nombre, cigarrillos por día, por atado, minutos por cigarrillo. Botón "Guardar" (activo solo si cambió algo).
- **Último cigarrillo**: fecha y hora del intento actual, para corregirla (no antes del último cigarrillo registrado).
- **Precio del atado**: precio actual, campo "Precio nuevo" + "Actualizar" y el historial (el más nuevo arriba).
- **Lo que te ayuda**: Mis razones (abre la pestaña), Mis planes (un campo por momento, se guarda al salir del campo),
  Fiestas y salidas (lista con × para borrar y "Tengo un evento": nombre + fecha).
- **Apariencia**: control segmentado Claro · Oscuro · Automático.
- **Respaldo**: Exportar (.json), Importar (muestra de cuándo es y pide "Reemplazar"), y "Borrar todo" en contorno terracota
  que pide dos toques más antes de borrar.
- **Acerca de**: qué es la app y que los datos no salen del teléfono, el aviso médico en tarjeta dorada suave,
  y "Fuentes de la información" desplegable (sin enlaces: solo el nombre del sitio).

### 7.9 Imagen para compartir (1080 × 1080)
- Fondo: degradé de amanecer `#CFE3EC` (arriba) → `#F5F2EC` → `#F1CDB3` (abajo), con 3 manchas de aurora desenfocadas.
- Arriba al centro: el ícono del sol (`docs/icono.svg`) en 120 px y "DESPERTAR" (eyebrow, `--ink-soft`).
- Centro: el número en Poppins 300, ~380 px, `--sage-deep`; debajo "días sin fumar" en 56 px / 400, `--sage`.
- Línea opcional (plata / no fumados) en una tarjeta de vidrio, 40 px / 600.
- Abajo: "Un día a la vez." en 36 px / 300, `--ink-soft`.
- Sin nombre, sin fecha exacta, sin datos de salud.

## 8. Íconos
Línea, trazo 1,8px, puntas redondeadas (estilo Lucide). Copiar solo los SVG que se usan.
**Sin emojis en la interfaz** (para que se vea premium y tranquila): momentos, razones, temas, indicadores y botones usan íconos de
[Lucide](https://lucide.dev) (licencia ISC) generados en `src/icons/simbolos.js` con `scripts/iconos.py`. Qué ícono lleva cada uno: `src/icons/index.jsx`
(`SIMBOLO_MOMENTO`, `SIMBOLO_RAZON`, `SIMBOLO_TEMA`). Los emojis de CONTENIDO.md quedan solo como referencia.
En los indicadores, el ícono va en un chip de color suave con el trazo en el tono oscuro de ese color (oro, cielo, salvia, agua).
Ícono de la app: **un sol saliendo detrás del horizonte** (archivo `docs/icono.svg`).
- Fondo cuadrado redondeado con degradé de amanecer: celeste `#CFE3EC` arriba → durazno `#F1CDB3` abajo.
- Sol: medio círculo con degradé dorado `#F6D9A0 → #D6A35C`, con un halo suave alrededor.
- Horizonte: dos ondas salvia (`#A9CBB6` y `#5E8C73`) que tapan la mitad inferior del sol.
- Sin texto. Se lee bien desde 48px.

## 9. Accesibilidad y rendimiento
- Contraste AA: sobre vidrio, el texto siempre en `--ink` o `--sage-deep`, nunca blanco.
- Áreas táctiles ≥ 44px.
- `backdrop-filter` tiene costo: usarlo solo en tarjetas visibles (no en listas de cientos de items).
  Si el navegador no lo soporta (`@supports`), usar fondo blanco al 85 % sin blur.

### 7.10 Medallas
Círculo con degradé de su categoría (tiempo: salvia; Ex/No fumador: oro; ahorro: durazno; primer paso: lila), brillo arriba a la izquierda, aro blanco fino e ícono de Lucide blanco. Bloqueada: gris con candado y aro punteado. Al ganarla entra girando (sin animación con movimiento reducido). La imagen para compartir (§7.9) pasó a 1080 × 1350 con la medalla arriba.

### Accesibilidad (paso 15, revisado con axe-core a 360 px, tema claro y oscuro)
- Contraste AA en todo el texto: `--ink-soft` #56655E y `--ink-faint` #5B6862 (claro), `--ink-faint` #7F9994 (oscuro). Texto en salvia: `--sage-texto`; botones con texto blanco: `--sage-boton` (#4A7660). "Borrar todo" en #9A563D.
- Todo lo que se toca mide al menos 44 px de alto (el avatar, 36 px visibles con área de 44 px).
- Los campos sin borde muestran el foco en su contenedor. `:focus-visible` con contorno salvia.
- Con movimiento reducido no queda ninguna animación infinita (orbe, latidos, burbujas, placas del contador).
- Nada se desborda a 360 px de ancho.
