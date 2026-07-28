# VIDEO PROMPT — Hero "Orbit" · AJ Wash & Clean

Prompt para generar el video del hero (Veo 3, Kling, Runway Gen-4, Sora o
similar). Diseñado específicamente para **scroll-scrubbing**: el video no se
reproduce, se "scrubbea" — `currentTime = progresoScroll × duración`. Eso
cambia TODAS las reglas de lo que hay que pedirle al modelo.

---

## 1. Prompt de generación (pegar tal cual)

```
Cinematic studio product shot, continuous single take: an emerald green velvet
three-seater sofa with slim wooden legs floating in a deep navy-blue void
(#050F1F). The camera performs a slow, CONSTANT-SPEED 180-degree orbital arc
around the sofa, left to right, keeping it perfectly centered. Dramatic azure
rim lighting (#0E7CFF) sweeps across the velvet as the camera moves, revealing
the fabric texture. Fine water mist drifts slowly through the light beam.
Sparse four-point cyan sparkle particles (#45C8FF) float and twinkle in the
dark background. Locked exposure, locked focus, no camera shake, no
acceleration or deceleration of the orbital move. No people, no text, no
logos, no watermarks, no scene changes, no fades, no cuts. Dark, quiet,
expensive mood. Photorealistic, shallow studio depth, 1080p, 24fps.
```

**Negative prompt** (si la herramienta lo soporta):

```
humans, hands, text, subtitles, logos, watermarks, cuts, transitions, fades,
speed ramps, camera shake, zoom bursts, bright background, daylight
```

## 2. Por qué el prompt está escrito así (reglas del scrubbing)

| Regla | Razón técnica |
| --- | --- |
| **"CONSTANT-SPEED" orbital** | Si el modelo hace speed ramps, al scrubbear el movimiento se siente roto: el usuario espera 1px scroll = 1 unidad de giro |
| **"continuous single take / no cuts"** | Un corte durante el scrub es un salto visual instantáneo — arruina la ilusión de objeto 3D |
| **"no fades, locked exposure"** | Los cambios de exposición entre frames generan flicker al scrubbear hacia atrás |
| **"no text, no logos"** | El texto generado por IA siempre sale deforme; la tipografía ya la pone el HTML |
| **Start/end distintos, NO loop** | El scroll tiene inicio y fin — el video debe contar una transformación A→B, no loopear |
| **180° y no 360°** | Medio giro es suficiente para la ilusión; 360° exige más duración y archivos más pesados |

## 3. Specs de exportación

| Parámetro | Valor | Nota |
| --- | --- | --- |
| Duración | **8–12 s** | Más largo = scrub más fino pero más peso |
| Resolución | 1920×1080 | 4K no aporta nada aquí y mata el performance |
| FPS | 24 o 30 | El engine salta por delta > 0.04 s |
| Formato | MP4 (H.264) | Máxima compatibilidad con `currentTime` seeking |

## 4. Re-encode OBLIGATORIO para scrubbing (ffmpeg)

Los videos generados vienen con GOP largo (un keyframe cada 2–5 s). Al
scrubbear, el browser solo puede saltar con precisión a keyframes → el scrub
se ve "a saltos". Solución: re-encode con keyframes densos:

```bash
ffmpeg -i hero-orbit-src.mp4 -c:v libx264 -preset slow -crf 21 \
  -g 4 -keyint_min 4 -sc_threshold 0 -an -movflags +faststart \
  assets/hero-orbit.mp4
```

- `-g 4` → un keyframe cada 4 frames (scrubbing casi perfecto)
- `-sc_threshold 0` → evita keyframes extra por cambio de escena
- `-an` → sin audio (el video va muted, peso muerto)
- `-movflags +faststart` → el browser puede empezar a leer metadata sin descargar todo

Si el archivo queda muy pesado, subí `-crf` a 23–24. No bajes de `-g 8`.

## 5. Integración (ya implementada en el sitio)

1. Generá el video con el prompt de arriba.
2. Re-encodeá con el comando ffmpeg de arriba.
3. **Copiá el resultado a `assets/hero-orbit.mp4`** — nada más.

El sitio detecta el archivo automáticamente al cargar:
- Si `assets/hero-orbit.mp4` existe → hero con **video scrubbed por scroll**
  (las partículas ✦ y el barrido de luz quedan ENCIMA del video — son parte
  del sistema y NO se desactivan).
- Si NO existe → fallback al orbit emulado actual (imagen + rotateY), sin
  tocar código.

Nota honesta: mientras el archivo no exista, la consola muestra UNA línea de
red (`404 File not found` del probe de detección). No es un error de JS ni
afecta nada — es el precio de la auto-detección sin config. Desaparece solo
cuando coloques el video.

## 6. Checklist de aceptación del clip generado

Antes de re-encodear, revisá el clip crudo y descartá cualquier toma que:

- [ ] tenga cortes, transiciones o cambios de ángulo bruscos
- [ ] acelere o frene el movimiento de cámara a mitad de toma
- [ ] muestre texto, marcas de agua o artefactos en el sillón
- [ ] cambie la exposición o el color del fondo a mitad de toma
- [ ] el sillón no sea reconocible como el mismo producto en todo el clip
