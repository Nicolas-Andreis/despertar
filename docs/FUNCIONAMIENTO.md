# FUNCIONAMIENTO — App "Despertar"

App web (PWA) para dejar de fumar. Todo se guarda en el teléfono, sin login ni servidor.
Tiene que poder usarse **10 años** sin pesar casi nada.

---

## 1. Datos del usuario (los carga cada uno en el onboarding)

La app **no trae datos de nadie**. Al abrirla por primera vez está vacía y el onboarding pide:

| Dato | Obligatorio | Valor por defecto en el formulario |
|---|---|---|
| Nombre (para el avatar) | No | vacío |
| Fecha y hora del último cigarrillo | Sí | ahora |
| Cigarrillos por día | Sí | vacío |
| Cigarrillos por atado | Sí | 20 |
| Precio por atado | Sí | vacío |
| Minutos que dura un cigarrillo | Sí | 3 |

Derivados (se muestran en vivo en el onboarding): precio por cigarrillo, gasto diario, tiempo diario fumando.

**Ejemplo** (el que usan los tests): 20 por día, 20 por atado, $2.000 → $100 por cigarrillo, $2.000 por día;
5 minutos cada uno → 100 min = 1 hora 40 min por día.

Hasta que el onboarding mínimo esté completo (`onboardingHecho: true`) la app no muestra nada más.

---

## 2. Contador

- Cuenta el tiempo desde `fechaInicio` del intento actual.
- Tablero tipo aeropuerto con días, horas, minutos y segundos; desde el mes se agregan los meses y desde el año, los años (1 mes = 30 días, 1 año = 365 días, igual que las etapas). Ver DISENO.md §7.2. Se actualiza cada segundo.
- Se calcula siempre como `Date.now() - fechaInicio`. **Nunca** se guarda un contador
  que se incremente (así no se desincroniza si la app estuvo cerrada).
- Las fechas se guardan en ISO con zona (`2026-03-01T08:00:00-03:00`).

## 3. Indicadores de la pantalla de inicio

| Indicador | Cálculo |
|---|---|
| **Plata ahorrada** | Suma, por cada período de precio, de `horasEnPeríodo / 24 × cigsPorDía × (precioAtado / cigsPorAtado)` |
| **Cigarrillos no fumados** | `diasSinFumar × cigsPorDía` (redondeado hacia abajo) |
| **Tiempo recuperado** | `diasSinFumar × cigsPorDía × minutosPorCigarrillo`. Formato: "4 h 20 min", "3 días 4 h" (cuando pasa de 24 h, en días de reloj). Subtexto: "que antes se iban en fumar". |
| **Ganas superadas** | Cantidad de veces que tocó "Tengo ganas" y terminó en "Ya pasó" |
| **Mejor racha** | El intento más largo del historial (incluye el actual) |

### 3b. Números de por vida (no se reinician)
Un cigarrillo reinicia el contador, pero hay números que suman **todos los intentos** (el historial + el actual).
Sirven para cortar el "ya fue, perdí todo" después de un desliz.

| Número | Cálculo |
|---|---|
| **Días sin fumar en total** | Suma de la duración de todos los intentos |
| **Plata ahorrada en total** | Suma de la plata de cada intento, con el historial de precios |
| **Ganas superadas en total** | `ganas.length` + los totales de `ganasResumen` |

Dónde se muestran: Progreso (siempre) y la pantalla de apoyo de la recaída. Inicio sigue mostrando el intento actual.
No se guardan: se calculan desde `intentos`, `intentoActual`, `ganas` y `ganasResumen`.

### Precio con inflación
Como en Argentina el precio cambia seguido, el precio **no se pisa**: se guarda un historial.
Cuando el usuario actualiza el precio en Ajustes, se agrega `{desde: ahora, precioAtado}`.
La plata ahorrada usa el precio que regía en cada tramo de tiempo. Así el número es real.

---

## 4. Barra de progreso por etapas

La barra muestra el avance **dentro de la etapa actual**. Al completarla, se festeja
(animación suave + mensaje) y la barra pasa a la etapa siguiente.

