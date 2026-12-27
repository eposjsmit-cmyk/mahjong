/* The fun parts: sounds, vibration, confetti, flying coins and count-ups. */
const Fx = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const opts = { sound: true, buzz: true };

  // ---------- sound, made on the spot so there are no files to load
  let audio = null;
  function wake() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state !== 'running') audio.resume();
    } catch { audio = null; }
  }
  addEventListener('pointerdown', wake, { capture: true });

  function tone(freq, { at = 0, len = 0.18, type = 'triangle', vol = 0.2, to = freq } = {}) {
    if (!opts.sound || !audio || audio.state !== 'running') return;
    const t = audio.currentTime + at;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + len + 0.03);
  }
  // A puff of noise, for rockets and bangs.
  function hiss({ at = 0, len = 0.4, from = 600, to = 200, vol = 0.2, kind = 'lowpass' } = {}) {
    if (!opts.sound || !audio || audio.state !== 'running') return;
    const t = audio.currentTime + at, n = Math.floor(audio.sampleRate * len);
    const buf = audio.createBuffer(1, n, audio.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
    src.buffer = buf;
    f.type = kind;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(f).connect(g).connect(audio.destination);
    src.start(t);
  }
  const SCALE = [0, 2, 4, 7, 9];
  const step = n => 523.25 * 2 ** ((SCALE[n % 5] + 12 * Math.floor(n / 5)) / 12);
  const sounds = {
    tap: () => tone(740, { len: 0.07, vol: 0.12 }),
    no: () => tone(190, { len: 0.12, type: 'sine', vol: 0.2, to: 140 }),
    match: combo => {
      const n = Math.min(combo - 1, 11);
      tone(step(n), { len: 0.22 });
      tone(step(n + 2), { at: 0.07, len: 0.3, vol: 0.16 });
      if (combo >= 5) tone(step(n + 4), { at: 0.14, len: 0.34, vol: 0.12 });
    },
    coin: n => tone(1180 + 45 * (n % 8), { len: 0.09, type: 'square', vol: 0.035 }),
    star: n => { tone(step(4 + n * 2), { len: 0.5, vol: 0.22 }); tone(step(6 + n * 2), { at: 0.06, len: 0.5, vol: 0.12 }); },
    win: () => [0, 2, 3, 5, 7].forEach((n, i) => tone(step(n), { at: i * 0.1, len: 0.4, vol: 0.18 })),
    open: () => { tone(260, { len: 0.35, to: 1040, vol: 0.14 }); [5, 7, 8, 10].forEach((n, i) => tone(step(n), { at: 0.28 + i * 0.08, len: 0.4, vol: 0.14 })); },
    whoosh: () => { hiss({ len: 0.45, from: 500, to: 3800, vol: 0.1, kind: 'bandpass' }); tone(420, { len: 0.42, to: 1500, vol: 0.06, type: 'sine' }); },
    boom: () => { hiss({ len: 0.55, from: 1400, to: 90, vol: 0.34 }); tone(130, { len: 0.35, to: 45, vol: 0.3, type: 'sine' }); [6, 8, 10, 11].forEach((n, i) => tone(step(n), { at: 0.1 + i * 0.05, len: 0.3, vol: 0.07 })); },
    chirp: () => { tone(1900, { len: 0.07, to: 2700, vol: 0.07, type: 'sine' }); tone(2100, { at: 0.1, len: 0.09, to: 3000, vol: 0.07, type: 'sine' }); },
    tick: () => tone(1500, { len: 0.03, type: 'square', vol: 0.03 }),
    hot: () => [3, 5, 7, 8, 10].forEach((n, i) => tone(step(n), { at: i * 0.06, len: 0.3, vol: 0.15, type: 'sawtooth' })),
    shuffle: () => [0, 1, 2, 3, 4].forEach(i => tone(330 + i * 70, { at: i * 0.05, len: 0.06, vol: 0.1 })),
  };
  const play = (name, n) => sounds[name](n);

  const buzz = ms => { if (opts.buzz && navigator.vibrate) { try { navigator.vibrate(ms); } catch { /* not allowed here */ } } };

  // ---------- confetti and sparks on one canvas over everything
  // Asking for the window size makes the browser measure the page, so remember it.
  let W = innerWidth, H = innerHeight, d = 1;
  let canvas, ctx, bits = [], running = false, last = 0;
  function size() {
    W = innerWidth;
    H = innerHeight;
    d = Math.min(2, devicePixelRatio || 1);
    if (canvas) { canvas.width = W * d; canvas.height = H * d; }
  }
  addEventListener('resize', size);
  function start() {
    if (running) return;
    if (!canvas) {
      canvas = document.getElementById('fx');
      ctx = canvas.getContext('2d');
      size();
    }
    canvas.hidden = false;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    bits = bits.filter(b => (b.life -= dt) > 0 && b.y < H + 30);
    for (const b of bits) {
      b.vy += b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.a += b.spin * dt;
      ctx.globalAlpha = Math.min(1, b.life * 2.5);
      ctx.fillStyle = b.c;
      const c = Math.cos(b.a) * d, s = Math.sin(b.a) * d;
      ctx.setTransform(c, s, -s, c, b.x * d, b.y * d);
      if (b.round) { ctx.beginPath(); ctx.arc(0, 0, b.s / 2, 0, 7); ctx.fill(); }
      else ctx.fillRect(-b.s / 2, (-b.s / 3) * Math.cos(b.a * 2), b.s, (b.s / 1.5) * Math.cos(b.a * 2));
    }
    ctx.globalAlpha = 1;
    if (bits.length) requestAnimationFrame(frame);
    else { running = false; canvas.hidden = true; }
  }
  const PARTY = ['#ff4f79', '#ffc62e', '#27b8a4', '#3f8cff', '#a765e8', '#ff8a2b'];
  const any = list => list[Math.floor(Math.random() * list.length)];
  function burst(x, y, n = 18, colours = PARTY, power = 260) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = power * (0.35 + Math.random() * 0.75);
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, g: 620, s: 6 + Math.random() * 7, c: any(colours), a: a, spin: Math.random() * 14 - 7, life: 0.6 + Math.random() * 0.5, round: Math.random() < 0.5 });
    }
    start();
  }
  function confetti(n = 130) {
    if (calm.matches) return;
    for (let i = 0; i < n; i++) {
      bits.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.7, vx: Math.random() * 80 - 40, vy: 160 + Math.random() * 140, g: 60, s: 8 + Math.random() * 8, c: any(PARTY), a: Math.random() * 6, spin: Math.random() * 8 - 4, life: 5, round: false });
    }
    start();
  }

  // ---------- numbers that count up
  const counting = new WeakMap();
  function countTo(el, to, { from = Number(el.dataset.n || 0), ms = 700, tick = false } = {}) {
    cancelAnimationFrame(counting.get(el));
    el.dataset.n = to;
    const show = n => { el.textContent = Math.round(n).toLocaleString('en-US').replace(/,/g, ' '); };
    if (calm.matches || from === to) return show(to);
    const t0 = performance.now();
    let beat = 0;
    const run = now => {
      const k = Math.min(1, (now - t0) / ms);
      show(from + (to - from) * (1 - (1 - k) ** 3));
      if (tick && now - beat > 70 && k < 0.92) { beat = now; play('coin', Math.floor(k * 16)); }
      if (k < 1) counting.set(el, requestAnimationFrame(run));
    };
    counting.set(el, requestAnimationFrame(run));
  }

  // ---------- words and coins that fly
  const middle = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function float(text, x, y, cls = '') {
    const el = document.createElement('b');
    el.className = `float ${cls}`;
    el.textContent = text;
    document.body.append(el);
    const big = cls.includes('praise'), room = (W - 24) / (big ? 1.1 : 1);
    if (el.offsetWidth > room) el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * room / el.offsetWidth}px`;
    const half = el.offsetWidth / 2 + 8;
    el.style.left = `${Math.max(half, Math.min(W - half, x))}px`;
    el.style.top = `${y}px`;
    el.animate(calm.matches ? [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }] : [
      { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
      { transform: `translate(-50%,-60%) scale(${big ? 1.1 : 1.25})`, opacity: 1, offset: 0.18 },
      { transform: 'translate(-50%,-70%) scale(1)', opacity: 1, offset: 0.65 },
      { transform: `translate(-50%,${big ? -110 : -220}%) scale(1)`, opacity: 0 },
    ], { duration: big ? 1200 : 950, easing: 'ease-out', fill: 'both' }).onfinish = () => el.remove();
  }
  function coins(from, target, n = 8, onLand = () => {}) {
    if (calm.matches) return onLand();
    const [x, y] = Array.isArray(from) ? from : middle(from);
    const [tx, ty] = middle(target);
    for (let i = 0; i < n; i++) {
      const el = document.createElement('i');
      el.className = 'flycoin';
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      document.body.append(el);
      const sx = (Math.random() - 0.5) * 120, sy = (Math.random() - 0.5) * 90;
      el.animate([
        { transform: 'translate(-50%,-50%) scale(.4)' },
        { transform: `translate(calc(-50% + ${sx}px),calc(-50% + ${sy}px)) scale(1.1)`, offset: 0.35, easing: 'ease-in' },
        { transform: `translate(calc(-50% + ${tx - x}px),calc(-50% + ${ty - y}px)) scale(.7)` },
      ], { duration: 640 + i * 55, easing: 'ease-out', fill: 'both' }).onfinish = () => {
        el.remove();
        play('coin', i);
        if (i === 0) onLand();
        if (i % 2 === 0) target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], 160);
      };
    }
  }
  function rocket([x, y], [tx, ty], done) {
    if (calm.matches) return done();
    const el = document.createElement('i');
    el.className = 'rocket';
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    document.body.append(el);
    const bend = (tx - x) * 0.25 + (Math.random() - 0.5) * 80, up = Math.min(y, ty) - 70 - y;
    const turn = (dx, dy) => `rotate(${Math.atan2(dy, dx) * 57.3 + 90}deg)`;
    el.animate([
      { transform: `translate(-50%,-50%) ${turn(bend, up)}` },
      { transform: `translate(calc(-50% + ${bend}px),calc(-50% + ${up}px)) ${turn(tx - x, 10)}`, offset: 0.5, easing: 'ease-in' },
      { transform: `translate(calc(-50% + ${tx - x}px),calc(-50% + ${ty - y}px)) ${turn(tx - x - bend, ty - y - up)}` },
    ], { duration: 460, easing: 'ease-out' }).onfinish = () => { el.remove(); done(); };
    const trail = setInterval(() => {
      if (!el.isConnected) return clearInterval(trail);
      const [a, b] = middle(el);
      burst(a, b, 2, ['#ffe27a', '#ff8a2b'], 40);
    }, 45);
  }
  return { opts, calm, rocket, play, buzz, burst, confetti, countTo, float, coins, middle, PARTY };
})();
