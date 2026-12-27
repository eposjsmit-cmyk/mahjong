/* Run with: node dev/test.js
   Checks that levels are well formed, can be cleared, and pay out sensibly. */
const fs = require('fs');
const path = require('path');
const L = require('../levels.js');
let failed = 0;
const check = (name, ok, info = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? `  (${info})` : ''}`);
};
const LAST = 400;
const levels = Array.from({ length: LAST }, (_, i) => ({ n: i + 1, tiles: L.build(i + 1) }));

check('shapes are symmetrical', L.SHAPES.every(s => s.every(r => r.length === s[0].length && r === [...r].reverse().join(''))));

check('tiles always come in matching pairs', levels.every(({ tiles }) => {
  const n = {};
  tiles.forEach(t => { const k = L.matchKey(t.f); n[k] = (n[k] || 0) + 1; });
  return Object.values(n).every(c => c % 2 === 0);
}));

check('no two tiles share a place', levels.every(({ tiles }) => new Set(tiles.map(t => `${t.x},${t.y},${t.z}`)).size === tiles.length));

check('upper tiles rest on four tiles', levels.every(({ tiles }) => tiles.every(t => t.z === 0 ||
  tiles.filter(o => o.z === t.z - 1 && Math.abs(o.x - t.x) === 1 && Math.abs(o.y - t.y) === 1).length === 4)));

check('the same level is always dealt the same', [1, 7, 60, 333].every(n => JSON.stringify(L.build(n)) === JSON.stringify(L.build(n))));

check('boards are at most 7 tiles wide and 7 high', levels.every(({ tiles }) => tiles.every(t => t.x <= 12 && t.y <= 12)));

// An independent rule check, written differently from the one in the game.
function canTake(tiles, i) {
  const t = tiles[i];
  const live = tiles.filter((o, j) => j !== i && !o.gone);
  const overlaps = (o, x) => o.x < x + 2 && o.x + 2 > x && o.y < t.y + 2 && o.y + 2 > t.y;
  return !t.gone && !live.some(o => o.z > t.z && overlaps(o, t.x)) &&
    !(live.some(o => o.z === t.z && overlaps(o, t.x - 2)) && live.some(o => o.z === t.z && overlaps(o, t.x + 2)));
}
check('free tiles agree with an independent check', levels.slice(0, 80).every(({ tiles }) => {
  const free = new Set(L.freeTiles(tiles));
  return tiles.every((_, i) => canTake(tiles, i) === free.has(i));
}));

// Play every level through: careless (random pairs) and with hints only.
const r = L.rng(99);
function play(tiles, choose) {
  let shuffles = 0, moves = 0;
  while (tiles.some(t => !t.gone)) {
    const pair = choose(tiles);
    if (!pair) {
      if (++shuffles > 20) return null;
      L.shuffle(tiles, r);
      if (!L.pairsNow(tiles).length) return null;
      continue;
    }
    const [a, b] = pair;
    if (!canTake(tiles, a) || !canTake(tiles, b) || L.matchKey(tiles[a].f) !== L.matchKey(tiles[b].f)) return null;
    tiles[a].gone = tiles[b].gone = true;
    moves++;
  }
  return { shuffles, moves };
}
const copy = t => t.map(x => ({ ...x }));
const careless = levels.map(({ tiles }) => play(copy(tiles), t => { const p = L.pairsNow(t); return p[Math.floor(r() * p.length)]; }));
check('careless play always finishes, using free shuffles', careless.every(Boolean),
  `average ${(careless.reduce((n, x) => n + (x ? x.shuffles : 0), 0) / LAST).toFixed(2)} shuffles a level`);

const sample = levels.filter(l => l.n <= 60 || l.n % 10 === 0);
const guided = sample.map(({ tiles }) => play(copy(tiles), t => L.hint(t, r)));
check('following hints finishes every level', guided.every(Boolean),
  `${guided.filter(x => x && !x.shuffles).length} of ${sample.length} without a shuffle`);

let slowest = 0;
for (const n of [48, 98, 198]) { const t = L.build(n); const s = performance.now(); L.hint(t); slowest = Math.max(slowest, performance.now() - s); }
check('a hint is quick', slowest < 150, `${slowest.toFixed(0)} ms at worst`);

// Stacked leftovers that cannot be solved in place must still shuffle.
const tower = [0, 1, 2, 3].map(z => ({ x: 4 + (z % 2), y: 4 + (z % 2), z, f: z < 2 ? 5 : 9, g: 0, gone: false }));
L.shuffle(tower, r);
check('a leftover tower can be shuffled free', L.pairsNow(tower).length > 0);

// Fireworks and gifts, and the daily challenge.
const count = (tiles, s) => tiles.filter(t => t.s === s).length / 2;
check('fireworks and gifts come in matching pairs, as many as planned', levels.every(({ n, tiles }) => {
  const p = L.plan(n), of = s => tiles.filter(t => t.s === s).map(t => L.matchKey(t.f)).sort();
  return count(tiles, 1) === p.boom && count(tiles, 2) === p.gift && [1, 2].every(s => of(s).every((k, i, a) => a.filter(x => x === k).length % 2 === 0));
}));
const days = Array.from({ length: 366 }, (_, i) => { const d = new Date(2027, 0, 1 + i); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; });
const dailies = days.map(d => L.daily(d));
check('a year of daily puzzles can be finished', dailies.every(t => play(copy(t), x => L.hint(x, r))));
check('every daily puzzle is different', new Set(dailies.map(t => JSON.stringify(t))).size === days.length);
check('a day always has the same puzzle', JSON.stringify(L.daily('2027-3-14')) === JSON.stringify(dailies[days.indexOf('2027-3-14')]));

// A firework may clear blocked tiles; the rest must still be finishable.
const blasted = levels.slice(3, 203).map(({ tiles }) => {
  const t = copy(tiles);
  let shuffles = 0;
  while (t.some(x => !x.gone)) {
    const pair = L.hint(t, r);
    if (!pair) { if (++shuffles > 20) return null; L.shuffle(t, r); continue; }
    const boom = pair.some(i => t[i].s === 1);
    for (const i of pair) { t[i].gone = true; t[i].s = 0; }
    const extra = boom && (r() < 0.5 ? L.hint(t, r) || L.anyPair(t) : L.anyPair(t));
    if (extra) { if (L.matchKey(t[extra[0]].f) !== L.matchKey(t[extra[1]].f)) return null; for (const i of extra) t[i].gone = true; }
  }
  return { shuffles };
});
check('levels can be finished with fireworks going off', blasted.every(Boolean));

// Stars for players of different speeds; a missed window halves the combo.
function starsAt(seconds) {
  const got = [0, 0, 0];
  for (let i = 0; i < 3000; i++) {
    const pairs = L.plan(1 + (i % 60)).pairs;
    let combo = 0, score = 0;
    for (let m = 0; m < pairs; m++) {
      const wait = seconds * Math.exp(0.6 * Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r()));
      for (let w = wait; w > L.WINDOW && combo; w -= L.WINDOW) combo = Math.floor(combo / 2);
      score += L.points(++combo);
    }
    got[L.stars(score, pairs) - 1]++;
  }
  return got.map(n => Math.round(n / 30));
}
for (const s of [3, 5, 8, 12]) console.log(`     about ${s} s a pair: 1/2/3 stars = ${starsAt(s).join(' / ')} %`);

for (const n of [1, 2, 3, 5, 8, 10, 15, 20, 30, 48, 60, 100]) {
  const t = levels[n - 1].tiles;
  console.log(`     level ${n}: ${t.length} tiles, ${new Set(t.map(x => x.f)).size} faces, ${Math.max(...t.map(x => x.z)) + 1} layers, ${L.pairsNow(t).length} pairs open`);
}

// The offline list must name files that exist, and every file the page uses.
const root = path.join(__dirname, '..');
if (fs.existsSync(path.join(root, 'sw.js'))) {
  const listed = [...fs.readFileSync(path.join(root, 'sw.js'), 'utf8').matchAll(/^  '\.\/([^']*)':/gm)].map(m => m[1]).filter(Boolean);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const used = [...html.matchAll(/(?:src|href)="([^":#]+)"/g)].map(m => m[1]);
  check('offline files all exist', listed.every(f => fs.existsSync(path.join(root, f))));
  check('the version stamp matches the files', require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'stamp.mjs'), '--check']).status === 0);
  check('browsers are told not to recolour the game in dark mode', /<meta name="color-scheme" content="light dark">/.test(html) && /color-scheme: light dark;/.test(fs.readFileSync(path.join(root, 'style.css'), 'utf8')));
  check('everything the page loads is kept offline', used.every(f => listed.includes(f)), used.filter(f => !listed.includes(f)).join());
}
if (fs.existsSync(path.join(root, 'text.js'))) {
  const T = require('../text.js');
  const shape = o => JSON.stringify(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v, (String(v).match(/\{\w+\}/g) || []).sort()]).sort());
  check('English and Afrikaans have the same texts', shape(T.en) === shape(T.af));
}
console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
