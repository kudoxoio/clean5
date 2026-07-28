# AJ WASH & CLEAN — Design System

Sistema de diseño para el website cinematográfico "3D scroll" de AJ Wash & Clean.
Dirección: premium, oscura, fresca. La limpieza como experiencia de lujo silencioso.

---

## 1. Esencia de marca

| Atributo    | Definición                                                |
| ----------- | --------------------------------------------------------- |
| Servicio    | Lavado profundo de salas e interiores de vehículos        |
| Posición    | Servicio profesional a domicilio, en toda la región       |
| Personalidad| Pristina, confiable, precisa, cinematográfica             |
| Slogan      | "Calidad, confianza y limpieza garantizada"               |
| Teléfonos   | 348 149 5856 · 348 129 1611                               |

Concepto visual: **"la oscuridad se vuelve cristal"** — fondos navy profundos
de los que emergen superficies impecables iluminadas por destellos cian, como
agua bajo luz. El brillo (✦) del logo es el motivo gráfico recurrente.

---

## 2. Paleta de color

Extraída directamente del logo: navy profundo del badge inferior, degradado
azul→cian de la "J", plata metálica de la "A", blanco hielo del fondo.

### Base (dark-first)

| Token            | Hex       | Uso                                              |
| ---------------- | --------- | ------------------------------------------------ |
| `--abyss`        | `#050F1F` | Fondo raíz, el vacío detrás del hero 3D          |
| `--midnight`     | `#0A1E3C` | Fondo de secciones, capa base                    |
| `--ocean`        | `#0B2E5E` | Superficies, cards, badge (navy del logo)        |
| `--foam`         | `#F4F9FF` | Texto principal sobre oscuro, secciones claras   |
| `--steel`        | `#C7D6EA` | Texto secundario, bordes, líneas (plata de la "A") |

### Acento

| Token            | Hex       | Uso                                              |
| ---------------- | --------- | ------------------------------------------------ |
| `--azure`        | `#0E7CFF` | Acento primario, CTAs, íconos activos            |
| `--azure-deep`   | `#0B4FB4` | Inicio de degradados, estados hover              |
| `--cryo`         | `#45C8FF` | Highlights, destellos ✦, glows, rim light        |
| `--mist`         | `#8FD8FF` | Partículas, niebla, micro-detalle                |

### Degradados de marca

```css
/* Degradado "J" — acento principal */
--grad-azure: linear-gradient(135deg, #0B4FB4 0%, #0E7CFF 55%, #45C8FF 100%);

/* Sheen metálico — evoca la "A" plateada */
--grad-steel: linear-gradient(180deg, #F4F9FF 0%, #C7D6EA 45%, #7E97B8 60%, #E8F1FB 100%);

/* Fondo cinematográfico */
--grad-void: radial-gradient(60% 60% at 50% 40%, #0B2E5E 0%, #0A1E3C 45%, #050F1F 100%);
```

### Reglas de uso

- Fondo oscuro por defecto; `--foam` solo para texto y UNA sección clara
  opcional (la de servicios, espejando el split blanco del logo).
- `--azure` es funcional (botones, links, progreso). `--cryo` es emocional
  (brillos, destellos, luz de borde). Nunca intercambiarlos.
- Los destellos ✦ siempre en `--cryo` con `mix-blend-mode: screen`.
- Contraste mínimo: `--foam` sobre `--midnight` = 13.2:1 (AAA). `--steel`
  sobre `--midnight` = 8.1:1 (AAA). `--cryo` sobre `--midnight` = 7.4:1 — solo
  texto grande o decorativo.

---

## 3. Tipografía

El logo es sans geométrica pesada + script manuscrita en el slogan. Se
reemplaza la dupla serif/sans del referente por una jerarquía fiel a la marca:

| Rol      | Fuente                | Uso                                                    |
| -------- | --------------------- | ------------------------------------------------------ |
| Display  | **Sora** (700–800)    | Titulares enormes, tracking ajustado (-0.03em), mayúsculas |
| Texto    | **Inter** (400–500)   | Cuerpo, callouts de specs, UI                          |
| Acento   | **Caveat** (500)      | El slogan y frases-manuscrita, siempre en `--cryo`     |

Escala fluida (clamp):

```css
--fs-hero:   clamp(3.5rem, 12vw, 10rem);    /* AJ WASH & CLEAN */
--fs-h2:     clamp(2.25rem, 6vw, 4.5rem);
--fs-h3:     clamp(1.25rem, 2.5vw, 1.75rem);
--fs-body:   clamp(1rem, 1.2vw, 1.125rem);
--fs-spec:   0.75rem;                        /* callouts, tracking +0.18em, uppercase */
--fs-script: clamp(1.5rem, 3vw, 2.25rem);    /* slogan manuscrito */
```

---

## 4. Espaciado y layout

