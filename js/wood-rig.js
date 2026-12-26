/* Doch! en 3D: muñecos articulados para la portada. Cada uno se parte en cuerpo, cabeza, brazos y piernas,
   y se mueve con peso: coge impulso, vuela en parábola, aterriza y se asienta. Todo sale del reloj de la portada, sin estado. */
(function () {
  const { T, Kit, CAST, memo } = window.DochKit, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp, max = Math.max, min = Math.min;
  const cl = v => max(0, min(1, v)), sm = v => (v = cl(v), v * v * (3 - 2 * v)), mix = (a, b, t) => a + (b - a) * t, hash = (a, b = 0) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  const BONES = ['body', 'head', 'aL', 'aR', 'lL', 'lR'];
  // un muñeco partido por huesos, con el sitio de cada articulación
  const rig = (set, i) => memo('rig' + set + i, () => { const k = window.DochKit.rigged(set, i), o = { j: k.joint, arms: CAST[set][i].arms || ['swing', 'swing'], hold: CAST[set][i].hold || [], p: {} }; for (const b of BONES) { const q = new Kit(); k.p.forEach((e, n) => { if ((k.bone[n] || 'body') === b) q.p.push(e); }); k.g.forEach((e, n) => { if ((k.boneG[n] || 'body') === b) q.g.push(e); }); if (q.p.length || q.g.length) o.p[b] = q; } return o; });

  /* ---------- curvas ---------- */
  // arranca, mantiene el paso y frena: a y b, qué parte se va en cada cosa
  const run = (p, a = .28, b = .3) => { p = cl(p); const v = 1 / (1 - a / 2 - b / 2); return p < a ? v * p * p / (2 * a) : p > 1 - b ? 1 - v * (1 - p) ** 2 / (2 * b) : v * (p - a / 2); };
  const back = p => { p = cl(p) - 1; return 1 + 2.4 * p ** 3 + 1.4 * p * p; };
  // rebote que se apaga después de un golpe en t = 0
  const settle = (t, f = 17, d = 8) => t < 0 ? 0 : exp(-t * d) * cos(t * f);
  // salto: agacharse, vuelo en parábola y golpe al caer. t = 0 es el despegue
  function hop(t, D, h, pre = .13) {
    const o = { y: 0, sq: 0, air: 0, low: 0 }; if (t < -pre) return o;
const up = sm(t / .21), dn = t - D;
    if (t < 0) { const k = sm((t + pre) / pre); o.sq = -.17 * k; o.low = k; } else if (dn < 0) { const p = t / D; o.y = 4 * h * p * (1 - p); o.sq = mix(-.17 * (pre > .05), .1 * abs(1 - 2 * p) ** 1.5, sm(t / .06)); o.low = pre > .05 ? 1 - up : 0; o.air = up * (1 - .55 * sm((dn + .14) / .14)); }
    else { const k = settle(dn, 21, 9), a = sm(dn / .05); o.sq = mix(.1, -.19 * k * min(1, h * 2.6), a); o.low = max(0, k) * .8 * a; o.air = .45 * (1 - sm(dn / .24)); } return o;
  }
  const sum = l => l.reduce((a, b) => ({ y: a.y + b.y, sq: abs(b.sq) > abs(a.sq) ? b.sq : a.sq, air: max(a.air, b.air), low: max(a.low, b.low) }));

  /* ---------- postura -> matrices ---------- */
  const M = () => new T.Matrix4(), root = M(), body = M(), out = M(), tmp = M(), eu = new T.Euler(), q4 = new T.Quaternion(), v = new T.Vector3(), one = new T.Vector3(1, 1, 1), sc = new T.Vector3();
  const spin = (m, j, rx, ry, rz, dy = 0) => m.multiply(tmp.compose(v.set(j[0], j[1] + dy, j[2]), q4.setFromEuler(eu.set(rx, ry, rz, 'YXZ')), one)).multiply(tmp.makeTranslation(-j[0], -j[1], -j[2]));
  function place(S, set, i, o) { // o: x y z yaw roll lean k sq bob twist head[3] aL[3] aR[3] lL lR upL upR
    const r = rig(set, i), J = r.j, k = o.k, sq = o.sq || 0, id = 'R' + set + i; root.compose(v.set(o.x, o.y, o.z), q4.setFromEuler(eu.set(o.lean || 0, o.yaw || 0, o.roll || 0, 'YXZ')), sc.set(k * (1 - sq * .5), k * (1 + sq), k * (1 - sq * .5)));
    for (const [b, a, up] of [['lL', o.lL, o.upL], ['lR', o.lR, o.upR]]) if (r.p[b]) S.putM(id + b, r.p[b], spin(out.copy(root), J[b], a || 0, 0, 0, up || 0));
    spin(body.copy(root), [0, J.hip, 0], o.bend || 0, o.twist || 0, o.sway || 0, o.bob || 0); S.putM(id + 'body', r.p.body, body);
    const h = o.head || [0, 0, 0]; S.putM(id + 'head', r.p.head, spin(out.copy(body), J.head, h[0], h[1], h[2])); for (const b of ['aL', 'aR']) { const a = o[b] || [0, 0, 0]; if (r.p[b]) S.putM(id + b, r.p[b], spin(out.copy(body), J[b], a[0], a[1], a[2])); }
  }

  /* ---------- gestos ---------- */
  const zero = () => ({ y: 0, sq: 0, lean: 0, roll: 0, bend: 0, twist: 0, sway: 0, bob: 0, head: [0, 0, 0], aL: [0, 0, 0], aR: [0, 0, 0], lL: 0, lR: 0, upL: 0, upR: 0 });
  // paso: ph avanza con la distancia recorrida, así los pies no patinan; a, cuánta zancada
  function gait(o, r, ph, a, fast = 0) {
    if (a < .01) return o; const s = sin(ph), c = cos(ph), A = a * mix(.5, .78, fast); o.lL += -A * s; o.lR += A * s; o.upL += a * mix(.07, .13, fast) * max(0, c); o.upR += a * mix(.07, .13, fast) * max(0, -c);
    o.bob += -r.j.hip * (1 - cos(A * s)) * .8; o.y += a * fast * .13 * abs(c); o.twist += a * .16 * s; o.sway += a * .045 * c; o.bend += a * mix(.05, .2, fast); o.head[1] -= a * .12 * s; o.head[0] -= a * mix(.02, .12, fast);
    for (const [b, d, n] of [['aL', 1, 0], ['aR', -1, 1]]) { const g = r.arms[n], w = g === 'swing' ? 1 : g === 'up' || g === 'wave' ? .3 : .22; o[b][0] += d * a * w * mix(.55, .95, fast) * s; if (fast && g === 'swing') o[b][0] -= a * .25; } return o;
  }
  // en reposo nadie está quieto igual: respira, cambia el peso de pierna y mira a un lado cuando le toca
  function idle(o, r, i, T0) {
    const f = .8 + hash(i, 3) * .5, p = hash(i, 5) * 9, t = T0 + p; o.sq += .011 * sin(t * f * 2.1); const W = sin(t * .43 * f) + .45 * sin(t * .71 + p), w = Math.tanh(W * 1.8); o.sway += .038 * w; o.roll -= .012 * w; o.head[2] -= .035 * w;
    const n = 2.6 + hash(i, 7) * 2.2, c = Math.floor(t / n), q = t / n - c, to = k => hash(i * 7 + k, 11) < .4 ? 0 : (hash(i * 3 + k, 13) - .5) * 1.15, e = back(q * n / .42); o.head[1] += mix(to(c - 1), to(c), e); o.head[0] += .05 * sin(PI * cl(q * n / .42)) + (hash(c, i) - .5) * .1 * sm(q * n / .5);
    [['aL', -1, 0], ['aR', 1, 1]].forEach(([b, s, m]) => { const g = r.arms[m], u = t * .9 + m * 2; if (g === 'swing') { o[b][0] += .06 * sin(u); o[b][2] += s * (.03 + .02 * sin(u * .7)); } else if (g === 'wave' || g === 'up') { const N = 4.4 + hash(i, 17 + m) * 3, z = (t % N) / 1.5, on = z < 1 ? sin(z * PI) ** .7 : 0; o[b][2] += s * on * .24 * sin(z * 1.5 * 11); o[b][0] += .04 * sin(u); } else if (g === 'hold') { const N = 6.5 + hash(i, 23 + m) * 5, z = (t % N) / 1.9, on = z < 1 ? sm(min(z, 1 - z) * 3.4) : 0; o[b][0] -= on * .42; o.head[0] -= on * .16; } else o[b][0] += .025 * sin(u); }); return o;
  }
  const fly = (o, r, a, l = 1) => { if (a <= 0) return; r.arms.forEach((g, n) => { const b = n ? 'aR' : 'aL', s = n ? 1 : -1; if (g === 'swing') { o[b][0] -= a * (l > 1 ? 2.35 : 1.6); o[b][2] += s * a * .35; } else o[b][2] += s * a * .16; }); o.lL -= a * .5 * l; o.lR += a * .42 * l; o.upL += a * .05; o.upR += a * .05; };
  const jump = (o, r, h, l) => { o.y += h.y; o.sq += h.sq; o.head[0] += h.low * .2 - h.air * .12; o.bend += h.low * .14; fly(o, r, h.air, l); if (h.low) r.arms.forEach((g, n) => { if (g === 'swing') o[n ? 'aR' : 'aL'][0] += h.low * .5; }); };

  /* ---------- la escena: q, reloj y sitios. Devuelve qué puerta está señalada y cómo cae la buena ---------- */
  /* El orden de la fila: quien llega por la puerta izquierda se pone a la izquierda, por la derecha a la derecha y por la del medio, en medio.
     old guarda la fila anterior cuando vuelve a empezar, para que los que sobran se despidan y los demás se recoloquen. */
  const row = { set: '', at: [], ok: 1, old: null }, slot = (ok, n) => ok === 0 ? 0 : ok === 2 ? n : Math.ceil(n / 2), fresh = n => Array.from({ length: n }, (_, i) => i);
  function order(set, n, ok, u, still) {
    if (row.set !== set) { row.set = set; row.at = fresh(n); row.old = null; } else if (n === row.at.length + 1) { row.at.splice(slot(row.ok, n - 1), 0, n - 1); row.old = null; } else if (n < row.at.length) { row.old = row.at; row.at = row.at.filter(i => i < n); } else if (n !== row.at.length) { row.at = fresh(n); row.old = null; }
    row.ok = ok; if (still || u > .9) row.old = null; return row;
  }
  const HIT = 2.2, GO = 2.72, IN = 4.12;
  function crew(S, q, g) { // g: set, W, dz, sea, fl, gap(m), big
    const u = q.u, t = q.T, still = q.still, set = g.set, n = q.n, ok = q.p[4], side = (ok - 1) * g.W, join = still ? 0 : sm((u - 2.8) / .7), Q = order(set, n, ok, u, still), sl = slot(ok, n), back0 = Q.old ? sm(u / .7) : 1, m = Q.old ? mix(Q.old.length, n, back0) : n + join, kf = q.k === 'W' ? .84 : 1, gap = min(1.5, 7.4 / m) * kf, big = min(1.36 * kf, max(kf, gap * 1.08)), spot = p => (p - (m - 1) / 2) * gap, zf = 7.35 + g.dz, zg = 6.86 + g.dz, zp = 6.42 + g.dz;
    const posOf = i => { const p = Q.at.indexOf(i); return Q.old ? mix(Q.old.indexOf(i), p, back0) : p + (p >= sl ? join : 0); };
    // recorrido del que llega: [x, z] y distancia andada
    const path = w => { const a = run((w - .98) / .72, .3, .34), x = side * a, z = mix(zf, zg, sm((w - 1) / .7)) + (zp - zg) * (sm((w - 2.02) / .17)), b = g.sea ? run((w - GO) / .42, .5, .05) * .16 + cl((w - 3.2) / .8) * .84 : run((w - GO) / (IN - GO), .22, .26); return [mix(x, spot(sl), g.sea ? cl((w - 3.2) / .8) : sm(b)), mix(z, .55, b)]; };
    const hero = still ? null : path(u), look = still ? 0 : sm((u - 2.3) / .35) * (1 - sm((u - 5.1) / .5));
    for (let i = 0; i < n; i++) { const r = rig(set, i), o = zero(), ps = posOf(i), x = spot(ps); o.x = x; o.y = g.fl; o.z = .55; o.k = big; o.yaw = sin(i * 2.3) * .16; if (!still) { idle(o, r, i, t);
        const d = max(0, abs(ps - sl) - .5), v = look * sm((u - 2.3 - d * .07) / .35), a = Math.atan2(hero[0] - x, hero[1] - .55 + .01), far = max(-.95, min(.95, a - o.yaw)); o.head[1] = mix(o.head[1], far, v); o.head[0] += v * (u < 3.9 ? .1 : 0);
        const dv = u > 2.8 && u < 3.5 ? sin((u - 2.8) / .7 * PI) : 0; if (dv) { o.y += abs(sin((u - 2.8) * 15 + i)) * .07 * dv; o.sway += (ps < sl ? 1 : -1) * .06 * dv; } // se aprietan para hacer sitio
        const w = u - IN - .1 - d * .075; jump(o, r, sum([hop(w, .44, .44), hop(w - .6, .36, .2, .12)]), .6); } place(S, set, i, o); }
    if (Q.old) Q.old.forEach((i, p) => { if (i < n) return; const r = rig(set, i), o = zero(), w = u - (i - n) * .06 - .08, L = Q.old.length; o.x = (p - (L - 1) / 2) * min(1.5, 7.4 / L) * kf + (p < L / 2 ? -1 : 1) * sm(w / .5) * 1.2; o.y = g.fl; o.z = .55; idle(o, r, i, t); jump(o, r, hop(w, .42, .8, .08), .6); o.k = big * (1 - sm((w - .1) / .32)); if (o.k > .02) place(S, set, i, o); });
    if (!still) { const i = n, r = rig(set, i), o = zero(), e = 1 / 60, a = path(u - e), b = path(u + e), vx = (b[0] - a[0]) / (2 * e), vz = (b[1] - a[1]) / (2 * e), sp = Math.hypot(vx, vz), in_ = u < .5; o.x = hero[0]; o.z = hero[1]; o.k = mix(1, big, sm((u - GO) / (IN - GO))); o.y = mix(.1, g.fl, sm((u - GO) / (IN - GO)));
      const land = u >= IN ? 1 : 0, mv = sm(sp / 1.6), head = sp > .05 ? Math.atan2(vx, vz) : PI; let yaw = PI, D = head - PI; while (D < -PI) D += 2 * PI; while (D > PI) D -= 2 * PI; yaw += D * mv * (u < GO ? .8 : .6);
      if (in_) { const h = hop(u - .02, .4, .75, .02); o.z += (1 - cl((u - .02) / .4)) * 2.3; if (g.sea) o.y -= (1 - cl((u - .02) / .4)) * .9; jump(o, r, h, .7); } else { const h = hop(u - .02, .4, .75, .02); o.sq += h.sq; o.bend += h.low * .14; }
      // antes de decidirse, mira las tres puertas
      const L = ok === 0 ? 1 : -1; o.head[1] += .62 * (L * -1 * sm((u - .5) / .14) * (1 - sm((u - .74) / .16)) + L * sm((u - .74) / .16) * (1 - sm((u - 1.05) / .2)));
      const S1 = abs(side) * run((u - .98) / .72, .3, .34) + (zf - zg) * sm((u - 1) / .7), walk = u > .98 && u < 1.74 ? mv : 0; gait(o, r, S1 / 1.02 * 2 * PI, walk);
      // coge impulso, empuja con todo el cuerpo y se queda un instante mirando cómo cae
      const wind = sm((u - 1.78) / .24) * (1 - sm((u - 2.02) / .1)), push = sm((u - 2.04) / .13) * (1 - sm((u - 2.36) / .26)); o.lean += -wind * .16 + push * .3; o.sq += -wind * .1 + push * .05; o.head[0] += wind * .16 - push * .1; r.arms.forEach((s, k) => { if (s === 'swing') o[k ? 'aR' : 'aL'][0] += wind * .5 - push * 1.5; }); o.lL += push * .45 - wind * .1; o.lR -= push * .35;
      if (u >= GO && u < IN) { if (g.sea) { const dn = cl((u - 2.72) / .4), h = hop(u - 3.2, .8, 2.15, .14); gait(o, r, (u - GO) * 15, sm(dn * 3) * (u < 3.08 ? 1 : 0), .5); jump(o, r, h, 1.1); if (u > 3.2) { const p = cl((u - 3.2) / .8); yaw = PI + PI * sm((p - .3) / .62); o.lean = .22 * sin(p * PI) * (p < .5 ? 1 : .4); } else yaw = PI; }
        else { const b0 = run((u - GO) / (IN - GO), .22, .26), dist = Math.hypot(side - spot(sl), zp - .55); gait(o, r, b0 * dist / 2.05 * 2 * PI, mv, 1); const s = sm((u - 3.8) / .3); yaw = mix(yaw, 2 * PI, s); o.y += .22 * sin(cl((u - 3.8) / .32) * PI); } }
      if (land) { yaw = 0; const w = u - IN; if (g.sea) jump(o, r, hop(u - 3.2, .8, 2.15, .14), 1.1); else { o.sq -= .11 * settle(w, 20, 8) * sm(w / .05); o.head[0] += .11 * settle(w, 15, 7) * sm(w / .05); } idleIn(o, r, i, t, sm(w / .5)); jump(o, r, sum([hop(w - .22, .46, .5), hop(w - .85, .38, .24, .12)]), .6); yaw = sin(i * 2.3) * .16 * sm(w / .6); }
      else if (g.sea && u >= 4) yaw = 0;
      o.yaw = yaw; place(S, set, i, o); }
    // la puerta buena cae con peso y rebota; al empezar otra frase, las tres se levantan de golpe
    const w = u - HIT + .06, fall = still ? 1 : w < 0 ? 0 : w < .3 ? (w / .3) ** 2.2 : 1 - .16 * abs(sin((w - .3) * 13)) * exp(-(w - .3) * 7), rise = i => still ? 0 : 1 - back((u - i * .07) / .42);
    return { at: still ? ok : hero[0], fall, rise };
  }
  function idleIn(o, r, i, t, k) { const a = idle(zero(), r, i, t); for (const n of ['sq', 'sway', 'roll']) o[n] += a[n] * k; for (const b of ['head', 'aL', 'aR']) for (let j = 0; j < 3; j++) o[b][j] += a[b][j] * k; }
  window.DochRig = { crew, rig };
})();
