/* The game: saving, the map, playing a level, and the reward panels. */
{
  const $ = s => document.querySelector(s);
  const KEY = 'mahjong-levels-v1';
  const HINT_COST = 100, SHUFFLE_COST = 150;
  const SKINS = [
    { cost: 0, side: '#1fa672', side2: '#127a51' },
    { cost: 1500, side: '#e0324f', side2: '#9d1a33' },
    { cost: 3000, side: '#2f7de0', side2: '#1a4f9c' },
    { cost: 6000, side: '#9250d8', side2: '#5f2c9b' },
    { cost: 10000, side: '#f2b01e', side2: '#b07800' },
  ];
  const GIFTS = [{ coins: 100 }, { hints: 1 }, { coins: 200 }, { shuffles: 1 }, { coins: 300 }, { hints: 2 }, { coins: 1000, shuffles: 1 }];
  const wait = ms => new Promise(r => setTimeout(r, Fx.calm.matches ? 0 : ms));

  // ---------- pictures for buttons
  const STAR = '<path d="M12 1.8l3.1 6.5 7.1 1-5.2 4.9 1.3 7L12 17.8l-6.3 3.4 1.3-7L1.8 9.3l7.1-1z"/>';
  const BANG = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.500" fill="#7a2fd0"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<path d="M12 10.500L10.800 3.500 12 2l1.200 1.500z" fill="${i % 2 ? '#ffc62e' : '#ff9dbd'}" transform="rotate(${a} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="2.600" fill="#fff"/></svg>`;
  const star = cls => `<svg class="star ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg>`;
  const icon = body => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const line = d => icon(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
  const ICONS = {
    map: line('M14.5 5L7.5 12l7 7'),
    close: line('M6 6l12 12M18 6L6 18'),
    daily: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="8" width="38" height="36" rx="7" fill="#fff" stroke="#cbb9a0" stroke-width="2"/><path d="M5 15a7 7 0 017-7h24a7 7 0 017 7v4H5z" fill="#e8203f"/><path d="M15 4v8M33 4v8" stroke="#33204f" stroke-width="4" stroke-linecap="round"/><g transform="translate(12 20)"><path d="M4 1h16v6a8 8 0 01-16 0z" fill="#ffc62e"/><path d="M4 3H0c0 5 2 7 5 7M20 3h4c0 5-2 7-5 7" fill="none" stroke="#d9940a" stroke-width="2"/><path d="M10 14h4v4h3v3H7v-3h3z" fill="#d9940a"/></g></svg>',
    cup: '<svg class="cup" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5H1.500c0 5 2 7 5 7M19 5h3.500c0 5-2 7-5 7" fill="none" stroke="#d9940a" stroke-width="2"/><path d="M5 2h14v8a7 7 0 01-14 0z" fill="#ffc62e"/><path d="M12 2h7v8a7 7 0 01-7 7z" fill="#f0a81a"/><path d="M8 4v6" stroke="#fff3b0" stroke-width="2" stroke-linecap="round"/><path d="M10.500 16h3v3H17v3H7v-3h3.500z" fill="#b97700"/></svg>',
    undo: line('M8 5L3.5 9.5 8 14M4 9.5h10a5.5 5.5 0 010 11h-4'),
    shuffle: line('M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c2 0 3.300-1.600 4.400-3.500M13.600 10.200C14.600 8.400 15.700 7 17.500 7H21M18.500 4L21.500 7l-3 3M18.500 14l3 3-3 3'),
    hint: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500a7.500 7.500 0 00-4.300 13.600c.8.700 1.100 1.400 1.100 2.400h6.400c0-1 .3-1.700 1.100-2.400A7.500 7.500 0 0012 1.500z" fill="#ffc62e" stroke="#b97700" stroke-width="1.500"/><path d="M9.300 19.600h5.400M10.300 22h3.400" stroke="#33204f" stroke-width="2" stroke-linecap="round"/><path d="M8.300 8.500c.3-1.700 1.400-2.800 3-3.200" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>',
    settings: icon(`${[0, 45, 90, 135].map(a => `<rect x="10" y="1.500" width="4" height="21" rx="1.500" transform="rotate(${a} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="3.200" fill="#fffaf0"/>`),
    gift: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14C14 14 9 10 11 6s10-1 13 8c3-9 11-12 13-8s-3 8-13 8z" fill="none" stroke="#c4371b" stroke-width="3.500"/><rect x="7" y="21" width="34" height="23" rx="3" fill="#ff5b3a"/><path d="M24 21h17v20a3 3 0 01-3 3H24z" fill="#dd4124"/><rect x="4" y="13" width="40" height="10" rx="3" fill="#ff7d52"/><path d="M20 13h8v31h-8z" fill="#ffc62e"/></svg>',
  };
  // The little green bird that keeps her company.
  const PIP = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 42C10 46 4 54 3 61c9 0 18-5 24-13z" fill="#1d4fa8"/><path d="M22 45c-6 6-9 12-9 17 8-2 14-7 17-15z" fill="#c9202f"/><path d="M27 58v5M36 58v5" stroke="#d9861a" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="42" rx="17" ry="18" fill="#1fa672"/><ellipse cx="36" cy="46" rx="10" ry="12" fill="#c9efd8"/><circle cx="38" cy="21" r="15" fill="#1fa672"/><path d="M33 8c-3-4-2-7 1-8 0 3 2 4 3 7 1-4 4-6 7-5-2 2-2 4-3 7z" fill="#c9202f"/><circle cx="43" cy="19" r="5.500" fill="#fff"/><circle class="eye" cx="44.500" cy="19" r="3" fill="#1c2b4a"/><circle cx="39" cy="27" r="3" fill="#ff9dbd" opacity=".8"/><path d="M51 19l11 4.500L51 28z" fill="#ffb01f"/><path d="M51 23.500h11L51 28z" fill="#d9861a"/><path class="wing" d="M17 36c9-5 18 0 17 9-1 7-9 10-14 6-4-3-5-9-3-15z" fill="#12804a"/></svg>';
  const chestSvg = open => `<svg viewBox="0 0 100 90" aria-hidden="true">${open
    ? '<path d="M12 40C8 14 24 4 50 4s42 10 38 36z" fill="#7a431c"/><path d="M20 38C18 20 30 12 50 12s32 8 30 26z" fill="#4d280e"/><ellipse cx="50" cy="42" rx="34" ry="13" fill="#ffc62e"/><circle cx="34" cy="36" r="8" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/><circle cx="52" cy="31" r="9" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/><circle cx="68" cy="37" r="8" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/>'
    : '<path d="M8 42C8 18 24 10 50 10s42 8 42 32z" fill="#b8692f"/><path d="M50 10c26 0 42 8 42 32H62c2-14-2-26-12-32z" fill="#94501f"/>'}
    <path d="M8 42h84v38a6 6 0 01-6 6H14a6 6 0 01-6-6z" fill="#c67738"/><path d="M58 42h34v38a6 6 0 01-6 6H58z" fill="#a35a25"/><path d="M8 42h84v8H8z" fill="#ffc62e"/><path d="M16 42h9v44h-9zM75 42h9v44h-9z" fill="#ffc62e"/><rect x="41" y="40" width="18" height="22" rx="4" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/><circle cx="50" cy="49" r="3" fill="#7a431c"/><path d="M48.500 50h3l1 7h-5z" fill="#7a431c"/></svg>`;

  // ---------- saving
  const fresh = () => ({
    v: 1, level: 1, stars: {}, best: {}, coins: 200, hints: 5, shuffles: 3, skin: 0, owned: [0],
    gift: { day: 0, last: '' }, seen: {}, chest: 0, spin: 0, quotes: 0, trophies: {}, game: null, dayGame: null,
    prefs: { lang: 'en', sound: true, buzz: true, dim: true, nudge: true, name: '' },
  });
  let save = fresh();
  function load(from) {
    let old = from;
    try { old = old || JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
    if (!old || old.v !== 1) return;
    const base = fresh();
    save = { ...base, ...old, prefs: { ...base.prefs, ...old.prefs }, gift: { ...base.gift, ...old.gift } };
    for (const k of ['game', 'dayGame']) if (!Array.isArray(save[k]?.tiles) || save[k].tiles.every(x => x.gone)) save[k] = null;
  }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: play on */ } };

  // ---------- words
  const words = () => Texts[save.prefs.lang] || Texts.en;
  const fill = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  const t = (key, v) => fill(words()[key], v);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const tileName = tile => {
    const name = tile.f < 27 ? fill(words().tileSuits[Math.floor(tile.f / 9)], { n: (tile.f % 9) + 1 }) : words().tileOthers[tile.f - 27];
    return [name, tile.g && t('golden'), tile.s && words().specials[tile.s - 1]].filter(Boolean).join(', ');
  };
  const setCoins = (n, animate = true) => { save.coins = Math.max(0, n); Fx.countTo($('#coins'), save.coins, { ms: animate ? 700 : 0 }); };

  function applyPrefs() {
    document.documentElement.lang = save.prefs.lang;
    Fx.opts.sound = save.prefs.sound;
    Fx.opts.buzz = save.prefs.buzz;
    $('#board').classList.toggle('dim', save.prefs.dim);
    const skin = SKINS[save.skin];
    document.documentElement.style.setProperty('--side', skin.side);
    document.documentElement.style.setProperty('--side2', skin.side2);
    document.querySelectorAll('[data-label]').forEach(b => b.setAttribute('aria-label', t(b.dataset.label)));
  }

  // ---------- map
  const ROAD = 100; // pixels between levels
  const roadX = level => 50 + 27 * Math.sin(level * 0.85);
  let view = '';
  let trip = 0;
  function showMap(travelling = false) {
    view = 'map';
    stopTimers();
    closeSheet();
    if (switchVersion()) return;
    $('#play').hidden = true;
    $('#map').hidden = false;
    const cur = save.level;
    const bands = Math.floor((cur - 1) / 10) + 2;
    let html = '';
    for (let b = bands - 1; b >= 0; b--) {
      const first = b * 10 + 1, place = b % Scenes.PLACES.length;
      const pts = [];
      for (let l = first - 0.5; l <= first + 9.5; l += 0.1) pts.push(`${roadX(l).toFixed(1)},${1000 - 50 - (l - first) * ROAD}`);
      let nodes = '';
      for (let l = first; l < first + 10; l++) {
        const state = l < cur ? 'done' : l === cur ? 'now' : 'locked';
        const got = save.stars[l] || 0;
        nodes += `<button class="node ${state}" data-level="${l}" ${l > cur ? 'disabled' : ''} aria-label="${t('level', { n: l })}" style="left:${roadX(l)}%;top:${1000 - 50 - (l - first) * ROAD}px">${l}${
          Levels.isBonus(l) ? `<span class="box">${chestSvg(l < cur)}</span>` : ''}${state === 'done' ? `<span class="got">${[1, 2, 3].map(i => star(i <= got ? '' : 'no')).join('')}</span>` : ''}</button>`;
      }
      html += `<section class="band">${Scenes.svg(place, 'band-sky')}<svg class="trail" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}" stroke="${Scenes.PLACES[place].path}"/></svg><div class="sign">${words().places[place]}</div>${nodes}</section>`;
    }
    $('#road').innerHTML = html;
    $('#road .now').scrollIntoView({ block: 'center' });
    const total = Object.values(save.stars).reduce((a, b) => a + b, 0);
    $('#star-total').innerHTML = `${star()}<b>${total}</b>`;
    $('#btn-play').textContent = save.game ? t('resume', { n: save.game.level }) : t('play', { n: cur });
    $('#btn-gift').classList.toggle('new', giftReady());
    $('#btn-daily').classList.toggle('new', !save.trophies[today()]);
    $('#btn-daily').hidden = cur < 3;
    perchOn(cur);
    if (travelling) return;
    if (save.chest) showChest();
    else if (save.spin) showWheel();
    else if (giftReady() && cur > 1) showGift();
  }

  // The bird sits on the level she has reached, and hops there after a win.
  const spot = level => {
    const n = $(`#road [data-level="${level}"]`);
    return n && [n.offsetLeft + n.offsetWidth / 2, n.parentElement.offsetTop + n.offsetTop + 8];
  };
  function perchOn(level) {
    const [x, y] = spot(level);
    $('#road').insertAdjacentHTML('beforeend', `<div class="pip" style="left:${x}px;top:${y}px">${PIP}</div>`);
    return $('#road > .pip');
  }
  function travel(from) {
    if (updated || Fx.calm.matches) return openLevel(save.level);
    showMap(true);
    const bird = $('#road > .pip'), a = spot(from), b = spot(save.level);
    if (!a || !b) return openLevel(save.level);
    const dx = a[0] - b[0], dy = a[1] - b[1];
    bird.classList.add('fly');
    if (dx > 0) bird.classList.add('left');
    Fx.play('chirp');
    bird.animate([
      { transform: `translate(calc(-50% + ${dx}px), calc(-100% + ${dy}px))` },
      { transform: `translate(calc(-50% + ${dx * 0.45}px), calc(-100% + ${dy * 0.5 - 70}px)) scale(1.25)`, offset: 0.5 },
      { transform: 'translate(-50%, -100%)' },
    ], { duration: 850, easing: 'ease-in-out' }).onfinish = () => {
      bird.classList.remove('fly');
      const now = $('#road .now');
      if (!now) return;
      const [x, y] = Fx.middle(now);
      Fx.play('match', 4);
      Fx.burst(x, y, 26);
      now.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 260);
    };
    trip = setTimeout(() => { if (view === 'map' && $('#sheet').hidden) openLevel(save.level); }, 1350);
  }
  // After the results: the chest, then the wheel, then on to the next level.
  function onward(level, first) {
    if (save.chest) showChest(true);
    else if (save.spin) showWheel(true);
    else if (first) travel(level);
    else openLevel(Math.min(level + 1, save.level));
  }

  // ---------- playing a level
  let g = null, els = [], near = [], sel = null, over = true;
  const board = $('#board');

  function openLevel(level, saved, day = saved?.day) {
    clearTimeout(trip);
    closeSheet();
    view = 'play';
    g = saved || { level, day, tiles: day ? Levels.daily(day) : Levels.build(level), score: 0, combo: 0, best: 0, coins: 0, history: [], wrong: 0 };
    save[slot()] = g;
    store();
    if (switchVersion()) return; // comes straight back to this level
    over = false;
    sel = null;
    $('#map').hidden = true;
    $('#play').hidden = false;
    const place = g.day ? Number(g.day.split('-')[2]) % Scenes.PLACES.length : Scenes.place(g.level);
    $('#backdrop').innerHTML = Scenes.svg(place, 'back') + Scenes.drift(place);
    $('#pip').innerHTML = PIP;
    const kind = g.day ? '' : Levels.isBonus(g.level) ? t('bonus') : Levels.isBig(g.level) ? t('big') : '';
    $('#level-name').innerHTML = `<span>${g.day ? t('daily') : t('level', { n: g.level })}${kind ? `<small>${kind}</small>` : ''}</span>`;
    drawBoard(true);
    drawTools();
    drawMeter(false);
    setCombo(false);
    teach();
    armNudge();
    checkStuck();
    if (kind && !saved) setTimeout(() => { if (view === 'play') { shout(`${kind}!`); Fx.play('hot'); pip('cheer'); } }, 700);
  }
  const slot = () => (g.day ? 'dayGame' : 'game');
  // Big words over the board, and what the bird does.
  function shout(text) {
    const r = board.getBoundingClientRect();
    Fx.float(text, r.left + r.width / 2, r.top + r.height * 0.3, 'praise');
  }
  function pip(mood) {
    const el = $('#pip svg');
    if (!el || Fx.calm.matches) return;
    if (mood === 'cheer') { el.classList.add('flap'); setTimeout(() => el.classList.remove('flap'), 900); Fx.play('chirp'); }
    el.animate(mood === 'no' ? [{ transform: 'rotate(0)' }, { transform: 'rotate(-14deg)' }, { transform: 'rotate(10deg)' }, { transform: 'rotate(0)' }]
      : [{ transform: 'translateY(0)' }, { transform: `translateY(${mood === 'cheer' ? -20 : -9}px) rotate(${mood === 'cheer' ? 8 : 3}deg)` }, { transform: 'translateY(0)' }],
    { duration: mood === 'cheer' ? 420 : 260, iterations: mood === 'cheer' ? 2 : 1, easing: 'ease-out' });
  }
  const pairsTotal = () => g.tiles.length / 2;
  const marks = () => [pairsTotal() * 50, ...Levels.starMarks(pairsTotal())];

  function drawBoard(deal) {
    near = Levels.neighbours(g.tiles);
    board.textContent = '';
    els = g.tiles.map((tile, i) => (tile.gone ? null : addTile(i, deal)));
    fit();
    refresh();
  }
  function addTile(i, deal) {
    const tile = g.tiles[i];
    const el = document.createElement('button');
    el.className = `tile${tile.g ? ' gold' : ''}${deal ? ' deal' : ''}`;
    el.dataset.i = i;
    el.style.left = `${tile.x / 2 - tile.z * 0.07}em`;
    el.style.top = `${(tile.y / 2) * 1.3 - tile.z * 0.12}em`;
    el.style.zIndex = tile.z * 1000 + tile.y * 20 + tile.x + 1;
    if (deal) el.style.animationDelay = `${tile.z * 130 + tile.y * 16 + tile.x * 8}ms`;
    el.innerHTML = Tiles.svg(tile.f) + (tile.s ? `<span class="badge">${tile.s === 1 ? BANG : ICONS.gift}</span>` : '');
    board.append(el);
    return el;
  }
  // Make the pile as big as the screen allows, and centre it.
  function fit() {
    if (!g) return;
    const xs = g.tiles.map(a => a.x), ys = g.tiles.map(a => a.y), top = Math.max(...g.tiles.map(a => a.z));
    const x0 = Math.min(...xs) / 2, y0 = (Math.min(...ys) / 2) * 1.3;
    const wide = Math.max(...xs) / 2 + 1.08 - x0, high = (Math.max(...ys) / 2) * 1.3 + 1.45 - y0 + top * 0.12;
    const w = board.clientWidth, h = board.clientHeight;
    if (!w || !h) return;
    const size = Math.min((w - 14) / wide, h / high, 92);
    board.style.fontSize = `${size}px`;
    board.style.paddingLeft = 0;
    const dx = (w - wide * size) / 2 - x0 * size, dy = (h - high * size) / 2 + (top * 0.12 - y0) * size;
    for (const el of els) if (el) { el.style.marginLeft = `${dx}px`; el.style.marginTop = `${dy}px`; }
  }
  function refresh() {
    const free = new Set(Levels.freeTiles(g.tiles, near));
    els.forEach((el, i) => {
      if (!el || g.tiles[i].gone) return;
      el.classList.toggle('blocked', !free.has(i));
      el.setAttribute('aria-label', tileName(g.tiles[i]) + (free.has(i) ? '' : `, ${t('blocked')}`));
    });
    return free;
  }
  function drawTools() {
    $('#btn-undo').innerHTML = `${ICONS.undo}${t('undo')}`;
    $('#btn-undo').disabled = !g.history.length;
    $('#btn-hint').innerHTML = `${ICONS.hint}${t('hint')}<em>${save.hints || '+'}</em>`;
    $('#btn-shuffle').innerHTML = `${ICONS.shuffle}${t('shuffle')}<em>${save.shuffles || '+'}</em>`;
  }
  function drawMeter(live = true) {
    const m = marks();
    // Stars sit a third of the bar apart, whatever the scores between them.
    const at = m.findIndex(x => g.score < x), low = at > 0 ? m[at - 1] : 0;
    $('#fill').style.clipPath = `inset(0 ${at < 0 ? 0 : 100 - ((at + (g.score - low) / (m[at] - low)) / 3) * 100}% 0 0 round 8px)`;
    Fx.countTo($('#score'), g.score, { ms: live ? 450 : 0 });
    document.querySelectorAll('.mark').forEach((el, i) => {
      el.style.left = `${((i + 1) / 3) * 100}%`;
      const on = g.score >= m[i], was = el.classList.contains('on');
      if (!el.firstChild) el.innerHTML = `<svg viewBox="0 0 24 24">${STAR}</svg>`;
      el.classList.toggle('on', on);
      if (live && on && !was) { Fx.play('star', i); const [x, y] = Fx.middle(el); Fx.burst(x, y, 22, ['#ffc62e', '#ffe27a', '#fff']); }
    });
  }

  // ---------- combo clock: a missed window halves the combo instead of ending it
  let comboTimer = 0, nudgeTimer = 0, tipTimer = 0, comboBar = null;
  function setCombo(run = true) {
    clearTimeout(comboTimer);
    comboBar?.cancel();
    const box = $('#combo');
    box.classList.toggle('on', g.combo > 1);
    box.classList.toggle('hot', g.combo >= Levels.HOT);
    $('#play').classList.toggle('fever', g.combo >= Levels.HOT);
    if (g.combo > 1) box.querySelector('b').textContent = `${t('combo', { n: g.combo })}${g.combo >= Levels.HOT ? '  2×' : ''}`;
    if (!run || !g.combo || over) return;
    const ms = Levels.WINDOW * 1000;
    comboBar = box.querySelector('i').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: ms, fill: 'forwards' });
    comboTimer = setTimeout(() => { g.combo = Math.floor(g.combo / 2); setCombo(); }, ms);
  }
  function stopTimers() {
    clearTimeout(comboTimer);
    clearTimeout(nudgeTimer);
    comboBar?.pause();
  }
  function armNudge() {
    clearTimeout(nudgeTimer);
    if (over || !save.prefs.nudge) return;
    nudgeTimer = setTimeout(() => {
      const pair = Levels.hint(g.tiles);
      pair?.forEach(i => { const el = els[i]; el.classList.add('nudge'); setTimeout(() => el.classList.remove('nudge'), 1600); });
      armNudge();
    }, 20000);
  }
  function tip(text, ms = 3600) {
    clearTimeout(tipTimer);
    const el = $('#tip');
    el.textContent = text;
    el.classList.add('on');
    if (ms) tipTimer = setTimeout(() => el.classList.remove('on'), ms);
  }
  const hideTip = () => { clearTimeout(tipTimer); $('#tip').classList.remove('on'); };
  function once(key, text, ms = 6000) {
    if (save.seen[key]) return false;
    save.seen[key] = 1;
    tip(text, ms);
    return true;
  }
  function teach() {
    hideTip();
    if (g.level === 1 && !g.day) { tip(t('tipPair'), 0); light(Levels.hint(g.tiles)); return; }
    if (g.level === 2 && once('free', t('tipFree'), 8000)) return;
    if (g.tiles.some(x => x.g) && once('gold', t('tipGold'))) return;
    if (g.tiles.some(x => x.s === 1) && once('boom', t('tipBoom'))) return;
    if (g.tiles.some(x => x.s === 2) && once('giftTile', t('tipGift'))) return;
    if (g.level === 5 && once('combo', t('tipCombo'))) return;
    if (g.tiles.some(x => x.f >= 34)) once('flower', t('tipFlower'), 8000);
  }
  function light(pair) {
    els.forEach(el => el?.classList.remove('hinted'));
    pair?.forEach(i => els[i]?.classList.add('hinted'));
  }

  // ---------- taps
  function tap(i) {
    if (over || !g.tiles[i] || g.tiles[i].gone) return;
    armNudge();
    const el = els[i];
    if (el.classList.contains('blocked')) {
      Fx.play('no');
      Fx.buzz(25);
      el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-.09em)' }, { transform: 'translateX(.09em)' }, { transform: 'translateX(0)' }], 200);
      pip('no');
      if (++g.wrong % 4 === 0) tip(t('tipFree'));
      return;
    }
    if (sel === i) { el.classList.remove('sel'); sel = null; Fx.play('tap'); return; }
    if (sel !== null && Levels.matchKey(g.tiles[sel].f) === Levels.matchKey(g.tiles[i].f)) { match(sel, i); return; }
    if (sel !== null) els[sel].classList.remove('sel');
    sel = i;
    el.classList.add('sel');
    Fx.play('tap');
    Fx.buzz(8);
  }

  // Sliding works too: press a tile, slide it onto its match and let go.
  let held = null;
  function grab(i, e) {
    const el = els[i];
    if (!over && el && !el.classList.contains('blocked')) held = { i, el, id: e.pointerId, x: e.clientX, y: e.clientY, z: el.style.zIndex, moved: false };
  }
  function slide(e) {
    if (!held || e.pointerId !== held.id) return;
    const dx = e.clientX - held.x, dy = e.clientY - held.y;
    if (!held.moved && Math.hypot(dx, dy) < 12) return; // a tap with a slightly unsteady finger
    held.moved = true;
    held.el.style.zIndex = 8000;
    held.el.style.translate = `${dx}px ${dy}px`;
  }
  function drop(e) {
    if (!held || e.pointerId !== held.id) return;
    const { i, el, moved, z } = held;
    held = null;
    if (!moved || els[i] !== el) return; // cleared or shuffled meanwhile
    const [x, y] = Fx.middle(el), key = Levels.matchKey(g.tiles[i].f);
    let best = null, reach = el.offsetWidth * 0.8;
    if (!over && e.type === 'pointerup') els.forEach((o, j) => {
      if (!o || j === i || o.classList.contains('blocked') || Levels.matchKey(g.tiles[j].f) !== key) return;
      const [ox, oy] = Fx.middle(o), far = Math.hypot(ox - x, oy - y);
      if (far < reach) { reach = far; best = j; }
    });
    if (best !== null) return match(i, best);
    el.style.zIndex = z;
    el.animate([{ translate: el.style.translate }, { translate: '0 0' }], { duration: 180, easing: 'ease-out' });
    el.style.translate = '';
  }

  const PRAISE_AT = [3, 5, 8, 11, 15, 20];
  function match(a, b) {
    const pair = [a, b];
    if (pair.includes(sel)) sel = null;
    light(null);
    const boxes = pair.map(i => Fx.middle(els[i])), size = els[a].offsetWidth;
    const boom = pair.some(i => g.tiles[i].s === 1), gift = pair.some(i => g.tiles[i].s === 2);
    pair.forEach(i => { g.tiles[i].gone = true; g.tiles[i].s = 0; }); // specials work once, also after an undo
    g.combo++;
    g.best = Math.max(g.best, g.combo);
    const pts = Levels.points(g.combo);
    const gold = pair.filter(i => g.tiles[i].g).length * 10;
    g.score += pts;
    g.coins += gold;
    g.history.push({ a, b, pts, gold });
    const left = g.tiles.some(x => !x.gone);
    if (!left) over = true;
    const combo = g.combo;
    const mx = (boxes[0][0] + boxes[1][0]) / 2, my = (boxes[0][1] + boxes[1][1]) / 2;
    const leftFirst = boxes[0][0] <= boxes[1][0] ? 0 : 1;
    pair.forEach((i, n) => {
      const el = els[i];
      els[i] = null;
      el.className = el.className.replace(/sel|hinted|nudge|deal/g, '');
      el.style.zIndex = 9000;
      el.style.pointerEvents = 'none';
      const side = n === leftFirst ? -1 : 1;
      const dx = mx - boxes[n][0], dy = my - boxes[n][1];
      const to = gap => `translate(${dx + side * gap * size}px, ${dy}px) scale(1.12)`;
      el.animate(Fx.calm.matches ? [{ opacity: 1 }, { opacity: 0 }] : [
        { transform: 'translateY(-.12em) scale(1.06)' },
        { transform: to(0.95), offset: 0.62, easing: 'ease-in' },
        { transform: to(0.42), offset: 0.88 },
        { transform: `${to(0.42)} scale(.5)`, opacity: 0 },
      ], { duration: 400, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }).onfinish = () => el.remove();
    });
    setTimeout(() => {
      Fx.play('match', combo);
      Fx.buzz(combo >= 5 ? [18, 30, 28] : 18);
      Fx.burst(mx, my, 14 + Math.min(20, combo * 2), gold ? ['#ffc62e', '#ffe27a', '#fff'] : Fx.PARTY, 220 + combo * 8);
      Fx.float(`+${pts}`, mx, my, combo >= Levels.HOT ? 'hot' : '');
      pip(PRAISE_AT.includes(combo) || boom ? 'cheer' : 'hop');
      if (gift) surprise(mx, my);
      if (gold) Fx.coins([mx, my], $('#wallet'), 6, () => { setCoins(save.coins + gold); store(); });
      const p = PRAISE_AT.indexOf(combo);
      if (combo === Levels.HOT) { shout(t('double')); Fx.play('hot'); }
      else if (p >= 0) shout(words().praise[p]);
    }, Fx.calm.matches ? 0 : 320);
    drawMeter();
    drawTools();
    if (left) {
      setCombo();
      refresh();
      if (g.level === 1) { if (g.history.length < 3) light(Levels.hint(g.tiles)); else hideTip(); }
      if (boom) launch(mx, my);
      else checkStuck();
      store();
    } else win(gold);
  }

  // No pairs left: shuffle for free.
  function checkStuck() {
    if (over || Levels.pairsNow(g.tiles, near).length) return;
    const here = g;
    over = true;
    clearTimeout(comboTimer);
    setTimeout(() => tip(t('noPairs')), 500);
    setTimeout(() => { if (g === here && view === 'play') { over = false; shuffle(); } }, 1700);
  }
  // A firework tile: two rockets fly off and clear another pair.
  function launch(x, y) {
    const here = g;
    const target = () => Levels.hint(g.tiles) || Levels.anyPair(g.tiles);
    const ready = () => g === here && view === 'play' && !over;
    setTimeout(() => {
      if (!ready()) return;
      Fx.play('whoosh');
      let landed = 0, pair = target();
      const land = () => {
        if (++landed < 2 || !ready()) return;
        const [a, b] = pair.map(i => g.tiles[i]);
        if (a.gone || b.gone || Levels.matchKey(a.f) !== Levels.matchKey(b.f)) pair = target(); // taken or shuffled meanwhile
        if (!pair) return checkStuck();
        Fx.play('boom');
        Fx.buzz([40, 30, 70]);
        for (const i of pair) Fx.burst(...Fx.middle(els[i]), 34, ['#ffc62e', '#ff4f79', '#a765e8', '#fff'], 380);
        match(...pair);
      };
      pair.forEach(i => Fx.rocket([x, y], Fx.middle(els[i]), land));
    }, 420);
  }
  // A gift tile: usually coins, sometimes a hint or a shuffle.
  function surprise(x, y) {
    const r = Math.random();
    Fx.play('open');
    Fx.burst(x, y, 40, ['#ff5b3a', '#ffc62e', '#fff'], 340);
    if (r < 0.65) {
      const n = [40, 60, 80, 120, 250][Math.floor(Math.random() * 5)];
      save.coins += n;
      g.coins += n;
      Fx.float(`+${n}`, x, y - 46, 'gain big');
      Fx.coins([x, y], $('#wallet'), 9, () => setCoins(save.coins));
    } else {
      const what = r < 0.85 ? 'hints' : 'shuffles';
      save[what]++;
      Fx.float(`+1 ${t(what === 'hints' ? 'hint' : 'shuffle')}`, x, y - 46, 'gain big');
      drawTools();
      $(what === 'hints' ? '#btn-hint' : '#btn-shuffle').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], 420);
    }
    store();
  }

  function undo() {
    if (over || !g.history.length) return;
    const { a, b, pts, gold } = g.history.pop();
    g.score -= pts;
    g.coins -= gold;
    if (gold) setCoins(save.coins - gold);
    g.combo = 0;
    if (sel !== null) els[sel].classList.remove('sel');
    sel = null;
    light(null);
    for (const i of [a, b]) { g.tiles[i].gone = false; els[i] = addTile(i, true); els[i].style.animationDelay = '0ms'; }
    fit();
    refresh();
    setCombo();
    drawMeter();
    drawTools();
    Fx.play('tap');
    armNudge();
    store();
  }
  function hint() {
    if (over) return;
    if (!save.hints) return offer('hints', HINT_COST, 'buyHint');
    if (els.some(el => el?.classList.contains('hinted'))) return;
    save.hints--;
    light(Levels.hint(g.tiles));
    Fx.play('star', 0);
    drawTools();
    armNudge();
    store();
  }
  function shuffle() {
    if (sel !== null) els[sel].classList.remove('sel');
    sel = null;
    light(null);
    Levels.shuffle(g.tiles);
    g.history = []; // the old places are gone, so there is nothing to go back to
    Fx.play('shuffle');
    Fx.buzz([12, 40, 12, 40, 12]);
    drawBoard(true);
    setCombo();
    drawTools();
    armNudge();
    store();
  }
  function useShuffle() {
    if (over) return;
    if (!save.shuffles) return offer('shuffles', SHUFFLE_COST, 'buyShuffle');
    save.shuffles--;
    shuffle();
  }

  // ---------- finishing a level
  function win() {
    stopTimers();
    hideTip();
    finale();
    const { level, score, best, day } = g;
    const got = Levels.stars(score, pairsTotal());
    if (day) return winDaily(day, got);
    const first = level === save.level;
    const pay = first ? 50 + 25 * got : 20 + 10 * got;
    const record = !first && score > (save.best[level] || 0);
    save.stars[level] = Math.max(save.stars[level] || 0, got);
    save.best[level] = Math.max(save.best[level] || 0, score);
    if (first) {
      save.level++;
      if (Levels.isBonus(level)) save.chest = level;
      if (Levels.spinAfter(level)) save.spin = level;
    }
    save.game = null;
    const quote = save.quotes++;
    // Bank the coins now, so closing the game early never loses them.
    save.coins += pay;
    store();
    setTimeout(() => showWin({ level, score, best, got, first, record, pay, quote }), 1900);
  }
  // The last pair sets off fireworks over the empty table.
  function finale() {
    const r = board.getBoundingClientRect();
    [[0.5, 0.45], [0.22, 0.3], [0.78, 0.35], [0.35, 0.62], [0.68, 0.6]].forEach(([x, y], i) => setTimeout(() => {
      if (view !== 'play') return;
      Fx.play(i ? 'match' : 'boom', 5 + i * 2);
      Fx.burst(r.left + r.width * x, r.top + r.height * y, 44, Fx.PARTY, 420);
    }, 450 + i * 210));
    setTimeout(() => pip('cheer'), 600);
  }

  async function showWin({ level, score, best, got, first, record, pay, quote, day }) {
    if (view !== 'play' || g.level !== level || g.day !== day) return;
    const earned = pay + g.coins;
    const inSet = ((level - 1) % 5) + 1, away = 5 - inSet;
    const place = first && level % 10 === 0 ? words().places[Scenes.place(level + 1)] : '';
    const name = save.prefs.name.trim();
    const chestText = words().toChest[Math.min(2, away)];
    const card = openSheet(`
      <h2>${day ? t('dailyDone') : t('done', { n: level })}</h2>
      <p>${name ? t('doneName', { name: esc(name) }) : t('doneAnon')}</p>
      <div class="big-stars" role="img" aria-label="${got} / 3">${[1, 2, 3].map(() => star('no')).join('')}</div>
      <div class="big-score" data-n="0">0</div>
      ${record ? `<span class="record">${t('record')}</span>` : ''}
      <div class="facts"><div>${t('bestCombo')}<b>x${best}</b></div><div>${t('coins')}<b><i class="coin"></i><span id="won" data-n="0">0</span></b></div></div>
      ${first ? `<div class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= inSet ? 'on' : ''} ${i === inSet ? 'fresh' : ''}"></i>`).join('')}${chestSvg(false)}</div><p>${place ? t('newPlace', { place }) : fill(chestText, { n: away })}</p>` : ''}
      ${day ? `<p class="cupline">${ICONS.cup}${t('trophies', { n: monthCups(day) })}</p>` : ''}
      <blockquote>${PIP}<span>${words().quotes[quote % words().quotes.length]}</span></blockquote>
      <div class="acts"><button class="main" id="btn-next">${day ? t('play', { n: save.game?.level || save.level }) : t('next')}</button>
      <div class="row"><button class="plain" id="btn-again">${t('again')}</button><button class="plain" id="btn-tomap">${t('map')}</button></div></div>`);
    card.classList.add('won');
    // The wallet waits for the coins to fly in.
    Fx.countTo($('#coins'), save.coins - pay, { ms: 0 });
    $('#btn-next').onclick = () => { if (day) openLevel(save.level, save.game); else onward(level, first); };
    $('#btn-again').onclick = () => openLevel(level, null, day);
    $('#btn-tomap').onclick = () => { closeSheet(); showMap(); };
    Fx.play('win');
    Fx.buzz([30, 60, 30, 60, 60]);
    Fx.confetti();
    const live = () => card.isConnected;
    await wait(500);
    const all = card.querySelectorAll('.big-stars .star');
    for (let i = 0; i < got && live(); i++) {
      all[i].classList.replace('no', 'hit');
      Fx.play('star', i);
      const [x, y] = Fx.middle(all[i]);
      Fx.burst(x, y, 26, ['#ffc62e', '#ffe27a', '#fff', '#ff8a2b']);
      await wait(430);
    }
    if (!live()) return setCoins(save.coins);
    Fx.countTo(card.querySelector('.big-score'), score, { ms: 1000, tick: true });
    await wait(900);
    if (!live()) return setCoins(save.coins);
    Fx.countTo($('#won'), earned, { ms: 600 });
    Fx.coins($('#won'), $('#wallet'), 10, () => setCoins(save.coins));
  }

  // ---------- the daily challenge
  const monthCups = day => Object.keys(save.trophies).filter(d => d.startsWith(day.slice(0, day.lastIndexOf('-') + 1))).length;
  function winDaily(day, got) {
    const fresh = !save.trophies[day];
    const pay = fresh ? 150 + 25 * got : 20;
    save.trophies[day] = Math.max(save.trophies[day] || 0, got);
    save.dayGame = null;
    save.coins += pay;
    const quote = save.quotes++;
    store();
    const { level, score, best } = g;
    setTimeout(() => showWin({ level, score, best, got, first: false, record: false, pay, quote, day }), 1900);
  }
  function showDaily() {
    const now = today(), [y, m, d] = now.split('-').map(Number);
    const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
    const on = save.dayGame?.day === now;
    const cells = Array.from({ length: days }, (_, i) => {
      const n = i + 1, id = `${y}-${m}-${n}`, cup = save.trophies[id];
      return `<button data-day="${id}" class="${cup ? 'cupday' : ''} ${n === d ? 'today' : ''}" ${n > d ? 'disabled' : ''} aria-label="${n} ${words().months[m - 1]}">${cup ? ICONS.cup : n}</button>`;
    }).join('');
    openSheet(`<h2>${t('daily')}</h2><p>${t('dailyLine')}</p>
      <div class="month"><b>${words().months[m - 1]}</b><span>${ICONS.cup}${monthCups(now)} / ${days}</span></div>
      <div class="cal">${words().weekdays.map(w => `<i>${w}</i>`).join('')}${'<s></s>'.repeat(lead)}${cells}</div>
      <button class="main" id="btn-today">${on ? t('dailyOn') : save.trophies[now] ? t('again') : t('dailyPlay')}</button>`, true);
    const go = day => openLevel(save.level, save.dayGame?.day === day ? save.dayGame : null, day);
    $('#btn-today').onclick = () => go(now);
    document.querySelectorAll('[data-day]').forEach(b => { b.onclick = () => go(b.dataset.day); });
  }

  // ---------- the lucky wheel: eight prizes, all equally likely
  const WHEEL = [{ coins: 100 }, { hints: 1 }, { coins: 50 }, { coins: 300 }, { shuffles: 1 }, { coins: 150 }, { hints: 2 }, { coins: 500 }];
  function wheelSvg() {
    const colours = ['#ff5b3a', '#ffc62e', '#27b8a4', '#a765e8', '#ff8a2b', '#3f8cff', '#ff4f79', '#1fa672'];
    const at = (a, r) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)].map(n => n.toFixed(1)).join(' ');
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="#8a5a34"/>${WHEEL.map((p, i) => {
      const a = (i - 0.5) * Math.PI / 4, b = (i + 0.5) * Math.PI / 4;
      const label = p.coins ? `<circle cx="100" cy="28" r="9" fill="#ffe27a" stroke="#d9940a" stroke-width="2.500"/><text x="100" y="54" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" stroke="#33204f" stroke-width="3.500" paint-order="stroke">${p.coins}</text>`
        : `<svg x="87" y="16" width="26" height="26" color="#fff">${p.hints ? ICONS.hint : ICONS.shuffle}</svg><text x="100" y="59" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" stroke="#33204f" stroke-width="3.500" paint-order="stroke">+${p.hints || p.shuffles}</text>`;
      return `<path d="M100 100L${at(a, 91)}A91 91 0 01${at(b, 91)}z" fill="${colours[i]}"/><g transform="rotate(${i * 45} 100 100)">${label}</g>`;
    }).join('')}<circle cx="100" cy="100" r="17" fill="#fffaf0" stroke="#8a5a34" stroke-width="5"/></svg>`;
  }
  function showWheel(goOn = false) {
    openSheet(`<h2>${t('wheel')}</h2><p id="wheel-line">${t('wheelLine')}</p><div class="wheel"><div id="disc">${wheelSvg()}</div><i class="pointer"></i></div><div id="loot"><button class="main" id="btn-spin">${t('spin')}</button></div>`);
    $('#btn-spin').onclick = async () => {
      if (!save.spin) return;
      const i = Math.floor(Math.random() * WHEEL.length), prize = WHEEL[i], level = save.spin;
      // Bank the prize before the show, so closing the game early never loses it.
      save.spin = 0;
      for (const k of Object.keys(prize)) save[k] += prize[k];
      store();
      $('#btn-spin').disabled = true;
      const disc = $('#disc'), end = 360 * 5 - i * 45 + (Math.random() - 0.5) * 30, ms = Fx.calm.matches ? 1 : 3600;
      const turn = disc.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${end}deg)` }], { duration: ms, easing: 'cubic-bezier(.12,.75,.16,1)', fill: 'forwards' });
      let last = 0;
      const ticking = setInterval(() => {
        if (!disc.isConnected) return clearInterval(ticking);
        const k = turn.effect.getComputedTiming().progress ?? 1, step = Math.floor((k * end) / 45);
        if (step !== last) { last = step; Fx.play('tick'); }
      }, 40);
      await turn.finished;
      clearInterval(ticking);
      if (!disc.isConnected) return setCoins(save.coins);
      const [x, y] = Fx.middle(disc);
      Fx.play('open');
      Fx.buzz([40, 50, 90]);
      Fx.burst(x, y - 60, 70, Fx.PARTY, 420);
      Fx.confetti(70);
      if (prize.coins) Fx.coins([x, y], $('#wallet'), 12, () => setCoins(save.coins));
      $('#wheel-line').textContent = t('won');
      $('#loot').innerHTML = `<div class="prizes">${prizes(prize)}</div><button class="main" id="btn-loot">${goOn ? t('next') : t('collect')}</button>`;
      $('#btn-loot').onclick = () => { if (goOn) onward(level, true); else { closeSheet(); showMap(); } };
      $('#btn-loot').focus({ preventScroll: true });
    };
  }

  // ---------- prizes
  const prizes = p => [
    p.coins && `<span class="prize"><i class="coin"></i>+${p.coins}</span>`,
    p.hints && `<span class="prize">${ICONS.hint}+${p.hints}</span>`,
    p.shuffles && `<span class="prize">${ICONS.shuffle}+${p.shuffles}</span>`,
  ].filter(Boolean).join('');
  function grant(p, from) {
    save.hints += p.hints || 0;
    save.shuffles += p.shuffles || 0;
    save.coins += p.coins || 0;
    store();
    if (p.coins) Fx.coins(from, $('#wallet'), 12, () => setCoins(save.coins));
  }

  function showChest(goOn = false) {
    const tier = save.chest / 5;
    const prize = { coins: Math.min(1000, 250 + tier * 50), hints: 1, shuffles: 1 };
    const card = openSheet(`<h2>${t('chest')}</h2><button class="chest" id="chest" aria-label="${t('tapChest')}">${chestSvg(false)}</button><div id="loot"><p>${t('tapChest')}</p></div>`);
    $('#chest').onclick = () => {
      if (!save.chest) return;
      save.chest = 0;
      const box = $('#chest');
      box.classList.add('open');
      box.innerHTML = chestSvg(true);
      const [x, y] = Fx.middle(box);
      Fx.play('open');
      Fx.buzz([40, 50, 90]);
      Fx.burst(x, y - 20, 70, ['#ffc62e', '#ffe27a', '#ff8a2b', '#fff'], 420);
      Fx.confetti(70);
      grant(prize, box);
      $('#loot').innerHTML = `<div class="prizes">${prizes(prize)}</div><button class="main" id="btn-loot">${goOn ? t('next') : t('collect')}</button>`;
      $('#btn-loot').onclick = () => { if (goOn) onward(save.level - 1, true); else { closeSheet(); showMap(); } };
      $('#btn-loot').focus({ preventScroll: true });
    };
    return card;
  }

  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  const giftReady = () => save.gift.last !== today();
  function showGift() {
    const ready = giftReady();
    const day = save.gift.day % 7;
    const done = ready ? day : ((save.gift.day - 1) % 7) + 1;
    openSheet(`<h2>${t('gift')}</h2><div class="days">${GIFTS.map((p, i) => `<div class="${i < done ? 'was' : ready && i === day ? 'today' : ''}">${t('day', { n: i + 1 })}<b>${p.coins ? `<i class="coin"></i>${p.coins}` : ''}${p.hints ? `${ICONS.hint}${p.hints}` : ''}${p.shuffles ? `${ICONS.shuffle}${p.shuffles}` : ''}</b></div>`).join('')}</div>
      <div id="loot"><p>${ready ? t('giftLine') : t('giftDone')}</p>${ready ? `<button class="main" id="btn-open">${t('giftOpen')}</button>` : ''}</div>`, true);
    if (ready) $('#btn-open').onclick = () => {
      if (!giftReady()) return;
      save.gift = { day: save.gift.day + 1, last: today() };
      const from = $('.days .today');
      const [x, y] = Fx.middle(from);
      Fx.play('open');
      Fx.buzz([30, 40, 60]);
      Fx.burst(x, y, 60, Fx.PARTY, 380);
      grant(GIFTS[day], from);
      from.className = 'was';
      $('#btn-gift').classList.remove('new');
      $('#loot').innerHTML = `<div class="prizes">${prizes(GIFTS[day])}</div><button class="main" id="btn-loot">${t('collect')}</button>`;
      $('#btn-loot').onclick = () => { closeSheet(); };
      $('#btn-loot').focus({ preventScroll: true });
    };
  }

  function offer(what, cost, key) {
    const can = save.coins >= cost;
    openSheet(`<h2>${t(what === 'hints' ? 'hint' : 'shuffle')}</h2><p>${can ? t(key, { n: cost }) : t('noCoins')}</p>${can ? `<button class="main" id="btn-buy">${t('buy')}</button>` : ''}`, true);
    if (can) $('#btn-buy').onclick = () => {
      if (save.coins < cost) return;
      setCoins(save.coins - cost);
      save[what]++;
      store();
      closeSheet();
      if (what === 'hints') hint(); else useShuffle();
    };
  }

  function showSkins() {
    openSheet(`<h2>${t('tiles')}</h2><div class="skins">${SKINS.map((s, i) => {
      const own = save.owned.includes(i), short = s.cost - save.coins;
      return `<div class="skin"><div class="tile" style="--side:${s.side};--side2:${s.side2}">${Tiles.svg([31, 34, 20, 9, 39][i])}</div><span>${words().tileNames[i]}${own ? '' : `<small><i class="coin"></i>${s.cost.toLocaleString('en-US').replace(/,/g, ' ')}</small>${short > 0 ? `<small class="short">${t('short', { n: short })}</small>` : ''}`}</span>${
        i === save.skin ? `<button class="plain" disabled>${t('using')}</button>` : own || short <= 0 ? `<button class="plain" data-skin="${i}">${own ? t('use') : t('buy')}</button>` : ''}</div>`;
    }).join('')}</div>`, true);
    document.querySelectorAll('[data-skin]').forEach(b => {
      b.onclick = () => {
        const i = +b.dataset.skin;
        if (!save.owned.includes(i)) {
          if (save.coins < SKINS[i].cost) return;
          setCoins(save.coins - SKINS[i].cost);
          save.owned.push(i);
          const [x, y] = Fx.middle(b);
          Fx.play('open');
          Fx.burst(x, y, 50, [SKINS[i].side, '#ffe27a', '#fff'], 360);
        } else Fx.play('tap');
        save.skin = i;
        store();
        applyPrefs();
        showSkins();
      };
    });
  }

  let installer = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; });
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let offline = false;
  function showSettings() {
    const p = save.prefs;
    const seg = (key, opts) => `<div class="seg" role="group">${opts.map(([v, label]) => `<button data-set="${key}" data-v="${v}" aria-pressed="${String(p[key]) === String(v)}">${label}</button>`).join('')}</div>`;
    const flip = key => `<div class="set"><span>${t(key)}</span>${seg(key, [[true, t('on')], [false, t('off')]])}</div>`;
    const framed = self !== top;
    openSheet(`<h2>${t('settings')}</h2>
      <div class="set"><span>${t('language')}</span>${seg('lang', [['en', 'English'], ['af', 'Afrikaans']])}</div>
      <div class="set"><label for="name">${t('name')}</label><input id="name" maxlength="20" autocomplete="off"></div>
      ${flip('sound')}${navigator.vibrate ? flip('buzz') : ''}${flip('dim')}${flip('nudge')}
      ${framed ? '' : `<div class="set"><span id="offline">${t('offlineNo')}</span></div>`}
      ${framed || installed() ? '' : installer ? `<button class="main" id="btn-install">${t('install')}</button>` : `<p class="note"><b>${t('install')}</b><br>${/iPhone|iPad|Macintosh/.test(navigator.userAgent) ? t('installApple') : t('installOther')}</p>`}`, true);
    $('#name').value = p.name;
    showOffline();
    $('#name').oninput = e => { p.name = e.target.value; store(); };
    document.querySelectorAll('[data-set]').forEach(b => {
      b.onclick = () => {
        const v = b.dataset.v;
        p[b.dataset.set] = v === 'true' ? true : v === 'false' ? false : v;
        store();
        applyPrefs();
        Fx.play('tap');
        if (b.dataset.set === 'lang') showMap();
        showSettings();
      };
    });
    if ($('#btn-install')) $('#btn-install').onclick = () => { installer.prompt(); installer = null; closeSheet(); };
  }

  // ---------- panels
  let canClose = false, back = null;
  function openSheet(html, closable = false) {
    clearTimeout(trip);
    stopTimers();
    if ($('#sheet').hidden) back = document.activeElement;
    canClose = closable;
    const box = $('#sheet');
    box.hidden = false;
    box.innerHTML = `<div class="card${closable ? ' has-x' : ''}" role="dialog" aria-modal="true">${html}${closable ? `<button class="x" aria-label="${t('close')}">${ICONS.close}</button>` : ''}</div>`;
    $('#map').inert = $('#play').inert = true;
    if (closable) box.querySelector('.x').onclick = closeSheet;
    const card = box.firstElementChild;
    card.setAttribute('aria-label', card.querySelector('h2').textContent);
    card.tabIndex = -1;
    card.style.outline = 'none';
    card.focus({ preventScroll: true });
    return card;
  }
  function closeSheet() {
    if ($('#sheet').hidden) return;
    $('#sheet').hidden = true;
    $('#sheet').textContent = '';
    $('#map').inert = $('#play').inert = false;
    if (back?.isConnected) back.focus({ preventScroll: true });
    if (view === 'play' && !over) { setCombo(); armNudge(); }
    if (view === 'map') switchVersion();
  }

  // ---------- moving to a new version
  let updated = false;
  function switchVersion() {
    if (!updated || (!document.hidden && !$('#sheet').hidden)) return false;
    updated = false;
    store();
    try { sessionStorage.setItem('mahjong-resume', `${view}:${g?.day || ''}`); } catch { /* opens on the map instead */ }
    location.reload();
    return true;
  }
  async function showOffline() {
    const line = $('#offline');
    if (!line || !offline) return;
    line.textContent = t('offlineYes');
    const name = (await caches.keys()).filter(k => k.startsWith('mahjong-')).at(-1) || '';
    if (line.isConnected) line.insertAdjacentHTML('beforeend', `<small>${t('version', { n: esc(name.slice(8)) })}</small>`);
  }

  // ---------- wiring
  board.addEventListener('pointerdown', e => {
    const el = e.target.closest('.tile');
    if (el && e.button === 0) { e.preventDefault(); tap(+el.dataset.i); grab(+el.dataset.i, e); }
  });
  addEventListener('pointermove', slide);
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  board.addEventListener('click', e => { // keyboard and screen readers
    const el = e.target.closest('.tile');
    if (el && e.detail === 0) tap(+el.dataset.i);
  });
  $('#btn-undo').onclick = undo;
  $('#btn-hint').onclick = hint;
  $('#btn-shuffle').onclick = useShuffle;
  $('#btn-map').onclick = () => showMap();
  $('#btn-play').onclick = () => { if (save.game) openLevel(save.game.level, save.game); else openLevel(save.level); };
  $('#btn-gift').onclick = showGift;
  $('#btn-daily').onclick = showDaily;
  $('#btn-tiles').onclick = showSkins;
  $('#btn-settings').onclick = showSettings;
  $('#road').onclick = e => {
    const n = e.target.closest('.node');
    if (!n || n.disabled) return;
    const level = +n.dataset.level;
    openLevel(level, save.game?.level === level ? save.game : null);
  };
  $('#sheet').onclick = e => { if (canClose && e.target === $('#sheet')) closeSheet(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && canClose) closeSheet(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopTimers(); store(); }
    else if (view === 'play' && !over && $('#sheet').hidden) { setCombo(); armNudge(); }
    else if (view === 'map') $('#btn-gift').classList.toggle('new', giftReady());
  });
  const watch = new ResizeObserver(fit);
  watch.observe(board);

  // ---------- starting up
  function start(data) {
    data = data || {};
    load(data.save);
    document.body.insertAdjacentHTML('afterbegin', Tiles.defs());
    $('#btn-map').innerHTML = ICONS.map;
    $('#btn-settings').innerHTML = ICONS.settings;
    $('#btn-gift').innerHTML = ICONS.gift;
    $('#btn-daily').innerHTML = ICONS.daily;
    $('#btn-tiles').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="11" y="6" width="28" height="38" rx="5" fill="var(--side2)"/><rect x="9" y="3" width="28" height="37" rx="5" fill="#fffaf0" stroke="#b9a67e"/><svg x="10" y="4" width="26" height="35" viewBox="0 0 60 78"><use href="#f34"/></svg></svg>`;
    applyPrefs();
    setCoins(save.coins, false);
    let resume = '', resumeDay = false;
    try { [resume, resumeDay] = (sessionStorage.getItem('mahjong-resume') || '').split(':'); sessionStorage.removeItem('mahjong-resume'); } catch { /* start on the map */ }
    if (save.level === 1) openLevel(1, save.game); // a first visit goes straight into play
    else if ((data.view || resume) === 'play' && (data.day || resumeDay) && save.dayGame) openLevel(save.dayGame.level, save.dayGame);
    else if ((data.view || resume) === 'play' && save.game) openLevel(save.game.level, save.game);
    else showMap();
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ save, view, day: g?.day }));
  if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});

  if ('serviceWorker' in navigator && self === top && /^https?:$/.test(location.protocol)) {
    const sw = navigator.serviceWorker;
    // Save the game for offline play. On a weak connection this can fail part
    // way, so keep trying until the whole game is on the phone.
    const keepOffline = async (tries = 0) => {
      try {
        const r = await sw.register('sw.js', { updateViaCache: 'none' });
        const w = r.active || r.waiting || r.installing;
        await new Promise((ok, no) => {
          const look = () => { if (r.active) ok(); else if (w.state === 'redundant') no(new Error('not saved')); };
          w.addEventListener('statechange', look);
          look();
        });
        offline = true;
        showOffline();
        checkForUpdate();
      } catch { setTimeout(() => keepOffline(tries + 1), Math.min(60000, 3000 * 2 ** tries)); }
    };
    keepOffline();

    // Look for a new version on opening, on coming back to the game, when the
    // internet returns, and now and then while it stays open.
    let checked = 0;
    const checkForUpdate = async () => {
      if (Date.now() - checked < 60000) return;
      checked = Date.now();
      try { await (await sw.getRegistration())?.update(); } catch { checked = 0; }
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
    addEventListener('online', () => { checked = 0; checkForUpdate(); });
    setInterval(checkForUpdate, 30 * 60000);

    // A new version has taken over: switch to it as soon as she is not mid-level.
    let first = !sw.controller;
    sw.addEventListener('controllerchange', () => {
      if (first) { first = false; return; }
      updated = true;
      if (document.hidden || view === 'map') switchVersion();
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) switchVersion(); });
    navigator.storage?.persist?.().catch(() => {});
  }
}