| # | Etapa | Desde | Hasta | Nombre en pantalla |
|---|---|---|---|---|
| 1 | Lo más difícil | 0 | 3 días | "Las primeras 72 horas" |
| 2 | Primera semana | 3 días | 7 días | "Primera semana" |
| 3 | Dos semanas | 7 días | 14 días | "Dos semanas" |
| 4 | Primer mes | 14 días | 30 días | "Tu primer mes" |
| 5 | Tres meses | 30 días | 90 días | "Tres meses" |
| 6 | Seis meses | 90 días | 180 días | "Medio año" |
| 7 | Un año | 180 días | 365 días | "Un año libre" |
| 8+ | Años | 1 año | 2, 5, 10 y 15 años | "X años" |

`progreso = (ahora - inicioEtapa) / (finEtapa - inicioEtapa)`.
Debajo de la barra: "Faltan 1 día 4 h para completar esta etapa".
Dentro de la tarjeta, un enlace **"¿Qué es normal sentir ahora? ›"** despliega el texto de la etapa actual (CONTENIDO.md §6).
Arriba, una fila de puntitos chiquitos con todas las etapas (completas rellenas).

> Se agregaron 3 y 6 meses porque de 1 a 12 meses la barra se movería muy lento y eso desmotiva.

---

## 5. Beneficios

- Lista fija en `CONTENIDO.md` (cada uno con `minutos` desde que se deja).
- **Logrados**: `tiempoSinFumar >= minutos` → se muestran iluminados, con tilde.
- **Próximo**: el primero no logrado → tarjeta destacada en Inicio con cuenta regresiva.
- **Siguientes**: atenuados, con "en 3 días", "en 2 meses", etc.
- Cada beneficio muestra su fuente en letra chica.
- **Por tema** (CONTENIDO.md §1b): filtro con chips (Todos, Piel, Resistencia, Boca y aliento, Olfato y gusto, Sueño, Vida sexual, Cabeza y ánimo).
  Un tema muestra sus hitos de §1 más sus beneficios propios. Los que no tienen `minutos` llevan la etiqueta "Con el tiempo" y no cuentan en logrados.
  Si el tema tiene nota, va arriba en una tarjeta chica.
- El conteo "X de N logrados" cuenta solo los beneficios con `minutos` (los de §1 y los de §1b que tienen plazo).

### Formato de "en X" (cuenta regresiva)
| Falta | Se muestra |
|---|---|
| menos de 1 día | "en 9 h 27 min" |
| 1 a 13 días | "en 5 días" |
| 14 a 59 días | "en 2 semanas" (semanas enteras, hacia abajo) |
| 60 días a 1 año | "en 5 meses" (meses de 30 días, hacia abajo) |
| más de 1 año | "en 3 años" |

---

## 6. Botón "Tengo ganas" (pantalla de crisis)

Es el botón más importante. Grande, siempre visible en Inicio. Todo el flujo es en **modo noche**.
Objetivo: **un toque y ya estás respirando**. Nada de formularios ni de leer mucho.

### Paso 1 — "¿Dónde te agarró?"
- Grilla de 2 columnas con los **5 momentos principales** en tarjetas grandes (emoji + texto):
  Estoy aburrido · Terminé de comer · A la mañana · En el trabajo · Estoy irritado.
- Sexta tarjeta: **"Otro momento"** → despliega chips con café/mate, alcohol, gente que fuma, estrés, otro.
- **Un toque** en un momento pasa directo al paso 2 (sin botón "Siguiente").
- Enlace chico "Saltar" → paso 2 con consejos generales.
- La app recuerda el último momento elegido y lo marca con un puntito (no lo elige sola).

### Paso 2 — Respirar + consejos que pasan solos
De arriba hacia abajo:
1. **Orbe de respiración** (inhalar 4 s / exhalar 6 s) dentro del anillo del **cronómetro de 5 minutos**.
   Debajo, el tiempo restante ("4:32").
2. **Guía de la ola** (CONTENIDO.md §3b): una frase corta que cambia cada 10 s
   ("Notá dónde sentís las ganas…", "…llegan arriba…", "…y empiezan a bajar.").
