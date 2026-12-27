/* Levels: shapes, dealing and the matching rules. No screen code in here.

   A tile is { x, y, z, f, g, s, gone }. x and y are in half tiles, z is the layer,
   f is the face, g marks a golden tile and s a special one: 1 is a firework,
   2 hides a gift. Faces:
     0-8 characters, 9-17 bamboo, 18-26 dots, 27-30 winds, 31-33 dragons,
     34-37 flowers (any flower matches any flower), 38-41 seasons (same).
   Every level is worked out from its number, so level 12 is always the same. */
const Levels = (() => {
  // Left-right symmetrical outlines. Upper layers are stacked on top by code.
  const SHAPES = [
    ['####', '####'],
    ['.##.', '####', '.##.'],
    ['####', '####', '####'],
    ['..#..', '.###.', '#####', '.###.', '..#..'],
    ['.###.', '#####', '#####', '.###.'],
    ['..#..', '.###.', '#####', '##.##', '##.##'],
    ['#.#.#', '#####', '#####', '#####'],
    ['.##.', '####', '####', '####', '.##.'],
    ['#####', '.###.', '..#..', '.###.', '#####'],
    ['#####', '#####', '#####', '#####', '#####'],
    ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'],
    ['##...##', '###.###', '#######', '.#####.', '###.###', '##...##'],
    ['..##..', '.####.', '######', '######', '.####.', '..##..'],
    ['...#...', '..###..', '.#####.', '#######', '..###..', '..###..'],
    ['######', '######', '##..##', '##..##', '######', '######'],
    ['..###..', '.#####.', '###.###', '##...##', '###.###', '.#####.', '..###..'],
    ['#..#..#', '##.#.##', '#######', '#######', '#######', '.#####.'],
    ['#######', '.#####.', '..###..', '..###..', '.#####.', '#######'],
    ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'],
    ['...#...', '..###..', '#######', '.#####.', '.#####.', '###.###', '##...##'],
    ['.#####.', '#######', '#######', '#######', '#######', '.#####.'],
    ['..###..', '.#####.', '.#####.', '.#####.', '#######', '#######', '...#...'],
    ['##.#.##', '#######', '#######', '.#####.', '#######', '#######', '##.#.##'],
    ['######', '######', '######', '######', '######', '######', '######'],
    ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'],
    ['#######', '##.#.##', '#######', '#######', '#######', '##.#.##', '#######'],
  ];
  const MAX_LAYERS = 5;
  const WINDOW = 12; // seconds to find the next pair and keep the combo

  function rng(seed) {
    let a = (seed * 2654435761) | 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (r, list) => list[Math.floor(r() * list.length)];
  function mix(r, list) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  const matchKey = f => (f < 34 ? f : f < 38 ? 34 : 35);

  // ---------- how big and how varied each level is
  const isBonus = level => level % 5 === 0;
  const isBig = level => level > 10 && level % 10 === 8;
  function plan(level) {
    let pairs = Math.round(6 + 3 * Math.pow(level - 1, 0.75));
    if (isBig(level)) pairs = Math.round(pairs * 1.2);
    if (isBonus(level)) pairs = Math.round(pairs * 0.85);
    pairs = Math.max(6, Math.min(48, pairs));
    const kinds = Math.min(36, pairs, Math.round(4 + level * 0.9));
    const gold = level < 3 ? 0 : isBonus(level) ? Math.round(pairs * 0.3) : 1 + (level % 3 === 0 ? 1 : 0);
    const extra = isBonus(level) ? 1 : 0;
    const boom = level < 4 ? 0 : (level < 20 ? 1 : 2) + extra;
    const gift = level < 7 ? 0 : 1 + extra;
    return { pairs, kinds, gold, boom, gift };
  }

  // ---------- stacking a shape
  const size = rows => rows.join('').split('#').length - 1;

  function capacity(rows) {
    let layer = new Set();
    rows.forEach((row, y) => [...row].forEach((c, x) => c === '#' && layer.add(`${x * 2},${y * 2}`)));
    let n = layer.size;
    for (let z = 1; z < MAX_LAYERS && layer.size; z++) { layer = new Set(resting(layer).map(p => p.join())); n += layer.size; }
    return n;
  }

  // Places in the next layer that rest on four tiles of this one.
  function resting(layer) {
    const out = [];
    for (const key of layer) {
      const [x, y] = key.split(',').map(Number);
      if (layer.has(`${x + 2},${y}`) && layer.has(`${x},${y + 2}`) && layer.has(`${x + 2},${y + 2}`)) out.push([x + 1, y + 1]);
    }
    return out;
  }

  function stack(rows, target, r) {
    const width = rows[0].length * 2 - 2;
    const middle = rows.length - 1;
    const spots = [];
    let layer = new Set();
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (c === '#') { layer.add(`${x * 2},${y * 2}`); spots.push({ x: x * 2, y: y * 2, z: 0 }); }
    }));
    for (let z = 1; z < MAX_LAYERS && spots.length < target; z++) {
      const open = resting(layer);
      if (!open.length) break;
      const far = ([x, y]) => Math.abs(x - width / 2) + Math.abs(y - middle) * 0.9;
      const halves = open.filter(([x]) => x <= width / 2).sort((a, b) => far(a) - far(b));
      const share = Math.ceil(halves.length * (0.65 + r() * 0.35));
      layer = new Set();
      for (const [x, y] of halves.slice(0, share)) {
        const both = x === width / 2 ? [x] : [x, width - x];
        if (spots.length + both.length > target) continue;
        for (const at of both) { layer.add(`${at},${y}`); spots.push({ x: at, y, z }); }
      }
    }
    if (spots.length % 2) { // drop one uncovered tile, from the middle column if we can
      const near = neighbours(spots);
      const loose = spots.map((_, i) => i).filter(i => !near[i].above.length);
      const mid = loose.filter(i => spots[i].x === width / 2);
      spots.splice((mid.length ? mid : loose).at(-1), 1);
    }
    return spots;
  }

  // ---------- which tiles block which
  function neighbours(tiles) {
    return tiles.map(t => {
      const n = { above: [], left: [], right: [] };
      tiles.forEach((o, i) => {
        if (Math.abs(o.y - t.y) >= 2) return;
        if (o.z > t.z && Math.abs(o.x - t.x) < 2) n.above.push(i);
        else if (o.z === t.z && o.x === t.x - 2) n.left.push(i);
        else if (o.z === t.z && o.x === t.x + 2) n.right.push(i);
      });
      return n;
    });
  }
  const isFree = (i, near, there) =>
    there[i] && !near[i].above.some(j => there[j]) &&
    (!near[i].left.some(j => there[j]) || !near[i].right.some(j => there[j]));

  function freeTiles(tiles, near = neighbours(tiles)) {
    const there = tiles.map(t => !t.gone);
    return tiles.map((_, i) => i).filter(i => isFree(i, near, there));
  }

  function pairsNow(tiles, near) {
    const free = freeTiles(tiles, near);
    const out = [];
    free.forEach((a, i) => {
      for (const b of free.slice(i + 1)) if (matchKey(tiles[a].f) === matchKey(tiles[b].f)) out.push([a, b]);
    });
    return out;
  }

  /* An order in which these places can be emptied two at a time, or null.
     Dealing matching faces along it means the board can always be cleared. */
  function clearingOrder(spots, r, tries = 60) {
    const near = neighbours(spots);
    for (let t = 0; t < tries; t++) {
      const there = spots.map(() => true);
      const order = [];
      while (order.length * 2 < spots.length) {
        const free = spots.map((_, i) => i).filter(i => isFree(i, near, there));
        if (free.length < 2) break;
        mix(r, free);
        free.sort((a, b) => (spots[b].z - spots[a].z) * (r() < 0.5 ? 1 : 0)); // lean towards the top of the pile
        const [a, b] = free;
        there[a] = there[b] = false;
        order.push([a, b]);
      }
      if (order.length * 2 === spots.length) return order;
    }
    return null;
  }

  // ---------- dealing a level
  function facePairs({ pairs, kinds }, level, r) {
    // Characters come later: they are the hardest to tell apart.
    const early = [9, 11, 13, 18, 20, 22, 24, 26, 27, 31, 32, 33];
    const pool = level < 5 ? early : Array.from({ length: 34 }, (_, i) => i).filter(f => f >= 9 || level > 12);
    const keys = mix(r, pool.slice()).slice(0, kinds);
    if (level >= 6) keys.splice(0, Math.min(2, keys.length), 34, 35);
    const out = [];
    for (let i = 0; i < pairs; i++) {
      const key = keys[i % keys.length];
      if (key < 34) out.push([key, key]);
      else out.push(mix(r, key === 34 ? [34, 35, 36, 37] : [38, 39, 40, 41]).slice(0, 2));
    }
    return mix(r, out);
  }

  function build(level, want = plan(level), seed = level) {
    for (let attempt = 0; ; attempt++) {
      const r = rng(seed * 1000 + attempt);
      const target = want.pairs * 2;
      const fits = SHAPES.filter(s => size(s) <= target * 0.92 && capacity(s) >= target);
      const wide = fits.sort((a, b) => size(b) - size(a)).slice(0, 9);
      const rows = level === 1 ? SHAPES[0] : wide[(seed * 4 + attempt) % wide.length];
      const spots = stack(rows, target, r);
      const order = clearingOrder(spots, r);
      if (!order) continue;
      const faces = facePairs({ ...want, pairs: order.length }, level, r);
      const tiles = spots.map(p => ({ ...p, f: 0, g: 0, s: 0, gone: false }));
      order.forEach(([a, b], i) => {
        tiles[a].f = faces[i][0];
        tiles[b].f = faces[i][1];
        if (i < want.gold) tiles[a].g = tiles[b].g = 1;
      });
      // Spread the special pairs through the level.
      const specials = [...Array(want.boom).fill(1), ...Array(want.gift).fill(2)];
      specials.forEach((s, k) => {
        const i = want.gold + Math.floor(((order.length - want.gold) * 0.8 * (k + 0.5)) / specials.length);
        for (const t of order[i]) tiles[t].s = s;
      });
      // Prefer a deal with a few pairs open at the start.
      const open = level === 1 ? 1 : level < 40 ? 4 : 3;
      if (attempt < 40 && pairsNow(tiles).length < open) continue;
      return tiles;
    }
  }

  // The daily challenge: the same board for everyone, a little bigger towards Sunday.
  function daily(day) {
    const [y, m, d] = day.split('-').map(Number);
    const weekday = (new Date(y, m - 1, d).getDay() + 6) % 7;
    return build(20, { pairs: 18 + weekday * 2, kinds: 16 + weekday, gold: 2, boom: 1, gift: 2 }, y * 372 + m * 31 + d);
  }

  /* Rearrange what is left so that it can be cleared. Keeps the places if it
     can; if the last tiles are piled on each other, lays them out flat. */
  function shuffle(tiles, r = Math.random) {
    const left = tiles.filter(t => !t.gone);
    const byKey = new Map();
    for (const t of left) {
      const k = matchKey(t.f);
      byKey.set(k, [...(byKey.get(k) || []), { f: t.f, g: t.g, s: t.s || 0 }]);
    }
    const faces = [];
    for (const list of byKey.values()) for (let i = 0; i < list.length; i += 2) faces.push([list[i], list[i + 1]]);
    let spots = left.map(({ x, y, z }) => ({ x, y, z }));
    let order = clearingOrder(spots, r);
    if (!order) {
      const base = tiles.filter(t => t.z === 0);
      const cx = Math.max(...base.map(t => t.x)) / 2;
      const top = Math.max(...base.map(t => t.y));
      const cols = Math.min(4, Math.max(2, Math.floor(cx) + 1));
      const lines = Math.ceil(left.length / cols);
      const y0 = Math.max(0, Math.round(top / 2 - (lines - 1)));
      spots = left.map((_, i) => ({ x: Math.round(cx - (cols - 1)) + (i % cols) * 2, y: y0 + Math.floor(i / cols) * 2, z: 0 }));
      order = clearingOrder(spots, r);
    }
    mix(r, faces);
    order.forEach(([a, b], i) => {
      Object.assign(left[a], spots[a], faces[i][0]);
      Object.assign(left[b], spots[b], faces[i][1]);
    });
    return tiles;
  }

  // A pair to suggest, choosing one that does not lead to a dead end if possible.
  function hint(tiles, r = Math.random) {
    const near = neighbours(tiles);
    const options = mix(r, pairsNow(tiles, near));
    for (const [a, b] of options) {
      for (let t = 0; t < 12; t++) {
        const copy = tiles.map((x, i) => ({ ...x, gone: x.gone || i === a || i === b }));
        for (;;) {
          const next = pairsNow(copy, near);
          if (!next.length) break;
          const [c, d] = pick(r, next);
          copy[c].gone = copy[d].gone = true;
        }
        if (copy.every(x => x.gone)) return [a, b];
      }
    }
    return options[0] || null;
  }

  // Any two matching tiles, blocked or not: what a firework falls back on.
  function anyPair(tiles) {
    const by = new Map();
    for (const [i, t] of tiles.entries()) {
      if (t.gone) continue;
      const k = matchKey(t.f);
      if (by.has(k)) return [by.get(k), i];
      by.set(k, i);
    }
    return null;
  }

  // ---------- scoring
  const HOT = 8; // from this combo on, points count double
  const base = combo => 100 + 20 * Math.min(combo - 1, 10);
  const points = combo => base(combo) * (combo >= HOT ? 2 : 1);
  function starMarks(pairs) {
    let top = 0;
    for (let i = 1; i <= pairs; i++) top += base(i); // double points are a bonus on top
    const low = pairs * 100;
    return [low + (top - low) * 0.15, low + (top - low) * 0.4].map(n => Math.round(n / 10) * 10);
  }
  const spinAfter = level => level % 3 === 0 && !isBonus(level); // a lucky wheel, on levels without a chest
  const stars = (score, pairs) => 1 + starMarks(pairs).filter(m => score >= m).length;

  return {
    SHAPES, WINDOW, HOT, plan, spinAfter, anyPair, daily, isBonus, isBig, build, shuffle, hint, neighbours, freeTiles, pairsNow,
    matchKey, points, starMarks, stars, rng, capacity, size,
  };
})();
if (typeof module !== 'undefined') module.exports = Levels;
