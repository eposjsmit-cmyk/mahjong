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
  const star = cls => `<svg class="star ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${STAR}</svg>`;
  const icon = body => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const line = d => icon(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
  const ICONS = {
    map: line('M14.5 5L7.5 12l7 7'),
    close: line('M6 6l12 12M18 6L6 18'),
    undo: line('M8 5L3.5 9.5 8 14M4 9.5h10a5.5 5.5 0 010 11h-4'),
    shuffle: line('M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c2 0 3.300-1.600 4.400-3.500M13.600 10.200C14.600 8.400 15.700 7 17.500 7H21M18.500 4L21.500 7l-3 3M18.500 14l3 3-3 3'),
    hint: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500a7.500 7.500 0 00-4.300 13.600c.8.700 1.100 1.400 1.100 2.400h6.400c0-1 .3-1.700 1.100-2.400A7.500 7.500 0 0012 1.500z" fill="#ffc62e" stroke="#b97700" stroke-width="1.500"/><path d="M9.300 19.600h5.400M10.300 22h3.400" stroke="#33204f" stroke-width="2" stroke-linecap="round"/><path d="M8.300 8.500c.3-1.700 1.400-2.800 3-3.200" stroke="#fff" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>',
    settings: icon(`${[0, 45, 90, 135].map(a => `<rect x="10" y="1.500" width="4" height="21" rx="1.500" transform="rotate(${a} 12 12)"/>`).join('')}<circle cx="12" cy="12" r="7.500"/><circle cx="12" cy="12" r="3.200" fill="#fffaf0"/>`),
    gift: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14C14 14 9 10 11 6s10-1 13 8c3-9 11-12 13-8s-3 8-13 8z" fill="none" stroke="#c4371b" stroke-width="3.500"/><rect x="7" y="21" width="34" height="23" rx="3" fill="#ff5b3a"/><path d="M24 21h17v20a3 3 0 01-3 3H24z" fill="#dd4124"/><rect x="4" y="13" width="40" height="10" rx="3" fill="#ff7d52"/><path d="M20 13h8v31h-8z" fill="#ffc62e"/></svg>',
  };
  const chestSvg = open => `<svg viewBox="0 0 100 90" aria-hidden="true">${open
    ? '<path d="M12 40C8 14 24 4 50 4s42 10 38 36z" fill="#7a431c"/><path d="M20 38C18 20 30 12 50 12s32 8 30 26z" fill="#4d280e"/><ellipse cx="50" cy="42" rx="34" ry="13" fill="#ffc62e"/><circle cx="34" cy="36" r="8" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/><circle cx="52" cy="31" r="9" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/><circle cx="68" cy="37" r="8" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/>'
    : '<path d="M8 42C8 18 24 10 50 10s42 8 42 32z" fill="#b8692f"/><path d="M50 10c26 0 42 8 42 32H62c2-14-2-26-12-32z" fill="#94501f"/>'}
    <path d="M8 42h84v38a6 6 0 01-6 6H14a6 6 0 01-6-6z" fill="#c67738"/><path d="M58 42h34v38a6 6 0 01-6 6H58z" fill="#a35a25"/><path d="M8 42h84v8H8z" fill="#ffc62e"/><path d="M16 42h9v44h-9zM75 42h9v44h-9z" fill="#ffc62e"/><rect x="41" y="40" width="18" height="22" rx="4" fill="#ffe27a" stroke="#d9940a" stroke-width="2"/><circle cx="50" cy="49" r="3" fill="#7a431c"/><path d="M48.500 50h3l1 7h-5z" fill="#7a431c"/></svg>`;

  // ---------- saving
  const fresh = () => ({
    v: 1, level: 1, stars: {}, best: {}, coins: 200, hints: 5, shuffles: 3, skin: 0, owned: [0],
    gift: { day: 0, last: '' }, seen: {}, chest: 0, quotes: 0, game: null,
    prefs: { lang: 'en', sound: true, buzz: true, dim: true, nudge: true, name: '' },
  });
  let save = fresh();
  function load(from) {
    let old = from;
    try { old = old || JSON.parse(localStorage.getItem(KEY)); } catch { /* start fresh */ }
    if (!old || old.v !== 1) return;
    const base = fresh();
    save = { ...base, ...old, prefs: { ...base.prefs, ...old.prefs }, gift: { ...base.gift, ...old.gift } };
    if (!save.game || !Array.isArray(save.game.tiles)) save.game = null;
  }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode: play on */ } };

  // ---------- words
  const words = () => Texts[save.prefs.lang] || Texts.en;
  const fill = (s, v = {}) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
  const t = (key, v) => fill(words()[key], v);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const tileName = tile => {
    const name = tile.f < 27 ? fill(words().tileSuits[Math.floor(tile.f / 9)], { n: (tile.f % 9) + 1 }) : words().tileOthers[tile.f - 27];
    return tile.g ? `${name}, ${t('golden')}` : name;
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
  function showMap() {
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
    if (save.chest) showChest();
    else if (giftReady() && cur > 1) showGift();
  }

  // ---------- playing a level
  let g = null, els = [], near = [], sel = null, over = true;
  const board = $('#board');

  function openLevel(level, saved) {
    closeSheet();
    view = 'play';
    g = saved || { level, tiles: Levels.build(level), score: 0, combo: 0, best: 0, coins: 0, history: [], wrong: 0 };
    save.game = g;
    store();
    if (switchVersion()) return; // comes straight back to this level
    over = false;
    sel = null;
    $('#map').hidden = true;
    $('#play').hidden = false;
    $('#backdrop').innerHTML = Scenes.svg(Scenes.place(g.level), 'back');
    const kind = Levels.isBonus(g.level) ? t('bonus') : Levels.isBig(g.level) ? t('big') : '';
    $('#level-name').innerHTML = `<span>${t('level', { n: g.level })}${kind ? `<small>${kind}</small>` : ''}</span>`;
    drawBoard(true);
    drawTools();
    drawMeter(false);
    setCombo(false);
    teach();
    armNudge();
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
    el.innerHTML = Tiles.svg(tile.f);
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
    $('#fill').style.width = `${at < 0 ? 100 : ((at + (g.score - low) / (m[at] - low)) / 3) * 100}%`;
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
    box.classList.toggle('hot', g.combo >= 8);
    if (g.combo > 1) box.querySelector('b').textContent = t('combo', { n: g.combo });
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
    if (g.level === 1) { tip(t('tipPair'), 0); light(Levels.hint(g.tiles)); return; }
    if (g.level === 2 && once('free', t('tipFree'), 8000)) return;
    if (g.tiles.some(x => x.g) && once('gold', t('tipGold'))) return;
    if (g.level === 4 && once('combo', t('tipCombo'))) return;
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

  const PRAISE_AT = [3, 5, 8, 11, 15, 20];
  function match(a, b) {
    sel = null;
    light(null);
    const pair = [a, b], boxes = pair.map(i => Fx.middle(els[i])), size = els[a].offsetWidth;
    pair.forEach(i => { g.tiles[i].gone = true; });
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
      Fx.float(`+${pts}`, mx, my);
      if (gold) Fx.coins([mx, my], $('#wallet'), 6, () => { setCoins(save.coins + gold); store(); });
      const p = PRAISE_AT.indexOf(combo);
      if (p >= 0) {
        const r = board.getBoundingClientRect();
        Fx.float(words().praise[p], r.left + r.width / 2, r.top + r.height * 0.3, 'praise');
      }
    }, Fx.calm.matches ? 0 : 320);
    drawMeter();
    drawTools();
    if (left) {
      setCombo();
      refresh();
      if (g.level === 1) { if (g.history.length < 3) light(Levels.hint(g.tiles)); else hideTip(); }
      if (!Levels.pairsNow(g.tiles, near).length) {
        const here = g;
        over = true;
        clearTimeout(comboTimer);
        setTimeout(() => tip(t('noPairs')), 500);
        setTimeout(() => { if (g === here && view === 'play') { over = false; shuffle(); } }, 1700);
      }
      store();
    } else win(gold);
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
    const { level, score, best, coins } = g;
    const first = level === save.level;
    const got = Levels.stars(score, pairsTotal());
    const pay = first ? 50 + 25 * got : 20 + 10 * got;
    const record = !first && score > (save.best[level] || 0);
    save.stars[level] = Math.max(save.stars[level] || 0, got);
    save.best[level] = Math.max(save.best[level] || 0, score);
    if (first) {
      save.level++;
      if (Levels.isBonus(level)) save.chest = level;
    }
    save.game = null;
    const quote = save.quotes++;
    // Bank the coins now, so closing the game early never loses them.
    save.coins += pay;
    store();
    setTimeout(() => showWin({ level, score, best, got, first, record, earned: pay + coins, pay, quote }), 1500);
  }

  async function showWin({ level, score, best, got, first, record, earned, pay, quote }) {
    if (view !== 'play' || g.level !== level) return;
    const inSet = ((level - 1) % 5) + 1, away = 5 - inSet;
    const place = first && level % 10 === 0 ? words().places[Scenes.place(level + 1)] : '';
    const name = save.prefs.name.trim();
    const chestText = words().toChest[Math.min(2, away)];
    const card = openSheet(`
      <h2>${t('done', { n: level })}</h2>
      <p>${name ? t('doneName', { name: esc(name) }) : t('doneAnon')}</p>
      <div class="big-stars" role="img" aria-label="${got} / 3">${[1, 2, 3].map(() => star('no')).join('')}</div>
      <div class="big-score" data-n="0">0</div>
      ${record ? `<span class="record">${t('record')}</span>` : ''}
      <div class="facts"><div>${t('bestCombo')}<b>x${best}</b></div><div>${t('coins')}<b><i class="coin"></i><span id="won" data-n="0">0</span></b></div></div>
      ${first ? `<div class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= inSet ? 'on' : ''} ${i === inSet ? 'fresh' : ''}"></i>`).join('')}${chestSvg(false)}</div><p>${place ? t('newPlace', { place }) : fill(chestText, { n: away })}</p>` : ''}
      <blockquote>${words().quotes[quote % words().quotes.length]}</blockquote>
      <div class="acts"><button class="main" id="btn-next">${t('next')}</button>
      <div class="row"><button class="plain" id="btn-again">${t('again')}</button><button class="plain" id="btn-tomap">${t('map')}</button></div></div>`);
    card.classList.add('won');
    // The wallet waits for the coins to fly in.
    Fx.countTo($('#coins'), save.coins - pay, { ms: 0 });
    $('#btn-next').onclick = () => { if (save.chest) showChest(true); else openLevel(first ? save.level : Math.min(level + 1, save.level)); };
    $('#btn-again').onclick = () => openLevel(level);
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
      $('#btn-loot').onclick = () => { if (goOn) openLevel(save.level); else { closeSheet(); showMap(); } };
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
    try { sessionStorage.setItem('mahjong-resume', view); } catch { /* opens on the map instead */ }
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
    if (el && e.button === 0) { e.preventDefault(); tap(+el.dataset.i); }
  });
  board.addEventListener('click', e => { // keyboard and screen readers
    const el = e.target.closest('.tile');
    if (el && e.detail === 0) tap(+el.dataset.i);
  });
  $('#btn-undo').onclick = undo;
  $('#btn-hint').onclick = hint;
  $('#btn-shuffle').onclick = useShuffle;
  $('#btn-map').onclick = showMap;
  $('#btn-play').onclick = () => { if (save.game) openLevel(save.game.level, save.game); else openLevel(save.level); };
  $('#btn-gift').onclick = showGift;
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
    $('#btn-tiles').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="11" y="6" width="28" height="38" rx="5" fill="var(--side2)"/><rect x="9" y="3" width="28" height="37" rx="5" fill="#fffaf0" stroke="#b9a67e"/><svg x="10" y="4" width="26" height="35" viewBox="0 0 60 78"><use href="#f34"/></svg></svg>`;
    applyPrefs();
    setCoins(save.coins, false);
    const g0 = save.game;
    let resume = '';
    try { resume = sessionStorage.getItem('mahjong-resume'); sessionStorage.removeItem('mahjong-resume'); } catch { /* start on the map */ }
    if (g0 && !g0.tiles.some(x => !x.gone)) save.game = null;
    if (save.level === 1) openLevel(1, save.game); // a first visit goes straight into play
    else if ((data.view || resume) === 'play' && save.game) openLevel(save.game.level, save.game);
    else showMap();
  }
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ save, view }));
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