3. **Carrusel de consejos automático**:
   - Pasa solo cada **12 segundos**, con transición de fundido + deslizamiento suave.
   - Una línea fina debajo de la tarjeta se llena durante esos 12 s (para saber cuándo cambia).
   - Puntitos de posición. Se puede deslizar con el dedo; **tocar la tarjeta la pausa** (ícono ❚❚), tocar otra vez la reanuda.
   - **Primera tarjeta**: si hay un plan para ese momento (§6c), la tanda arranca con **"TU PLAN"**. Vuelve a aparecer cada 6 tarjetas.
   - **Orden de la tanda**: consejo del momento → consejo del momento → frase ancla → consejo del momento → una de "mis razones" → frase ancla → … (se mezcla sin repetir hasta agotar, después vuelve a mezclar).
   - Etiqueta arriba de la tarjeta según el tipo: "TU PLAN" (plan propio, en salvia claro `#A9CBB6`), "PROBÁ ESTO" (consejo), "NO LE CONTESTES" (frase ancla), "TU RAZÓN" (razón, con su %).
4. Botón secundario **"🧠 Mi cabeza me está convenciendo"** → abre el paso 3.
5. Abajo, fijos: **"Ya pasó"** (registra la gana superada con su momento) y **"Sigue fuerte"**
   (reinicia el cronómetro de 5 min y adelanta el carrusel).

Al terminar los 5 minutos: el orbe se queda quieto y aparece "¿Cómo estás?" con los dos mismos botones.

### Paso 3 — "No le contestes" (cuando la mente da argumentos)
Pantalla de noche, casi vacía, sin consejos ni argumentos:
- Arriba: "Tu cabeza está trayendo argumentos. **Es la adicción hablando.**"
- Tres pasos grandes, uno debajo del otro: **Notar · Nombrar · Dejar pasar** (con una línea cada uno).
- Una **frase ancla** grande en el centro (cambia sola cada 8 s).
- Botón "Volver a respirar" → vuelve al paso 2 sin reiniciar el cronómetro.

**Regla de contenido:** la app nunca rebate un argumento de la adicción ("uno solo no te calma porque…").
Solo lo nombra y lo deja pasar. Debatirlo es seguir dialogando con él.

### 6b. Intensidad de las ganas (opcional, nunca frena)
- En el paso 2, debajo del chip del momento: "¿Qué tan fuerte?" con **5 puntitos** (1 = leve, 5 = muy fuerte).
  Es opcional: si no se toca, no pasa nada y el orbe sigue igual.
- Al tocar "Ya pasó": una pantalla corta "¿Y ahora?" con los mismos 5 puntitos y "Saltar".
  Si se cargaron las dos, se muestra "Entraste en 4, salís en 2." antes de volver a Inicio.
- En Progreso: ganas por semana y su intensidad promedio al entrar. Ver que bajan es la prueba de que la ola pasa.

### 6c. Mi plan para cada momento
Un plan corto, escrito por el usuario, del tipo "cuando termino de comer, me levanto y me lavo los dientes".
- Uno por momento, opcional, máximo 140 caracteres.
- Se carga en el onboarding (paso 5, después de las razones) para los 5 momentos principales:
  se puede elegir uno de los consejos de ese momento como punto de partida o escribirlo de cero.
- Se edita en Ajustes › Mis planes (también para los momentos de "Otro momento").
- En "Tengo ganas" es la primera tarjeta del carrusel.

### Qué se guarda
Solo al tocar "Ya pasó": `{ t, d: momento, i0?: intensidadAlEntrar, i1?: intensidadAlSalir }`. Si cierra sin elegir, no se registra nada.
El momento también alimenta el gráfico de Progreso ("¿cuándo me dan más ganas?").

---

## 7. Recaída ("Fumé")

Regla: **un cigarrillo reinicia todo** el contador.

Botón discreto en Inicio (texto, no botón grande): "Fumé un cigarrillo".

Flujo:
1. Confirmación para evitar toques sin querer: **mantener presionado 2 segundos**
   (con barrita que se llena). Texto: "¿Fumaste? Está bien decirlo."
