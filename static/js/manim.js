(function () {
  const canvases = document.querySelectorAll('canvas[data-manim]');
  if (!canvases.length) return;

  function getPalette() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark
      ? {
          bg: '#141413',
          grid: 'rgba(255, 255, 255, 0.05)',
          axis: 'rgba(255, 255, 255, 0.18)',
          blue: '#58c4dd',
          teal: '#83c167',
          gold: '#f0ac5f',
          coral: '#fc6255',
          ink: '#f5d27a',
          muted: 'rgba(237, 237, 235, 0.45)',
          circle: 'rgba(88, 196, 221, 0.24)',
          vec: 'rgba(88, 196, 221, 0.8)',
        }
      : {
          bg: '#ffffff',
          grid: 'rgba(22, 22, 20, 0.045)',
          axis: 'rgba(22, 22, 20, 0.16)',
          blue: '#1b7f9e',
          teal: '#2e7d4f',
          gold: '#b86b00',
          coral: '#c94038',
          ink: '#161614',
          muted: 'rgba(22, 22, 20, 0.42)',
          circle: 'rgba(27, 127, 158, 0.22)',
          vec: 'rgba(27, 127, 158, 0.74)',
        };
  }

  function easeOutCubic(x) {
    const c = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - c, 3);
  }

  function drawAxes(ctx, width, height, p, xRange, yRange) {
    const cx = width / 2;
    const cy = height / 2;
    const sx = width / (2 * xRange);
    const sy = height / (2 * yRange);

    ctx.lineWidth = 1;
    ctx.strokeStyle = p.grid;
    ctx.beginPath();
    for (let x = -Math.ceil(xRange); x <= Math.ceil(xRange); x++) {
      const px = cx + x * sx;
      ctx.moveTo(px, 0);
      ctx.lineTo(px, height);
    }
    for (let y = -Math.ceil(yRange); y <= Math.ceil(yRange); y++) {
      const py = cy - y * sy;
      ctx.moveTo(0, py);
      ctx.lineTo(width, py);
    }
    ctx.stroke();

    ctx.strokeStyle = p.axis;
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();

    return { cx, cy, sx, sy };
  }

  // =========================================================================
  // DETAILED ARCHITECTURAL SILHOUETTES (y-up mathematical coordinates)
  // =========================================================================

  // Royal Albert Hall: South Kensington rotunda, arched clerestory niches,
  // stepped drum, grand elliptical glass dome, tiered lantern cupola & triple portico
  function rahPoints(offsetX = 0, scale = 1) {
    const pts = [];
    const add = (x, y) => pts.push([offsetX + x * scale, y * scale]);

    // Left terrace plinth & outer pavilion with classical pediment
    add(-3.35, 0.0);
    add(-3.35, 0.16);
    add(-3.22, 0.16);
    add(-3.22, 0.68);
    add(-3.28, 0.72);
    add(-3.0, 0.84); // small side pediment peak
    add(-2.72, 0.72);
    add(-2.78, 0.68);
    add(-2.78, 1.15);

    // Main curved Victorian rotunda left wall with cornice ledges & balustrade
    add(-2.52, 1.15);
    add(-2.52, 1.48);
    add(-2.62, 1.54); // lower entablature cornice
    add(-2.46, 1.58);
    add(-2.46, 1.78);
    add(-2.54, 1.83); // upper frieze overhang
    add(-2.36, 1.88);
    // Decorative parapet crenellations / attic urns on left shoulder
    add(-2.32, 2.02);
    add(-2.24, 2.02);
    add(-2.2, 1.92);
    add(-2.08, 1.92);
    add(-2.05, 2.04); // stepped dome drum base

    // Left half of grand elliptical glass-and-iron dome (smooth with subtle rib notches)
    const domeRx = 2.04;
    const domeRy = 1.24;
    const domeBaseY = 2.04;
    for (let i = 0; i <= 32; i++) {
      const a = Math.PI - (i / 32) * (Math.PI * 0.425);
      const rib = (i % 8 === 0 && i > 0 && i < 32) ? 0.035 : 0;
      add((domeRx + rib) * Math.cos(a), domeBaseY + (domeRy + rib) * Math.sin(a));
    }

    // Multi-tiered central lantern cupola, gallery & needle finial
    add(-0.48, 3.24);
    add(-0.48, 3.36);
    add(-0.42, 3.38);
    add(-0.42, 3.58); // lantern clerestory wall
    add(-0.46, 3.62); // lantern cornice
    add(-0.34, 3.66);
    // Small arched cupola cap
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI - (i / 10) * Math.PI * 0.42;
      add(0.32 * Math.cos(a), 3.66 + 0.28 * Math.sin(a));
    }
    add(-0.07, 3.94);
    add(-0.03, 4.08);
    add(0.0, 4.38); // needle spire apex
    add(0.03, 4.08);
    add(0.07, 3.94);
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.42 - (i / 10) * Math.PI * 0.42;
      add(0.32 * Math.cos(a), 3.66 + 0.28 * Math.sin(a));
    }
    add(0.34, 3.66);
    add(0.46, 3.62);
    add(0.42, 3.58);
    add(0.42, 3.38);
    add(0.48, 3.36);
    add(0.48, 3.24);

    // Right half of grand elliptical dome
    for (let i = 0; i <= 32; i++) {
      const a = Math.PI * 0.425 - (i / 32) * (Math.PI * 0.425);
      const rib = (i % 8 === 0 && i > 0 && i < 32) ? 0.035 : 0;
      add((domeRx + rib) * Math.cos(a), domeBaseY + (domeRy + rib) * Math.sin(a));
    }

    // Right shoulder, balustrade & rotunda wall
    add(2.05, 2.04);
    add(2.08, 1.92);
    add(2.2, 1.92);
    add(2.24, 2.02);
    add(2.32, 2.02);
    add(2.36, 1.88);
    add(2.54, 1.83);
    add(2.46, 1.78);
    add(2.46, 1.58);
    add(2.62, 1.54);
    add(2.52, 1.48);
    add(2.52, 1.15);

    // Right outer pavilion & plinth
    add(2.78, 1.15);
    add(2.78, 0.68);
    add(2.72, 0.72);
    add(3.0, 0.84);
    add(3.28, 0.72);
    add(3.22, 0.68);
    add(3.22, 0.16);
    add(3.35, 0.16);
    add(3.35, 0.0);

    // Subtle Victorian arcade arches along the base return (right -> left)
    const arcadeXs = [1.85, 1.1, 0.0, -1.1, -1.85];
    const arcadeRs = [0.24, 0.26, 0.44, 0.26, 0.24];
    const arcadeHs = [0.46, 0.52, 0.78, 0.52, 0.46];
    for (let k = 0; k < arcadeXs.length; k++) {
      const cx = arcadeXs[k];
      const rx = arcadeRs[k];
      const hy = arcadeHs[k];
      add(cx + rx, 0.0);
      add(cx + rx, hy * 0.55);
      for (let i = 0; i <= 10; i++) {
        const a = (i / 10) * Math.PI;
        add(cx + rx * Math.cos(a), hy * 0.55 + hy * 0.45 * Math.sin(a));
      }
      add(cx - rx, 0.0);
    }

    return pts;
  }

  // Charles Bridge: Old Town Gothic Bridge Tower (bartizans, steep hipped roof, spire),
  // 7 varied baroque statues along parapet, Lesser Town Towers (Judith + Gothic),
  // and 7 semicircular Gothic stone arches with pointed cutwater piers
  function charlesBridgePoints(offsetX = 0, scale = 1) {
    const pts = [];
    const add = (x, y) => pts.push([offsetX + x * scale, y * scale]);

    // Left embankment & Old Town Bridge Tower (Staromestska mostecka vez)
    add(-4.15, 0.0);
    add(-4.15, 1.05);
    add(-3.88, 1.05);
    add(-3.88, 2.38);
    // Left projecting bartizan turret + conical spire
    add(-4.04, 2.46);
    add(-4.02, 2.74);
    add(-3.92, 3.12);
    add(-3.82, 2.74);
    add(-3.76, 2.66);
    // Steep Gothic hipped roof with dormer & ridge finials
    add(-3.58, 3.62);
    add(-3.55, 3.84); // left ridge finial
    add(-3.52, 3.62);
    add(-3.42, 3.64);
    add(-3.36, 4.18); // tall central spire
    add(-3.3, 3.64);
    add(-3.2, 3.62);
    add(-3.17, 3.84); // right ridge finial
    add(-3.14, 3.62);
    // Right bartizan turret + conical spire
    add(-2.96, 2.66);
    add(-2.9, 2.74);
    add(-2.8, 3.12);
    add(-2.7, 2.74);
    add(-2.68, 2.46);
    add(-2.84, 2.38);
    add(-2.84, 1.12);

    // Bridge deck parapet with 7 varied baroque statue silhouettes above the piers
    const statues = [
      { x: -2.18, h: 0.42, cross: false },
      { x: -1.46, h: 0.52, cross: true },
      { x: -0.74, h: 0.44, cross: false },
      { x: -0.02, h: 0.62, cross: true }, // St. John of Nepomuk / Calvary centerpiece
      { x: 0.70, h: 0.46, cross: false },
      { x: 1.42, h: 0.52, cross: true },
      { x: 2.14, h: 0.42, cross: false },
    ];
    const deckY = 1.12;
    for (const st of statues) {
      add(st.x - 0.14, deckY);
      add(st.x - 0.11, deckY + 0.16); // stone pedestal
      add(st.x - 0.06, deckY + 0.19);
      add(st.x - 0.07, deckY + st.h * 0.78); // draped figure
      if (st.cross) {
        add(st.x - 0.02, deckY + st.h * 0.85);
        add(st.x - 0.08, deckY + st.h * 0.9);
        add(st.x - 0.02, deckY + st.h * 0.92);
        add(st.x, deckY + st.h + 0.12); // raised cross / halo
        add(st.x + 0.02, deckY + st.h * 0.92);
        add(st.x + 0.08, deckY + st.h * 0.9);
        add(st.x + 0.02, deckY + st.h * 0.85);
      } else {
        add(st.x, deckY + st.h);
      }
      add(st.x + 0.07, deckY + st.h * 0.78);
      add(st.x + 0.06, deckY + 0.19);
      add(st.x + 0.11, deckY + 0.16);
      add(st.x + 0.14, deckY);
    }

    // Lesser Town Bridge Towers (shorter Romanesque Judith Tower + gateway + taller Gothic Tower)
    add(2.62, deckY);
    add(2.62, 2.02);
    add(2.56, 2.08); // Renaissance cornice
    add(2.74, 2.38);
    add(2.86, 2.54); // Judith Tower roof peak
    add(2.98, 2.38);
    add(3.16, 2.08);
    add(3.1, 2.02);
    // Connecting crenellated Gothic gateway wall between the two towers
    add(3.1, 1.56);
    add(3.18, 1.64);
    add(3.26, 1.56);
    add(3.34, 1.64);
    add(3.4, 1.56);
    // Taller Lesser Town Gothic Tower
    add(3.4, 2.52);
    add(3.3, 2.6);
    add(3.4, 2.94); // left pinnacle
    add(3.48, 2.68);
    add(3.64, 3.55); // steep Gothic roof
    add(3.68, 3.88); // spire
    add(3.72, 3.55);
    add(3.88, 2.68);
    add(3.96, 2.94); // right pinnacle
    add(4.06, 2.6);
    add(3.96, 2.52);
    add(3.96, 1.05);
    add(4.2, 1.05);
    add(4.2, 0.0);

    // Return right-to-left along 7 semicircular Gothic stone arches + pointed cutwater piers
    const archCenters = [2.5, 1.78, 1.06, 0.34, -0.38, -1.1, -1.82, -2.54];
    const archR = 0.28;
    const springY = 0.2;
    add(3.15, 0.0);
    for (let aIdx = 0; aIdx < archCenters.length; aIdx++) {
      const ac = archCenters[aIdx];
      // Cutwater pier base
      add(ac + archR + 0.06, 0.0);
      add(ac + archR, springY);
      for (let i = 0; i <= 14; i++) {
        const theta = (i / 14) * Math.PI;
        add(ac + archR * Math.cos(theta), springY + archR * 1.95 * Math.sin(theta));
      }
      add(ac - archR, springY);
      add(ac - archR - 0.06, 0.0);
    }

    return pts;
  }

  function buildContour(mode) {
    let raw = [];
    if (mode === 'rah') {
      raw = rahPoints(0, 1.0);
      raw.push(raw[0]);
    } else if (mode === 'bridge') {
      raw = charlesBridgePoints(0, 1.0);
      raw.push(raw[0]);
    } else {
      // Combined: Charles Bridge (left) + Royal Albert Hall (right) in one periodic loop
      const bridge = charlesBridgePoints(-3.65, 0.82);
      const rah = rahPoints(3.45, 0.92);
      const bridgeSplit = bridge.findIndex((pt, idx) => idx > 40 && pt[1] === 0 && pt[0] > -0.6);
      const bridgeTop = bridge.slice(0, bridgeSplit);
      const bridgeArches = bridge.slice(bridgeSplit);

      const rahSplit = rah.findIndex((pt, idx) => idx > 60 && pt[1] === 0 && pt[0] > 5.0);
      const rahTop = rahSplit > 0 ? rah.slice(0, rahSplit + 1) : rah;
      const rahBase = rahSplit > 0 ? rah.slice(rahSplit + 1) : [];

      raw = [
        ...bridgeTop,
        [bridgeTop[bridgeTop.length - 1][0], 0.0],
        [rahTop[0][0], 0.0],
        ...rahTop,
        ...rahBase,
        ...bridgeArches,
        bridgeTop[0],
      ];
    }
    return raw;
  }

  function resampleClosed(rawPts, N) {
    const cum = [0];
    for (let i = 1; i < rawPts.length; i++) {
      const dx = rawPts[i][0] - rawPts[i - 1][0];
      const dy = rawPts[i][1] - rawPts[i - 1][1];
      cum.push(cum[i - 1] + Math.hypot(dx, dy));
    }
    const total = cum[cum.length - 1] || 1;
    const out = [];
    let seg = 1;
    for (let k = 0; k < N; k++) {
      const target = (k / N) * total;
      while (seg < cum.length - 1 && cum[seg] < target) seg++;
      const l0 = cum[seg - 1];
      const l1 = cum[seg];
      const frac = l1 > l0 ? (target - l0) / (l1 - l0) : 0;
      const x = rawPts[seg - 1][0] + (rawPts[seg][0] - rawPts[seg - 1][0]) * frac;
      const y = rawPts[seg - 1][1] + (rawPts[seg][1] - rawPts[seg - 1][1]) * frac;
      out.push({ x, y: -y }); // flip y for canvas screen coordinates
    }

    // Center & compute bounds
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of out) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;
    return {
      samples: out.map((p) => ({ x: p.x - midX, y: p.y - midY })),
      spanX: maxX - minX || 1,
      spanY: maxY - minY || 1,
    };
  }

  function computeDFT(samples, maxHarmonics) {
    const N = samples.length;
    const coeffs = [];
    const half = Math.floor(N / 2);
    for (let k = -half; k <= half; k++) {
      let re = 0;
      let im = 0;
      for (let n = 0; n < N; n++) {
        const phi = (2 * Math.PI * k * n) / N;
        const c = Math.cos(phi);
        const s = Math.sin(phi);
        re += samples[n].x * c + samples[n].y * s;
        im += samples[n].y * c - samples[n].x * s;
      }
      re /= N;
      im /= N;
      coeffs.push({ freq: k, amp: Math.hypot(re, im), phase: Math.atan2(im, re) });
    }
    coeffs.sort((a, b) => b.amp - a.amp);
    return coeffs.slice(0, maxHarmonics);
  }

  // =========================================================================
  // 1. FOURIER LANDMARKS (Royal Albert Hall + Charles Bridge)
  // =========================================================================
  function initFourierLandmarks(canvas) {
    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;
    const stage = canvas.closest('.manim-stage');
    const modeButtons = stage ? stage.querySelectorAll('[data-fourier-mode]') : [];
    const replayBtn = stage ? stage.querySelector('[data-manim-replay]') : null;
    const pauseBtn = stage ? stage.querySelector('[data-manim-pause]') : null;

    const N = 640;
    const cache = {};
    function getModeData(mode) {
      if (!cache[mode]) {
        const res = resampleClosed(buildContour(mode), N);
        cache[mode] = {
          ...res,
          epicycles: computeDFT(res.samples, 220),
        };
      }
      return cache[mode];
    }

    let mode = 'both';
    let data = getModeData(mode);
    let width = 0;
    let height = 0;
    let dpr = 1;
    let paused = false;
    let progress = 0;
    let holdTimer = 0;
    let lastTs = 0;
    const DRAW_DURATION = 4.8;
    const HOLD_DURATION = 2.8;
    const trail = [];

    function resize() {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function reset() {
      progress = 0;
      holdTimer = 0;
      trail.length = 0;
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.getAttribute('data-fourier-mode');
        data = getModeData(mode);
        modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
        reset();
        paused = false;
        if (pauseBtn) pauseBtn.textContent = 'Pause';
      });
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        reset();
        paused = false;
        if (pauseBtn) pauseBtn.textContent = 'Pause';
      });
    }
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.textContent = paused ? 'Play' : 'Pause';
      });
    }

    function evalEpicycles(theta, scale, cx, cy, drawChain, p) {
      let x = cx;
      let y = cy;
      const eps = data.epicycles;
      for (let i = 0; i < eps.length; i++) {
        const c = eps[i];
        const r = c.amp * scale;
        const angle = c.freq * theta + c.phase;
        const nx = x + r * Math.cos(angle);
        const ny = y + r * Math.sin(angle);

        if (drawChain && r > 0.9 && i < 65) {
          ctx.strokeStyle = p.circle;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = p.vec;
          ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.stroke();
        }
        x = nx;
        y = ny;
      }
      return { x, y };
    }

    function frame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const p = getPalette();
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, width, height);

      drawAxes(ctx, width, height, p, 7, 2.5);

      const scale = Math.min((width * 0.88) / data.spanX, (height * 0.72) / data.spanY);
      const cx = width / 2;
      const cy = height / 2 + 10;

      if (!paused) {
        if (progress < 1) {
          const prevIdx = Math.floor(progress * N);
          progress = Math.min(1, progress + dt / DRAW_DURATION);
          const nextIdx = Math.floor(progress * N);
          for (let idx = prevIdx; idx < nextIdx && idx <= N; idx++) {
            const theta = (2 * Math.PI * idx) / N;
            const pt = evalEpicycles(theta, scale, cx, cy, false, p);
            trail.push(pt);
          }
        } else {
          holdTimer += dt;
          if (holdTimer >= HOLD_DURATION) reset();
        }
      }

      // Draw continuous golden Fourier silhouette
      if (trail.length > 1) {
        ctx.strokeStyle = p.ink;
        ctx.lineWidth = 1.95;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(trail[0].x, trail[0].y);
        for (let i = 1; i < trail.length; i++) {
          ctx.lineTo(trail[i].x, trail[i].y);
        }
        ctx.stroke();
      }

      if (progress < 1) {
        const theta = 2 * Math.PI * progress;
        const tip = evalEpicycles(theta, scale, cx, cy, true, p);
        ctx.fillStyle = p.gold;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener('resize', () => { resize(); reset(); });
    resize();
    requestAnimationFrame(frame);
  }

  // =========================================================================
  // 2. SYMBOLIC SURROGATE FITTING ANIMATION (Oxford Internship article)
  // =========================================================================
  function initSymbolicFit(canvas) {
    const ctx = canvas.getContext('2d');
    const wrap = canvas.parentElement;
    const stage = canvas.closest('.manim-stage');
    const eqEl = stage ? stage.querySelector('[data-manim-eq]') : null;
    const replayBtn = stage ? stage.querySelector('[data-manim-replay]') : null;
    const pauseBtn = stage ? stage.querySelector('[data-manim-pause]') : null;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let t = 0;
    let paused = false;
    let lastTs = 0;

    const sampleXs = [-3.8, -3.1, -2.4, -1.7, -1.0, -0.3, 0.4, 1.1, 1.8, 2.5, 3.2, 3.8];

    function targetFn(x) {
      return 1.45 * Math.sin(x) * Math.exp(-0.14 * x * x) + 0.22 * Math.cos(1.7 * x) * Math.exp(-0.08 * x * x);
    }
    function initialGuess(x) {
      return 0.55 * Math.sin(0.65 * x) + 0.18 * x;
    }

    function resize() {
      const rect = wrap.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (replayBtn) replayBtn.addEventListener('click', () => { t = 0; paused = false; if (pauseBtn) pauseBtn.textContent = 'Pause'; });
    if (pauseBtn) {
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.textContent = paused ? 'Play' : 'Pause';
      });
    }

    function frame(ts) {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!paused) t += dt;

      const p = getPalette();
      ctx.fillStyle = p.bg;
      ctx.fillRect(0, 0, width, height);

      const xRange = 4.4;
      const yRange = 2.2;
      const { cx, cy, sx, sy } = drawAxes(ctx, width, height, p, xRange, yRange);

      const reveal = easeOutCubic(t / 1.1);
      const cycle = (t % 9) / 9;
      let alpha = 0;
      if (cycle < 0.45) alpha = easeOutCubic(cycle / 0.45);
      else if (cycle < 0.8) alpha = 1;
      else alpha = 1 - easeOutCubic((cycle - 0.8) / 0.2);

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = p.muted;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      const steps = 180;
      for (let i = 0; i <= steps * reveal; i++) {
        const x = -xRange + (2 * xRange * i) / steps;
        const y = targetFn(x);
        const px = cx + x * sx;
        const py = cy - y * sy;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = p.blue;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let i = 0; i <= steps * reveal; i++) {
        const x = -xRange + (2 * xRange * i) / steps;
        const y = initialGuess(x) * (1 - alpha) + targetFn(x) * alpha;
        const px = cx + x * sx;
        const py = cy - y * sy;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      let mse = 0;
      sampleXs.forEach((x, idx) => {
        if (idx / sampleXs.length > reveal) return;
        const yt = targetFn(x);
        const ya = initialGuess(x) * (1 - alpha) + yt * alpha;
        mse += (yt - ya) * (yt - ya);

        const px = cx + x * sx;
        const pyt = cy - yt * sy;
        const pya = cy - ya * sy;

        ctx.strokeStyle = p.coral;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, pya);
        ctx.lineTo(px, pyt);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.fillStyle = p.gold;
        ctx.beginPath();
        ctx.arc(px, pyt, 3.1, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      if (eqEl) {
        const err = Math.sqrt(mse / sampleXs.length).toFixed(3);
        eqEl.textContent = `f̂(x) → f(x)   RMSE = ${err}`;
      }

      requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    resize();
    requestAnimationFrame(frame);
  }

  canvases.forEach((c) => {
    const kind = c.getAttribute('data-manim');
    if (kind === 'fourier-landmarks') initFourierLandmarks(c);
    else if (kind === 'symbolic-fit') initSymbolicFit(c);
  });
})();