- Grid base de **8px**; secciones con padding vertical `clamp(96px, 16vh, 192px)`.
- Contenedor: `max-width: 1280px`, gutters `clamp(20px, 4vw, 64px)`.
- Hero a `100vh` con canvas frame-sequence a pantalla completa.
- Split de servicios 50/50 con divisor diagonal de 6° (homenaje al corte
  diagonal entre sala y auto del logo).

---

## 5. Motion

| Principio | Valor                                                        |
| --------- | ------------------------------------------------------------ |
| Scroll    | Lenis (`lerp: 0.09`, `wheelMultiplier: 1`) — fallback a scroll nativo si el CDN no carga |
| Hero      | **Video scrubbed** (`currentTime` ∝ scroll) si existe `assets/hero-orbit.mp4` (auto-detect, specs en VIDEO-PROMPT.md); fallback: orbit emulado con `rotateY` scrubbed. Partículas ✦ + barrido de luz SIEMPRE activos encima |
| Reveals   | Texto enmascarado línea por línea, `y: 110% → 0`, pinned     |
| Easing    | `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out) — nada rebota     |
| Duración  | Reveals 1.1s · micro-interacciones 300ms · sheen hover 600ms |
| Parallax  | Máx. ±8% en imágenes; el usuario manda, el mundo acompaña    |
| Partículas| Niebla + destellos ✦ a 60fps, opacity ≤ 0.35                 |

Accesibilidad: con `prefers-reduced-motion` el hero queda estático en el
frame 1 y los reveals pasan a fade simple.

---

## 6. Componentes

### Botones

```css
/* Primario — CTA WhatsApp */
.btn-primary {
  background: var(--grad-azure);
  color: var(--foam);
  border-radius: 999px;
  padding: 18px 40px;
  box-shadow: 0 8px 32px rgba(14, 124, 255, 0.35);
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 44px rgba(69, 200, 255, 0.45); }

/* Ghost — secundario */
.btn-ghost {
  border: 1px solid rgba(199, 214, 234, 0.35);
  color: var(--foam);
  backdrop-filter: blur(8px);
}
```

### Cards de servicio (split diagonal)

Dos paneles espejando el logo: **Lavado de Salas** / **Lavado de Interiores
de Vehículos**. Fondo `--ocean` con imagen, overlay `--grad-void`, ícono de
línea en `--cryo`, hover: sheen `--grad-steel` que barre a 6°.

### Spec callouts (proceso)

Línea de 1px `--steel/20%` con punto `--cryo` que se dibuja al hacer scroll.
Label uppercase `--fs-spec` en `--steel`, valor grande en `--foam`.

### Motivo ✦

Destellos de 4 puntas (el sparkle del logo) como SVG inline, tamaños 8–24px,
solo en `--cryo`, máximo 3 por viewport.

---

## 7. Iconografía

Estilo del badge del logo: **línea redondeada 1.5–2px**, dentro de círculo
con borde `--cryo/40%` y fondo `--azure/10%`. Set: aspiradora, mancha, vapor,
escudo-desinfección, ventilador-secado, casa (domicilio), teléfono, pin-mapa.

---

## 8. Dirección de arte (assets IA)

### Imagen de referencia única (generar primero, reutilizar en todo)

> Pristine cream fabric sofa, studio product shot, floating in a deep navy
> void (#050F1F), dramatic azure rim lighting (#0E7CFF) from the left, faint
> cyan sparkle particles and fine water mist drifting, hyper-detailed fabric
> weave, cinematic, 8k.

### Clips (misma imagen de referencia para coherencia)

1. **HERO ORBIT** — 360° turntable del sillón, vacío navy, mist + destellos.
2. **MACRO FLY-THROUGH** — glide extremo sobre la fibra: espuma disolviendo
   suciedad, vapor recorriendo la trama, gotas perlando y evaporándose.
3. **DEEP-EXTRACTION** — corte transversal del cojín: capas de polvo, manchas
   y alérgenos separándose y elevándose en cámara lenta, fibras impecables
   debajo; cierra con barrido de luz cian sobre interior de auto de cuero negro.

Reglas: sin texto en imágenes, sin manos humanas, luz de borde siempre
`#45C8FF`, fondo siempre `#050F1F`.

---

## 9. Voz y copy

Español, pocas palabras, confianza absoluta. Sin signos de exclamación.
El precio no se muestra: la cotización es el CTA.

- Hero: **"La limpieza, en estado puro."**
- Story: *"Calidad, confianza y limpieza garantizada."* (script, `--cryo`)
- Proceso: **"Cinco etapas. Cero residuos."**
- Cierre: **"Tu sala y tu auto, como el primer día."** + CTA WhatsApp.

---

## 10. Tokens de entrega

```css
:root {
  --abyss: #050F1F; --midnight: #0A1E3C; --ocean: #0B2E5E;
  --foam: #F4F9FF; --steel: #C7D6EA;
  --azure: #0E7CFF; --azure-deep: #0B4FB4;
  --cryo: #45C8FF; --mist: #8FD8FF;
}
```