2. Pregunta opcional: "¿Dónde te agarró?" (los mismos momentos del paso 1 de "Tengo ganas").
3. Pantalla de apoyo, **sin culpa**:
   - "Llegaste a X días. Eso no se borra: tu cuerpo ya ganó [beneficios logrados]."
   - "Tu mejor racha: X días."
   - Los números de por vida (§3b): "En total ya llevás X días sin fumar y superaste X ganas."
   - 3 consejos específicos para el disparador elegido.
   - Botón **"Empezar de nuevo ahora"**. Opción chica: "Fue a otra hora" → selector de hora.
4. Se guarda el intento terminado en el historial y empieza uno nuevo.

Nunca usar rojo ni palabras como "fracaso". Color: terracota suave.

---

## 8. Mis razones

Lista de textos cortos (máx. 12, máx. 140 caracteres cada uno), cada una con un emoji.
En el onboarding se ofrecen **8 razones sugeridas** para tildar (CONTENIDO.md §5), y se pueden escribir propias.

Cada razón sugerida tiene **fases** (CONTENIDO.md §5) y una **barra segmentada**:
- La barra tiene un segmento por fase, **todos del mismo ancho** (no proporcional al tiempo real).
- Segmentos de fases completas: llenos. Segmento actual: `(ahora - inicioFase) / (finFase - inicioFase)`.
- Porcentaje total que se muestra: `(fasesCompletas + progresoFaseActual) / cantidadFases`.
- Por qué segmentos iguales: con una escala de tiempo real, una meta de 1 año dejaría la barra casi vacía durante meses.
  Así la barra se mueve desde el primer día y cada fase se siente como un logro.
- Debajo de la barra: **"Ahora: {texto de la fase actual}"** y "Próxima fase en {X}".
- Al tocar una razón se abre su **detalle**: todas las fases en línea de tiempo (completas con ✓, la actual resaltada, las futuras atenuadas), cada una con "Lo que podés notar" y su fuente.
- Al completar una fase de una razón se festeja como un hito chico (con `hitosVistos`, ej. `razon-r3-fase-2`).
- r7 usa la vida recuperada en vez del tiempo; r4 muestra la plata acumulada; r8 no tiene barra (solo el contador).
- Las razones nuevas que escriba el usuario no tienen fases: se muestran sin barra.

Ejemplo verificado (2 días 14:32:08): concentración 21,7 % · ansiedad 9,3 % · circulación 35,9 % · plata 12,4 % · olfato 56,1 % · cansancio 21,7 % · presente 6,0 %.

Dónde aparecen:
- Pantalla propia **"Mis razones"** (se entra desde una tarjeta en Inicio y desde Ajustes).
- En "Tengo ganas": una al azar, con su estado.
- En la recaída: las razones cuyo beneficio ya se había logrado ("Esto ya lo estabas recuperando").

Sin fotos (para que sea liviano).

## 9. Notificaciones (decisión importante)

Una app web **sin servidor** no puede mandar notificaciones confiables con la app cerrada.
Para mantenerla liviana y sin servidor:
- **No hay notificaciones push** en la v1.
- Los hitos logrados se **festejan al abrir la app** ("¡Mientras no estabas completaste la primera semana!").
  - **Etapas**: pantalla completa de festejo una sola vez (también si se completa con la app abierta).
    Si se completaron varias mientras la app estaba cerrada, se festeja solo la última y se marcan todas.
    Muestra el mensaje de la etapa (CONTENIDO.md §4), "Lo que viene" con el texto de la etapa siguiente (§6),
    "Contale a alguien" y "Seguir" (al tocarlo se guarda como visto).
  - **Fases de las razones**: tarjeta dorada chica arriba en Inicio ("Completaste la fase 2" o "Completaste 3 fases de tus razones");
    "Ver" abre la razón, × la cierra.
  - Se guardan en `hitosVistos` atados al intento: `etapa-2@{inicio}` y `razon-r3-fase-2@{inicio}`
    (`{inicio}` = milisegundos del inicio del intento en base 36). Después de una recaída se vuelven a festejar,
    y las marcas de intentos anteriores se borran solas.
- Se puede evaluar en una v2 (requeriría un servidor de push).

---

## 10. Almacenamiento liviano (pensado para 10 años)

Todo en **un solo key de `localStorage`**: `despertar:v1`, JSON con versión de esquema.

