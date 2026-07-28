/* ═══════════════════════════════════════════════════════════════
   AJ WASH & CLEAN — motor de scroll
   Lenis (con fallback nativo) · scrub por sección · partículas ✦
   ═══════════════════════════════════════════════════════════════ */
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3); // expo-out aprox.

  /* ── Lenis smooth scroll (fallback: nativo) ─────────────────── */
  let lenis = null;
  if (!reduced && typeof window.Lenis === "function") {
    lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    document.documentElement.classList.add("lenis", "lenis-smooth");
  }

  /* ── Estado de carga: dispara el tracking-in del hero ───────── */
  window.addEventListener("load", () => document.body.classList.add("is-loaded"));
  // fallback por si 'load' tarda demasiado (assets pesados)
  setTimeout(() => document.body.classList.add("is-loaded"), 2500);

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ── Nav ────────────────────────────────────────────────────── */
  const nav = document.getElementById("nav");

  /* ── Reveal genérico ────────────────────────────────────────── */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible")),
    { threshold: 0.18 }
  );
  document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

  /* ── Secciones scrubbed ─────────────────────────────────────── */
  const hero = document.querySelector('[data-scrub="hero"]');
  const macro = document.querySelector('[data-scrub="macro"]');
  const process = document.querySelector('[data-scrub="process"]');

  const heroSofa = document.querySelector("[data-hero-sofa]");
  const heroSweep = document.querySelector("[data-hero-sweep]");
  const heroVideo = document.querySelector("[data-hero-video]");

  /* ── Video del hero: se activa SOLO si assets/hero-orbit.mp4 existe ──
     Probe con HEAD → si no está, el hero queda en orbit emulado (img 3D).
     Las partículas ✦ y el sweep NO se tocan: van encima del video. */
  let videoActive = false, videoDuration = 0;
  if (!reduced && heroVideo) {
    fetch("assets/hero-orbit.mp4", { method: "HEAD" })
      .then((r) => {
        if (!r.ok) throw new Error("sin video");
        heroVideo.src = "assets/hero-orbit.mp4";
        heroVideo.addEventListener("loadedmetadata", () => {
          videoDuration = heroVideo.duration || 0;
          if (videoDuration > 0) {
            videoActive = true;
            document.body.classList.add("has-hero-video");
            heroVideo.pause();
          }
        });
        heroVideo.addEventListener("error", () => {
          videoActive = false;
          document.body.classList.remove("has-hero-video");
        });
      })
      .catch(() => heroVideo.remove()); // fallback limpio: orbit emulado
  }
  const macroImg = document.querySelector("[data-macro-img]");
  const macroLines = [...document.querySelectorAll("[data-macro-line]")];
  const extractLayers = [...document.querySelectorAll("[data-extract-layer]")];
  const steps = [...document.querySelectorAll("[data-step]")];
  const processProgress = document.querySelector("[data-process-progress]");

  // progreso 0..1 de una sección alta con hijo sticky
  const sectionProgress = (el) => {
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const total = el.offsetHeight - window.innerHeight;
    return total > 0 ? clamp01(-r.top / total) : 0;
  };

  function update() {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    if (reduced) return;

    /* HERO — con video: currentTime atado al scroll (scrub).
       Sin video: "orbit" emulado (giro 3D de la imagen).
       El barrido de luz corre en ambos modos. */
    const hp = sectionProgress(hero);
    if (hp > 0 && hp < 1 || y < window.innerHeight) {
      if (videoActive) {
        const t = hp * videoDuration;
        // solo buscar si el delta supera ~1 frame: evita seeks redundantes
        if (Math.abs(heroVideo.currentTime - t) > 0.04) heroVideo.currentTime = t;
      } else {
        const rot = lerp(9, -9, hp);            // rotateY
        const scl = lerp(1, 1.07, hp);
        const ty = lerp(0, -4, hp);             // %
        heroSofa.style.transform = `translateY(${ty}%) rotateY(${rot}deg) scale(${scl})`;
      }
      heroSweep.style.transform = `translateX(${lerp(-26, 26, hp)}%)`;
    }

    /* MACRO — zoom hacia la fibra + 3 líneas secuenciales */
    const mp = sectionProgress(macro);
    if (mp >= 0 && mp <= 1) {
      const zoom = lerp(1, 2.7, ease(mp));
      macroImg.style.transform = `scale(${zoom}) translateY(${lerp(0, -5, mp)}%)`;
      macroLines.forEach((line, i) => {
        const start = 0.1 + i * 0.28;         // ventana de cada línea
        const local = clamp01((mp - start) / 0.28);
        const op = local < 0.35 ? local / 0.35 : local > 0.8 ? (1 - local) / 0.2 : 1;
        const ty = local < 0.35 ? lerp(26, 0, local / 0.35) : lerp(0, -22, clamp01((local - 0.8) / 0.2));
        line.style.opacity = op.toFixed(3);
        line.style.transform = `translateY(${ty}px)`;
      });
    }

    /* PROCESO — capas de suciedad que se elevan + pasos + línea */
    const pp = sectionProgress(process);
    if (pp >= 0 && pp <= 1) {
      extractLayers.forEach((layer, i) => {
        const start = 0.05 + i * 0.18;
        const local = clamp01((pp - start) / 0.34);
        layer.style.transform = `translateY(${-118 * ease(local)}%)`;
        layer.style.opacity = (1 - clamp01((local - 0.55) / 0.45)).toFixed(3);
      });
      steps.forEach((step, i) => {
        const local = clamp01((pp - (0.15 + i * 0.14)) / 0.1);
        step.style.opacity = local.toFixed(3);
        step.style.transform = `translateX(${lerp(34, 0, ease(local))}px)`;
      });
      processProgress.style.transform = `scaleY(${pp})`;
    }
  }

  /* ── Partículas del hero: niebla + destellos ✦ ──────────────── */
  const canvas = document.querySelector("[data-particles]");
  let particles = [];
  let ctx = null;

  function initParticles() {
    if (!canvas || reduced) return;
    ctx = canvas.getContext("2d");
    resizeParticles();
    window.addEventListener("resize", resizeParticles);
  }

  function resizeParticles() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    const n = Math.round((W * H) / 26000); // densidad acotada
    particles = Array.from({ length: n }, () => spawn(W, H, true));
  }

  function spawn(W, H, anywhere = false) {
    const spark = Math.random() < 0.16; // 16% destellos, resto niebla
    return {
      spark,
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 20,
      r: spark ? 1.5 + Math.random() * 2.5 : 6 + Math.random() * 22,
      vx: (Math.random() - 0.5) * 0.12,
      vy: spark ? -(0.06 + Math.random() * 0.14) : -(0.03 + Math.random() * 0.08),
      a: 0, aMax: spark ? 0.9 : 0.10 + Math.random() * 0.14,
      life: 0, ttl: 480 + Math.random() * 420,
    };
  }

  function drawSpark(x, y, r, a) {
    ctx.beginPath();
    ctx.moveTo(x, y - r * 2);
    ctx.quadraticCurveTo(x, y, x + r * 2, y);
    ctx.quadraticCurveTo(x, y, x, y + r * 2);
    ctx.quadraticCurveTo(x, y, x - r * 2, y);
    ctx.quadraticCurveTo(x, y, x, y - r * 2);
    ctx.fillStyle = `rgba(69, 200, 255, ${a})`;
    ctx.fill();
  }

  function tickParticles() {
    if (!ctx) return;
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      p.life++; p.x += p.vx; p.y += p.vy;
      const t = p.life / p.ttl;
      p.a = p.aMax * Math.sin(Math.PI * clamp01(t)); // fade in/out suave
      if (p.spark) {
        drawSpark(p.x, p.y, p.r, p.a * (0.6 + 0.4 * Math.sin(p.life * 0.05)));
      } else {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(143, 216, 255, ${p.a})`);
        g.addColorStop(1, "rgba(143, 216, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (p.life >= p.ttl || p.y < -30) Object.assign(p, spawn(W, H));
    }
  }

  /* ── Loop principal ─────────────────────────────────────────── */
  function raf(time) {
    if (lenis) lenis.raf(time);
    update();
    tickParticles();
    requestAnimationFrame(raf);
  }

  initParticles();
  requestAnimationFrame(raf);
})();
