/* ============================================================================
   LUMINA — INTERACTIVE MIRRORS & LENSES STUDIO (CORE PHYSICS & UI ENGINE)
   ============================================================================ */
(() => {
  'use strict';

  /* --------------------------------------------------------------------------
     1. WEB AUDIO SYNTHESIZER (SOUND FX)
     -------------------------------------------------------------------------- */
  const SoundFX = {
    enabled: true,
    ctx: null,
    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },
    beep(freq = 520, dur = 0.09, type = 'sine', gainVal = 0.08) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + dur);
    },
    photon() {
      this.beep(660, 0.07, 'triangle', 0.07);
      setTimeout(() => this.beep(980, 0.11, 'sine', 0.06), 55);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => this.beep(f, 0.16, 'triangle', 0.08), i * 85);
      });
    },
    wrong() {
      this.beep(210, 0.18, 'sawtooth', 0.06);
    }
  };

  /* --------------------------------------------------------------------------
     2. XP, RANK, TOASTS & CONFETTI SYSTEM
     -------------------------------------------------------------------------- */
  const RANKS = [
    { name: 'Novice', min: 0 },
    { name: 'Ray Seeker', min: 80 },
    { name: 'Prism Smith', min: 180 },
    { name: 'Lens Crafter', min: 320 },
    { name: 'Photon Master', min: 500 }
  ];

  let totalXP = 0;

  function addXP(amount, reason = '') {
    totalXP += amount;
    document.getElementById('xpCounter').textContent = totalXP;
    let current = RANKS[0];
    let next = RANKS[RANKS.length - 1];
    for (let i = 0; i < RANKS.length; i++) {
      if (totalXP >= RANKS[i].min) {
        current = RANKS[i];
        next = RANKS[Math.min(i + 1, RANKS.length - 1)];
      }
    }
    document.getElementById('rankTitle').textContent = current.name;
    const pct = current === next
      ? 100
      : Math.min(100, Math.max(8, ((totalXP - current.min) / (next.min - current.min)) * 100));
    document.getElementById('rankBarFill').style.width = `${pct}%`;
    if (reason) showToast(`+${amount} XP • ${reason}`, '#00e5ff');
  }

  function showToast(msg, accent = '#00e5ff') {
    const stack = document.getElementById('toastStack');
    const card = document.createElement('div');
    card.className = 'toast-card glass-card px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-xl';
    card.style.borderColor = accent;
    card.innerHTML = `<span style="color:${accent}">✦</span><span>${msg}</span>`;
    stack.appendChild(card);
    setTimeout(() => {
      card.style.opacity = '0';
      card.style.transform = 'translateX(30px)';
      card.style.transition = 'all 0.3s ease';
      setTimeout(() => card.remove(), 320);
    }, 2800);
  }

  // Confetti particle engine
  const confettiCanvas = document.getElementById('confettiCanvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];

  function resizeOverlayCanvases() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    motesCanvas.width = window.innerWidth;
    motesCanvas.height = window.innerHeight;
  }

  function launchConfetti(count = 65) {
    const colors = ['#00e5ff', '#ff2e93', '#fbbf24', '#10b981', '#ffffff'];
    for (let i = 0; i < count; i++) {
      confettiPieces.push({
        x: window.innerWidth * (0.2 + Math.random() * 0.6),
        y: window.innerHeight * 0.28,
        vx: (Math.random() - 0.5) * 11,
        vy: -Math.random() * 10 - 3,
        size: 5 + Math.random() * 6,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.25,
        life: 1
      });
    }
  }

  // Ambient floating light motes
  const motesCanvas = document.getElementById('motesCanvas');
  const motesCtx = motesCanvas.getContext('2d');
  const motes = Array.from({ length: 42 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 1 + Math.random() * 2.2,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.15 - Math.random() * 0.35,
    hue: [188, 330, 45, 160][Math.floor(Math.random() * 4)],
    a: 0.2 + Math.random() * 0.45
  }));

  resizeOverlayCanvases();
  window.addEventListener('resize', resizeOverlayCanvases);

  function animateBackground() {
    motesCtx.clearRect(0, 0, motesCanvas.width, motesCanvas.height);
    for (const m of motes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -10) { m.y = motesCanvas.height + 10; m.x = Math.random() * motesCanvas.width; }
      if (m.x < -10) m.x = motesCanvas.width + 10;
      if (m.x > motesCanvas.width + 10) m.x = -10;
      motesCtx.beginPath();
      motesCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      motesCtx.fillStyle = `hsla(${m.hue}, 95%, 65%, ${m.a})`;
      motesCtx.fill();
    }

    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiPieces = confettiPieces.filter((p) => p.life > 0.02);
    for (const p of confettiPieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.rot += p.vr;
      p.life -= 0.012;
      confettiCtx.save();
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate(p.rot);
      confettiCtx.globalAlpha = Math.max(0, p.life);
      confettiCtx.fillStyle = p.color;
      confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      confettiCtx.restore();
    }
    requestAnimationFrame(animateBackground);
  }
  animateBackground();

  /* --------------------------------------------------------------------------
     3. THEME & SOUND CONTROLS
     -------------------------------------------------------------------------- */
  document.getElementById('soundToggle').addEventListener('click', () => {
    SoundFX.enabled = !SoundFX.enabled;
    document.getElementById('soundStatusText').textContent = SoundFX.enabled ? '🔊 Sound' : '🔇 Muted';
    if (SoundFX.enabled) SoundFX.beep(600, 0.07);
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    document.body.classList.toggle('museum-light');
    SoundFX.beep(480, 0.06);
  });

  /* --------------------------------------------------------------------------
     4. HERO INTERACTIVE OPTICAL CAVITY CANVAS
     -------------------------------------------------------------------------- */
  const heroCanvas = document.getElementById('heroArrayCanvas');
  const heroCtx = heroCanvas.getContext('2d');
  const heroState = {
    mode: 'biconvex',
    orbX: 120,
    orbY: 200,
    dragging: false,
    pulses: []
  };

  document.querySelectorAll('.hero-mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      heroState.mode = btn.dataset.heroMode;
      document.querySelectorAll('.hero-mode-btn').forEach((b) => {
        b.classList.remove('bg-[#00e5ff]', 'text-[#050814]', 'font-bold');
        b.classList.add('text-slate-300', 'font-semibold');
      });
      btn.classList.add('bg-[#00e5ff]', 'text-[#050814]', 'font-bold');
      btn.classList.remove('text-slate-300', 'font-semibold');
      SoundFX.beep(580, 0.07);
    });
  });

  document.getElementById('pulseWaveBtn').addEventListener('click', () => {
    heroState.pulses.push({ r: 10, alpha: 1 });
    SoundFX.photon();
  });

  function heroCanvasCoords(e) {
    const rect = heroCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * heroCanvas.width,
      y: ((clientY - rect.top) / rect.height) * heroCanvas.height
    };
  }

  heroCanvas.addEventListener('pointerdown', (e) => {
    const pt = heroCanvasCoords(e);
    if (Math.hypot(pt.x - heroState.orbX, pt.y - heroState.orbY) < 42) {
      heroState.dragging = true;
      heroCanvas.setPointerCapture(e.pointerId);
    } else {
      heroState.orbX = Math.max(40, Math.min(280, pt.x));
      heroState.orbY = Math.max(50, Math.min(350, pt.y));
    }
  });
  heroCanvas.addEventListener('pointermove', (e) => {
    if (!heroState.dragging) return;
    const pt = heroCanvasCoords(e);
    heroState.orbX = Math.max(40, Math.min(280, pt.x));
    heroState.orbY = Math.max(50, Math.min(350, pt.y));
  });
  heroCanvas.addEventListener('pointerup', () => { heroState.dragging = false; });

  function drawHero(time) {
    const W = heroCanvas.width, H = heroCanvas.height;
    heroCtx.clearRect(0, 0, W, H);

    // Subtle grid
    heroCtx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    heroCtx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { heroCtx.beginPath(); heroCtx.moveTo(x, 0); heroCtx.lineTo(x, H); heroCtx.stroke(); }
    for (let y = 0; y < H; y += 40) { heroCtx.beginPath(); heroCtx.moveTo(0, y); heroCtx.lineTo(W, y); heroCtx.stroke(); }

    // Principal axis
    heroCtx.setLineDash([6, 6]);
    heroCtx.strokeStyle = 'rgba(251, 191, 36, 0.35)';
    heroCtx.beginPath(); heroCtx.moveTo(0, H / 2); heroCtx.lineTo(W, H / 2); heroCtx.stroke();
    heroCtx.setLineDash([]);

    const lensX = 340;
    const focal = heroState.mode === 'diverging' ? -135 : 135;
    const numRays = 7;
    const rainbow = ['#ff2e93', '#fb923c', '#fbbf24', '#10b981', '#00e5ff', '#60a5fa', '#c084fc'];

    // Draw optical element(s)
    const drawLensGraphic = (cx, type) => {
      heroCtx.save();
      heroCtx.fillStyle = 'rgba(0, 229, 255, 0.14)';
      heroCtx.strokeStyle = '#00e5ff';
      heroCtx.lineWidth = 2.4;
      heroCtx.beginPath();
      if (type === 'diverging') {
        heroCtx.moveTo(cx - 18, 60);
        heroCtx.lineTo(cx + 18, 60);
        heroCtx.quadraticCurveTo(cx + 4, H / 2, cx + 18, H - 60);
        heroCtx.lineTo(cx - 18, H - 60);
        heroCtx.quadraticCurveTo(cx - 4, H / 2, cx - 18, 60);
      } else {
        heroCtx.moveTo(cx, 55);
        heroCtx.quadraticCurveTo(cx + 28, H / 2, cx, H - 55);
        heroCtx.quadraticCurveTo(cx - 28, H / 2, cx, 55);
      }
      heroCtx.fill();
      heroCtx.stroke();
      heroCtx.restore();
    };

    if (heroState.mode === 'twin_focus') {
      drawLensGraphic(300, 'biconvex');
      drawLensGraphic(470, 'biconvex');
    } else {
      drawLensGraphic(lensX, heroState.mode);
    }

    // Trace rays from draggable Light Orb
    for (let i = 0; i < numRays; i++) {
      const targetY = 85 + (i / (numRays - 1)) * (H - 170);
      const color = heroState.mode === 'diverging' ? rainbow[i] : (i % 2 === 0 ? '#00e5ff' : '#fbbf24');
      heroCtx.strokeStyle = color;
      heroCtx.lineWidth = 2;
      heroCtx.shadowColor = color;
      heroCtx.shadowBlur = 10;

      if (heroState.mode === 'twin_focus') {
        const l1 = 300, l2 = 470, f1 = 115, f2 = 115;
        const slopeIn = (targetY - heroState.orbY) / (l1 - heroState.orbX);
        const slopeMid = slopeIn - (targetY - H / 2) / f1;
        const yAtL2 = targetY + slopeMid * (l2 - l1);
        const slopeOut = slopeMid - (yAtL2 - H / 2) / f2;
        const yEnd = yAtL2 + slopeOut * (W - l2);

        heroCtx.beginPath();
        heroCtx.moveTo(heroState.orbX, heroState.orbY);
        heroCtx.lineTo(l1, targetY);
        heroCtx.lineTo(l2, yAtL2);
        heroCtx.lineTo(W, yEnd);
        heroCtx.stroke();
      } else {
        const slopeIn = (targetY - heroState.orbY) / (lensX - heroState.orbX);
        const dispOffset = heroState.mode === 'diverging' ? (i - 3) * 0.045 : 0;
        const slopeOut = slopeIn - (targetY - H / 2) / focal + dispOffset;
        const yEnd = targetY + slopeOut * (W - lensX);

        heroCtx.beginPath();
        heroCtx.moveTo(heroState.orbX, heroState.orbY);
        heroCtx.lineTo(lensX, targetY);
        heroCtx.lineTo(W, yEnd);
        heroCtx.stroke();

        // Animated photon bead
        const t = ((time * 0.00055 + i * 0.13) % 1);
        let px, py;
        if (t < 0.48) {
          const k = t / 0.48;
          px = heroState.orbX + (lensX - heroState.orbX) * k;
          py = heroState.orbY + (targetY - heroState.orbY) * k;
        } else {
          const k = (t - 0.48) / 0.52;
          px = lensX + (W - lensX) * k;
          py = targetY + (yEnd - targetY) * k;
        }
        heroCtx.fillStyle = '#ffffff';
        heroCtx.beginPath();
        heroCtx.arc(px, py, 2.6, 0, Math.PI * 2);
        heroCtx.fill();
      }
    }
    heroCtx.shadowBlur = 0;

    // Expanding pulse waves
    heroState.pulses = heroState.pulses.filter((p) => p.alpha > 0.02);
    for (const p of heroState.pulses) {
      p.r += 5.5;
      p.alpha *= 0.965;
      heroCtx.strokeStyle = `rgba(0, 229, 255, ${p.alpha})`;
      heroCtx.lineWidth = 2.5;
      heroCtx.beginPath();
      heroCtx.arc(heroState.orbX, heroState.orbY, p.r, 0, Math.PI * 2);
      heroCtx.stroke();
    }

    // Light Orb
    const orbGrad = heroCtx.createRadialGradient(heroState.orbX, heroState.orbY, 3, heroState.orbX, heroState.orbY, 24);
    orbGrad.addColorStop(0, '#ffffff');
    orbGrad.addColorStop(0.4, '#fbbf24');
    orbGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    heroCtx.fillStyle = orbGrad;
    heroCtx.beginPath();
    heroCtx.arc(heroState.orbX, heroState.orbY, 24, 0, Math.PI * 2);
    heroCtx.fill();

    requestAnimationFrame(drawHero);
  }
  requestAnimationFrame(drawHero);

  /* --------------------------------------------------------------------------
     5. SECTION 1: THE 3 GOLDEN RULES ANIMATED MINI-CANVASES
     -------------------------------------------------------------------------- */
  const RULE_COPY = {
    concave_mirror: {
      tag1: 'Pole (P) Bounce',
      texts: [
        'Travels <strong class="text-[#fbbf24]">parallel</strong> to the principal axis, then reflects straight through the real <strong class="text-[#00e5ff]">Focus (F)</strong>.',
        'Strikes the center <strong class="text-[#ff2e93]">Pole (P)</strong> and bounces off symmetrically at the exact same angle.',
        'Passes through the <strong class="text-[#00e5ff]">Focus (F)</strong> first, then reflects strictly <strong class="text-[#fbbf24]">parallel</strong> to the principal axis.'
      ]
    },
    convex_mirror: {
      tag1: 'Pole (P) Bounce',
      texts: [
        'Travels <strong class="text-[#fbbf24]">parallel</strong> to the axis, then diverges as if coming from the virtual <strong class="text-[#00e5ff]">Focus (F)</strong> behind the mirror.',
        'Strikes the center <strong class="text-[#ff2e93]">Pole (P)</strong> and reflects symmetrically at equal angles.',
        'Aims toward the virtual <strong class="text-[#00e5ff]">Focus (F)</strong> behind the mirror, then reflects strictly <strong class="text-[#fbbf24]">parallel</strong>.'
      ]
    },
    convex_lens: {
      tag1: 'Optical Center (O)',
      texts: [
        'Travels <strong class="text-[#fbbf24]">parallel</strong> to the axis, then refracts straight through the far-side <strong class="text-[#00e5ff]">Focus (F₂)</strong>.',
        'Passes right through the <strong class="text-[#ff2e93]">Optical Center (O)</strong> completely undeflected in a straight line.',
        'Passes through the near <strong class="text-[#00e5ff]">Focus (F₁)</strong> first, then emerges strictly <strong class="text-[#fbbf24]">parallel</strong> to the axis.'
      ]
    },
    concave_lens: {
      tag1: 'Optical Center (O)',
      texts: [
        'Travels <strong class="text-[#fbbf24]">parallel</strong> to the axis, then diverges outward as if tracing back to the near <strong class="text-[#00e5ff]">Focus (F₁)</strong>.',
        'Passes right through the <strong class="text-[#ff2e93]">Optical Center (O)</strong> completely undeflected in a straight line.',
        'Aims toward the far <strong class="text-[#00e5ff]">Focus (F₂)</strong>, then refracts out strictly <strong class="text-[#fbbf24]">parallel</strong> to the axis.'
      ]
    }
  };

  let activeRuleDevice = 'concave_mirror';
  const ruleAnimProgress = [1, 1, 1];
  const ruleFiredOnce = new Set();

  function updateRuleCopy() {
    const info = RULE_COPY[activeRuleDevice];
    document.getElementById('ruleTag1').textContent = info.tag1;
    info.texts.forEach((html, idx) => {
      document.getElementById(`ruleText${idx}`).innerHTML = html;
    });
  }

  document.querySelectorAll('[data-rule-device]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeRuleDevice = btn.dataset.ruleDevice;
      document.querySelectorAll('[data-rule-device]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateRuleCopy();
      ruleAnimProgress[0] = 0;
      ruleAnimProgress[1] = 0;
      ruleAnimProgress[2] = 0;
      SoundFX.beep(520, 0.06);
    });
  });

  document.querySelectorAll('[data-fire-rule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.fireRule);
      ruleAnimProgress[idx] = 0;
      SoundFX.photon();
      const key = `${activeRuleDevice}-${idx}`;
      if (!ruleFiredOnce.has(key)) {
        ruleFiredOnce.add(key);
        addXP(15, `Mastered Rule ${idx + 1} (${activeRuleDevice.replace('_', ' ')})`);
      }
    });
  });

  function drawMiniRule(idx) {
    const canvas = document.getElementById(`ruleCanvas${idx}`);
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const midY = H / 2;
    const cx = activeRuleDevice.includes('mirror') ? 185 : 140;
    const fDist = 56;
    const colors = ['#fbbf24', '#ff2e93', '#00e5ff'];
    const rayColor = colors[idx];

    ctx.clearRect(0, 0, W, H);
    // Axis
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(8, midY); ctx.lineTo(W - 8, midY); ctx.stroke();
    ctx.setLineDash([]);

    // Draw optical device
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    if (activeRuleDevice === 'concave_mirror') {
      ctx.moveTo(cx + 12, 22);
      ctx.quadraticCurveTo(cx - 12, midY, cx + 12, H - 22);
      ctx.stroke();
    } else if (activeRuleDevice === 'convex_mirror') {
      ctx.moveTo(cx - 12, 22);
      ctx.quadraticCurveTo(cx + 12, midY, cx - 12, H - 22);
      ctx.stroke();
    } else if (activeRuleDevice === 'convex_lens') {
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.strokeStyle = '#fbbf24';
      ctx.moveTo(cx, 20);
      ctx.quadraticCurveTo(cx + 18, midY, cx, H - 20);
      ctx.quadraticCurveTo(cx - 18, midY, cx, 20);
      ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.strokeStyle = '#10b981';
      ctx.moveTo(cx - 12, 20);
      ctx.lineTo(cx + 12, 20);
      ctx.quadraticCurveTo(cx + 3, midY, cx + 12, H - 20);
      ctx.lineTo(cx - 12, H - 20);
      ctx.quadraticCurveTo(cx - 3, midY, cx - 12, 20);
      ctx.fill(); ctx.stroke();
    }

    // Draw Focus Dot(s)
    const drawDot = (x, label) => {
      ctx.fillStyle = '#00e5ff';
      ctx.beginPath(); ctx.arc(x, midY, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(label, x - 5, midY + 15);
    };
    if (activeRuleDevice === 'concave_mirror') drawDot(cx - fDist, 'F');
    else if (activeRuleDevice === 'convex_mirror') drawDot(cx + fDist, 'F');
    else { drawDot(cx - fDist, 'F₁'); drawDot(cx + fDist, 'F₂'); }

    // Object arrow
    const objX = 42, objTop = 44;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(objX, midY); ctx.lineTo(objX, objTop); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(objX - 4, objTop + 6); ctx.lineTo(objX, objTop); ctx.lineTo(objX + 4, objTop + 6); ctx.stroke();

    // Compute ray polyline & optional virtual extension
    let p1 = { x: objX, y: objTop };
    let p2 = { x: cx, y: objTop };
    let p3 = { x: W - 10, y: objTop };
    let vStart = null, vEnd = null;

    if (activeRuleDevice === 'concave_mirror') {
      if (idx === 0) {
        p2 = { x: cx, y: objTop };
        const slope = (midY - objTop) / ((cx - fDist) - cx);
        p3 = { x: 18, y: objTop + slope * (18 - cx) };
      } else if (idx === 1) {
        p2 = { x: cx, y: midY };
        p3 = { x: objX, y: midY + (midY - objTop) };
      } else {
        const fx = cx - fDist;
        const slope = (midY - objTop) / (fx - objX);
        const hitY = objTop + slope * (cx - objX);
        p2 = { x: cx, y: hitY };
        p3 = { x: 18, y: hitY };
      }
    } else if (activeRuleDevice === 'convex_mirror') {
      if (idx === 0) {
        p2 = { x: cx, y: objTop };
        const fx = cx + fDist;
        const slope = (objTop - midY) / (cx - fx);
        p3 = { x: 24, y: objTop + slope * (24 - cx) };
        vStart = p2; vEnd = { x: fx, y: midY };
      } else if (idx === 1) {
        p2 = { x: cx, y: midY };
        p3 = { x: objX, y: midY + (midY - objTop) };
      } else {
        const fx = cx + fDist;
        const slope = (midY - objTop) / (fx - objX);
        const hitY = objTop + slope * (cx - objX);
        p2 = { x: cx, y: hitY };
        p3 = { x: 18, y: hitY };
        vStart = p2; vEnd = { x: fx, y: midY };
      }
    } else if (activeRuleDevice === 'convex_lens') {
      if (idx === 0) {
        p2 = { x: cx, y: objTop };
        const slope = (midY - objTop) / fDist;
        p3 = { x: W - 12, y: objTop + slope * (W - 12 - cx) };
      } else if (idx === 1) {
        p2 = { x: cx, y: midY };
        const slope = (midY - objTop) / (cx - objX);
        p3 = { x: W - 12, y: midY + slope * (W - 12 - cx) };
      } else {
        const fx = cx - fDist;
        const slope = (midY - objTop) / (fx - objX);
        const hitY = Math.min(H - 18, objTop + slope * (cx - objX));
        p2 = { x: cx, y: hitY };
        p3 = { x: W - 12, y: hitY };
      }
    } else {
      if (idx === 0) {
        p2 = { x: cx, y: objTop };
        const fx = cx - fDist;
        const slope = (objTop - midY) / (cx - fx);
        p3 = { x: W - 12, y: objTop + slope * (W - 12 - cx) };
        vStart = p2; vEnd = { x: fx, y: midY };
      } else if (idx === 1) {
        p2 = { x: cx, y: midY };
        const slope = (midY - objTop) / (cx - objX);
        p3 = { x: W - 12, y: midY + slope * (W - 12 - cx) };
      } else {
        const fx = cx + fDist;
        const slope = (midY - objTop) / (fx - objX);
        const hitY = objTop + slope * (cx - objX);
        p2 = { x: cx, y: hitY };
        p3 = { x: W - 12, y: hitY };
        vStart = p2; vEnd = { x: fx, y: midY };
      }
    }

    // Animate progress
    if (ruleAnimProgress[idx] < 1) {
      ruleAnimProgress[idx] = Math.min(1, ruleAnimProgress[idx] + 0.025);
    }
    const prog = ruleAnimProgress[idx];

    // Virtual dashed line
    if (vStart && vEnd && prog > 0.5) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(vStart.x, vStart.y); ctx.lineTo(vEnd.x, vEnd.y); ctx.stroke();
      ctx.restore();
    }

    // Draw animated ray
    ctx.strokeStyle = rayColor;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = rayColor;
    ctx.shadowBlur = 8;

    let headX, headY;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    if (prog <= 0.5) {
      const k = prog / 0.5;
      headX = p1.x + (p2.x - p1.x) * k;
      headY = p1.y + (p2.y - p1.y) * k;
      ctx.lineTo(headX, headY);
    } else {
      const k = (prog - 0.5) / 0.5;
      headX = p2.x + (p3.x - p2.x) * k;
      headY = p2.y + (p3.y - p2.y) * k;
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(headX, headY);
    }
    ctx.stroke();

    // Photon head
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(headX, headY, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function animateRules() {
    drawMiniRule(0);
    drawMiniRule(1);
    drawMiniRule(2);
    requestAnimationFrame(animateRules);
  }
  animateRules();

  /* --------------------------------------------------------------------------
     6. SECTION 2: THE BIG LIGHT LAB (INTERACTIVE OPTICAL BENCH)
     -------------------------------------------------------------------------- */
  const benchCanvas = document.getElementById('benchCanvas');
  const bCtx = benchCanvas.getContext('2d');

  const OBJECT_EMOJI = {
    candle: '🕯️',
    rocket: '🚀',
    duck: '🦆',
    pencil: '✏️',
    butterfly: '🦋',
    diamond: '💎'
  };

  const labState = {
    device: 'concave_mirror',
    objType: 'candle',
    uDist: 260,        // positive magnitude in cm (object placed at x = cx - uDist)
    fMag: 110,         // positive magnitude in cm
    objH: 84,          // object height in px/cm
    infinityMode: false,
    rainbow: false,
    wavefronts: false,
    showGrid: true,
    dragTarget: null,  // 'object' or 'focus'
    sparks: []
  };

  const sliderU = document.getElementById('sliderU');
  const sliderF = document.getElementById('sliderF');
  const sliderH = document.getElementById('sliderH');

  function setLabDevice(dev) {
    labState.device = dev;
    document.querySelectorAll('[data-lab-device]').forEach((b) => {
      b.classList.toggle('active', b.dataset.labDevice === dev);
    });
    SoundFX.beep(540, 0.06);
    updateTelemetry();
  }

  document.querySelectorAll('[data-lab-device]').forEach((btn) => {
    btn.addEventListener('click', () => setLabDevice(btn.dataset.labDevice));
  });

  document.querySelectorAll('.obj-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      labState.objType = btn.dataset.obj;
      document.querySelectorAll('.obj-pill').forEach((b) => {
        b.classList.remove('bg-[#fbbf24]/25', 'text-[#fbbf24]', 'border-[#fbbf24]/50', 'font-bold');
        b.classList.add('border-transparent', 'font-semibold');
      });
      btn.classList.add('bg-[#fbbf24]/25', 'text-[#fbbf24]', 'border-[#fbbf24]/50', 'font-bold');
      btn.classList.remove('border-transparent', 'font-semibold');
      SoundFX.beep(620, 0.05);
      updateTelemetry();
    });
  });

  document.getElementById('rainbowPill').addEventListener('click', (e) => {
    labState.rainbow = !labState.rainbow;
    e.currentTarget.textContent = `🌈 Rainbow Rays: ${labState.rainbow ? 'ON' : 'OFF'}`;
    e.currentTarget.classList.toggle('hud-pill-on', labState.rainbow);
    SoundFX.beep(700, 0.05);
  });

  document.getElementById('wavefrontsPill').addEventListener('click', (e) => {
    labState.wavefronts = !labState.wavefronts;
    e.currentTarget.textContent = `🌊 Wavefronts: ${labState.wavefronts ? 'ON' : 'OFF'}`;
    e.currentTarget.classList.toggle('hud-pill-on', labState.wavefronts);
    SoundFX.beep(660, 0.05);
  });

  document.getElementById('gridPill').addEventListener('click', (e) => {
    labState.showGrid = !labState.showGrid;
    e.currentTarget.textContent = `📐 Grid & Rays: ${labState.showGrid ? 'ON' : 'OFF'}`;
    e.currentTarget.classList.toggle('hud-pill-on', labState.showGrid);
    SoundFX.beep(500, 0.05);
  });

  document.getElementById('fullscreenBtn').addEventListener('click', () => {
    const wrap = document.getElementById('benchWrapper');
    if (!document.fullscreenElement) wrap.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  function applyPreset(preset) {
    labState.infinityMode = (preset === 'infinity');
    const f = labState.fMag;
    if (preset === 'beyond2f') labState.uDist = Math.min(420, Math.round(f * 2.45));
    else if (preset === 'at2f') labState.uDist = Math.min(420, Math.round(f * 2));
    else if (preset === 'between') labState.uDist = Math.round(f * 1.45);
    else if (preset === 'atf') labState.uDist = Math.round(f);
    else if (preset === 'insidef') labState.uDist = Math.max(35, Math.round(f * 0.58));

    sliderU.value = labState.uDist;
    document.querySelectorAll('.preset-pill').forEach((p) => {
      p.classList.toggle('active', p.dataset.preset === preset);
    });
    SoundFX.photon();
    updateTelemetry();
  }

  document.querySelectorAll('.preset-pill').forEach((btn) => {
    btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
  });

  sliderU.addEventListener('input', () => {
    labState.infinityMode = false;
    labState.uDist = Number(sliderU.value);
    document.querySelectorAll('.preset-pill').forEach((p) => p.classList.remove('active'));
    updateTelemetry();
  });
  sliderF.addEventListener('input', () => {
    labState.fMag = Number(sliderF.value);
    updateTelemetry();
  });
  sliderH.addEventListener('input', () => {
    labState.objH = Number(sliderH.value);
    updateTelemetry();
  });

  // Cartesian sign convention optics calculator
  function computeOptics() {
    const isMirror = labState.device.includes('mirror');
    const isConverging = (labState.device === 'concave_mirror' || labState.device === 'convex_lens');
    const u = -labState.uDist; // object always on left (negative x)
    let f;
    if (labState.device === 'concave_mirror') f = -labState.fMag;
    else if (labState.device === 'convex_mirror') f = +labState.fMag;
    else if (labState.device === 'convex_lens') f = +labState.fMag;
    else f = -labState.fMag; // concave_lens

    if (labState.infinityMode) {
      return {
        isMirror, isConverging, u: -Infinity, f, v: f, m: 0,
        atInfinity: false, fromInfinity: true,
        isReal: isConverging,
        nature: isConverging ? 'Real • Point Focus' : 'Virtual • Point Focus',
        sizeLabel: 'Point-Sized (Solar Focus)'
      };
    }

    let v, m;
    if (isMirror) {
      // 1/v = 1/f - 1/u
      const denom = (1 / f) - (1 / u);
      if (Math.abs(denom) < 1e-4) {
        return { isMirror, isConverging, u, f, v: Infinity, m: Infinity, atInfinity: true, fromInfinity: false, isReal: true, nature: 'Formed at Infinity', sizeLabel: 'Infinitely Enlarged' };
      }
      v = 1 / denom;
      m = -v / u;
    } else {
      // 1/v = 1/f + 1/u
      const denom = (1 / f) + (1 / u);
      if (Math.abs(denom) < 1e-4) {
        return { isMirror, isConverging, u, f, v: Infinity, m: Infinity, atInfinity: true, fromInfinity: false, isReal: true, nature: 'Formed at Infinity', sizeLabel: 'Infinitely Enlarged' };
      }
      v = 1 / denom;
      m = v / u;
    }

    const isReal = isMirror ? (v < 0) : (v > 0);
    const upright = m > 0;
    const absM = Math.abs(m);
    let sizeLabel = 'Same Size';
    if (absM > 1.07) sizeLabel = 'Magnified';
    else if (absM < 0.93) sizeLabel = 'Diminished';

    return {
      isMirror, isConverging, u, f, v, m,
      atInfinity: false, fromInfinity: false,
      isReal,
      nature: `${isReal ? 'Real' : 'Virtual'} & ${upright ? 'Upright' : 'Inverted'}`,
      sizeLabel
    };
  }

  function updateTelemetry() {
    const opt = computeOptics();
    document.getElementById('valU').textContent = labState.infinityMode ? '∞ (Sunbeams)' : `${opt.u} cm`;
    document.getElementById('valF').textContent = `${opt.f > 0 ? '+' : ''}${opt.f} cm`;
    document.getElementById('valH').textContent = `${labState.objH} cm`;
    document.getElementById('formulaEq').textContent = opt.isMirror ? '1/f = 1/v + 1/u' : '1/f = 1/v - 1/u';

    document.getElementById('readoutV').textContent = opt.atInfinity ? '∞' : `${opt.v.toFixed(1)} cm`;
    document.getElementById('readoutM').textContent = opt.atInfinity ? '∞' : (opt.fromInfinity ? '≈ 0×' : `${opt.m.toFixed(2)}×`);
    document.getElementById('readoutNature').textContent = opt.nature;
    document.getElementById('readoutSize').textContent = opt.sizeLabel;

    // Solar spark badge
    const solarActive = opt.fromInfinity && opt.isConverging;
    document.getElementById('solarBadge').classList.toggle('hidden', !solarActive);

    // Viewfinder update
    const vfBox = document.getElementById('viewfinderBox');
    const vfBadge = document.getElementById('vfBadge');
    const vfEmoji = document.getElementById('vfEmoji');
    const vfCap = document.getElementById('vfCaption');
    vfEmoji.textContent = solarActive ? '🔥' : OBJECT_EMOJI[labState.objType];

    if (opt.atInfinity) {
      vfBox.className = 'lg:col-span-3 rounded-2xl p-4 border border-white/15 flex flex-col items-center justify-between text-center vf-real-glow';
      vfBadge.textContent = 'BLURRED (∞)';
      vfEmoji.style.transform = 'scale(1.4)';
      vfEmoji.style.filter = 'blur(5px)';
      vfCap.textContent = 'Parallel rays never converge!';
    } else if (solarActive) {
      vfBox.className = 'lg:col-span-3 rounded-2xl p-4 border border-[#fbbf24] flex flex-col items-center justify-between text-center vf-real-glow';
      vfBadge.textContent = 'SOLAR HOTSPOT';
      vfEmoji.style.transform = 'scale(1.25)';
      vfEmoji.style.filter = 'drop-shadow(0 0 18px #fbbf24)';
      vfCap.textContent = 'Parallel sunbeams ignited the focus!';
    } else {
      const clampedScale = Math.max(0.35, Math.min(2.1, Math.abs(opt.m)));
      const flipY = opt.m < 0 ? -1 : 1;
      vfEmoji.style.transform = `scale(${clampedScale}, ${clampedScale * flipY})`;
      vfEmoji.style.filter = opt.isReal ? 'drop-shadow(0 0 10px rgba(251,191,36,0.5))' : 'drop-shadow(0 0 12px rgba(0,229,255,0.75)) opacity(0.82)';
      if (opt.isReal) {
        vfBox.className = 'lg:col-span-3 rounded-2xl p-4 border border-[#fbbf24]/50 flex flex-col items-center justify-between text-center vf-real-glow';
        vfBadge.className = 'px-2 py-0.5 rounded-full font-mono-code text-[10px] font-bold bg-[#fbbf24]/25 text-[#fbbf24]';
        vfBadge.textContent = 'REAL';
        vfCap.textContent = 'Caught inverted on a projection screen';
      } else {
        vfBox.className = 'lg:col-span-3 rounded-2xl p-4 border border-[#00e5ff]/50 flex flex-col items-center justify-between text-center vf-virtual-glow';
        vfBadge.className = 'px-2 py-0.5 rounded-full font-mono-code text-[10px] font-bold bg-[#00e5ff]/25 text-[#00e5ff]';
        vfBadge.textContent = 'VIRTUAL';
        vfCap.textContent = 'Upright hologram seen inside the glass';
      }
    }

    checkMissions(opt);
  }

  // Bench canvas pointer dragging (object & focal point)
  function benchCoords(e) {
    const rect = benchCanvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((cx - rect.left) / rect.width) * benchCanvas.width,
      y: ((cy - rect.top) / rect.height) * benchCanvas.height
    };
  }

  benchCanvas.addEventListener('pointerdown', (e) => {
    const pt = benchCoords(e);
    const centerX = benchCanvas.width / 2;
    const midY = benchCanvas.height / 2;
    const objX = centerX - labState.uDist;
    const fLeft = centerX - labState.fMag;
    const fRight = centerX + labState.fMag;

    if (!labState.infinityMode && Math.abs(pt.x - objX) < 38 && pt.y < midY + 25 && pt.y > midY - labState.objH - 45) {
      labState.dragTarget = 'object';
      benchCanvas.setPointerCapture(e.pointerId);
    } else if (Math.hypot(pt.x - fLeft, pt.y - midY) < 26 || Math.hypot(pt.x - fRight, pt.y - midY) < 26) {
      labState.dragTarget = 'focus';
      benchCanvas.setPointerCapture(e.pointerId);
    }
  });

  benchCanvas.addEventListener('pointermove', (e) => {
    if (!labState.dragTarget) return;
    const pt = benchCoords(e);
    const centerX = benchCanvas.width / 2;
    if (labState.dragTarget === 'object') {
      labState.infinityMode = false;
      labState.uDist = Math.max(35, Math.min(420, Math.round(centerX - pt.x)));
      sliderU.value = labState.uDist;
      document.querySelectorAll('.preset-pill').forEach((p) => p.classList.remove('active'));
      updateTelemetry();
    } else if (labState.dragTarget === 'focus') {
      labState.fMag = Math.max(60, Math.min(180, Math.round(Math.abs(pt.x - centerX))));
      sliderF.value = labState.fMag;
      updateTelemetry();
    }
  });

  benchCanvas.addEventListener('pointerup', () => { labState.dragTarget = null; });

  function drawBench(time) {
    const W = benchCanvas.width, H = benchCanvas.height;
    const cx = W / 2, cy = H / 2;
    const opt = computeOptics();

    bCtx.clearRect(0, 0, W, H);

    // Coordinate grid
    if (labState.showGrid) {
      bCtx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      bCtx.lineWidth = 1;
      for (let x = cx % 40; x < W; x += 40) { bCtx.beginPath(); bCtx.moveTo(x, 0); bCtx.lineTo(x, H); bCtx.stroke(); }
      for (let y = cy % 40; y < H; y += 40) { bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(W, y); bCtx.stroke(); }
    }

    // Principal Axis
    bCtx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    bCtx.lineWidth = 1.6;
    bCtx.setLineDash([8, 6]);
    bCtx.beginPath(); bCtx.moveTo(0, cy); bCtx.lineTo(W, cy); bCtx.stroke();
    bCtx.setLineDash([]);

    // Draw F and 2F markers
    const drawMarker = (x, label, color = '#fbbf24') => {
      if (x < 20 || x > W - 20) return;
      bCtx.fillStyle = color;
      bCtx.beginPath(); bCtx.arc(x, cy, 5.5, 0, Math.PI * 2); bCtx.fill();
      bCtx.font = 'bold 13px JetBrains Mono, monospace';
      bCtx.textAlign = 'center';
      bCtx.fillText(label, x, cy + 24);
    };
    drawMarker(cx - labState.fMag, opt.isMirror ? 'F' : 'F₁', '#00e5ff');
    drawMarker(cx - 2 * labState.fMag, opt.isMirror ? 'C (2F)' : '2F₁', '#94a3b8');
    drawMarker(cx + labState.fMag, opt.isMirror ? 'F′' : 'F₂', '#00e5ff');
    drawMarker(cx + 2 * labState.fMag, opt.isMirror ? 'C′' : '2F₂', '#94a3b8');

    // Draw Optical Device at center
    bCtx.save();
    const devH = 215;
    if (labState.device === 'concave_mirror') {
      bCtx.strokeStyle = '#00e5ff';
      bCtx.lineWidth = 5;
      bCtx.shadowColor = '#00e5ff';
      bCtx.shadowBlur = 14;
      bCtx.beginPath();
      bCtx.moveTo(cx - 18, cy - devH);
      bCtx.quadraticCurveTo(cx + 22, cy, cx - 18, cy + devH);
      bCtx.stroke();
      // Back hatching
      bCtx.shadowBlur = 0;
      bCtx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      bCtx.lineWidth = 1.5;
      for (let i = -devH + 14; i < devH; i += 20) {
        const t = (i + devH) / (2 * devH);
        const bx = (1 - t) * (1 - t) * (cx - 18) + 2 * (1 - t) * t * (cx + 22) + t * t * (cx - 18);
        bCtx.beginPath(); bCtx.moveTo(bx + 3, cy + i); bCtx.lineTo(bx + 15, cy + i - 8); bCtx.stroke();
      }
    } else if (labState.device === 'convex_mirror') {
      bCtx.strokeStyle = '#ff2e93';
      bCtx.lineWidth = 5;
      bCtx.shadowColor = '#ff2e93';
      bCtx.shadowBlur = 14;
      bCtx.beginPath();
      bCtx.moveTo(cx + 18, cy - devH);
      bCtx.quadraticCurveTo(cx - 22, cy, cx + 18, cy + devH);
      bCtx.stroke();
      bCtx.shadowBlur = 0;
      bCtx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
      bCtx.lineWidth = 1.5;
      for (let i = -devH + 14; i < devH; i += 20) {
        const t = (i + devH) / (2 * devH);
        const bx = (1 - t) * (1 - t) * (cx + 18) + 2 * (1 - t) * t * (cx - 22) + t * t * (cx + 18);
        bCtx.beginPath(); bCtx.moveTo(bx + 3, cy + i); bCtx.lineTo(bx + 15, cy + i - 8); bCtx.stroke();
      }
    } else if (labState.device === 'convex_lens') {
      bCtx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      bCtx.strokeStyle = '#fbbf24';
      bCtx.lineWidth = 3.5;
      bCtx.shadowColor = '#fbbf24';
      bCtx.shadowBlur = 14;
      bCtx.beginPath();
      bCtx.moveTo(cx, cy - devH);
      bCtx.quadraticCurveTo(cx + 38, cy, cx, cy + devH);
      bCtx.quadraticCurveTo(cx - 38, cy, cx, cy - devH);
      bCtx.fill(); bCtx.stroke();
    } else {
      bCtx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      bCtx.strokeStyle = '#10b981';
      bCtx.lineWidth = 3.5;
      bCtx.shadowColor = '#10b981';
      bCtx.shadowBlur = 14;
      bCtx.beginPath();
      bCtx.moveTo(cx - 24, cy - devH);
      bCtx.lineTo(cx + 24, cy - devH);
      bCtx.quadraticCurveTo(cx + 5, cy, cx + 24, cy + devH);
      bCtx.lineTo(cx - 24, cy + devH);
      bCtx.quadraticCurveTo(cx - 5, cy, cx - 24, cy - devH);
      bCtx.fill(); bCtx.stroke();
    }
    bCtx.restore();

    const rainbowCols = ['#ff2e93', '#fb923c', '#fbbf24', '#10b981', '#00e5ff', '#818cf8'];

    // Case A: Infinity Mode (Parallel Sunbeams + Solar Spark Mode!)
    if (labState.infinityMode) {
      const focusX = cx + opt.f;
      const ys = [-140, -90, -45, 45, 90, 140];
      ys.forEach((dy, idx) => {
        const y = cy + dy;
        const col = labState.rainbow ? rainbowCols[idx % rainbowCols.length] : '#fbbf24';
        bCtx.strokeStyle = col;
        bCtx.lineWidth = 2.6;
        bCtx.shadowColor = col;
        bCtx.shadowBlur = 10;

        // Incoming parallel ray
        bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(cx, y); bCtx.stroke();

        // Outgoing ray
        if (opt.isMirror) {
          if (opt.isConverging) {
            const slope = (cy - y) / (focusX - cx);
            bCtx.beginPath(); bCtx.moveTo(cx, y); bCtx.lineTo(0, y + slope * (0 - cx)); bCtx.stroke();
          } else {
            const slope = (y - cy) / (cx - focusX);
            bCtx.beginPath(); bCtx.moveTo(cx, y); bCtx.lineTo(0, y + slope * (0 - cx)); bCtx.stroke();
            bCtx.save(); bCtx.setLineDash([6, 6]); bCtx.strokeStyle = 'rgba(0,229,255,0.55)';
            bCtx.beginPath(); bCtx.moveTo(cx, y); bCtx.lineTo(focusX, cy); bCtx.stroke(); bCtx.restore();
          }
        } else {
          if (opt.isConverging) {
            const slope = (cy - y) / (focusX - cx);
            bCtx.beginPath(); bCtx.moveTo(cx, y); bCtx.lineTo(W, y + slope * (W - cx)); bCtx.stroke();
          } else {
            const slope = (y - cy) / (cx - focusX);
            bCtx.beginPath(); bCtx.moveTo(cx, y); bCtx.lineTo(W, y + slope * (W - cx)); bCtx.stroke();
            bCtx.save(); bCtx.setLineDash([6, 6]); bCtx.strokeStyle = 'rgba(0,229,255,0.55)';
            bCtx.beginPath(); bCtx.moveTo(cx, y); bCtx.lineTo(focusX, cy); bCtx.stroke(); bCtx.restore();
          }
        }
      });
      bCtx.shadowBlur = 0;

      // Solar Spark particles at Focus
      if (opt.isConverging) {
        for (let k = 0; k < 3; k++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.2 + Math.random() * 3.2;
          labState.sparks.push({ x: focusX, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1 });
        }
        const glow = bCtx.createRadialGradient(focusX, cy, 4, focusX, cy, 44);
        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.35, '#fbbf24');
        glow.addColorStop(1, 'rgba(251,191,36,0)');
        bCtx.fillStyle = glow;
        bCtx.beginPath(); bCtx.arc(focusX, cy, 44, 0, Math.PI * 2); bCtx.fill();
      }
      labState.sparks = labState.sparks.filter((s) => s.life > 0.05);
      for (const s of labState.sparks) {
        s.x += s.vx; s.y += s.vy; s.life -= 0.04;
        bCtx.fillStyle = `rgba(251, 191, 36, ${s.life})`;
        bCtx.beginPath(); bCtx.arc(s.x, s.y, 2.5, 0, Math.PI * 2); bCtx.fill();
      }
    } else {
      // Case B: Finite Object
      const objX = cx + opt.u;
      const objTopY = cy - labState.objH;
      const imgX = opt.atInfinity ? null : cx + opt.v;
      const imgTopY = opt.atInfinity ? null : cy - labState.objH * opt.m;

      // Optional wavefront arcs emanating from object tip
      if (labState.wavefronts) {
        bCtx.save();
        bCtx.strokeStyle = 'rgba(0, 229, 255, 0.22)';
        bCtx.lineWidth = 1.4;
        const offset = (time * 0.06) % 32;
        for (let r = offset; r < Math.abs(opt.u); r += 32) {
          bCtx.beginPath();
          bCtx.arc(objX, objTopY, r, -0.75, 0.75);
          bCtx.stroke();
        }
        bCtx.restore();
      }

      // Draw Principal Rays (Rule 1 Gold, Rule 2 Magenta, Rule 3 Cyan)
      if (labState.showGrid) {
        const rayColors = labState.rainbow
          ? ['#ff2e93', '#fbbf24', '#00e5ff']
          : ['#fbbf24', '#ff2e93', '#00e5ff'];

        const drawSeg = (x1, y1, x2, y2, color, dashed = false) => {
          bCtx.save();
          bCtx.strokeStyle = color;
          bCtx.lineWidth = dashed ? 1.8 : 2.5;
          if (dashed) bCtx.setLineDash([7, 6]);
          else { bCtx.shadowColor = color; bCtx.shadowBlur = 8; }
          bCtx.beginPath(); bCtx.moveTo(x1, y1); bCtx.lineTo(x2, y2); bCtx.stroke();
          bCtx.restore();
        };

        // Ray 1: Parallel to axis -> through F (or from F)
        drawSeg(objX, objTopY, cx, objTopY, rayColors[0]);
        const f1X = cx + opt.f;
        const slope1 = (cy - objTopY) / (f1X - cx);
        if (opt.isMirror) {
          drawSeg(cx, objTopY, 0, objTopY + slope1 * (0 - cx), rayColors[0]);
          if (!opt.isReal && imgX !== null) drawSeg(cx, objTopY, imgX, imgTopY, rayColors[0], true);
        } else {
          drawSeg(cx, objTopY, W, objTopY + slope1 * (W - cx), rayColors[0]);
          if (!opt.isReal && imgX !== null) drawSeg(cx, objTopY, imgX, imgTopY, rayColors[0], true);
        }

        // Ray 2: Center shortcut (Pole P or Optical Center O)
        drawSeg(objX, objTopY, cx, cy, rayColors[1]);
        const slope2 = (cy - objTopY) / (cx - objX);
        if (opt.isMirror) {
          // Reflects symmetrically
          drawSeg(cx, cy, 0, cy - slope2 * (0 - cx), rayColors[1]);
          if (!opt.isReal && imgX !== null) drawSeg(cx, cy, imgX, imgTopY, rayColors[1], true);
        } else {
          drawSeg(cx, cy, W, cy + slope2 * (W - cx), rayColors[1]);
          if (!opt.isReal && imgX !== null) drawSeg(cx, cy, imgX, imgTopY, rayColors[1], true);
        }

        // Ray 3: Through near focus -> emerges parallel
        const focusTargetX = opt.isMirror ? (cx + opt.f) : (cx - opt.f);
        if (Math.abs(focusTargetX - objX) > 10) {
          const slope3 = (cy - objTopY) / (focusTargetX - objX);
          const hitY = objTopY + slope3 * (cx - objX);
          if (Math.abs(hitY - cy) < devH + 40) {
            drawSeg(objX, objTopY, cx, hitY, rayColors[2]);
            if (opt.isMirror) {
              drawSeg(cx, hitY, 0, hitY, rayColors[2]);
              if (!opt.isReal && imgX !== null) drawSeg(cx, hitY, imgX, hitY, rayColors[2], true);
            } else {
              drawSeg(cx, hitY, W, hitY, rayColors[2]);
              if (!opt.isReal && imgX !== null) drawSeg(cx, hitY, imgX, hitY, rayColors[2], true);
            }
          }
        }
      }

      // Draw Object Pillar + Emoji
      bCtx.save();
      bCtx.strokeStyle = '#fbbf24';
      bCtx.lineWidth = 4;
      bCtx.beginPath(); bCtx.moveTo(objX, cy); bCtx.lineTo(objX, objTopY); bCtx.stroke();
      bCtx.fillStyle = '#fbbf24';
      bCtx.beginPath(); bCtx.arc(objX, objTopY, 5, 0, Math.PI * 2); bCtx.fill();
      bCtx.font = `${Math.max(24, Math.min(54, labState.objH * 0.58))}px sans-serif`;
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'bottom';
      bCtx.fillText(OBJECT_EMOJI[labState.objType], objX, objTopY - 4);
      bCtx.font = 'bold 12px JetBrains Mono, monospace';
      bCtx.fillStyle = '#fbbf24';
      bCtx.fillText('OBJECT', objX, cy + 20);
      bCtx.restore();

      // Draw Formed Image
      if (!opt.atInfinity && imgX > -200 && imgX < W + 200) {
        const clampedTopY = Math.max(24, Math.min(H - 24, imgTopY));
        const imgColor = opt.isReal ? '#10b981' : '#00e5ff';
        bCtx.save();
        bCtx.globalAlpha = opt.isReal ? 0.95 : 0.72;
        if (!opt.isReal) bCtx.setLineDash([6, 5]);
        bCtx.strokeStyle = imgColor;
        bCtx.lineWidth = 4;
        bCtx.beginPath(); bCtx.moveTo(imgX, cy); bCtx.lineTo(imgX, clampedTopY); bCtx.stroke();
        bCtx.setLineDash([]);

        // Scaled & flipped emoji preview
        const emojiSize = Math.max(18, Math.min(82, labState.objH * Math.abs(opt.m) * 0.58));
        bCtx.save();
        bCtx.translate(imgX, clampedTopY);
        if (opt.m < 0) bCtx.scale(1, -1);
        bCtx.font = `${emojiSize}px sans-serif`;
        bCtx.textAlign = 'center';
        bCtx.textBaseline = 'bottom';
        bCtx.fillText(OBJECT_EMOJI[labState.objType], 0, -4);
        bCtx.restore();

        bCtx.font = 'bold 12px JetBrains Mono, monospace';
        bCtx.fillStyle = imgColor;
        bCtx.textAlign = 'center';
        bCtx.fillText(opt.isReal ? 'REAL IMAGE' : 'VIRTUAL IMAGE', imgX, cy + (opt.m < 0 ? -12 : 20));
        bCtx.restore();
      }
    }

    requestAnimationFrame(drawBench);
  }
  updateTelemetry();
  requestAnimationFrame(drawBench);

  /* --------------------------------------------------------------------------
     7. SECTION 3: INTERACTIVE LASER CRYSTAL PUZZLE
     -------------------------------------------------------------------------- */
  const puzzleCanvas = document.getElementById('puzzleCanvas');
  const pCtx = puzzleCanvas.getContext('2d');
  const angleSlider = document.getElementById('puzzleAngleSlider');
  const angleVal = document.getElementById('puzzleAngleVal');
  const winBanner = document.getElementById('puzzleWinBanner');

  const PUZZLE_LEVELS = [
    {
      emitter: { x: 80, y: 240, angle: 0 },
      target: { x: 480, y: 80, r: 24 },
      walls: [{ x1: 300, y1: 160, x2: 300, y2: 340 }],
      mirrors: [{ x: 480, y: 240, len: 110, angle: 20 }]
    },
    {
      emitter: { x: 80, y: 380, angle: 0 },
      target: { x: 840, y: 110, r: 24 },
      walls: [{ x1: 480, y1: 180, x2: 480, y2: 460 }],
      mirrors: [
        { x: 320, y: 380, len: 110, angle: 12 },
        { x: 320, y: 110, len: 110, angle: -20 }
      ]
    },
    {
      emitter: { x: 90, y: 100, angle: 0 },
      target: { x: 110, y: 380, r: 24 },
      walls: [{ x1: 20, y1: 240, x2: 560, y2: 240 }],
      mirrors: [
        { x: 760, y: 100, len: 110, angle: 15 },
        { x: 760, y: 380, len: 110, angle: -25 }
      ]
    },
    {
      emitter: { x: 80, y: 240, angle: 0 },
      target: { x: 860, y: 240, r: 24 },
      walls: [
        { x1: 480, y1: 150, x2: 480, y2: 330 },
        { x1: 680, y1: 40, x2: 680, y2: 200 }
      ],
      mirrors: [
        { x: 280, y: 240, len: 105, angle: 15 },
        { x: 280, y: 90, len: 105, angle: -18 },
        { x: 860, y: 90, len: 105, angle: 10 }
      ]
    }
  ];

  let curPuzzleIdx = 0;
  let puzzleMirrors = [];
  let selectedMirror = 0;
  let clearedLevels = new Set();
  let puzzleWon = false;

  function loadPuzzle(idx) {
    curPuzzleIdx = idx;
    puzzleWon = false;
    winBanner.classList.add('hidden');
    puzzleMirrors = PUZZLE_LEVELS[idx].mirrors.map((m) => ({ ...m }));
    selectedMirror = 0;
    syncMirrorSlider();
    document.querySelectorAll('[data-puzzle-lvl]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.puzzleLvl) === idx);
    });
    drawPuzzle();
  }

  function syncMirrorSlider() {
    const m = puzzleMirrors[selectedMirror];
    if (!m) return;
    angleSlider.value = m.angle;
    angleVal.textContent = `${m.angle}°`;
  }

  document.querySelectorAll('[data-puzzle-lvl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.beep(520, 0.06);
      loadPuzzle(Number(btn.dataset.puzzleLvl));
    });
  });

  document.getElementById('puzzleResetBtn').addEventListener('click', () => {
    SoundFX.beep(420, 0.06);
    loadPuzzle(curPuzzleIdx);
  });

  document.getElementById('nextPuzzleBtn').addEventListener('click', () => {
    loadPuzzle((curPuzzleIdx + 1) % PUZZLE_LEVELS.length);
  });

  angleSlider.addEventListener('input', () => {
    puzzleMirrors[selectedMirror].angle = Number(angleSlider.value);
    angleVal.textContent = `${angleSlider.value}°`;
    drawPuzzle();
  });

  document.getElementById('rotLeftBtn').addEventListener('click', () => {
    puzzleMirrors[selectedMirror].angle = Math.max(-180, puzzleMirrors[selectedMirror].angle - 5);
    syncMirrorSlider();
    drawPuzzle();
  });
  document.getElementById('rotRightBtn').addEventListener('click', () => {
    puzzleMirrors[selectedMirror].angle = Math.min(180, puzzleMirrors[selectedMirror].angle + 5);
    syncMirrorSlider();
    drawPuzzle();
  });

  let draggingPuzzleMirror = false;
  function puzzleCoords(e) {
    const r = puzzleCanvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * puzzleCanvas.width,
      y: ((e.clientY - r.top) / r.height) * puzzleCanvas.height
    };
  }

  puzzleCanvas.addEventListener('pointerdown', (e) => {
    const pt = puzzleCoords(e);
    let best = -1, bestD = 70;
    puzzleMirrors.forEach((m, i) => {
      const d = Math.hypot(pt.x - m.x, pt.y - m.y);
      if (d < bestD) { bestD = d; best = i; }
    });
    if (best !== -1) {
      selectedMirror = best;
      draggingPuzzleMirror = true;
      puzzleCanvas.setPointerCapture(e.pointerId);
      syncMirrorSlider();
      drawPuzzle();
    }
  });

  puzzleCanvas.addEventListener('pointermove', (e) => {
    if (!draggingPuzzleMirror) return;
    const pt = puzzleCoords(e);
    const m = puzzleMirrors[selectedMirror];
    const deg = Math.round((Math.atan2(pt.y - m.y, pt.x - m.x) * 180) / Math.PI);
    m.angle = deg;
    syncMirrorSlider();
    drawPuzzle();
  });

  puzzleCanvas.addEventListener('pointerup', () => { draggingPuzzleMirror = false; });

  function raySegmentIntersect(ox, oy, dx, dy, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const denom = dx * vy - dy * vx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((x1 - ox) * vy - (y1 - oy) * vx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 1.5 && u >= 0 && u <= 1) {
      return { t, x: ox + t * dx, y: oy + t * dy };
    }
    return null;
  }

  function rayCircleIntersect(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx, fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / 2;
    if (t > 1.5) return { t, x: ox + t * dx, y: oy + t * dy };
    return null;
  }

  function drawPuzzle() {
    const W = puzzleCanvas.width, H = puzzleCanvas.height;
    const lvl = PUZZLE_LEVELS[curPuzzleIdx];
    pCtx.clearRect(0, 0, W, H);

    // Grid
    pCtx.strokeStyle = 'rgba(255, 46, 147, 0.08)';
    pCtx.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { pCtx.beginPath(); pCtx.moveTo(x, 0); pCtx.lineTo(x, H); pCtx.stroke(); }
    for (let y = 0; y < H; y += 40) { pCtx.beginPath(); pCtx.moveTo(0, y); pCtx.lineTo(W, y); pCtx.stroke(); }

    // Walls
    pCtx.strokeStyle = '#64748b';
    pCtx.lineWidth = 10;
    pCtx.lineCap = 'round';
    for (const w of lvl.walls) {
      pCtx.beginPath(); pCtx.moveTo(w.x1, w.y1); pCtx.lineTo(w.x2, w.y2); pCtx.stroke();
    }

    // Trace laser ray up to 8 bounces
    let ox = lvl.emitter.x, oy = lvl.emitter.y;
    let dx = Math.cos(lvl.emitter.angle), dy = Math.sin(lvl.emitter.angle);
    const points = [{ x: ox, y: oy }];
    let hitTarget = false;

    for (let bounce = 0; bounce < 8; bounce++) {
      let closest = { t: 1600, type: 'bound', x: ox + dx * 1600, y: oy + dy * 1600 };

      // Check walls
      for (const w of lvl.walls) {
        const hit = raySegmentIntersect(ox, oy, dx, dy, w.x1, w.y1, w.x2, w.y2);
        if (hit && hit.t < closest.t) closest = { ...hit, type: 'wall' };
      }

      // Check target crystal
      const tHit = rayCircleIntersect(ox, oy, dx, dy, lvl.target.x, lvl.target.y, lvl.target.r);
      if (tHit && tHit.t < closest.t) closest = { ...tHit, type: 'target' };

      // Check mirrors
      puzzleMirrors.forEach((m) => {
        const rad = (m.angle * Math.PI) / 180;
        const hx = Math.cos(rad) * (m.len / 2);
        const hy = Math.sin(rad) * (m.len / 2);
        const hit = raySegmentIntersect(ox, oy, dx, dy, m.x - hx, m.y - hy, m.x + hx, m.y + hy);
        if (hit && hit.t < closest.t) closest = { ...hit, type: 'mirror', rad };
      });

      points.push({ x: closest.x, y: closest.y });
      if (closest.type === 'target') {
        hitTarget = true;
        break;
      } else if (closest.type === 'mirror') {
        const nx = -Math.sin(closest.rad), ny = Math.cos(closest.rad);
        const dot = dx * nx + dy * ny;
        dx = dx - 2 * dot * nx;
        dy = dy - 2 * dot * ny;
        ox = closest.x; oy = closest.y;
      } else {
        break;
      }
    }

    // Render Laser Beam
    pCtx.save();
    pCtx.strokeStyle = hitTarget ? '#10b981' : '#ff2e93';
    pCtx.lineWidth = 4;
    pCtx.shadowColor = hitTarget ? '#10b981' : '#ff2e93';
    pCtx.shadowBlur = 16;
    pCtx.beginPath();
    points.forEach((pt, idx) => idx === 0 ? pCtx.moveTo(pt.x, pt.y) : pCtx.lineTo(pt.x, pt.y));
    pCtx.stroke();
    pCtx.restore();

    // Render Mirrors
    puzzleMirrors.forEach((m, idx) => {
      const rad = (m.angle * Math.PI) / 180;
      const hx = Math.cos(rad) * (m.len / 2);
      const hy = Math.sin(rad) * (m.len / 2);
      const isSel = idx === selectedMirror;
      pCtx.save();
      pCtx.strokeStyle = isSel ? '#fbbf24' : '#00e5ff';
      pCtx.lineWidth = isSel ? 7 : 5;
      pCtx.shadowColor = isSel ? '#fbbf24' : '#00e5ff';
      pCtx.shadowBlur = isSel ? 16 : 8;
      pCtx.beginPath(); pCtx.moveTo(m.x - hx, m.y - hy); pCtx.lineTo(m.x + hx, m.y + hy); pCtx.stroke();
      pCtx.fillStyle = '#ffffff';
      pCtx.beginPath(); pCtx.arc(m.x, m.y, 5, 0, Math.PI * 2); pCtx.fill();
      pCtx.restore();
    });

    // Emitter
    pCtx.fillStyle = '#ff2e93';
    pCtx.beginPath(); pCtx.arc(lvl.emitter.x, lvl.emitter.y, 14, 0, Math.PI * 2); pCtx.fill();
    pCtx.fillStyle = '#ffffff';
    pCtx.font = 'bold 11px JetBrains Mono, monospace';
    pCtx.textAlign = 'center';
    pCtx.fillText('LASER', lvl.emitter.x, lvl.emitter.y + 28);

    // Target Crystal
    pCtx.save();
    pCtx.fillStyle = hitTarget ? '#10b981' : 'rgba(16, 185, 129, 0.35)';
    pCtx.strokeStyle = '#10b981';
    pCtx.lineWidth = 3;
    pCtx.shadowColor = '#10b981';
    pCtx.shadowBlur = hitTarget ? 26 : 10;
    pCtx.beginPath(); pCtx.arc(lvl.target.x, lvl.target.y, lvl.target.r, 0, Math.PI * 2); pCtx.fill(); pCtx.stroke();
    pCtx.font = '22px sans-serif';
    pCtx.textBaseline = 'middle';
    pCtx.fillText('💎', lvl.target.x, lvl.target.y + 1);
    pCtx.restore();

    if (hitTarget && !puzzleWon) {
      puzzleWon = true;
      winBanner.classList.remove('hidden');
      SoundFX.win();
      launchConfetti(55);
      if (!clearedLevels.has(curPuzzleIdx)) {
        clearedLevels.add(curPuzzleIdx);
        document.querySelector(`[data-puzzle-lvl="${curPuzzleIdx}"]`)?.classList.add('cleared');
        addXP(50, `Cleared Laser Puzzle Level ${curPuzzleIdx + 1}`);
      }
    }
  }
  loadPuzzle(0);

  /* --------------------------------------------------------------------------
     8. SECTION 4: AUTO-VERIFIED LAB MISSIONS
     -------------------------------------------------------------------------- */
  const MISSIONS = [
    {
      id: 'solar',
      title: 'Solar Spark Igniter 🔥',
      desc: 'Switch to Very Far (∞) on a Concave Mirror or Convex Lens to ignite the focus.',
      xp: 40,
      check: (opt) => opt.fromInfinity && opt.isConverging
    },
    {
      id: 'magnifier',
      title: 'Magnifying Glass Effect 🔍',
      desc: 'Use a Convex Lens with the object inside F to create a Virtual, Upright, Magnified image.',
      xp: 40,
      check: (opt) => labState.device === 'convex_lens' && !opt.isReal && opt.m > 1.25
    },
    {
      id: 'twin2f',
      title: 'Exact Twin at 2F ⚖️',
      desc: 'Place the object at 2F on a Converging device so magnification is ~ -1.00×.',
      xp: 45,
      check: (opt) => opt.isConverging && opt.isReal && Math.abs(opt.m + 1) < 0.08
    },
    {
      id: 'projector',
      title: 'Cinema Projector Mode 🎬',
      desc: 'Use a Convex Lens between F and 2F to project a Real, Inverted, Magnified image (|m| > 1.5).',
      xp: 45,
      check: (opt) => labState.device === 'convex_lens' && opt.isReal && Math.abs(opt.m) > 1.5 && !opt.atInfinity
    },
    {
      id: 'rearview',
      title: 'Wide-Angle Rearview 🚗',
      desc: 'Switch to a Convex Mirror to observe an always Virtual, Upright, Diminished image.',
      xp: 35,
      check: (opt) => labState.device === 'convex_mirror' && !opt.isReal && opt.m > 0 && opt.m < 0.85
    },
    {
      id: 'myopia',
      title: 'Nearsighted Lens Lab 👓',
      desc: 'Experiment with a Concave Lens to see diverging rays form a tiny Virtual image.',
      xp: 35,
      check: (opt) => labState.device === 'concave_lens' && !opt.isReal && opt.m > 0 && opt.m < 0.8
    }
  ];

  const completedMissions = new Set();

  function renderMissions() {
    const grid = document.getElementById('missionsGrid');
    grid.innerHTML = MISSIONS.map((m) => {
      const done = completedMissions.has(m.id);
      return `
        <article class="mission-card ${done ? 'completed' : ''} glass-card rounded-2xl p-5 flex flex-col justify-between space-y-3">
          <div class="space-y-1.5">
            <div class="flex items-center justify-between">
              <span class="font-mono-code text-[11px] font-bold ${done ? 'text-[#10b981]' : 'text-[#fbbf24]'}">
                ${done ? '✓ COMPLETED' : `+${m.xp} XP`}
              </span>
            </div>
            <h3 class="text-lg font-extrabold">${m.title}</h3>
            <p class="text-xs sm:text-sm text-muted leading-relaxed">${m.desc}</p>
          </div>
          <a href="#big-lab" class="inline-block text-xs font-bold text-[#00e5ff] hover:underline">
            ${done ? 'Revisit in Big Light Lab →' : 'Try in Big Light Lab ↑'}
          </a>
        </article>
      `;
    }).join('');
    document.getElementById('missionCount').textContent = completedMissions.size;
  }

  function checkMissions(opt) {
    let newlyDone = false;
    for (const m of MISSIONS) {
      if (!completedMissions.has(m.id) && m.check(opt)) {
        completedMissions.add(m.id);
        newlyDone = true;
        addXP(m.xp, `Mission: ${m.title}`);
        SoundFX.win();
        launchConfetti(40);
      }
    }
    if (newlyDone) renderMissions();
  }
  renderMissions();

  /* --------------------------------------------------------------------------
     9. SECTION 5: REAL-WORLD WONDERS (WITH 1-CLICK LAB PRESETS)
     -------------------------------------------------------------------------- */
  const WONDERS = [
    {
      icon: '🔭', title: 'Solar Cooker & Telescope', device: 'concave_mirror', preset: 'infinity',
      tag: 'Concave Mirror • ∞',
      desc: 'Captures parallel rays from distant stars or the Sun and focuses all energy cleanly into a single glowing focal point.'
    },
    {
      icon: '🚗', title: 'Car Side-View Mirror', device: 'convex_mirror', preset: 'beyond2f',
      tag: 'Convex Mirror • Wide Field',
      desc: 'Always produces an upright, smaller virtual image so drivers can see a much wider stretch of traffic behind them.'
    },
    {
      icon: '🔍', title: 'Jeweler Magnifying Glass', device: 'convex_lens', preset: 'insidef',
      tag: 'Convex Lens • Inside F',
      desc: 'Holding a thick-middle convex lens close to an object bends diverging rays into a huge, crystal-clear upright virtual image.'
    },
    {
      icon: '📽️', title: 'Cinema Movie Projector', device: 'convex_lens', preset: 'between',
      tag: 'Convex Lens • Between F & 2F',
      desc: 'Places illuminated film just outside the focus to throw a giant, crisp real image across the entire movie theater screen.'
    },
    {
      icon: '👓', title: 'Nearsightedness Glasses', device: 'concave_lens', preset: 'beyond2f',
      tag: 'Concave Lens • Diverging',
      desc: 'Gently spreads incoming light rays outward before they enter the eye so distant scenery focuses right onto the retina.'
    },
    {
      icon: '🪥', title: 'Dentist & Makeup Mirror', device: 'concave_mirror', preset: 'insidef',
      tag: 'Concave Mirror • Inside F',
      desc: 'When held very close (inside F), a concave mirror turns into an ultra-clear magnifying mirror showing every fine detail.'
    }
  ];

  const wondersGrid = document.getElementById('wondersGrid');
  wondersGrid.innerHTML = WONDERS.map((w, i) => `
    <article class="glass-card rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:-translate-y-1 transition">
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-3xl">${w.icon}</span>
          <span class="px-2.5 py-1 rounded-full font-mono-code text-[10px] font-bold bg-[#00e5ff]/15 text-[#00e5ff] border border-[#00e5ff]/30">${w.tag}</span>
        </div>
        <h3 class="text-lg font-extrabold">${w.title}</h3>
        <p class="text-xs sm:text-sm text-muted leading-relaxed">${w.desc}</p>
      </div>
      <button type="button" data-wonder-idx="${i}"
        class="w-full py-2.5 rounded-xl font-extrabold text-xs bg-[#00e5ff]/15 hover:bg-[#00e5ff]/25 text-[#00e5ff] border border-[#00e5ff]/40 transition">
        ⚡ Simulate in Lab
      </button>
    </article>
  `).join('');

  wondersGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wonder-idx]');
    if (!btn) return;
    const w = WONDERS[Number(btn.dataset.wonderIdx)];
    setLabDevice(w.device);
    applyPreset(w.preset);
    document.getElementById('big-lab').scrollIntoView({ behavior: 'smooth' });
    showToast(`Loaded "${w.title}" into Big Light Lab!`, '#fbbf24');
  });

  /* --------------------------------------------------------------------------
     10. SECTION 6: PRACTICE QUIZ CHALLENGE
     -------------------------------------------------------------------------- */
  const QUIZ = [
    {
      q: 'Which optical device ALWAYS forms a virtual, upright, and diminished image regardless of object position?',
      opts: ['Concave Mirror', 'Convex Mirror', 'Convex Lens', 'Plane Mirror'],
      ans: 1,
      exp: 'A Convex Mirror (and a Concave Lens) always diverges light, producing an upright, smaller virtual image — perfect for car side mirrors!'
    },
    {
      q: 'According to Golden Rule 1, a ray traveling parallel to the principal axis of a Convex Lens refracts through:',
      opts: ['The Optical Center (O)', 'The far-side Focus (F₂)', 'Twice the focal length (2F₂)', 'Straight back to the object'],
      ans: 1,
      exp: 'Parallel rays entering a converging Convex Lens always bend to pass directly through the focal point F₂.'
    },
    {
      q: 'Where should you place an object in front of a Concave Mirror to get a Real, Inverted image of the EXACT SAME SIZE?',
      opts: ['Inside the Focus (F)', 'At the Focus (F)', 'At the Center of Curvature (2F)', 'At Infinity (∞)'],
      ans: 2,
      exp: 'Placing an object at 2F (C) yields v = -2F and magnification m = -1.0× (same size, real, and inverted).'
    },
    {
      q: 'Why can a Real Image be projected onto a cinema screen, while a Virtual Image cannot?',
      opts: [
        'Real images are formed by physical light rays actually intersecting',
        'Virtual images only work in complete darkness',
        'Real images are always upright',
        'Virtual images move faster than light'
      ],
      ans: 0,
      exp: 'Actual photons physically converge at the location of a real image, illuminating any screen placed there.'
    },
    {
      q: 'A magnifying glass uses a Convex Lens. Where must the insect or coin be placed to look huge and upright?',
      opts: ['Beyond 2F', 'At 2F', 'Inside the Focal Length (u < f)', 'At Infinity'],
      ans: 2,
      exp: 'Inside F, the refracted rays diverge on the far side and trace back to form a giant, upright virtual image!'
    },
    {
      q: 'What happens when an object is placed right AT the Focus (F) of a Convex Lens?',
      opts: [
        'A tiny point image forms at O',
        'Emergent rays are parallel and the image forms at Infinity',
        'No light passes through the lens',
        'The image is upright and same size'
      ],
      ans: 1,
      exp: 'At u = f, 1/v = 0, so the outgoing rays travel strictly parallel — used in searchlights and lighthouses!'
    }
  ];

  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function renderQuiz() {
    const item = QUIZ[quizIdx];
    quizAnswered = false;
    document.getElementById('quizProgress').textContent = `${quizIdx + 1} / ${QUIZ.length}`;
    document.getElementById('quizScore').textContent = quizScore;
    document.getElementById('quizQuestion').textContent = item.q;
    const fb = document.getElementById('quizFeedback');
    fb.classList.add('hidden');
    document.getElementById('quizNextBtn').classList.add('hidden');

    const optsBox = document.getElementById('quizOptions');
    optsBox.innerHTML = item.opts.map((opt, i) => `
      <button type="button" data-qopt="${i}"
        class="text-left p-4 rounded-2xl glass-inset hover:border-[#00e5ff] font-semibold text-sm transition">
        <span class="font-mono-code text-[#00e5ff] mr-2">${String.fromCharCode(65 + i)}.</span>${opt}
      </button>
    `).join('');
  }

  document.getElementById('quizOptions').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-qopt]');
    if (!btn || quizAnswered) return;
    quizAnswered = true;
    const chosen = Number(btn.dataset.qopt);
    const item = QUIZ[quizIdx];
    const fb = document.getElementById('quizFeedback');
    fb.classList.remove('hidden');

    if (chosen === item.ans) {
      quizScore++;
      btn.classList.add('border-[#10b981]', 'bg-[#10b981]/20');
      fb.className = 'rounded-2xl p-4 text-sm leading-relaxed bg-[#10b981]/15 border border-[#10b981]/50 text-[#10b981]';
      fb.innerHTML = `<strong>✓ Spot on!</strong> ${item.exp}`;
      SoundFX.win();
      addXP(25, 'Quiz Correct Answer');
    } else {
      btn.classList.add('border-[#ff2e93]', 'bg-[#ff2e93]/20');
      document.querySelector(`[data-qopt="${item.ans}"]`)?.classList.add('border-[#10b981]', 'bg-[#10b981]/20');
      fb.className = 'rounded-2xl p-4 text-sm leading-relaxed bg-[#ff2e93]/15 border border-[#ff2e93]/50 text-slate-200';
      fb.innerHTML = `<strong class="text-[#ff2e93]">✗ Not quite!</strong> ${item.exp}`;
      SoundFX.wrong();
    }
    document.getElementById('quizScore').textContent = quizScore;
    const nextBtn = document.getElementById('quizNextBtn');
    nextBtn.textContent = quizIdx < QUIZ.length - 1 ? 'Next Question →' : 'Restart Quiz ↺';
    nextBtn.classList.remove('hidden');
  });

  document.getElementById('quizNextBtn').addEventListener('click', () => {
    if (quizIdx < QUIZ.length - 1) {
      quizIdx++;
    } else {
      quizIdx = 0;
      quizScore = 0;
      launchConfetti(60);
    }
    renderQuiz();
  });

  renderQuiz();
})();
