/* Doch! en 3D: la interfaz de cada ciudad. Carteles, botones, pausa y final son dibujos vectoriales hechos a la medida de cada elemento;
   aquí están también los que se pintan dentro de la escena: puertas, cartas y contador. No sabe nada de las reglas. */
window.DochSkin = (() => {
  const $ = i => document.getElementById(i), root = document.documentElement, hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  const INK = { W: '#1c2b4a', K: '#3a1626', B: '#0d0a14', H: '#14305a' }, PAPER = { W: '#fbf4e1', K: '#fff8ea', B: '#dff03a', H: '#fdf6e4' }, NEON = '#dff03a', GOLD = '#e9b52c', RED = '#c92f2a';
  const FONT = { W: '"Alfa Slab One"', K: 'Caprasimo', B: 'Anton', H: '"Barlow Condensed"' };
  const city = () => root.dataset.c || 'W';

  /* ---------- piezas ---------- */
  const dia = (x, y, r, f, s = '') => `<path d="M${x - r} ${y}l${r}-${r}l${r} ${r}l-${r} ${r}Z" fill="${f}" ${s}/>`;
  const GL = '<linearGradient id="gl" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".32"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".13"/></linearGradient>';
  // papel: motas sueltas en vez de filtros, que en el móvil salen caros
  const SPK = '<pattern id="sp" width="90" height="90" patternUnits="userSpaceOnUse">' + Array.from({ length: 70 }, (_, i) => `<circle cx="${(hash(i) * 90).toFixed(1)}" cy="${(hash(i, 2) * 90).toFixed(1)}" r="${(.35 + hash(i, 3) * .55).toFixed(2)}" fill="${i % 3 ? '#000' : '#fff'}" opacity="${(.05 + hash(i, 4) * .09).toFixed(2)}"/>`).join('') + '</pattern>';
  const RAUTE = '<pattern id="ra" width="18" height="28" patternUnits="userSpaceOnUse" patternTransform="skewX(-10)"><rect width="18" height="28" fill="#f7f1df"/><path d="M9 0L18 14L9 28L0 14Z" fill="#2b6cb0"/></pattern>';
  const under = (d, y = 5) => `<path d="${d}" transform="translate(0,${y})" fill="#1a0f1c" opacity=".2"/><path d="${d}" transform="translate(0,${y * .5})" fill="#1a0f1c" opacity=".2"/>`;
  const R = (w, h, r = 0, x = 0, y = 0) => r ? `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z` : `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
  const rhombs = (w, h) => { let z = ''; const nx = Math.round((w - 2) / 12) | 1, ny = Math.max(2, Math.round((h - 14) / 11)), dx = (w - 2) / nx, dy = (h - 14) / ny; for (let i = 0; i <= nx; i++) for (const q of [6.5, h - 6.5]) z += dia(1 + i * dx, q, 5.2, i % 2 ? GOLD : RED); for (let i = 1; i < ny; i++) for (const q of [6.5, w - 6.5]) z += dia(q, 7 + i * dy, 5, i % 2 ? RED : GOLD); return z; };
  const ticket = (w, h, r = 7) => `M0 0H${w}V${h / 2 - r}a${r} ${r} 0 0 0 0 ${2 * r}V${h}H0V${h / 2 + r}a${r} ${r} 0 0 0 0-${2 * r}Z`;
  const rope = (w, y, x = 7) => { let z = `<path d="M${x} ${y}H${w - x}" stroke="#e6cf9a" stroke-width="6.500" stroke-linecap="round"/>`; for (let i = x; i < w - x; i += 7) z += `<path d="M${i} ${y + 2.5}l5-5" stroke="#8a6a3a" stroke-width="1.200"/>`; return z; };
  const rivet = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d8b25a" stroke="#6a4c14" stroke-width="1.200"/><path d="M${x - r / 2} ${y + 1.5}l${r}-3" stroke="#6a4c14" stroke-width="1.400"/>`;
  const planks = (w, h) => { let z = ''; for (let i = 0; i < h / 7; i++) z += `<path d="M${hash(i) * w * .5} ${4 + i * 7 + hash(i, 2) * 3}h${w * (.2 + hash(i, 3) * .4)}" stroke="${i % 2 ? '#2a4c80' : '#0f2a52'}" stroke-width="1" opacity=".8"/>`; return z; };
  // color del fondo según lo que cuenta el cartel: normal, frase de oro o fallo
  const field = (c, st) => st === 'gold' ? (c === 'B' ? '#ffd21f' : c === 'H' ? '#b07a12' : '#ffd668') : st === 'bad' ? (c === 'H' ? '#8a4842' : '#f7c0ac') : c === 'H' ? '#17386a' : PAPER[c];

  const KIND = {
    // cartel de arriba
    sign(c, w, h, st) {
      const f = field(c, st), m = w / 2;
      if (c === 'W') { const p = `M10 14Q${m} -12 ${w - 10} 14L${w - 5} ${h - 16}Q${m} ${h + 14} 5 ${h - 16}Z`, q = `M28 23Q${m} 0 ${w - 28} 23L${w - 24} ${h - 23}Q${m} ${h + 3} 24 ${h - 23}Z`; return under(p) + `<path d="${p}" fill="url(#ra)" stroke="${INK.W}" stroke-width="2.500"/><path d="${q}" fill="${f}" stroke="#b98a2c" stroke-width="3"/><path d="${q}" fill="url(#sp)"/><path d="M34 28Q${m} 6 ${w - 34} 28L${w - 31} ${h - 27}Q${m} ${h - 3} 31 ${h - 27}Z" fill="none" stroke="${INK.W}" stroke-width=".9" opacity=".55"/>`; }
      if (c === 'K') { const bell = x => `<g transform="translate(${x},${h + 3})"><path d="M0-6v4" stroke="${INK.K}" stroke-width="2"/><circle cy="4" r="7.500" fill="${GOLD}" stroke="${INK.K}" stroke-width="2"/><circle cx="-3" cy="1.500" r="1.800" fill="#fff" opacity=".7"/><path d="M-7 4h14M0 6v5" stroke="${INK.K}" stroke-width="1.500"/></g>`; return under(R(w, h, 5)) + `<path d="${R(w, h, 5)}" fill="${PAPER.K}" stroke="${INK.K}" stroke-width="2.500"/>${rhombs(w, h)}<path d="${R(w - 26, h - 24, 2, 13, 12)}" fill="${f}" stroke="${INK.K}" stroke-width="1.500"/><path d="${R(w - 26, h - 24, 2, 13, 12)}" fill="url(#sp)"/>${bell(w * .3 - 14)}${bell(w * .7 + 14)}`; }
      if (c === 'B') { const p = `M2 4L${m} 0L${w - 1} 3L${w} ${h / 2}L${w - 2} ${h - 1}L${m} ${h + 1}L1 ${h - 2}L3 ${h / 2}Z`; return `<g transform="rotate(-.7 ${m} ${h / 2})">${under(p)}<path d="${p}" fill="${f}"/><path d="${p}" fill="url(#sp)"/><path d="M${w * .32} 2V${h - 1}M${w * .68} 2V${h - 1}" stroke="#fff" stroke-width="1.500" opacity=".45"/><path d="M${w * .32 + 1.5} 2V${h - 1}M${w * .68 + 1.5} 2V${h - 1}" stroke="#000" stroke-width="1" opacity=".2"/></g><g fill="#17151c"><path d="M-14 8L24-12L32 1L-8 22Z"/><path d="M${w - 24}-12L${w + 14} 8L${w + 8} 22L${w - 32} 1Z"/></g>`; }
      return under(R(w, h - 2, 7, 0, 1)) + `<path d="${R(w, h - 2, 7, 0, 1)}" fill="${f}"/><g opacity="${st ? .35 : 1}">${planks(w, h)}</g><path d="M0 ${h * .24}H${w}M0 ${h * .76}H${w}" stroke="#081630" stroke-width="1.500" opacity=".55"/>${rope(w, 3)}${rope(w, h - 3)}${rivet(13, 18)}${rivet(w - 13, 18)}${rivet(13, h - 18)}${rivet(w - 13, h - 18)}`;
    },
    // placa: el nombre de la ciudad y el del Prosit
    plate(c, w, h) {
      const m = w / 2;
      if (c === 'W') { const p = `M4 8Q${m} -8 ${w - 4} 8L${w} ${h - 8}Q${m} ${h + 8} 0 ${h - 8}Z`, q = `M12 14Q${m} 1 ${w - 12} 14L${w - 10} ${h - 14}Q${m} ${h - 1} 10 ${h - 14}Z`; return under(p) + `<path d="${p}" fill="url(#ra)" stroke="${INK.W}" stroke-width="2.500"/><path d="${q}" fill="${PAPER.W}" stroke="#b98a2c" stroke-width="2.500"/>`; }
      if (c === 'K') return under(R(w, h, 5)) + `<path d="${R(w, h, 5)}" fill="${PAPER.K}" stroke="${INK.K}" stroke-width="2.500"/>${rhombs(w, h)}<path d="${R(w - 22, h - 22, 1, 11, 11)}" fill="${PAPER.K}" stroke="${INK.K}" stroke-width="1.500"/>`;
      if (c === 'B') { const p = `M0 4L${m} 1L${w} 3L${w - 3} ${h - 3}L${w * .4} ${h}L3 ${h - 2}Z`; return `<g transform="rotate(-1.5 ${m} ${h / 2})">${under(p)}<path d="${p}" fill="${NEON}"/><path d="${p}" fill="url(#sp)"/><path d="M${m - 26}-7h52v14h-52Z" fill="#17151c"/></g>`; }
      return under(R(w, h - 6, 6, 0, 3)) + `<path d="${R(w, h - 6, 6, 0, 3)}" fill="#17386a"/>${planks(w, h)}${rope(w, 5, 5)}${rope(w, h - 5, 5)}${rivet(12, h / 2, 4)}${rivet(w - 12, h / 2, 4)}`;
    },
    // tira lisa con la frase
    strip(c, w, h, st) {
      const f = st === 'ok' ? '#d9efc4' : st === 'no' ? '#f9cdbd' : c === 'B' ? '#17131f' : PAPER[c];
      if (c === 'B') { const p = `M0 3L${w} 0L${w - 2} ${h - 2}L2 ${h}Z`; return under(p) + `<path d="${p}" fill="${f}"/>`; }
      return under(R(w, h, 4)) + `<path d="${R(w, h, 4)}" fill="${f}" stroke="${INK[c]}" stroke-width="2.500"/><path d="${R(w, h, 4)}" fill="url(#sp)"/>`;
    },
    // pestañas colgadas del cartel
    tab(c, w, h, st) {
      const cords = st === 'free' || c === 'B' ? '' : `<path d="M${w * .2}-11v12M${w * .8}-11v12" stroke="${c === 'H' ? '#b99a62' : '#8a6a2c'}" stroke-width="2.500"/>`;
      if (c === 'B') return under(R(w, h), 3) + `<path d="${R(w, h)}" fill="#0d0a14"/>${st === 'free' ? `<path d="${R(w, h)}" fill="none" stroke="#fff" stroke-width="1.500"/>` : ''}`;
      return cords + under(R(w, h, 3), 3) + `<path d="${R(w, h, 3)}" fill="${PAPER[c]}" stroke="${c === 'W' ? '#b98a2c' : INK[c]}" stroke-width="${c === 'K' ? 2 : 1.5}"/>`;
    },
    // botones: 0 principal, 1 experto, 2 discreto
    btn(c, w, h, v) {
      const f = { W: ['#e8a62c', '#2b5f9e', '#fbf4e1'], K: [GOLD, RED, '#fff8ea'], B: [NEON, '#ff3f8e', '#17131f'], H: ['#e9bb4c', '#c8352c', '#fdf6e4'] }[c][v], d = { W: ['', '', ''], K: ['#a8761a', '#7c1a18', '#cdbb98'], B: ['', '', ''], H: ['#8a6416', '#7c1a18', '#b7aa88'] }[c][v], tx = c === 'B' ? (v === 2 ? '#fff' : INK.B) : v === 1 ? PAPER[c] : INK[c];
      if (c === 'W') return under(R(w, h, 4), 10) + `<path d="${R(w, h, 4, 0, 6)}" fill="#4a2c12"/><path d="${R(w, h, 4)}" fill="#9a6632" stroke="#4a2c12" stroke-width="1.500"/><path d="M4 3.500H${w - 4}" stroke="#c99458" stroke-width="1.500"/><path d="${R(w - 12, h - 12, 0, 6, 6)}" fill="${f}" stroke="${PAPER.W}" stroke-width="1.800"/><path d="${R(w - 14, h - 14, 0, 7, 7)}" fill="url(#gl)"/>`;
      if (c === 'K') return under(R(w, h, 5), 10) + `<path d="${R(w, h, 5, 0, 6)}" fill="${INK.K}"/><path d="${R(w - 4, h - 1, 4, 2, 5)}" fill="${d}"/><path d="${R(w, h, 5)}" fill="${f}" stroke="${INK.K}" stroke-width="2.500"/><path d="${R(w - 3, h - 3, 4, 1.5, 1.5)}" fill="url(#gl)"/><path d="${R(w - 12, h - 12, 0, 6, 6)}" fill="none" stroke="${tx}" stroke-width="1.300" opacity=".55"/>${[[6, 6], [w - 6, 6], [6, h - 6], [w - 6, h - 6]].map(q => dia(q[0], q[1], 4.5, PAPER.K, `stroke="${INK.K}" stroke-width="1.200"`)).join('')}`;
      if (c === 'B') { const p = ticket(w, h); return under(p, 9) + `<path d="${p}" transform="translate(0,6)" fill="${v === 2 ? '#fff' : '#050309'}"/><path d="${p}" fill="${f}" ${v === 2 ? 'stroke="#fff" stroke-width="1.500"' : ''}/>${v === 2 ? '' : `<path d="${p}" fill="url(#sp)"/>`}<path d="M16 5V${h - 5}M${w - 16} 5V${h - 5}" stroke="${tx}" stroke-width="1.500" stroke-dasharray="3 3.500" opacity=".6"/>`; }
      return under(R(w, h, 9), 10) + `<path d="${R(w, h, 9, 0, 6)}" fill="${INK.H}"/><path d="${R(w - 3, h - 1, 9, 1.5, 5)}" fill="${d}"/><path d="${R(w, h, 9)}" fill="${f}" stroke="${INK.H}" stroke-width="2.500"/><path d="${R(w - 3, h - 3, 8, 1.5, 1.5)}" fill="url(#gl)"/>${[[11, 11], [w - 11, 11], [11, h - 11], [w - 11, h - 11]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="3" fill="#fff" fill-opacity=".5" stroke="${INK.H}" stroke-width="1.200"/>`).join('')}`;
    },
    // botón redondo: pausa y flechas
    round(c, w, h, k) {
      const r = w / 2, a = f => k === 'pause' ? `<path d="M-8-9h5.500V9H-8ZM2.500-9H8V9H2.500Z" fill="${f}"/>` : `<path d="M${k === 'l' ? 5 : -5}-10L${k === 'l' ? -7 : 7} 0L${k === 'l' ? 5 : -5} 10" fill="none" stroke="${f}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; let i;
      if (c === 'W') { let p = ''; for (let j = 0; j < 42; j++) { const t = j / 42 * Math.PI * 2, q = j % 2 ? r : r * .9; p += (j ? 'L' : 'M') + (q * Math.cos(t)).toFixed(1) + ' ' + (q * Math.sin(t)).toFixed(1); } i = `<path d="${p}Z" fill="#c9a441" stroke="#5a4210" stroke-width="1.300"/><circle r="${r * .74}" fill="#1f4f8f"/><circle r="${r * .74}" fill="url(#gl)"/><g transform="scale(.88)">${a(PAPER.W)}</g>`; }
      if (c === 'K') i = `<circle r="${r - 1}" fill="#d8302b" stroke="${INK.K}" stroke-width="2.500"/><circle r="${r - 2}" fill="url(#gl)"/><ellipse cx="${-r * .36}" cy="${-r * .56}" rx="${r * .24}" ry="${r * .14}" fill="#fff" opacity=".8" transform="rotate(-32 ${-r * .36} ${-r * .56})"/>${a(PAPER.K)}`;
      if (c === 'B') i = `<circle r="${r}" fill="#fff"/><circle r="${r - 3}" fill="#ff3f8e"/><g transform="rotate(${k === 'pause' ? 7 : 0})">${a(INK.B)}</g>`;
      if (c === 'H') i = `<circle r="${r}" fill="#d8b25a" stroke="#6a4c14" stroke-width="1.300"/><circle r="${r}" fill="url(#gl)"/>${[0, 1, 2, 3, 4, 5].map(j => `<circle cx="${(r * .84 * Math.cos(j * 1.047 + .5)).toFixed(1)}" cy="${(r * .84 * Math.sin(j * 1.047 + .5)).toFixed(1)}" r="1.900" fill="#6a4c14"/>`).join('')}<circle r="${r * .66}" fill="#17386a" stroke="#6a4c14" stroke-width="1.300"/><g transform="scale(.78)">${a('#fff')}</g>`;
      return `<circle cx="${r}" cy="${r + 4}" r="${r}" fill="#1a0f1c" opacity=".25"/><g transform="translate(${r},${r})">${i}</g>`;
    },
    // pausa: corazón, posavasos, póster y salvavidas. Dibujados sobre 344 x 344
    pause(c, w, h) {
      const k = Math.min(w, h) / 344; let i;
      if (c === 'W') { const d = 'M0 45C-29 24-54 7-54-17C-54-38-39-48-25-48C-12-48-4-41 0-33C4-41 12-48 25-48C39-48 54-38 54-17C54 7 29 24 0 45Z', fl = x => `<g transform="translate(${x},-29)">${[0, 1, 2, 3, 4].map(j => `<circle cx="${(3.2 * Math.cos(j * 1.257)).toFixed(1)}" cy="${(3.2 * Math.sin(j * 1.257)).toFixed(1)}" r="2.300" fill="#8fc1ea"/>`).join('')}<circle r="1.800" fill="#ffd45a"/></g>`; i = `<g transform="translate(172,176) scale(3.150 3.500)"><path d="${d}" transform="translate(0,3)" fill="#54270f"/><path d="${d}" fill="#9c5427"/><path d="${d}" transform="scale(.9) translate(0,-1)" fill="none" stroke="#fffaf0" stroke-width="3" stroke-dasharray=".1 4.600" stroke-linecap="round"/>${fl(-37)}${fl(37)}</g>`; }
      if (c === 'K') i = '<g transform="translate(172,170) rotate(-3)"><circle r="168" cy="6" fill="#b9a88a"/><circle r="168" fill="#f7eed9"/><circle r="168" fill="url(#sp)"/><circle r="146" fill="none" stroke="#c92f2a" stroke-width="7"/><circle r="134" fill="none" stroke="#c92f2a" stroke-width="1.200"/></g>';
      if (c === 'B') i = `<g transform="translate(172,166) rotate(-2)"><path d="M-158-156L0-162L156-157L160 0L154 168L10 173L-155 169L-160 10Z" fill="#17131f" stroke="#fff" stroke-width="1.500"/><path d="M-52-158V168M54-158V168M-158 6H156" stroke="#fff" stroke-width="1.500" opacity=".1"/><g fill="${NEON}"><path d="M-36-11h72v22h-72Z" transform="translate(-146,-150) rotate(-38)"/><path d="M-36-11h72v22h-72Z" transform="translate(146,-150) rotate(36)"/></g></g>`;
      if (c === 'H') { const s = a => { const p = (r, t) => (r * Math.cos(t)).toFixed(1) + ' ' + (r * Math.sin(t)).toFixed(1); return `<path d="M${p(172, a - .26)}A172 172 0 0 1 ${p(172, a + .26)}L${p(130, a + .26)}A130 130 0 0 0 ${p(130, a - .26)}Z" fill="#d8352c"/>`; }; i = `<g transform="translate(172,172)"><circle r="172" cy="7" fill="#a99f8c"/><circle r="172" fill="#fdf8ec"/>${[.785, 2.356, 3.927, 5.498].map(s).join('')}<circle r="151" fill="none" stroke="#fff" stroke-width="18" opacity=".25"/><circle r="131" fill="#0d2344"/><circle r="128" cy="3" fill="#17386a"/></g>`; }
      return `<g transform="translate(${(w - 344 * k) / 2},${(h - 344 * k) / 2}) scale(${k})">${i}</g>`;
    },
    // hojita con lo que queda por repasar
    note(c, w) { const x = w / 2 - 19, f = { W: '#fbf4e1', K: '#fff8ea', B: '#17131f', H: '#fdf6e4' }[c], e = c === 'B' ? '#fff' : INK[c]; return `<g transform="rotate(-6 ${w / 2} 26)"><path d="${R(38, 40, 3, x, 9)}" fill="#1a0f1c" opacity=".35"/><path d="${R(38, 40, 3, x + 3, 4)}" fill="${c === 'B' ? NEON : '#e6d9bd'}" stroke="${e}" stroke-width="1.500"/><path d="${R(38, 40, 3, x, 6)}" fill="${f}" stroke="${e}" stroke-width="2"/><path d="M${x + 7} 38h24" stroke="${c === 'B' ? NEON : '#c92f2a'}" stroke-width="2.500" stroke-linecap="round"/></g>`; },
    // hoja del final: carta de la carpa, cuenta del bar, póster del club y cuaderno de a bordo
    sheet(c, w, h) {
      const f = { W: '#fbf4e1', K: '#fdf6e6', B: '#17131f', H: '#fdf6e4' }[c];
      if (c === 'W') return under(R(w, h, 5), -5) + `<path d="${R(w, h, 5)}" fill="${f}" stroke="${INK.W}" stroke-width="2"/><path d="M1 1H${w - 1}V17H1Z" fill="url(#ra)"/><path d="M1 17.500H${w - 1}" stroke="#b98a2c" stroke-width="2.500"/><path d="M1 19H${w - 1}V${h}H1Z" fill="url(#sp)"/>`;
      if (c === 'K') { const n = Math.round(w / 12); let z = 'M0 10'; for (let i = 0; i <= n; i++) z += `L${(i * w / n).toFixed(1)} ${i % 2 ? 2 : 10}`; z += `V${h}H0Z`; return under(z, -5) + `<path d="${z}" fill="${f}"/><path d="${z}" fill="url(#sp)"/>`; }
      if (c === 'B') { const p = `M0 4L${w * .34} 1L${w * .7} 5L${w} 2V${h}H0Z`; return `<path d="${p}" fill="${f}"/><g fill="${NEON}"><path d="M-35-9.500h70v19h-70Z" transform="translate(26,6) rotate(-9)"/><path d="M-35-9.500h70v19h-70Z" transform="translate(${w - 26},6) rotate(8)"/></g>`; }
      let l = ''; for (let y = 30; y < h; y += 26) l += `M0 ${y}H${w}`; return under(R(w, h, 4), -5) + `<path d="${R(w, h, 4)}" fill="${f}"/><path d="${l}" stroke="#8fb0cf" stroke-width="1" opacity=".4"/><path d="M11 0V${h}" stroke="#d8352c" stroke-width="1.300" opacity=".55"/>${[.16, .84].map(x => `<circle cx="${w * x}" cy="13" r="5" fill="#3c4f78"/>`).join('')}`;
    }
  };
  /* lo que se va llenando hasta el Prosit: [vacío, lleno, contorno, por dónde sube] */
  const JAR = {
    W: [`<path d="M31 19h5q6 0 6 6v11q0 6-6 6h-5" fill="none" stroke="#1c2b4a" stroke-width="4"/><path d="M7 12h25v37q0 3-3 3H10q-3 0-3-3Z" fill="#e4e8ee" stroke="#1c2b4a" stroke-width="2.500"/>`, `<path d="M8.500 17h22v31.500q0 2-2 2h-18q-2 0-2-2Z" fill="#eda828"/><path d="M8.500 15q4-3 8 0t8 0 6 0v6h-22Z" fill="#fff"/><path d="M14 24v23M19.500 24v23M25 24v23" stroke="#b9750f" stroke-width="1.600" opacity=".7"/>`, `<path d="M31 19h5q6 0 6 6v11q0 6-6 6h-5" fill="none" stroke-width="9"/><path d="M7 12h25v37q0 3-3 3H10q-3 0-3-3Z"/>`],
    K: [`<path d="M11 7h20l-1.500 45h-17Z" fill="#e4e0ea" stroke="#3a1626" stroke-width="2.500" stroke-linejoin="round"/>`, `<path d="M12.400 12h17.200l-1.300 38.500H13.700Z" fill="#f2bb34"/><path d="M12.200 11q4-2.500 8 0t9.600 0v7H12.400Z" fill="#fff"/><path d="M16.500 22l.6 24" stroke="#fff" stroke-width="2" opacity=".7"/>`, `<path d="M11 7h20l-1.500 45h-17Z"/>`],
    B: [0, `<g transform="rotate(8 23 30)"><path d="M12 14Q14 5 23 6T34 14L30 50q0 3-7 3t-7-3Z" fill="#f0c67c"/><path d="M12 14Q13 4 19 7Q23 1 28 6Q35 6 34 14Q23 19 12 14Z" fill="#7cb84e"/><circle cx="18" cy="11" r="3.200" fill="#d8432f"/><circle cx="26" cy="10" r="3.200" fill="#8f4a24"/><circle cx="30.500" cy="13" r="2.400" fill="#b0407f"/><path d="M13.700 31L19 28L23 32L28 28L32.200 31L30 50q0 3-7 3t-7-3Z" fill="#ff3f8e"/><path d="M15 38l16 3M15.500 44l14.500 3" stroke="#fff" stroke-width="2"/></g>`, `<path d="M12 14Q13 4 19 7Q23 1 28 6Q35 6 34 14L30 50q0 3-7 3t-7-3Z" transform="rotate(8 23 30)"/>`],
    H: [0, `<g transform="translate(1,6) scale(.62 .72)"><path d="M10 20Q8 9 20 8H52Q64 9 62 20Z" fill="#dd9d4a"/><path d="M18 12.500q14-3 30-1" stroke="#f7dba4" stroke-width="2.500" stroke-linecap="round" fill="none"/><path d="M3 24Q10 17 22 19L58 21L70 13Q67 23 71 32L58 27Q34 33 14 30Q6 29 3 24Z" fill="#8fb8d4"/><path d="M12 24.500Q34 21 58 24" stroke="#527a95" stroke-width="1.800" fill="none"/><circle cx="9" cy="23" r="1.700" fill="#14305a"/><path d="M16 29q4 5 8 0q4 5 8 0q4 5 8 0q4 5 8 0q4 4 8-1" stroke="#fff" stroke-width="2.600" fill="none"/><path d="M10 31Q24 35 36 34T62 30Q63 42 52 42H20Q9 42 10 31Z" fill="#dd9d4a"/></g>`, `<path d="M10 20Q8 9 20 8H52Q64 9 62 20L70 13Q67 23 71 32L62 30Q63 42 52 42H20Q9 42 10 31L3 24Z" transform="translate(1,6) scale(.62 .72)"/>`]
  };
  const uri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s).replace(/'/g, '%27') + '")';
  const DEFS = `<defs>${GL}${SPK}${RAUTE}</defs>`, PAD = 14, done = new Map();
  function draw(kind, c, w, h, v) { w = Math.round(w); h = Math.round(h); const k = [kind, c, w, h, v].join(); let s = done.get(k); if (!s) done.set(k, s = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w + PAD * 2}" height="${h + PAD * 2}" viewBox="${-PAD} ${-PAD} ${w + PAD * 2} ${h + PAD * 2}">${DEFS}${KIND[kind](c, w, h, v)}</svg>`)); return s; }
  const jar = (c, full) => { const [a, b, o] = JAR[c], g = full ? b : a || `<g style="filter:grayscale(1)" opacity=".45">${b}</g>`; return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="60" viewBox="0 0 48 60">${full ? '' : `<g stroke="#fff" stroke-width="6" stroke-linejoin="round" fill="#fff">${o}</g>`}${g}</svg>`); };

  /* ---------- quién lleva qué. Cada elemento se dibuja a su tamaño, y se redibuja solo si cambia ---------- */
  const WEAR = [['word', 'sign', '', { g: 'gold', b: 'bad' }], ['ws', 'tab'], ['lvl', 'tab'], ['tally', 'tab'], ['tip', 'tab', 'free'], ['cname', 'plate'], ['g0', 'btn', 0], ['g1', 'btn', 1], ['pc1', 'btn', 0], ['pe', 'btn', 2], ['pk', 'btn', 0], ['py', 'btn', 2], ['again', 'btn', 0], ['swap', 'btn', 2],
    ['pb', 'round', 'pause'], ['cprev', 'round', 'l'], ['cnext', 'round', 'r'], ['pause', 'pause'], ['end', 'sheet'], ['rev', 'sheet'], ['rvx', 'btn', 0], ['brev', 'note'], ['pwt', 'plate'], ['pwc', 'strip', '', { g: 'ok', b: 'no' }], ['pwm', 'tab', 'free']];
  const PARTS = { cname: 'chead', cq: 'cqs' }; let box = new Map();
  function wear([id, kind, v, more], e, w, h) { if (!w || !h) return; const c = city(); e.style.setProperty('--bg', draw(kind, c, w, h, v)); if (more) for (const k in more) e.style.setProperty('--bg' + k, draw(kind, c, w, h, more[k])); }
  const look = new ResizeObserver(l => { for (const q of l) { const a = box.get(q.target), w = q.target.offsetWidth, h = q.target.offsetHeight; if (a && w && (a.w !== w || a.h !== h)) { a.w = w; a.h = h; wear(a.q, q.target, w, h); } } });
  function dress() { // al cambiar de ciudad
    const c = city(); $('hjar').style.setProperty('--j0', jar(c)); $('hjar').style.setProperty('--j1', jar(c, 1)); for (const [e, a] of box) if (a.w) wear(a.q, e, a.w, a.h);
  }
  /* ---------- la frase: una línea si cabe a buen tamaño; si no, dos ---------- */
  const SIZE = { W: [34, 20, 92, 60], K: [33, 27, 52, 71], B: [35, 27, 40, 82], H: [42, 30, 54, 78] };
  // el contador cuelga a plomo de la pestaña del nivel, también en pantallas anchas
  const plumb = () => { const q = $('lvl').getBoundingClientRect(); if (q.width) document.documentElement.style.setProperty('--lx', Math.round(q.left) + 'px'); };
  addEventListener('resize', () => requestAnimationFrame(plumb));
  function fit() {
    plumb();
    const w = $('word'), g = $('ww'), e = w.querySelector('small'), [hi, lo, side, tall] = SIZE[city()], max = w.clientWidth - side; if (!g.textContent) return; let z = hi; g.style.maxWidth = max + 'px'; g.style.whiteSpace = 'nowrap'; g.style.fontSize = z + 'px';
    const wide = g.scrollWidth, need = Math.max(wide, g.getBoundingClientRect().width); if (need > max) z = Math.floor(hi * max / need); const one = z >= lo || !g.textContent.trim().includes(' ');
    if (one) { g.style.fontSize = Math.max(16, z) + 'px'; while (z > 16 && g.scrollWidth > max + 1) g.style.fontSize = --z + 'px'; }
    else { g.style.whiteSpace = 'normal'; z = 30; g.style.fontSize = z + 'px'; while (z > 16 && (g.offsetHeight > z * 2.3 || g.offsetHeight + e.offsetHeight > tall || g.scrollWidth > max + 1)) g.style.fontSize = --z + 'px'; }
    const m = $('wm'), room = w.clientWidth - side; m.style.fontSize = '18px'; for (let q = 18; q > 13 && m.offsetWidth > room;) m.style.fontSize = --q + 'px';
  }

  /* ---------- dentro de la escena ---------- */
  const font = () => FONT[city()], shade = (h, k) => { const n = parseInt(h.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round((n >> s & 255) * k).toString(16).padStart(2, '0')).join(''); };
  const rr = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } };
  const dm = (g, x, y, r, f, s, l = 3) => { g.beginPath(); g.moveTo(x - r, y); g.lineTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.closePath(); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = l; g.stroke(); } };
  const shine = (g, x, y, w, h) => { const q = g.createLinearGradient(0, y, 0, y + h); q.addColorStop(0, 'rgba(255,255,255,.24)'); q.addColorStop(.45, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = q; g.fillRect(x, y, w, h); };
  const SIDE = { W: '#7a4a20', K: '#5a2a3a', B: '#17131f', H: '#c9d2de' }; // canto de puertas y cartas
  // cara de una puerta, sin el texto. col: color de la respuesta
  function gate(g, W, H, col) {
    const c = city();
    if (c === 'W') { rr(g, 0, 0, W, H, 12, '#9a6632'); g.strokeStyle = '#c48c50'; g.lineWidth = 4; g.beginPath(); g.moveTo(12, 9); g.lineTo(W - 12, 9); g.moveTo(12, H - 8); g.lineTo(W - 12, H - 8); g.stroke(); g.fillStyle = PAPER.W; g.fillRect(19, 18, W - 38, H - 36); g.fillStyle = col; g.fillRect(24, 23, W - 48, H - 46); shine(g, 24, 23, W - 48, H - 46); }
    if (c === 'K') { rr(g, 2, 2, W - 4, H - 4, 14, PAPER.K); g.strokeStyle = INK.K; g.lineWidth = 6; g.stroke(); g.fillStyle = col; g.fillRect(19, 17, W - 38, H - 34); shine(g, 19, 17, W - 38, H - 34); for (const [x, y] of [[19, 17], [W - 19, 17], [19, H - 17], [W - 19, H - 17]]) dm(g, x, y, 14, GOLD, INK.K); }
    if (c === 'B') { g.fillStyle = '#17131f'; g.fillRect(0, 0, W, H); g.fillStyle = col; g.fillRect(12, 12, W - 24, H - 24); shine(g, 12, 12, W - 24, H - 24); g.save(); g.translate(W / 2, 6); g.rotate(-.04); g.fillStyle = 'rgba(240,234,214,.95)'; g.fillRect(-36, -8, 72, 15); g.restore(); }
    if (c === 'H') { g.fillStyle = shade(col, .66); g.fillRect(0, 0, W, H); g.fillStyle = col; g.fillRect(0, 11, W, H - 22); for (let x = 20; x < W - 20; x += 20) { g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x, 13, 9, H - 26); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 9, 13, 3, H - 26); } for (const [x, y] of [[0, 0], [W - 25, 0], [0, H - 25], [W - 25, H - 25]]) { rr(g, x + 1, y + 1, 23, 23, 3, '#d5dde8'); g.strokeStyle = INK.H; g.lineWidth = 3; g.stroke(); rr(g, x + 9, y + 7, 7, 11, 3, INK.H); } }
  }
  // carta entera menos el dibujo y las letras; devuelve los colores del texto
  function card(g, W, H, on) {
    const c = city(), hot = { W: '#f2bd4a', K: GOLD, B: NEON, H: '#ffcf4a' }[c], cold = { W: '#dbe7f2', K: '#f0dfba', B: '#ffffff', H: '#d5e2ee' }[c];
    if (c === 'W') { rr(g, 0, 0, W, H, 12, '#9a6632'); g.fillStyle = PAPER.W; g.fillRect(14, 14, W - 28, H - 28); g.fillStyle = on ? hot : cold; g.fillRect(14, 14, W - 28, 176); g.fillStyle = '#b98a2c'; g.fillRect(14, 188, W - 28, 7); }
    if (c === 'K') { rr(g, 4, 4, W - 8, H - 8, 16, PAPER.K); g.strokeStyle = INK.K; g.lineWidth = 7; g.stroke(); g.fillStyle = on ? hot : cold; g.fillRect(22, 22, W - 44, 168); for (const [x, y] of [[22, 22], [W - 22, 22], [22, 190], [W - 22, 190]]) dm(g, x, y, 14, RED); }
    if (c === 'B') { g.fillStyle = '#17131f'; g.fillRect(0, 0, W, H); g.fillStyle = on ? hot : cold; g.fillRect(18, 22, W - 36, 168); g.save(); g.translate(W / 2, 15); g.rotate(-.05); g.fillStyle = 'rgba(240,234,214,.95)'; g.fillRect(-48, -14, 96, 32); g.restore(); }
    if (c === 'H') { rr(g, 4, 4, W - 8, H - 8, 18, PAPER.H); g.strokeStyle = INK.H; g.lineWidth = 7; g.stroke(); rr(g, 22, 22, W - 44, 168, 8, on ? hot : cold); for (const x of [26, W - 26]) { g.beginPath(); g.arc(x, H - 26, 8, 0, 7); g.fillStyle = '#d8b25a'; g.fill(); g.strokeStyle = '#6a4c14'; g.lineWidth = 3; g.stroke(); } }
    return c === 'B' ? ['#ffffff', NEON] : [INK[c], { W: '#a5341f', K: '#a8261c', H: '#a8301f' }[c]];
  }
  // cuántos amigos van y la racha. Lienzo de 384 x 216, centrado en (192, 104)
  const HEART = 'M0 45C-29 24-54 7-54-17C-54-38-39-48-25-48C-12-48-4-41 0-33C4-41 12-48 25-48C39-48 54-38 54-17C54 7 29 24 0 45Z';
  function army(g, o) { // n, streak, hot, hurt, shield, fitT
    const c = city(), P = s => new Path2D(s), dots = (y, r, gap, a, b, f = () => 0) => { for (let i = 0; i < 5; i++) { g.beginPath(); g.arc((i - 2) * gap, y + f(i), r, 0, 7); g.fillStyle = i < o.streak ? a : b; g.fill(); } }, num = (y, z, w, col, F) => { if (o.plain) y += 6; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `700 ${z}px ${F || FONT[c]}`; const m = g.measureText(o.n).width; if (m > w) g.font = `700 ${z * w / m}px ${F || FONT[c]}`; g.fillStyle = col; g.fillText(o.n, 0, m > w ? y - (z - z * w / m) * .3 : y); };
    g.save(); g.translate(192, 104); g.scale(1.92, 1.92);
    if (c === 'W') { const h = P(HEART); g.save(); g.translate(0, 4); g.fillStyle = '#54270f'; g.fill(h); g.restore(); g.fillStyle = o.hurt ? '#c4271d' : '#9c5427'; g.fill(h); g.save(); g.scale(.87, .87); g.translate(0, -1); g.setLineDash([.1, 7]); g.lineCap = 'round'; g.lineWidth = 4.6; g.strokeStyle = '#fffaf0'; g.stroke(h); g.restore(); num(4, 37, 78, '#fffaf0'); if (!o.hot && !o.plain) dots(14, 3.8, 11, '#ffd45a', '#6b3514', i => [0, 2.5, 3.5, 2.5, 0][i]); }
    if (c === 'K') { g.rotate(-.087); const d = (r, y, f) => { g.beginPath(); g.arc(0, y, r, 0, 7); g.fillStyle = f; g.fill(); }, s = (r, w) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = RED; g.lineWidth = w; g.stroke(); }; d(50, 4, '#b9a88a'); d(50, 0, o.hurt ? '#f7b8a4' : '#f7eed9'); s(44, 4); s(39.5, 1); num(9, 40, 68, INK.K); if (!o.hot && !o.plain) { g.strokeStyle = '#4a4540'; g.lineWidth = 2.6; g.lineCap = 'round'; for (let i = 0; i < Math.min(4, o.streak); i++) { g.beginPath(); g.moveTo(-10.5 + i * 7, 15 + i % 2); g.quadraticCurveTo(-9.5 + i * 7, 22, -10.500 + i * 7 + (i % 3 - 1), 30); g.stroke(); } if (o.streak > 4) { g.beginPath(); g.moveTo(-16, 28); g.lineTo(16, 17); g.stroke(); } } }
    if (c === 'B') { const p = P('M-58-29H58V-6a6 6 0 0 0 0 12V29H-58V6a6 6 0 0 0 0-12Z'); g.save(); g.translate(0, 4); g.fillStyle = '#050309'; g.fill(p); g.restore(); g.fillStyle = o.hurt ? '#b3122e' : '#17131f'; g.fill(p); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.setLineDash([3, 3.5]); g.beginPath(); g.moveTo(-34, -29); g.lineTo(-34, 29); g.stroke(); g.setLineDash([]); g.save(); g.translate(-41, 0); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.font = '700 12px Anton'; g.fillStyle = NEON; g.fillText('EINLASS', 0, 0); g.restore(); g.translate(12, 0); num(10, 38, 80, '#fff'); if (!o.hot && !o.plain) dots(19, 3.6, 13, NEON, '#4c465c'); g.translate(-12, 0); }
    if (c === 'H') { g.rotate(-.07); const d = (r, y, f) => { g.beginPath(); g.arc(0, y, r, 0, 7); g.fillStyle = f; g.fill(); }; d(52, 4, '#a99f8c'); d(52, 0, '#fdf8ec'); for (const a of [.785, 2.356, 3.927, 5.498]) { g.beginPath(); g.arc(0, 0, 52, a - .3, a + .3); g.arc(0, 0, 32, a + .3, a - .3, true); g.closePath(); g.fillStyle = '#d8352c'; g.fill(); } g.beginPath(); g.arc(0, 0, 42, 0, 7); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 7; g.stroke(); d(33, 0, '#0d2344'); d(32, 1.5, o.hurt ? '#b3221c' : '#17386a'); num(8, 36, 56, '#fff', '"Saira Stencil One"'); if (!o.hot && !o.plain) dots(18, 3, 8.5, '#ffcf4a', '#4a658f'); }
    if (o.shield) { g.beginPath(); g.arc(50, -34, 17, 0, 7); g.fillStyle = '#d43c3c'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#fff2dc'; g.stroke(); g.textAlign = 'center'; g.font = `700 21px ${FONT[c]}`; g.fillStyle = '#fff'; g.fillText(String(o.shield), 50, -26.5); }
    if (o.hot) { g.font = `700 22px ${FONT[c]}`; const w = Math.min(148, g.measureText(o.hot).width + 18), half = { W: 54, K: 50, B: 58, H: 52 }[c]; g.translate(Math.max(0, w / 2 - half), 0); rr(g, -w / 2, 15, w, 32, 4, c === 'B' ? NEON : c === 'W' ? '#1f4f8f' : '#c4231a'); g.lineWidth = 2; g.strokeStyle = c === 'B' ? '#0d0a14' : '#fff8ea'; g.stroke(); const m = g.measureText(o.hot).width; if (m > 136) g.font = `700 ${22 * 136 / m}px ${FONT[c]}`; g.textAlign = 'center'; g.fillStyle = c === 'B' ? '#0d0a14' : '#ffe98a'; g.fillText(o.hot, 0, 39); }
    g.restore();
  }

  // el contador, en su esquina: se repinta solo cuando cambia algo
  let cnt = '';
  function count(o) { const c = $('fcnt'); c.hidden = !o; if (!o) return; const k = city() + Object.values(o).join(); if (k === cnt) return; cnt = k; if (c.width !== 460) { c.width = 460; c.height = 259; } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 460, 259); g.scale(460 / 384, 460 / 384); army(g, o); }

  // el mismo objeto, presidiendo la hoja del final con el máximo de amigos
  function seal(n) { const c = $('eobj'), g = c.getContext('2d'); c.width = 576; c.height = 330; g.scale(1.5, 1.5); army(g, { n, streak: 0, hot: '', hurt: 0, shield: 0, plain: 1 }); }

  /* ---------- hoja de estilo ---------- */
  const ring = (r, n, c, y = 0) => Array.from({ length: n }, (_, i) => `${(Math.cos(i / n * 6.2832) * r).toFixed(1)}px ${(Math.sin(i / n * 6.2832) * r + y).toFixed(1)}px 0 ${c}`).join(',');
  const LOGO = ring(2.2, 12, '#c92f2a') + ',' + ring(4.4, 16, 'var(--lo)') + ',' + [3, 6, 8].map(y => ring(4.4, 10, 'var(--lo)', y)).join(',') + ',0 13px 9px rgba(20,8,20,.4)';
  const out = (r, c) => ring(r, 12, c), CSS = `
.wood{--lo:#3a1626;--fb:"Barlow Condensed","Atkinson Hyperlegible",sans-serif}
.wood[data-c=W]{--ft:"Alfa Slab One",serif;--i:#1c2b4a;--p:#fbf4e1;--a:#a5341f;--si:#1c2b4a;--sa:#a5341f;--sx:#1c2b4a;--sh:#fbf4e1;--sl:rgba(28,43,74,.4);--sg:#22683c;--k:.86;--nu:"Alfa Slab One",serif}
.wood[data-c=K]{--ft:Caprasimo,serif;--i:#3a1626;--p:#fff8ea;--a:#a8261c;--si:#3a1626;--sa:#a8261c;--sx:#3a1626;--sh:#fdf6e6;--sl:rgba(58,22,38,.4);--sg:#22683c;--k:1;--nu:Caprasimo,serif}
.wood[data-c=B]{--lo:#5c1838;--ft:Anton,sans-serif;--i:#0d0a14;--p:#fff;--a:#0d0a14;--si:#0d0a14;--sa:#0d0a14;--sx:#fff;--sh:#17131f;--sl:rgba(255,255,255,.4);--sg:#7fe0a0;--k:1.02;--nu:Anton,sans-serif}
.wood[data-c=H]{--ft:"Barlow Condensed",sans-serif;--i:#14305a;--p:#fdf6e4;--a:#a8301f;--si:#fdf6e4;--sa:#fdf6e4;--sx:#14305a;--sh:#fdf6e4;--sl:rgba(20,48,90,.4);--sg:#22683c;--k:1.14;--nu:"Saira Stencil One",sans-serif}
.wood [data-sk]{isolation:isolate}.wood [data-sk]::before{content:"";position:absolute;inset:-14px;z-index:-1;background:var(--bg) 0 0/100% 100% no-repeat;pointer-events:none;border:0;width:auto;height:auto;transform:none;border-radius:0}
.wood[data-c] button[data-sk]{position:relative;background:none!important;box-shadow:none!important;border:0;border-radius:6px;font-family:var(--ft)}
.wood[data-c] #pb[data-sk],.wood[data-c] #cprev[data-sk],.wood[data-c] #cnext[data-sk]{border-radius:50%}
/* cartel */
.wood[data-c] #word.bad,.wood[data-c] #word.gold{background:none;box-shadow:none}.wood[data-c] #word,.wood[data-c] #hjar{z-index:1}.wood[data-c] #hred.on{inset:0}
.wood[data-c] #word{inset:8px auto auto 50%;transform:translateX(-50%);width:min(100% - 24px,470px);height:100px;padding:0;background:none;box-shadow:none;color:var(--si);gap:2px;border:0}
.wood[data-c] #word.gold::before{background-image:var(--bgg)}.wood[data-c] #word.bad::before{background-image:var(--bgb)}
.wood[data-c] #ww{line-height:1.02;color:inherit;text-shadow:none}.wood[data-c] #ww u{border-bottom:.09em solid;border-color:inherit;width:1.55em;height:.72em;margin:0 .06em}
.wood[data-c] #word small{display:block;color:inherit;line-height:1.1}.wood[data-c] #wm,.wood[data-c] body.phr #wm,.wood[data-c] #word.gold #wm{font:600 18px/1.1 var(--fb);color:var(--sa);white-space:nowrap}
.wood[data-c] #ws,.wood[data-c] #word.bad #ws{position:absolute;left:50%;top:105px;transform:translateX(-50%);isolation:isolate;min-width:68px;height:25px;padding:0 10px;font:700 17px/25px var(--fb);color:var(--a);text-align:center;white-space:nowrap}
.wood[data-c] #wm:empty+#ws{position:relative;display:block;left:auto;top:auto;transform:none;height:auto;padding:0;font:600 18px/1.15 var(--fb);color:var(--sa)}.wood[data-c] #wm:empty+#ws::before{display:none}
.wood[data-c=B] #ws,.wood[data-c=B] #word.bad #ws{color:#dff03a}
.wood[data-c] #lvl{position:absolute;left:0;top:105px;bottom:auto;min-width:62px;height:25px;padding:0 8px;background:none;box-shadow:none;border:0;border-radius:0;font:700 17px/25px var(--fb);color:var(--sx);text-align:center}
.wood[data-c] #tally{left:calc(50% + 42px);right:auto;top:105px;bottom:auto;width:auto;min-width:27px;height:25px;padding:0 7px;border:0;background:none;border-radius:0;gap:3.500px}.wood[data-c] #tally i{width:3px;height:15px;background:var(--sx)}
.wood[data-c] #tip{left:50%;right:auto;top:138px;bottom:auto;transform:translateX(-50%);height:23px;padding:0 9px;background:none;box-shadow:none;border:0;font:700 15px/23px var(--fb);color:var(--sx);white-space:nowrap}
.wood[data-c] #pb{top:118px;right:10px;width:50px;height:50px;position:fixed}.wood[data-c] #pb i{display:none}.wood[data-c] #pb.low{top:auto;bottom:calc(var(--u)*76)}
/* lo que se llena */
.wood[data-c] #fcnt{display:block;position:fixed;left:calc(var(--cx) + var(--lx,12px) - 12px);top:143px;width:134px;height:75.400px;z-index:1;pointer-events:none}.wood[data-c=W]{--cx:-18.800px}.wood[data-c=K]{--cx:-21.500px}.wood[data-c=B]{--cx:-16.100px}.wood[data-c=H]{--cx:-20.200px}.wood[data-c] #fcnt[hidden]{display:none}
.wood[data-c] #hjar.on{left:auto;right:11px;top:178px;width:48px;height:60px;background:var(--j0) 0 0/100% 100% no-repeat;box-shadow:none!important;border-radius:0}#hjar b,#hjar u{}.wood[data-c] #hjar b,.wood[data-c] #hjar u{display:none}
.wood[data-c] #hjar::after{content:"";position:absolute;inset:0;background:var(--j1) 0 0/100% 100% no-repeat;clip-path:inset(calc(18% + (1 - var(--f,0))*70%) 0 0 0);transition:clip-path .35s}.wood[data-c=B] #hjar::after{clip-path:inset(calc(8% + (1 - var(--f,0))*82%) 0 0 0)}.wood[data-c=H] #hjar::after{clip-path:inset(0 calc((1 - var(--f,0))*96%) 0 0)}
.wood[data-c] #hjar.full{animation:jarup .55s ease-in-out infinite alternate}.wood[data-c] #hjar.full::before{content:"";position:absolute;inset:-10px;z-index:-1;border-radius:50%;background:radial-gradient(rgba(255,226,90,.95),rgba(255,226,90,0) 70%)}@keyframes jarup{to{transform:scale(1.09)}}
/* letras sueltas sobre la escena */
.wood[data-c] #say,.wood[data-c] body.phr #say{font-family:var(--ft);font-weight:400;font-size:calc(clamp(27px,8.3vw,38px)*var(--k));line-height:1.06;text-shadow:${out(3, 'var(--so)')},0 6px 9px rgba(20,8,20,.45)}.wood[data-c] #cd{font-family:var(--ft);font-weight:400;color:#ffd85a;text-shadow:${out(5, 'var(--so)')}}.wood{--so:#3a1626}.wood[data-c=W]{--so:#4a2c12}.wood[data-c=B]{--so:#0d0a14}.wood[data-c=H]{--so:#0d2344}.wood[data-c=H] #say,.wood[data-c=H] body.phr #say,.wood[data-c=H] #cd{font-weight:700}
/* portada */
.wood[data-c] #cover h1::after{content:"Doch!";font:400 clamp(48px,17.400vw,72px)/76px Caprasimo,serif;letter-spacing:1px;color:#fff8ea;text-shadow:${LOGO}}.wood[data-c] #cover h1{top:4px}
.wood[data-c] #csub{top:90px;font:600 20px/1.1 var(--fb);color:#fff8ea}
.wood[data-c] #chead{top:121px;left:50%;right:auto;transform:translateX(-50%);width:204px;height:111px;color:var(--si)}
.wood[data-c] #cname{position:relative;height:80px;padding-top:15px;font:400 calc(27px*var(--k))/30px var(--ft);text-shadow:none;color:var(--si)}.wood[data-c=H] #cname{font-weight:700}.wood[data-c=B] #cname,.wood[data-c=B] #ctopic{transform:rotate(-1.5deg)}
.wood[data-c] #ctopic{position:relative;margin-top:-35px;font:600 18px/20px var(--fb);color:var(--sa);text-shadow:none}
.wood[data-c] #cdots{margin-top:26px;gap:14px}.wood[data-c] #cdots i{width:9px;height:9px;border:1.800px solid var(--i);border-radius:50%;background:#fff;box-shadow:none;box-sizing:border-box}.wood[data-c] #cdots i.on{width:13px;height:13px;margin:-2px;background:#f2b92e}.wood[data-c=K] #cdots i{border-radius:1px;transform:rotate(45deg)}.wood[data-c=B] #cdots i.on{background:#dff03a}
.wood[data-c] #cover .arr{position:absolute;top:132px;width:52px;height:52px}.wood[data-c] #cprev{left:max(12px,50% - 190px)}.wood[data-c] #cnext{right:max(12px,50% - 190px)}
.wood[data-c] #cprev::before,.wood[data-c] #cnext::before{inset:-14px;width:auto;height:auto;border:0;transform:none;border-radius:0}
.wood{--o:#1d2a4a;--qa:#ffd45c}.wood[data-c=K]{--o:#45182c}.wood[data-c=B]{--o:#17131f;--qa:#dff03a}.wood[data-c=H]{--o:#10264a}
.wood[data-c] #cqs{position:relative;width:min(100%,350px);margin:0 auto;padding:0;color:#fff8ea}.wood[data-c] #qs,.wood[data-c] #qen{color:#fff8ea;paint-order:stroke fill;-webkit-text-stroke:5px var(--o);text-shadow:0 2.500px 0 var(--o)}.wood[data-c] #qs{font:400 calc(29px*var(--k))/1.1 var(--ft)}.wood[data-c=H] #qs{font-weight:700}
.wood[data-c] #q2{position:relative;border:0;color:var(--qa);min-width:1.600em;height:auto;min-height:.95em;vertical-align:baseline}.wood[data-c] #q2:not(.on)::after{content:"";position:absolute;left:3px;right:3px;bottom:1px;height:4px;border-radius:2px;background:var(--qa);box-shadow:0 0 0 2.500px var(--o),0 2px 0 2.500px var(--o)}
.wood[data-c] #qen{margin:2px 0 0;font:700 20px/1.15 var(--fb);letter-spacing:.2px}
.wood[data-c] #cgo{gap:12px;padding-bottom:14px}.wood[data-c] #cgo button{font-size:calc(24px*var(--k));font-weight:400;color:var(--i);height:60px}.wood[data-c] #cgo #g1{color:#fff8ea}.wood[data-c=B] #cgo #g1{color:#0d0a14}.wood[data-c=H] #cgo button{font-weight:700}.wood[data-c] #cgo i{font:600 15px/1 var(--fb);margin-top:1px}
.wood[data-c] #cfoot,.wood[data-c] #lookmsg{margin-top:9px;font:600 17px/1.2 var(--fb);color:#fff8ea}
.wood[data-c=K] #cname{padding-top:16px;font-size:25px;line-height:28px}.wood[data-c=K] #ctopic{margin-top:-37px}
@media(max-height:739px){.wood[data-c] #cover h1::after{font-size:clamp(44px,15vw,58px);line-height:60px}.wood[data-c] #csub{top:70px;font-size:17px}.wood[data-c] #chead{top:92px;height:93px}.wood[data-c] #cname{height:68px;padding-top:12px;font-size:calc(23px*var(--k));line-height:27px}.wood[data-c] #ctopic{margin-top:-29px;font-size:16px;line-height:17px}.wood[data-c] #cdots{margin-top:22px}.wood[data-c] #cover .arr{top:99px;width:48px;height:48px}.wood[data-c] #qs{font-size:calc(27px*var(--k))}.wood[data-c] #qen{margin-top:1px;font-size:19px}.wood[data-c] #cgo button{height:52px}.wood[data-c] #cgo{padding-bottom:9px}.wood[data-c] #qo{height:112px}}
@media(max-width:350px){.wood[data-c] #chead{width:178px}}
@media(max-height:739px){.wood[data-c=K] #cname{padding-top:14px;font-size:21px;line-height:23px}.wood[data-c=K] #ctopic{margin-top:-31px;line-height:16px}}
@media(max-height:620px){.wood[data-c] #csub{display:none}.wood[data-c] #cover #brev span{display:none}.wood[data-c] #cover #brev b{margin-bottom:4px}.wood[data-c] #cover h1::after{font-size:46px;line-height:50px}.wood[data-c] #chead{top:62px}.wood[data-c] #cover .arr{top:69px}.wood[data-c] #qo{height:92px}.wood[data-c] #cgo button{height:46px}.wood[data-c] #cfoot{margin-top:4px;font-size:15px}}
@media(orientation:landscape) and (max-height:560px){.wood[data-c] #qo{height:0}.wood[data-c] #cpan{display:flex;flex-direction:column;justify-content:center}.wood[data-c] #cgo{width:min(100%,380px);box-sizing:border-box;margin:16px auto 0}}
/* pausa */
.wood[data-c] #pause{inset:0;width:344px;height:auto;max-height:none;min-height:392px;padding:0;overflow:visible;background:none;box-shadow:0 0 0 0 #0000;color:var(--pi);border-radius:0;margin:auto;height:392px}.wood[data-c] #pause[hidden]{display:none}.wood[data-c] #pause::before{inset:-14px;background-size:100% 100%}.wood[data-c] #pause::after{content:"";position:fixed;inset:-100vmax;z-index:-2;background:var(--pv)}
.wood[data-c=W]{--pi:#fffaf0;--pv:rgba(26,20,32,.62)}.wood[data-c=K]{--pi:#3a1626;--pv:rgba(42,16,32,.62)}.wood[data-c=B]{--pi:#fff;--pv:rgba(5,2,15,.66)}.wood[data-c=H]{--pi:#fff;--pv:rgba(8,22,48,.62)}
.wood[data-c] #p1,.wood[data-c] #p2{position:absolute;left:0;right:0;top:var(--pt);display:flex;flex-direction:column;align-items:center}.wood[data-c] #p1[hidden],.wood[data-c] #p2[hidden]{display:none}.wood[data-c=W]{--pt:104px}.wood[data-c=K]{--pt:88px}.wood[data-c=B]{--pt:88px}.wood[data-c=H]{--pt:100px}
.wood[data-c] #pause h1{margin:0;font:400 50px/1.05 var(--nu);color:inherit}.wood[data-c=W] #pause h1{font-size:44px}.wood[data-c=B] #pause h1{font-size:60px}.wood[data-c=K] #p1>:not(button),.wood[data-c=B] #p1>:not(button){transform:rotate(-3deg)}
.wood[data-c] #pause p{margin:6px 0 20px;font:600 21px/1.15 var(--fb);color:inherit}
.wood[data-c] #pause button{width:246px;min-height:58px;height:58px;margin:0;font-size:calc(24px*var(--k));font-weight:400;color:var(--i)}.wood[data-c=H] #pause button{width:210px;font-weight:700}.wood[data-c] #pause button+button{width:194px;height:50px;min-height:50px;margin-top:22px;color:var(--i)}.wood[data-c=B] #pause button+button{color:#fff}
.wood[data-c] #p2{top:calc(var(--pt) - 12px)}.wood[data-c] #p2 h1{font-family:var(--ft);font-size:25px!important}.wood[data-c=W] #p2 h1{font-size:21px!important}.wood[data-c=B] #p2 h1{font-size:33px!important}.wood[data-c=H] #p2 h1{font-weight:700;font-size:33px!important}.wood[data-c] #p2 p{margin:6px 0 14px;font-size:18px;max-width:225px}
@media(max-width:365px){.wood[data-c] #pause{zoom:.88}}@media(max-height:430px){.wood[data-c] #pause{zoom:.78}}
/* final: una hoja sobre la partida parada */
.wood[data-c] #end,.wood[data-c] #rev{inset:0;margin:auto;width:min(100% - 44px,390px);height:fit-content;max-height:min(100% - 44px,640px);padding:28px 18px 18px;box-sizing:border-box;overflow:visible;display:flex;flex-direction:column;align-items:stretch;background:none;box-shadow:none;border-radius:0;color:var(--sx);animation:card .34s cubic-bezier(.2,1.15,.4,1) both}.wood[data-c] #end[hidden],.wood[data-c] #rev[hidden]{display:none!important}@keyframes card{from{transform:translateY(34px);opacity:0}}
.wood[data-c] #end::after,.wood[data-c] #rev::after{content:"";position:fixed;inset:-100vmax;z-index:-2;background:var(--pv)}
.wood[data-c] #end::before{inset:-14px;height:auto;z-index:-1;background:var(--bg) 0 0/100% 100% no-repeat}
.wood[data-c] #etop{display:block!important;margin:0;padding:0;text-align:center}.wood[data-c] #end #et,.wood[data-c] #rev h1{margin:0;font:400 calc(clamp(24px,7.200vw,29px)*var(--k))/1.08 var(--ft);color:inherit;letter-spacing:0;text-align:center;text-shadow:none;text-wrap:balance}.wood[data-c=H] #end #et,.wood[data-c=H] #rev h1{font-weight:700}
.wood[data-c] #esub,.wood[data-c] #etrack,.wood[data-c] #eplaces,.wood[data-c] #edays,.wood[data-c] #end #egoal,.wood[data-c] #elearn,.wood[data-c] #elev{display:none!important}
.wood{--sn:var(--a)}.wood[data-c=B]{--sn:#dff03a}
.wood[data-c] #ebody{position:static;display:flex;flex-direction:column;flex:0 1 auto;min-height:0;width:auto;max-width:none;height:auto;margin:0;padding:0;background:none;box-shadow:none;border-radius:0;animation:none}
.wood[data-c] #emid{display:flex;flex-direction:column;flex:0 1 auto;min-height:0;padding:0;overflow:hidden;-webkit-mask-image:none!important;mask-image:none!important}.wood[data-c] #end #enear{flex:none;margin:4px 0 0;font:600 18px/1.15 var(--fb);color:inherit}
.wood[data-c] #elisth{flex:none;margin:14px 0 0;padding-top:12px;border-top:1.500px dashed var(--sl);font:400 calc(18px*var(--k))/1.1 var(--ft)}.wood[data-c=H] #elisth{font-weight:700}
.wood[data-c] #end #list,.wood[data-c] #rvl{flex:0 1 auto;min-height:0;max-height:none;margin:4px -4px 0;padding:0 4px 18px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--sl) transparent;-webkit-mask-image:linear-gradient(#000 calc(100% - 24px),transparent);mask-image:linear-gradient(#000 calc(100% - 24px),transparent)}
.wood[data-c] #end #list li,.wood[data-c] #rvl li{border:0;border-bottom:1px solid var(--sl);padding:8px 0 9px}.wood[data-c] #end #list li:last-child,.wood[data-c] #rvl li:last-child{border:0}.wood[data-c] #end #list b,.wood[data-c] #rvl b{font:600 20px/1.12 var(--fb);color:inherit}.wood[data-c] #end #list b em,.wood[data-c] #rvl b em{font-weight:700;color:var(--sn)}.wood[data-c] #end #list small,.wood[data-c] #rvl small{display:block;margin-top:1px;font:600 16.500px/1.15 var(--fb);opacity:.78}.wood[data-c] .wl .owe{top:11px;color:var(--sn);font:700 18px/1 var(--fb)}
.wood[data-c=W] #end #list b.der em,.wood[data-c=W] #rvl b.der em{color:var(--der)}.wood[data-c=W] #end #list b.die em,.wood[data-c=W] #rvl b.die em{color:var(--die)}.wood[data-c=W] #end #list b.das em,.wood[data-c=W] #rvl b.das em{color:var(--das)}
.wood[data-c] #ebtn{flex:none;display:grid;grid-template-columns:1.600fr 1fr;gap:14px;padding:10px 0 4px}.wood[data-c] #end #again,.wood[data-c] #end #swap,.wood[data-c] #rvx{min-height:54px;margin:0;padding:4px 14px 6px;font:400 calc(21px*var(--k))/1.05 var(--ft);color:var(--i)}.wood[data-c=B] #end #swap{color:#fff}.wood[data-c=H] #end #again,.wood[data-c=H] #end #swap,.wood[data-c=H] #rvx{font-weight:700}
.wood[data-c] #end{padding-top:62px;translate:0 22px;max-height:min(100% - 96px,660px)}
.wood[data-c] #eobj{display:block;position:absolute;left:50%;top:-54px;width:192px;height:110px;margin-left:-96px;filter:drop-shadow(0 5px 5px rgba(26,15,28,.35));animation:seal .5s .16s cubic-bezier(.2,1.6,.4,1) both}@keyframes seal{from{transform:scale(.4);opacity:0}}
.wood[data-c] #epk{display:block;margin:0 0 5px;font:700 16px/1 var(--fb);text-align:center;opacity:.8}
.wood[data-c] #etiles{flex:none;display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:13px 0 0;padding:11px 0 10px;border:dashed var(--sl);border-width:1.500px 0}.wood[data-c] #etiles div,.wood[data-c] #etiles .new{padding:0 2px;background:none;box-shadow:none;border:0;border-radius:0;text-align:center}.wood[data-c] #etiles div+div{border-left:1.500px solid var(--sl)}.wood[data-c] #etiles b,.wood[data-c] #etiles .new b{font:400 calc(27px*var(--k))/1.05 var(--ft);color:inherit;white-space:nowrap}.wood[data-c=H] #etiles b{font-weight:700}.wood[data-c] #etiles span{margin-top:1px;font:600 16.500px/1.1 var(--fb)}.wood[data-c] #etiles i,.wood[data-c] #etiles .new i{margin-top:3px;padding:0;background:none;font:600 15px/1.1 var(--fb);color:inherit;opacity:.65}.wood[data-c] #etiles .new i{font-weight:700;color:var(--sn);opacity:1}
.wood[data-c] #eprog{flex:none;display:block;margin:12px 0 7px;font:600 17px/1.1 var(--fb)}.wood[data-c] #eprog[hidden]{display:none}.wood[data-c] #eprog p{display:flex;justify-content:space-between;margin:0;font:inherit}.wood[data-c] #eprog p b{margin-left:7px;font-weight:700;color:var(--sn)}.wood[data-c] #eprog p em{margin-left:auto;font-style:normal;opacity:.65}.wood[data-c] #eprog div{position:relative;height:13px;margin-top:6px;border:1.800px solid var(--sx);border-radius:3px;overflow:hidden;background:rgba(128,118,130,.18)}.wood[data-c] #eprog i{position:absolute;inset:0 auto 0 0;background:var(--pn);animation:grow .8s .3s cubic-bezier(.2,.8,.3,1) both;transform-origin:0 50%}.wood[data-c] #eprog i+i{background:var(--pg)}@keyframes grow{from{transform:scaleX(0)}}
.wood[data-c=W]{--pg:#2b6cb0;--pn:#f2b92e}.wood[data-c=K]{--pg:#c92f2a;--pn:#e9b52c}.wood[data-c=B]{--pg:#dff03a;--pn:#ff3f8e}.wood[data-c=H]{--pg:#17386a;--pn:#e9bb4c}
.wood[data-c] #end #list{min-height:96px}.wood[data-c] #end #list[hidden]{display:none}.wood[data-c] #end #again small{display:block;margin-top:1px;font:600 15px/1.1 var(--fb)}
@media(max-height:700px){.wood[data-c] #end{padding-top:50px;max-height:calc(100% - 72px)}.wood[data-c] #eobj{width:160px;height:92px;margin-left:-80px;top:-46px}.wood[data-c] #etiles{margin-top:9px;padding:8px 0 7px}.wood[data-c] #eprog{margin-top:9px}.wood[data-c] #elisth{margin-top:10px;padding-top:9px}}
@media(max-height:600px){.wood[data-c] #etiles i{display:none}.wood[data-c] #end #list{min-height:70px}}
.wood[data-c] #end #etop{padding-bottom:5px}
/* repaso */
.wood[data-c] #rev{z-index:6}.wood[data-c] #rev p{flex:none;margin:5px 0 12px;padding-bottom:12px;border-bottom:1.500px dashed var(--sl);font:600 17px/1.15 var(--fb);color:inherit}.wood[data-c] #rvx{flex:none;margin-top:10px}
.wood[data-c] #cover #brev{position:absolute;left:8px;top:6px;width:58px;padding:9px 0 6px;font:600 17px/1 var(--fb);color:#fff8ea;text-shadow:0 1px 3px #1a0f1c,0 0 7px rgba(26,15,28,.7)}.wood[data-c] #cover #brev[hidden]{display:none}.wood[data-c] #brev b{width:auto;height:33px;margin:0 0 11px;background:none;border:0;box-shadow:none;font:400 calc(18px*var(--k))/28px var(--ft);color:var(--sx);transform:rotate(-6deg)}
@media(orientation:landscape) and (max-height:520px){.wood[data-c] #end{display:flex!important;width:min(100% - 44px,560px);max-height:calc(100% - 20px);padding-top:20px;translate:none}.wood[data-c] #eobj,.wood[data-c] #eprog,.wood[data-c] #etiles i{display:none}.wood[data-c] #etop{order:-2}.wood[data-c] #epk{order:-1;margin:4px 0 0;font-size:0}.wood[data-c] #epk::before{content:attr(data-l);font-size:16px}.wood[data-c] #etiles{margin-top:8px;border-bottom:0;padding-bottom:0}.wood[data-c] #end #list{min-height:50px}.wood[data-c] #ebody{height:auto}}
@media(prefers-reduced-motion:reduce){.wood[data-c] #end,.wood[data-c] #rev,.wood[data-c] #eobj,.wood[data-c] #eprog i,.wood[data-c] #hjar.full{animation:none}}
/* Prosit */
.wood[data-c] #pwt{position:relative;margin:2px 0 6px;padding:15px 30px;background:none;box-shadow:none;border-radius:0;font:400 calc(clamp(23px,7vw,29px)*var(--k))/1.1 var(--ft);color:var(--si)}.wood[data-c=H] #pwt{font-weight:700}
.wood[data-c] #pw .card{position:relative;background:none;box-shadow:none;border-radius:0;color:var(--sx)}.wood[data-c] #pw .card.ok::before{background-image:var(--bgg)}.wood[data-c] #pw .card.no::before{background-image:var(--bgb)}.wood[data-c] #pw .card.ok,.wood[data-c] #pw .card.no{color:var(--i)}
.wood[data-c] #pwq{font:400 calc(clamp(23px,7.200vw,31px)*var(--k))/1.1 var(--ft)}.wood[data-c=H] #pwq{font-weight:700}.wood[data-c] #pwq u{border-color:currentColor}.wood[data-c] #pwe{font:600 18px/1.15 var(--fb)}.wood[data-c] #pwd i{background:rgba(128,118,130,.4)}.wood[data-c] #pwd i.now{box-shadow:0 0 0 3px currentColor}
.wood[data-c] #pwm{position:relative;margin-top:4px;background:none;font:700 17px/1.2 var(--fb);color:var(--sx)}
.wood[data-c] .abc button{border-radius:4px;font:400 calc(var(--u)*17*var(--k)) var(--ft);color:#fffaf0;border:calc(var(--u)*2.500) solid;box-shadow:0 6px 0 var(--ge),0 10px 12px rgba(20,8,20,.35)!important}.wood[data-c=H] .abc button{font-weight:700}
.wood[data-c=W] .abc button{border-color:#9a6632;outline:2px solid #fbf4e1;outline-offset:calc(var(--u)*-2.500 - 2px);--ge:#4a2c12}.wood[data-c=K] .abc button{border-color:#fff8ea;outline:2.500px solid #3a1626;--ge:#3a1626}.wood[data-c=B] .abc button{border-color:#17131f;--ge:#050309}.wood[data-c=H] .abc button{border:0;border-block:calc(var(--u)*2.500) solid rgba(0,0,0,.28);--ge:#0d2344;background-image:repeating-linear-gradient(90deg,rgba(0,0,0,.13) 0 5px,rgba(255,255,255,.1) 5px 7px,transparent 7px 13px)!important}
`;
  function init() {
    const s = document.createElement('style'); s.id = 'cityskin'; s.textContent = CSS; document.body.append(s); // al final, para ganar a las hojas de estilo del cuerpo
    { const d = document.createElement('div'); d.id = 'cqs'; $('qs').before(d); d.append($('qs'), $('qen')); } // la frase de la portada y su traducción, en una misma tira
    for (const q of WEAR) { const e = $(PARTS[q[0]] && q[0] === 'cq' ? 'cqs' : q[0]); e.setAttribute('data-sk', ''); box.set(e, { q, w: 0, h: 0 }); look.observe(e); }
    dress(); const all = ['400 30px "Alfa Slab One"', '400 30px Caprasimo', '400 30px Anton', '600 30px "Barlow Condensed"', '700 30px "Barlow Condensed"', '400 30px "Saira Stencil One"'];
    return document.fonts ? Promise.all(all.map(f => document.fonts.load(f, 'Doch äöüß €'))).then(() => { cnt = ''; }).catch(() => {}) : Promise.resolve();
  }
  return { count, seal, init, dress, fit, font, city, gate, card, army, SIDE, INK };
})();
