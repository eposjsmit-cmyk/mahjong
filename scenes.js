/* The six places on the map. Each is one tall picture, used behind ten levels
   on the map and behind the board while playing. Light comes from the top left. */
const Scenes = (() => {
  const each = (list, fn) => list.map(fn).join('');
  const hill = (y, a, b, c, shade) =>
    `<path d="M0 ${y}C70 ${y - a} 140 ${y - a} 210 ${y - 6}S350 ${y - b} 400 ${y - 18}V1000H0z" fill="${c}"/><path d="M210 ${y - 6}C270 ${y + 26} 350 ${y - b + 46} 400 ${y + 26}V1000H120C190 ${y + 130} 190 ${y + 40} 210 ${y - 6}z" fill="${shade}" opacity=".5"/>`;
  const cloud = (x, y, s, o = 0.85) =>
    `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity="${o}"><ellipse cx="0" cy="0" rx="46" ry="17"/><circle cx="-16" cy="-12" r="18"/><circle cx="12" cy="-18" r="24"/></g>`;
  const blossom = (x, y, s, c, light) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0c4-26 2-46 0-70l12-2c-2 26 0 48 6 72z" fill="#7b4a35"/><circle cx="-26" cy="-84" r="30" fill="${c}"/><circle cx="26" cy="-88" r="32" fill="${c}"/><circle cx="0" cy="-114" r="34" fill="${c}"/><circle cx="-10" cy="-120" r="20" fill="${light}"/><circle cx="-34" cy="-90" r="13" fill="${light}"/></g>`;
  const pine = (x, y, s, c, snow = '') =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-5" y="-14" width="10" height="16" fill="#5a3a2c"/>${each([[0, 34], [-24, 28], [-46, 21]], ([dy, w]) => `<path d="M0 ${dy - 58}C${w * 0.4} ${dy - 34} ${w * 0.7} ${dy - 20} ${w} ${dy - 10}H${-w}C${-w * 0.7} ${dy - 20} ${-w * 0.4} ${dy - 34} 0 ${dy - 58}z" fill="${c}"/>${snow ? `<path d="M0 ${dy - 58}C${w * 0.3} ${dy - 40} ${w * 0.4} ${dy - 34} ${w * 0.5} ${dy - 28}Q0 ${dy - 36} ${-w * 0.5} ${dy - 28}C${-w * 0.4} ${dy - 34} ${-w * 0.3} ${dy - 40} 0 ${dy - 58}z" fill="${snow}"/>` : ''}`)}</g>`;
  const dots = (n, seed, y0, y1, fn) => Array.from({ length: n }, (_, i) => {
    const a = Math.sin((i + 1) * 127.1 + seed) * 43758.5, b = Math.sin((i + 1) * 311.7 + seed) * 24634.6;
    return fn(8 + (a - Math.floor(a)) * 384, y0 + (b - Math.floor(b)) * (y1 - y0), i);
  }).join('');
  const bloom = c => (x, y, i) => `<g transform="translate(${x} ${y})"><circle r="7" fill="${c[i % c.length]}"/><circle r="2.8" fill="#ffe27a"/></g>`;

  const PLACES = [
    { // garden
      sky: ['#5fc6ea', '#d8f4f2'], ink: '#0e4a45', path: '#fff3cf',
      art: () => `<circle cx="78" cy="120" r="46" fill="#ffe27a"/><circle cx="78" cy="120" r="34" fill="#fff2b3"/>${cloud(280, 130, 1.1)}${cloud(120, 280, 0.8)}${cloud(330, 360, 0.6)}
        ${hill(470, 70, 40, '#9bd9a0', '#7cc58d')}${hill(600, 30, 80, '#5cbb74', '#43a262')}${blossom(70, 640, 1, '#f58bb0', '#ffc0d5')}${blossom(338, 690, 1.2, '#f2709c', '#ffb0c8')}
        ${hill(760, 60, 30, '#36a05c', '#25834a')}${dots(26, 3, 790, 985, bloom(['#ff6f91', '#fff', '#ffb238', '#c77dff']))}`,
    },
    { // seaside
      sky: ['#35a8e0', '#c9f1f7'], ink: '#0b4260', path: '#fffbe6',
      art: () => `<circle cx="320" cy="130" r="44" fill="#fff0a8"/>${cloud(110, 160, 1.1)}${cloud(300, 300, 0.7)}<path d="M0 420h400v300H0z" fill="#1c8fc4"/><path d="M0 500q50-14 100 0t100 0 100 0 100 0v240H0z" fill="#22a9d0"/><path d="M0 590q50-14 100 0t100 0 100 0 100 0v160H0z" fill="#4cc7da"/>
        <g transform="translate(120 470)"><path d="M-44 0h92c-6 20-18 26-30 26h-36c-14 0-22-10-26-26z" fill="#c33b3b"/><path d="M2-6v-84c26 22 42 52 46 84z" fill="#fff"/><path d="M-4-6v-70c-20 20-32 44-34 70z" fill="#ffe3b0"/></g>
        <path d="M0 700c60-34 130-34 200-14s140 14 200-20v334H0z" fill="#f4dba2"/><path d="M0 700c60-34 130-34 200-14s140 14 200-20v18c-60 34-130 36-200 20S60 690 0 722z" fill="#fff" opacity=".8"/><path d="M200 760c70 20 140 6 200-20v260H120c60-60 90-150 80-240z" fill="#e6c37e" opacity=".6"/>
        <g transform="translate(330 860)"><path d="M-8 0c-2-70-10-120-34-170l14-6c26 50 38 106 40 176z" fill="#9a6a3c"/>${each([-70, -30, 10, 50, 95, 140, 185], a => `<path d="M-36-172c24-22 54-24 84-4-32-2-58 4-84 4z" fill="${a % 20 ? '#2f9d58' : '#47b76c'}" transform="rotate(${a} -36 -172)"/>`)}</g>
        ${dots(9, 5, 800, 980, (x, y, i) => (i % 2 ? `<path d="M${x} ${y}l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ff7f5c"/>` : `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="#fff" opacity=".9"/>`))}`,
    },
    { // mountains
      sky: ['#6f9fe6', '#e2ecff'], ink: '#1c2f5e', path: '#fff',
      art: () => `<circle cx="80" cy="140" r="38" fill="#fff6cf"/>${cloud(300, 150, 1)}${cloud(140, 330, 0.7)}
        <path d="M-20 640L110 330c8-16 22-16 30 0l70 150 60-110c8-14 20-14 28 0l140 270z" fill="#8a9bd0"/><path d="M125 318c6 0 11 4 15 12l70 150-34 160h-90l50-170-26-60z" fill="#6f80ba"/><path d="M88 384l22-54c8-16 22-16 30 0l26 56-18-8-14 16-16-14-14 12z" fill="#fff"/><path d="M250 400l20-30c8-14 20-14 28 0l24 46-20-10-12 14-14-14-12 8z" fill="#fff"/>
        ${hill(640, 40, 70, '#5b8f8a', '#467873')}${each([[40, 690, 1], [100, 720, 1.2], [300, 680, 1.1], [360, 720, 1.4]], ([x, y, s]) => pine(x, y, s, '#2b6a5e'))}${hill(780, 50, 30, '#3f7d6b', '#2f6656')}${each([[60, 880, 1.6], [350, 900, 1.8]], ([x, y, s]) => pine(x, y, s, '#1f5549'))}${dots(12, 9, 860, 985, bloom(['#fff', '#b9c8ff']))}`,
    },
    { // sunset
      sky: ['#e2496d', '#ffc56b'], ink: '#5c1636', path: '#ffe9b8',
      art: () => `<circle cx="200" cy="430" r="104" fill="#ffd87a"/><circle cx="200" cy="430" r="78" fill="#ffeaa6"/><g opacity=".5">${cloud(90, 190, 1, 0.7)}${cloud(310, 270, 0.9, 0.7)}</g>
        ${hill(560, 30, 60, '#c2456b', '#a5355f')}${hill(660, 50, 20, '#8f2f5b', '#742450')}<g fill="#4a1840"><path d="M92 700c4-40 0-70-16-104l10-4c10 20 16 36 18 54 6-22 14-40 26-56l9 5c-22 32-28 66-27 105z"/><ellipse cx="66" cy="586" rx="56" ry="15"/><ellipse cx="140" cy="580" rx="50" ry="14"/><ellipse cx="104" cy="566" rx="56" ry="15"/></g>
        ${hill(740, 24, 50, '#5b1d49', '#47143b')}<g stroke="#2f0d2b" stroke-width="5" fill="none" stroke-linecap="round"><path d="M286 640q12-12 22 0q10-12 22 0M322 610q8-8 15 0q7-8 15 0"/></g>${dots(30, 4, 830, 990, (x, y) => `<path d="M${x} ${y}q-3-16-8-22M${x} ${y}q1-16 0-26M${x} ${y}q4-14 9-20" stroke="#e58a4a" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)}`,
    },
    { // winter night
      sky: ['#1b2a63', '#5a6fb8'], ink: '#101a44', path: '#dfe9ff',
      art: () => `${dots(46, 8, 20, 520, (x, y, i) => `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3) * 0.8}" fill="#fff"/>`)}<circle cx="308" cy="140" r="46" fill="#fff6d6"/><circle cx="294" cy="128" r="9" fill="#ecdcae"/><circle cx="322" cy="154" r="7" fill="#ecdcae"/>
        ${hill(560, 70, 50, '#8fa3dc', '#7488c6')}${each([[50, 640, 1], [340, 620, 1.1], [290, 650, 0.8]], ([x, y, s]) => pine(x, y, s, '#2f4d7e', '#fff'))}${hill(680, 40, 60, '#c5d3f5', '#a4b7e6')}
        <g transform="translate(110 740)"><path d="M-46 0v-46L0-86l46 40V0z" fill="#8a4a38"/><path d="M0-86l46 40V0H10z" fill="#6f382b"/><path d="M-60-40L0-98l60 58-8 10L0-78l-52 48z" fill="#fff"/><rect x="-28" y="-40" width="20" height="20" fill="#ffd45e"/><rect x="10" y="-40" width="20" height="20" fill="#ffd45e"/><path d="M-6 0v-24h14V0z" fill="#4a241c"/></g>
        ${hill(790, 30, 50, '#eaf1ff', '#c9d8f7')}${pine(350, 880, 1.7, '#27426f', '#fff')}`,
    },
    { // lavender hills
      sky: ['#f39bb8', '#fff0d9'], ink: '#4a2368', path: '#fff6dc',
      art: () => `<circle cx="90" cy="180" r="50" fill="#fff3b8"/>${cloud(290, 150, 1)}${cloud(170, 330, 0.7)}${hill(500, 60, 30, '#c9a3dd', '#b189cc')}${hill(620, 30, 70, '#a778cc', '#8d5fb8')}
        <g transform="translate(300 600)"><path d="M-18 0l6-70h24l6 70z" fill="#fff"/><path d="M2-70h10l6 70H4z" fill="#e3d5e8"/><path d="M-16-70h32L0-90z" fill="#b5474d"/><g stroke="#7b4a35" stroke-width="4"><path d="M0-66l44-30M0-66l-44 30M0-66l30 44M0-66l-30-44"/></g></g>
        ${hill(740, 50, 40, '#7f4fb0', '#693d99')}${each([0, 1, 2, 3, 4, 5, 6], i => `<path d="M${-60 + i * 80} 1000Q${100 + i * 34} 860 ${140 + i * 22} 752" stroke="${i % 2 ? '#b98be0' : '#5b318a'}" stroke-width="18" fill="none" opacity=".55"/>`)}${dots(34, 2, 830, 990, (x, y) => `<path d="M${x} ${y}v-18" stroke="#3f8a55" stroke-width="2.6"/><ellipse cx="${x}" cy="${y - 24}" rx="4.6" ry="11" fill="#d7b0f5"/>`)}`,
    },
  ];
  // Small things that drift past: [picture, how it moves, how many, size, seconds].
  const petal = '<path d="M12 2c7 4 9 12 0 20C3 14 5 6 12 2z" fill="#ff9dbd"/><path d="M12 5c1 5 1 10 0 15" stroke="#fff" stroke-width="1.2" opacity=".7"/>';
  const gull = '<path d="M1 9q6-8 11 1 5-9 11-1-6-3-11 5-5-8-11-5z" fill="#fff" stroke="#8fb4c4" stroke-width=".8"/>';
  const balloon = '<path d="M12 1c7 0 10 5 10 9 0 5-6 8-8 11h-4C8 18 2 15 2 10c0-4 3-9 10-9z" fill="#ff5b3a"/><path d="M12 1c3 3 4 6 4 9 0 5-2 8-3 11h-2c-1-3-3-6-3-11 0-3 1-6 4-9z" fill="#ffc62e"/><path d="M9.500 21.500h5V24h-5z" fill="#8a5a34"/>';
  const lantern = '<path d="M5 4h14l2 14H3z" fill="#ffb52e"/><path d="M8 4h8l1 14H7z" fill="#ffe58a"/><path d="M4 18h16v2H4z" fill="#b8351a"/>';
  const flake = '<g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/></g>';
  const butterfly = '<g class="flap"><path d="M12 12C7 2 1 3 2 9c0 4 5 5 10 3zM12 12c-6 1-8 5-6 8 2 2 6-1 6-8z" fill="#ff8a2b"/><path d="M12 12c5-10 11-9 10-3 0 4-5 5-10 3zM12 12c6 1 8 5 6 8-2 2-6-1-6-8z" fill="#ffc62e"/></g><path d="M12 8v9" stroke="#4a2368" stroke-width="1.800" stroke-linecap="round"/>';
  const DRIFT = [[petal, 'fall', 8, 20, 11], [gull, 'fly', 3, 46, 19], [balloon, 'fly', 2, 62, 34], [lantern, 'rise', 6, 30, 17], [flake, 'fall', 12, 18, 13], [butterfly, 'fly', 4, 34, 21]];
  const drift = i => {
    const [art, how, n, size, time] = DRIFT[i];
    return `<div class="drifts" aria-hidden="true">${Array.from({ length: n }, (_, k) => {
      const a = (k * 0.618 + 0.13) % 1, b = (k * 0.37 + 0.2) % 1;
      return `<svg class="drift ${how}" viewBox="0 0 24 24" style="${how === 'fly' ? `top:${8 + a * 55}%` : `left:${a * 96}%`};width:${size * (0.75 + b * 0.5)}px;animation-duration:${time * (0.8 + b * 0.5)}s;animation-delay:${-time * a * 1.3}s">${art}</svg>`;
    }).join('')}</div>`;
  };
  const place = level => Math.floor((level - 1) / 10) % PLACES.length;
  const svg = (i, cls = '') => {
    const p = PLACES[i];
    return `<svg class="scene ${cls}" viewBox="0 0 400 1000" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sky${i}${cls}" x2="0" y2="1"><stop stop-color="${p.sky[0]}"/><stop offset=".6" stop-color="${p.sky[1]}"/></linearGradient></defs><rect width="400" height="1000" fill="url(#sky${i}${cls})"/>${p.art()}</svg>`;
  };
  return { PLACES, place, svg, drift };
})();
