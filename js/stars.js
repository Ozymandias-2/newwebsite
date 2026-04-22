/* Living solar system — calm universe background.
   A slow-turning sun with orbits and planets, over a faint star backdrop. */
(() => {
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let stars = [];
  let planets = [];
  let cx = 0, cy = 0;
  let scale = 1;

  // Planet palette — vivid cosmic tones.
  // a = orbit radius as a fraction of min(viewport w,h)
  const PLANET_DEFS = [
    { name: 'Mercury', a: 0.10, r: 1.8, color: '#c9c3b4', speed: 1.70, glow: 2 },
    { name: 'Venus',   a: 0.15, r: 2.8, color: '#f0c070', speed: 1.20, glow: 6 },
    { name: 'Earth',   a: 0.21, r: 3.1, color: '#5fb4d8', speed: 0.95, glow: 7, moon: true },
    { name: 'Mars',    a: 0.27, r: 2.5, color: '#ff7a5c', speed: 0.78, glow: 5 },
    { name: 'Jupiter', a: 0.37, r: 5.6, color: '#e6a769', speed: 0.42, glow: 9 },
    { name: 'Saturn',  a: 0.47, r: 4.7, color: '#d7c07a', speed: 0.30, glow: 7, ring: true },
    { name: 'Uranus',  a: 0.56, r: 3.5, color: '#7ae3d5', speed: 0.22, glow: 6 },
    { name: 'Neptune', a: 0.64, r: 3.4, color: '#6b7ee6', speed: 0.17, glow: 6 }
  ];

  // Static nebula clouds (colorful, soft) — drawn once per resize into an offscreen layer
  let nebulaCanvas = null;
  function buildNebula() {
    nebulaCanvas = document.createElement('canvas');
    nebulaCanvas.width = w * dpr;
    nebulaCanvas.height = h * dpr;
    const nc = nebulaCanvas.getContext('2d');
    nc.setTransform(dpr, 0, 0, dpr, 0, 0);

    const clouds = [
      { x: w * 0.18, y: h * 0.22, r: Math.max(w, h) * 0.38, color: 'rgba(140, 90, 200,' },
      { x: w * 0.82, y: h * 0.18, r: Math.max(w, h) * 0.36, color: 'rgba(220, 110, 140,' },
      { x: w * 0.65, y: h * 0.75, r: Math.max(w, h) * 0.42, color: 'rgba(80, 140, 220,' },
      { x: w * 0.20, y: h * 0.82, r: Math.max(w, h) * 0.34, color: 'rgba(60, 190, 190,' },
      { x: w * 0.50, y: h * 0.50, r: Math.max(w, h) * 0.30, color: 'rgba(230, 170, 90,'  }
    ];
    for (const c of clouds) {
      const g = nc.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
      g.addColorStop(0,   c.color + '0.08)');
      g.addColorStop(0.4, c.color + '0.035)');
      g.addColorStop(1,   c.color + '0)');
      nc.fillStyle = g;
      nc.fillRect(0, 0, w, h);
    }
    // Sprinkle tiny "dust" specks of varied hues for richness
    const hues = ['#e2a49a', '#9f90d4', '#7ec7d2', '#d8c8a0', '#c18ad6'];
    for (let i = 0; i < 140; i++) {
      nc.fillStyle = hues[i % hues.length] + Math.floor(30 + Math.random() * 60).toString(16);
      nc.beginPath();
      nc.arc(Math.random() * w, Math.random() * h, Math.random() * 0.9 + 0.2, 0, Math.PI * 2);
      nc.fill();
    }
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Center the system slightly above visual center.
    cx = w * 0.5;
    cy = h * 0.58;
    scale = Math.min(w, h);

    initStars();
    initPlanets();
    buildNebula();
  }

  function initStars() {
    const count = Math.round((w * h) / 12000);
    stars = [];
    const palette = [
      'rgba(236, 233, 223,', // cream
      'rgba(216, 200, 160,', // gold
      'rgba(126, 199, 210,', // cyan
      'rgba(226, 164, 154,', // rose
      'rgba(159, 144, 212,'  // violet
    ];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 0.9 + 0.15,
        baseA: Math.random() * 0.45 + 0.15,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.0008 + 0.0003,
        color: palette[Math.floor(Math.random() * palette.length)]
      });
    }
  }

  function initPlanets() {
    planets = PLANET_DEFS.map((p, i) => ({
      ...p,
      orbit: p.a * scale,
      angle: Math.random() * Math.PI * 2,
      index: i
    }));
  }

  function lighten(hex, amt) {
    const n = hex.replace('#', '');
    const r = parseInt(n.slice(0, 2), 16);
    const g = parseInt(n.slice(2, 4), 16);
    const b = parseInt(n.slice(4, 6), 16);
    const mix = (c) => Math.round(c + (255 - c) * amt);
    return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
  }

  function drawSun(t) {
    const coronaR = 80 + Math.sin(t * 0.0008) * 6;
    const g1 = ctx.createRadialGradient(cx, cy, 6, cx, cy, coronaR);
    g1.addColorStop(0,    'rgba(255, 220, 150, 0.55)');
    g1.addColorStop(0.35, 'rgba(216, 200, 160, 0.18)');
    g1.addColorStop(1,    'rgba(216, 200, 160, 0)');
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(cx, cy, coronaR, 0, Math.PI * 2);
    ctx.fill();

    const bodyR = 14;
    const g2 = ctx.createRadialGradient(cx - 2, cy - 3, 1, cx, cy, bodyR);
    g2.addColorStop(0, '#fff3d2');
    g2.addColorStop(0.6, '#e8c879');
    g2.addColorStop(1, '#b48a3a');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(cx, cy, bodyR, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawOrbits() {
    ctx.save();
    ctx.strokeStyle = 'rgba(216, 200, 160, 0.09)';
    ctx.lineWidth = 1;
    for (const p of planets) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, p.orbit, p.orbit * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlanet(p) {
    if (!prefersReduced) p.angle += p.speed * 0.00022;

    const x = cx + Math.cos(p.angle) * p.orbit;
    const y = cy + Math.sin(p.angle) * p.orbit * 0.42;

    if (p.glow > 0) {
      const gg = ctx.createRadialGradient(x, y, 0, x, y, p.r + p.glow);
      gg.addColorStop(0, p.color + 'cc');
      gg.addColorStop(1, p.color + '00');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(x, y, p.r + p.glow, 0, Math.PI * 2);
      ctx.fill();
    }

    if (p.ring) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.35);
      ctx.strokeStyle = 'rgba(216, 200, 160, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 2.1, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(216, 200, 160, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 2.5, p.r * 0.7, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const bg = ctx.createRadialGradient(x - p.r * 0.4, y - p.r * 0.4, 0, x, y, p.r);
    bg.addColorStop(0, lighten(p.color, 0.35));
    bg.addColorStop(1, p.color);
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, y, p.r, 0, Math.PI * 2);
    ctx.fill();

    if (p.moon) {
      const ma = p.angle * 6;
      const mx = x + Math.cos(ma) * (p.r + 4);
      const my = y + Math.sin(ma) * (p.r + 4) * 0.7;
      ctx.fillStyle = 'rgba(236, 233, 223, 0.85)';
      ctx.beginPath();
      ctx.arc(mx, my, 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let last = 0;
  function frame(t) {
    const dt = t - last;
    last = t;
    ctx.clearRect(0, 0, w, h);

    // colorful nebula layer
    if (nebulaCanvas) ctx.drawImage(nebulaCanvas, 0, 0, w, h);

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h));
    grad.addColorStop(0, 'rgba(80, 60, 30, 0.10)');
    grad.addColorStop(0.5, 'rgba(20, 22, 34, 0.04)');
    grad.addColorStop(1, 'rgba(10, 11, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      if (!prefersReduced) s.phase += s.speed * dt;
      const a = s.baseA * (0.55 + Math.sin(s.phase) * 0.45);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `${s.color} ${a})`;
      ctx.fill();
    }

    drawOrbits();
    drawSun(t);
    for (const p of planets) drawPlanet(p);

    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
})();
/* Living starfield — calm universe background. */
(() => {
  const canvas = document.getElementById('stars');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let stars = [];
  let shooters = [];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initStars();
  }

  function initStars() {
    const count = Math.round((w * h) / 9000);
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.15 + 0.15,
        baseA: Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.0009 + 0.0003,
        vx: (Math.random() - 0.5) * 0.015,
        vy: (Math.random() - 0.5) * 0.015,
        warm: Math.random() < 0.08,
        cool: Math.random() < 0.05
      });
    }
  }

  function spawnShooter() {
    if (prefersReduced) return;
    const fromLeft = Math.random() < 0.5;
    shooters.push({
      x: fromLeft ? -40 : w + 40,
      y: Math.random() * h * 0.6,
      vx: (fromLeft ? 1 : -1) * (4 + Math.random() * 2),
      vy: 1.2 + Math.random() * 0.8,
      life: 0,
      maxLife: 90 + Math.random() * 40
    });
  }

  let last = 0;
  function frame(t) {
    const dt = t - last;
    last = t;
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createRadialGradient(w * 0.5, -h * 0.2, 0, w * 0.5, 0, h * 0.9);
    grad.addColorStop(0, 'rgba(60, 50, 30, 0.10)');
    grad.addColorStop(1, 'rgba(10, 11, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      if (!prefersReduced) {
        s.phase += s.speed * dt;
        s.x += s.vx;
        s.y += s.vy;
        if (s.x < -2) s.x = w + 2;
        if (s.x > w + 2) s.x = -2;
        if (s.y < -2) s.y = h + 2;
        if (s.y > h + 2) s.y = -2;
      }
      const a = s.baseA * (0.55 + Math.sin(s.phase) * 0.45);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      if (s.warm)      ctx.fillStyle = `rgba(216, 200, 160, ${a})`;
      else if (s.cool) ctx.fillStyle = `rgba(126, 199, 210, ${a})`;
      else             ctx.fillStyle = `rgba(236, 233, 223, ${a})`;
      ctx.fill();
    }

    for (let i = shooters.length - 1; i >= 0; i--) {
      const sh = shooters[i];
      sh.life++;
      sh.x += sh.vx;
      sh.y += sh.vy;
      const alpha = Math.max(0, 1 - sh.life / sh.maxLife);
      const tailX = sh.x - sh.vx * 12;
      const tailY = sh.y - sh.vy * 12;
      const lg = ctx.createLinearGradient(tailX, tailY, sh.x, sh.y);
      lg.addColorStop(0, 'rgba(216, 200, 160, 0)');
      lg.addColorStop(1, `rgba(216, 200, 160, ${alpha})`);
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(sh.x, sh.y);
      ctx.stroke();
      if (sh.life > sh.maxLife || sh.x < -60 || sh.x > w + 60 || sh.y > h + 60) {
        shooters.splice(i, 1);
      }
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);

  setInterval(() => {
    if (Math.random() < 0.35 && shooters.length < 2) spawnShooter();
  }, 5200);
})();
