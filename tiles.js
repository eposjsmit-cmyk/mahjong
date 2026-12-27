/* The tile pictures, drawn once as SVG symbols #f0 to #f41 and reused. */
const Tiles = (() => {
  const RED = '#c9202f', GREEN = '#12804a', BLUE = '#1d4fa8', INK = '#1c2b4a';
  const CJK = "'Noto Serif CJK TC','Noto Serif TC','Songti TC','Noto Sans CJK TC','PingFang TC','Microsoft JhengHei',serif";

  const dot = (x, y, r, c) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.66}" fill="#fff6dd"/><circle cx="${x}" cy="${y}" r="${r * 0.4}" fill="${c}"/>`;
  const stick = (x, y, h, c, turn = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-4.6" y="${-h / 2}" width="9.2" height="${h}" rx="4" fill="${c}"/><rect x="-2.4" y="${-h / 2 + 3}" width="2.2" height="${h - 6}" rx="1.1" fill="#fff" opacity=".45"/><rect x="-5.6" y="-1.6" width="11.2" height="3.2" rx="1.6" fill="${c}"/></g>`;
  const glyph = (t, x, y, size, c) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}" font-family="${CJK}">${t}</text>`;
  const number = (n, c) => `<text x="4.5" y="18" font-size="18" font-weight="800" fill="${c}" font-family="system-ui,sans-serif">${n}</text>`;
  const art = body => `<g transform="translate(9.5 13) scale(.8)">${body}</g>`;

  const G = GREEN, B = BLUE, R = RED;
  const DOTS = [
    [[30, 40, 25, R]],
    [[30, 19, 15, G], [30, 60, 15, B]],
    [[13, 15, 11.5, B], [30, 40, 11.5, R], [47, 65, 11.5, G]],
    [[16, 20, 12.5, B], [44, 20, 12.5, G], [16, 60, 12.5, G], [44, 60, 12.5, B]],
    [[14, 16, 11, B], [46, 16, 11, G], [30, 40, 11, R], [14, 64, 11, G], [46, 64, 11, B]],
    [[17, 13, 11, G], [43, 13, 11, G], [17, 40, 11, R], [43, 40, 11, R], [17, 67, 11, R], [43, 67, 11, R]],
    [[11, 9, 8.6, G], [30, 18, 8.6, G], [49, 27, 8.6, G], [18, 48, 9.6, R], [42, 48, 9.6, R], [18, 70, 9.6, R], [42, 70, 9.6, R]],
    [10, 30, 50, 70].flatMap(y => [[18, y, 9.4, B], [42, y, 9.4, B]]),
    [[13, G], [40, R], [67, B]].flatMap(([y, c]) => [10, 30, 50].map(x => [x, y, 9.4, c])),
  ];
  const STICKS = [
    [],
    [[30, 20, 34, G], [30, 60, 34, B]],
    [[30, 20, 34, B], [15, 60, 34, G], [45, 60, 34, G]],
    [[15, 20, 34, G], [45, 20, 34, B], [15, 60, 34, B], [45, 60, 34, G]],
    [[12, 20, 34, G], [48, 20, 34, B], [30, 40, 34, R], [12, 60, 34, B], [48, 60, 34, G]],
    [10, 30, 50].flatMap(x => [[x, 20, 34, G], [x, 60, 34, B]]),
    [[30, 11, 22, R], ...[10, 30, 50].flatMap(x => [[x, 40, 24, G], [x, 68, 24, B]])],
    [[6, 20, 34, G], [22, 20, 34, G, 24], [38, 20, 34, G, -24], [54, 20, 34, G], [6, 60, 34, B], [22, 60, 34, B, -24], [38, 60, 34, B, 24], [54, 60, 34, B]],
    [[10, G], [30, R], [50, B]].flatMap(([x, c]) => [12, 40, 68].map(y => [x, y, 24, c])),
  ];
  const bird = `
    <path d="M22 50C12 60 6 70 4 80c10-3 20-10 27-20z" fill="${BLUE}"/><path d="M26 54c-6 9-9 17-9 25 9-5 15-12 18-22z" fill="${RED}"/>
    <path d="M18 40c0-14 9-22 20-22 12 0 18 9 16 21-2 13-13 22-24 20-7-1-12-9-12-19z" fill="${GREEN}"/>
    <path d="M22 40c7-3 15-1 20 6-6 8-15 9-19 3z" fill="#7fc99b"/><circle cx="42" cy="17" r="12" fill="${GREEN}"/>
    <path d="M52 13l12 5-12 5z" fill="#f0a51e"/><circle cx="45" cy="15" r="3.4" fill="#fff"/><circle cx="46" cy="15" r="1.8" fill="${INK}"/>
    <path d="M36 7c-1-5 1-8 4-10M41 5c1-4 3-6 7-7" stroke="${RED}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M34 58v14m8-15v14" stroke="#d9861a" stroke-width="3" stroke-linecap="round"/>`;

  const petals = (n, cx, cy, rx, ry, off, c, mid, midR) =>
    Array.from({ length: n }, (_, i) => `<ellipse cx="${cx}" cy="${cy - off}" rx="${rx}" ry="${ry}" fill="${c}" transform="rotate(${(360 / n) * i} ${cx} ${cy})"/>`).join('') +
    `<circle cx="${cx}" cy="${cy}" r="${midR}" fill="${mid}"/>`;
  const stem = '<path d="M30 48c1 12 0 20-1 26" stroke="#2c8a4b" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M30 64c7-9 14-10 19-9-2 8-9 13-19 13zM29 70c-7-8-13-9-18-8 2 7 8 12 18 12z" fill="#45a862"/>';
  const FLOWERS = [
    stem + petals(5, 30, 32, 9.5, 11, 13, '#ee4f86', '#ffd34d', 6.5),
    stem + petals(6, 30, 32, 7, 14, 13, '#8c4fc4', '#ffe58a', 6),
    stem + petals(14, 30, 32, 4, 13, 14, '#f59a16', '#a64a12', 8.5),
    '<path d="M20 76V8M40 76V20" stroke="#2c8a4b" stroke-width="7" stroke-linecap="round"/><path d="M16 30h8M16 52h8M36 42h8M36 62h8" stroke="#1c6a38" stroke-width="3"/><path d="M21 18c10-12 20-13 30-10-6 10-16 14-30 10zM20 40C10 30 2 30-3 33c5 9 13 12 23 7zM41 34c7-9 14-9 21-7-4 8-11 11-21 7zM40 56c8-8 15-7 21-4-5 7-12 9-21 4z" fill="#45a862"/>',
  ];
  const SEASONS = [
    '<path d="M30 74V34" stroke="#2c8a4b" stroke-width="5.5" stroke-linecap="round"/><path d="M30 44C10 44 4 30 5 14c18 0 26 12 25 30z" fill="#5cc06d"/><path d="M30 38c0-18 9-28 26-28 1 18-8 29-26 28z" fill="#2f9f55"/><path d="M10 76c8-8 32-8 40 0z" fill="#8a5a34"/>',
    `${Array.from({ length: 10 }, (_, i) => `<path d="M30 4l5 11H25z" fill="#f59a16" transform="rotate(${36 * i} 30 40)"/>`).join('')}<circle cx="30" cy="40" r="20" fill="#ffc62e"/><circle cx="24" cy="37" r="2.5" fill="#8a4a10"/><circle cx="36" cy="37" r="2.5" fill="#8a4a10"/><path d="M23 45c4 5 10 5 14 0" stroke="#8a4a10" stroke-width="2.6" fill="none" stroke-linecap="round"/>`,
    '<path d="M30 6c5 7 7 11 7 16 5-2 9-3 14-2-2 5-2 8-1 12 4 0 6 1 9 4-6 3-9 6-11 11-6-1-10 0-14 4v23h-6V51c-4-4-9-5-15-4-1-5-5-8-11-11 3-3 6-4 10-4 0-4-1-7-3-12 5-1 10 0 15 2 0-5 1-9 6-16z" fill="#dd5a1c"/><path d="M30 18v34M30 34l12-7M30 34l-12-7M30 46l13-6M30 46l-13-6" stroke="#a63a0c" stroke-width="2.4" stroke-linecap="round"/>',
    `<g stroke="#3a8fd8" stroke-width="5" stroke-linecap="round" fill="none">${[0, 60, 120].map(a => `<path d="M30 10v60M22 17l8 8 8-8M22 63l8-8 8 8" transform="rotate(${a} 30 40)"/>`).join('')}</g>`,
  ];

  function face(f) {
    if (f < 9) return number(f + 1, INK) + glyph('一二三四五六七八九'[f], 33, 38, 30, INK) + glyph('萬', 31, 70, 32, RED);
    if (f === 9) return number(1, GREEN) + art(bird);
    if (f < 18) return number(f - 8, GREEN) + art(STICKS[f - 9].map(a => stick(...a)).join(''));
    if (f < 27) return number(f - 17, BLUE) + art(DOTS[f - 18].map(a => dot(...a)).join(''));
    if (f < 31) return number('ESWN'[f - 27], RED) + glyph('東南西北'[f - 27], 31, 64, 46, INK);
    if (f === 31) return glyph('中', 30, 59, 54, RED);
    if (f === 32) return glyph('發', 30, 58, 50, GREEN);
    if (f === 33) return `<rect x="11" y="13" width="38" height="52" rx="5" fill="none" stroke="${BLUE}" stroke-width="5"/><rect x="19" y="21" width="22" height="36" rx="3" fill="none" stroke="${BLUE}" stroke-width="2.6"/>`;
    const flower = f < 38;
    return `<rect width="60" height="78" rx="8" fill="${flower ? '#ffe0e9' : '#dcefff'}"/><g transform="translate(5.5 5.5) scale(.82 .85)">${(flower ? FLOWERS : SEASONS)[(f - 34) % 4]}</g>`;
  }

  const defs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${
    Array.from({ length: 42 }, (_, f) => `<symbol id="f${f}" viewBox="0 0 60 78">${face(f)}</symbol>`).join('')}</defs></svg>`;
  const svg = f => `<svg viewBox="0 0 60 78" aria-hidden="true"><use href="#f${f}"/></svg>`;
  return { defs, svg };
})();