```json
{
  "version": 1,
  "config": {
    "cigsPorDia": 20,
    "cigsPorAtado": 20,
    "minutosPorCigarrillo": 3,
    "precios": [{ "desde": "2026-03-01T08:00:00-03:00", "precioAtado": 2000 }],
    "tema": "auto"
  },
  "nombre": "",
  "onboardingHecho": true,
  "preparacionVista": true,
  "razones": [{ "id": "r1", "emoji": "🎯", "texto": "..." }],
  "intentoActual": { "inicio": "2026-03-01T08:00:00-03:00" },
  "intentos": [
    { "inicio": "...", "fin": "...", "disparador": "estres" }
  ],
  "ganas": [
    { "t": "2026-12-11T15:02:00-03:00", "d": "cafe", "i0": 4, "i1": 2 }
  ],
  "ganasResumen": { "2026-10": { "total": 42, "cafe": 20, "estres": 22 } },
  "hitosVistos": ["entorno-cerrado", "etapa-1@mxab9qpm", "razon-r5-fase-1@mxab9qpm"],
  "planes": { "comida": "Me levanto y me lavo los dientes." },
  "entorno": ["cigarrillos", "encendedores"],
  "eventos": [{ "id": "e1", "nombre": "Cumple de Juan", "fecha": "2027-03-14" }],
  "eventosChecks": { "navidad-2026": ["avise", "agua"] }
}
```

Reglas para que no crezca:
- **Ganas**: se guarda el detalle solo de los **últimos 60 días**. Lo más viejo se compacta
  en `ganasResumen` por mes (al abrir la app).
- **Beneficios y consejos** no se guardan: son contenido fijo del código.
- Sin imágenes guardadas. Iconos e ilustraciones en SVG dentro del código.

Peso estimado a 10 años: **menos de 50 KB** de datos. La app entera (código + fuente) < 300 KB.

## 11. Respaldo

Como todo vive en el teléfono, si se cambia de celular se pierde.
En Ajustes:
- **Exportar respaldo** → descarga `despertar-respaldo-AAAA-MM-DD.json`.
- **Importar respaldo** → elige el archivo, valida versión y reemplaza (con confirmación).
- **Borrar todo** → con confirmación doble.

## 12. Ajustes
- Fecha/hora de inicio del intento actual (editable, por si se cargó mal).
- Mis planes (uno por momento, §6c).
- Eventos: agregar o borrar eventos propios (§13).
- Cigarrillos por día, por atado, minutos por cigarrillo.
- **Actualizar precio** (agrega al historial; muestra el historial de precios).
- Mis razones.
- Tema: claro / oscuro / automático.
- Respaldo (exportar / importar / borrar).
- Acerca de: fuentes de los beneficios y aviso de que no reemplaza la consulta médica.

---

## 13. Plan para eventos (fiestas y salidas)

Los eventos juntan varios disparadores a la vez (alcohol, gente que fuma, sobremesa larga). La app ayuda a prepararlos.

- **Precargados, todos los años**: Nochebuena (24/12) y Año Nuevo (31/12).
- **Propios**: "Tengo un evento" en Ajustes o desde la tarjeta → nombre + fecha. Se borran solos 1 día después.
- **Tarjeta en Inicio**: aparece desde **5 días antes** hasta el día del evento (incluido), debajo de la grilla.
  Si hay más de uno en ese rango, se muestra el más cercano.
- La tarjeta tiene un **checklist corto** para tildar (CONTENIDO.md §8). Lo tildado se guarda en `eventosChecks` con la clave `{id}-{año}`.
- No es una notificación: se ve al abrir la app.

## 14. Preparar el entorno (día 1)

Checklist de acciones de una sola vez (CONTENIDO.md §7).
- Se muestra en el onboarding (último paso, opcional) y como tarjeta en Inicio **durante la etapa 1**
  hasta que esté todo tildado o se cierre con "Listo por ahora".
- Lo tildado se guarda en `entorno` (lista de ids).

## 15. Compartir un logro (imagen para WhatsApp)

Botón **"Contale a alguien"** en el festejo de etapa y en Progreso.
- La app **dibuja una imagen** del logro en el teléfono (con `<canvas>`, sin servidor) y abre el menú de compartir del celular
  con `navigator.share({ files: [imagen], text })`. Ahí se elige WhatsApp (o cualquier otra app).
- Imagen cuadrada de 1080 × 1080 px, PNG, con el estilo de la app (DISENO.md §7.9).
- Contenido: el tiempo sin fumar ("7 días sin fumar") y, si el usuario lo tilda antes de compartir, una línea extra con
  la plata ahorrada y/o los no fumados. **El nombre no aparece nunca.**
- Antes de compartir se ve una vista previa con las opciones (dos casillas: "Mostrar la plata ahorrada", "Mostrar los no fumados", las dos destildadas).
- Si el navegador no puede compartir archivos: descarga la imagen (`despertar-logro.png`) y muestra "Guardada. Mandala desde WhatsApp."
- No pasa nada por internet: la imagen se arma y se comparte desde el teléfono.

## 16. Guía "Hoy", próxima meta y "Hoy no fumo"

Código: `src/lib/guia.js`, textos en `src/data/guia.js` (CONTENIDO.md §9), pantalla en `src/components/Guia.jsx`.

- **Próxima meta** (debajo del contador): 24 h, 48 h, 72 h, 5 días, 1 semana, 10 días, 2 y 3 semanas, 1, 2, 3 y 6 meses, 1 año y después año a año. Barra desde la meta anterior y "faltan …". Durante 6 h después de cumplir una meta se ve "Cumpliste …".
- **Hoy no fumo**: un toque por día. Se guarda el día local en `compromisos` ("2026-12-13", hasta 400). La racha cuenta días seguidos desde el inicio del intento actual; si hoy todavía no se tocó, cuenta hasta ayer.
- **Guía "Hoy"**: día N, tramo de dificultad (1 a 5 puntitos), qué podés sentir, "No es para siempre: …", un consejo que cambia cada día y, los primeros 14 días, "Ni una pitada". "Ver los días difíciles" abre una hoja con todos los tramos, marcando "Estás acá" y los superados.
- **Ni una pitada** también aparece al final de la preparación (entorno) y en el apoyo después de un desliz.

### Calma (reemplaza el registro de "Tengo ganas", 13/12/2026)
Calma abre con el orbe quieto y "Tocá para respirar"; al tocarlo (el orbe o el botón de abajo) arranca la respiración guiada (cronómetro de 5 min, orbe, carrusel, "Mi cabeza me está convenciendo"). **No guarda nada**: ni momento, ni intensidad, ni "Ya pasó". "Un consejo para este momento" son chips de momentos que solo cambian las tarjetas del carrusel (consejos + tu plan). Sigue el tema claro u oscuro. Inicio y Progreso ya no muestran ganas; las ganas viejas quedan en los datos pero no se usan.

## 17. Logros y medallas

Código: `src/lib/logros.js`, `src/components/Medalla.jsx`, festejo en `Festejo.jsx` (`FestejoLogro`).

- Medallas: "Primer paso" (armó su plan), una por cada meta de tiempo (24 h … 1 año, 2 y 5 años), **Ex fumador** a los 6 meses (criterio de Russell) y **No fumador** al año, constancia de "Hoy no fumo" (3, 7, 14, 30, 100 días seguidos, la mejor racha) y ahorro (5, 20, 50, 100, 365 atados no comprados en el intento actual).
- Una medalla ganada se guarda en `logros` (id → fecha) y **no se pierde con un desliz**.
- Al ganar una: pantalla de festejo con la medalla girando y "Contale a alguien". Si coincide con una etapa, las medallas se muestran dentro del festejo de la etapa.
- Progreso: "Tus logros · N de 26" con barra, las ganadas y las 6 más cerca ("faltan …"), "Ver todas". Tocar una ganada la comparte.
- Inicio: debajo de la próxima meta, "Te faltan X para ser ex fumador" (después "no fumador"; al año "Sos no fumador"). El cuadro de "ganas superadas" pasó a "medallas ganadas".
- Imagen para compartir: 1080 × 1350, tarjeta de vidrio con la medalla, número grande, unidad, píldoras opcionales (plata, no fumados) y la marca abajo. Sin nombre.
