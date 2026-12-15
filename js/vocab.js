/* Asterism — the visual vocabulary of the map.
   One word for each thing, one sign for each word. Every connection can be read aloud as a sentence:
     [work] [si somiglia a · si oppone a · viene prima di] [work] per [il tema · la materia · il gesto · il contesto]
   Signs (ink on paper, no colour code to learn):
     work           → stella: an asterisk with six arms, always the same shape; it grows with the number of its connections
     connection     → filo: a curved line between two stars
     how they relate→ the filo itself: continuous = si somigliano · broken in the middle = si oppongono · with an arrow = una viene prima dell'altra
     how much       → weight: thick = legame forte · thin = legame
     what they share→ a word written on the filo (Tema, Materia, Gesto, Contesto): words, not codes
     nucleus        → costellazione: a light area around the works of the same nucleus, with its name
     elsewhere      → "+n": connections with works outside Room 2
   The functions return SVG strings, so the map of the platform can import them as they are. */
window.ASTVOCAB = (() => {
  const f = n => (+n).toFixed(1);
  const CAT4 = { theme: 'tema', concept: 'tema', material: 'materia', practice: 'gesto', place: 'contesto', time: 'contesto' };
  const WORD = {
    cat: { tema: ['Theme', 'Tema'], materia: ['Material', 'Materia'], gesto: ['Gesture', 'Gesto'], contesto: ['Context', 'Contesto'] },
    per: { tema: ['in theme', 'per il tema'], materia: ['in material', 'per la materia'], gesto: ['in gesture', 'per il gesto'], contesto: ['in context', 'per il contesto'] },
    verb: { affinity: ['resembles', 'si somiglia a'], contrast: ['is opposed to', 'si oppone a'], sequence: ['comes before', 'viene prima di'] },
    pair: { affinity: ['They resemble each other', 'Si somigliano'], contrast: ['They are opposed', 'Si oppongono'], sequence: ['One comes before the other', 'Una viene prima dell’altra'] }
  };
  const cat = l => CAT4[l.cat] || l.cat;
  const key = l => (l.rel || 2) >= 3;

  // the star: one ray for each connection of the work. Arms that point at a work of the room aim at it (o.aim = angles in radians);
  // the others fill the widest gaps. All arms have about the same length: the number of arms is what you read.
  function arms(n, aim = [], seed = 0) {
    // with nothing to aim at, spread the arms evenly, with a little irregularity like the mark of Asterism
    if (!aim.length) return Array.from({ length: n }, (_, i) => seed + i * Math.PI * 2 / n + Math.sin(i * 2.3 + n) * .12);
    const out = aim.slice();
    for (let k = out.length; k < n; k++) { let best = 0, gap = -1;
      for (let s = 0; s < 72; s++) { const a = s / 72 * Math.PI * 2 + seed; const d = out.length ? Math.min(...out.map(u => Math.abs(Math.atan2(Math.sin(a - u), Math.cos(a - u))))) : 9; if (d > gap) { gap = d; best = a; } }
      out.push(best); }
    return out;
  }
  function star(x, y, r, o = {}) {
    const n = o.n || 6, A = o.angles || arms(n, o.aim || [], o.seed == null ? -Math.PI / 2 : o.seed), sw = o.sw || 1.4, L = [1, .84, .95, .88, 1, .9, .86, .97, .82, .93];
    let s = '';
    A.forEach((a, i) => { const l = r * L[i % L.length]; s += `M${f(x)},${f(y)} L${f(x + Math.cos(a) * l)},${f(y + Math.sin(a) * l)} `; });
    return `<path class="v-star${o.cls ? ' ' + o.cls : ''}" d="${s}" stroke-width="${sw}"/>`;
  }
  const size = n => n >= 5 ? 17 : n >= 3 ? 13 : 9;

  // the thread: a gentle curve from a to b, stopping short of the two stars
  function curve(a, b, bend = .18, ra = 14, rb = 14) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const p = [a[0] + ux * ra, a[1] + uy * ra], q = [b[0] - ux * rb, b[1] - uy * rb];
    const c = [(p[0] + q[0]) / 2 - uy * d * bend, (p[1] + q[1]) / 2 + ux * d * bend];
    return { p, q, c, at: t => [(1 - t) * (1 - t) * p[0] + 2 * (1 - t) * t * c[0] + t * t * q[0], (1 - t) * (1 - t) * p[1] + 2 * (1 - t) * t * c[1] + t * t * q[1]],
      dir: t => { const x = 2 * (1 - t) * (c[0] - p[0]) + 2 * t * (q[0] - c[0]), y = 2 * (1 - t) * (c[1] - p[1]) + 2 * t * (q[1] - c[1]); return Math.atan2(y, x); } };
  }
  const qd = (C, t0 = 0, t1 = 1) => { // part of the curve between t0 and t1, as a path
    const n = 24; let s = ''; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, p = C.at(t); s += (i ? 'L' : 'M') + f(p[0]) + ',' + f(p[1]) + ' '; } return s; };

  // a thread drawn by its type: continuous, contrast (style to choose), or with an arrow at the end. One weight only.
  function offsetPath(C, off, t0 = 0, t1 = 1, n = 48) { let s = ''; for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n, p = C.at(t), a = C.dir(t) + Math.PI / 2, o = typeof off === 'function' ? off(i, t) : off;
    s += (i ? 'L' : 'M') + f(p[0] + Math.cos(a) * o) + ',' + f(p[1] + Math.sin(a) * o) + ' '; } return s; }
  function thread(a, b, l, o = {}) {
    const k = o.k || 1, C = curve(a, b, o.bend == null ? .18 : o.bend, o.ra || 14 * k, o.rb || 14 * k), w = (o.w || 1.4) * k, cs = o.contrast || 'zigzag';
    const len = Math.hypot(C.q[0] - C.p[0], C.q[1] - C.p[1]), amp = 3.6 * k;
    let s = '';
    if (l.type === 'contrast' && cs === 'bars') { // a plain thread with two short bars across its middle (the sign in the centre, like affinity's circle)
      s += `<path class="v-th" d="${qd(C)}" stroke-width="${f(w)}"/>`;
      if (len > 18 * k) { const m = C.at(.5), a0 = C.dir(.5), a2 = a0 + Math.PI / 2, h = amp * 1.35, g = 2.2 * k;
        [-1, 1].forEach(sg => { const p = [m[0] + Math.cos(a0) * g * sg, m[1] + Math.sin(a0) * g * sg]; s += `<path class="v-th" style="stroke-linecap:butt" d="M${f(p[0] - Math.cos(a2) * h)},${f(p[1] - Math.sin(a2) * h)} L${f(p[0] + Math.cos(a2) * h)},${f(p[1] + Math.sin(a2) * h)}" stroke-width="${f(w)}"/>`; }); } }
    else if (l.type === 'contrast' && cs === 'zigzag') { const n = Math.max(8, Math.round(len / (7 * k))); s += `<path class="v-th" d="${offsetPath(C, i => (i === 0 || i === n) ? 0 : (i % 2 ? amp : -amp), 0, 1, n)}" stroke-width="${f(w)}"/>`; }
    else if (l.type === 'contrast' && cs === 'double') { s += `<path class="v-th" d="${offsetPath(C, 2.6 * k)}" stroke-width="${f(w * .8)}"/><path class="v-th" d="${offsetPath(C, -2.6 * k)}" stroke-width="${f(w * .8)}"/>`; }
    else if (l.type === 'contrast' && cs === 'dots') { s += `<path class="v-th" d="${qd(C)}" stroke-width="${f(w * 2)}" stroke-dasharray="0.1 ${f(6.5 * k)}"/>`; }
    else if (l.type === 'contrast' && cs === 'break') {
      s += `<path class="v-th" d="${qd(C, 0, .44)}" stroke-width="${f(w)}"/><path class="v-th" d="${qd(C, .56, 1)}" stroke-width="${f(w)}"/>`;
      [.44, .56].forEach(t => { const p = C.at(t), a2 = C.dir(t) + Math.PI / 2, h = 7 * k; s += `<path class="v-th" d="M${f(p[0] - Math.cos(a2) * h)},${f(p[1] - Math.sin(a2) * h)} L${f(p[0] + Math.cos(a2) * h)},${f(p[1] + Math.sin(a2) * h)}" stroke-width="${f(w)}"/>`; });
    } else if (l.type === 'contrast' && cs === 'wave') { const n = Math.max(24, Math.round(len / (1.6 * k))), per = Math.max(3, Math.round(len / (16 * k)));
      s += `<path class="v-th" d="${offsetPath(C, (i, t) => Math.sin(t * per * Math.PI * 2) * amp * Math.min(1, t * 8, (1 - t) * 8), 0, 1, n)}" stroke-width="${f(w)}"/>`; }
    else if (l.type === 'contrast' && cs === 'square') { // a greek-key step: up, along, down, along
      const m = Math.max(4, Math.round(len / (9 * k))); let d = '';
      for (let j = 0; j <= m; j++) { const t = j / m, p = C.at(t), a2 = C.dir(t) + Math.PI / 2, o1 = (j === 0 || j === m) ? 0 : (j % 2 ? amp : -amp), o0 = j === 0 ? 0 : ((j - 1) === 0 ? 0 : ((j - 1) % 2 ? amp : -amp));
        d += (j ? `L${f(p[0] + Math.cos(a2) * o0)},${f(p[1] + Math.sin(a2) * o0)} ` : `M${f(p[0])},${f(p[1])} `) + `L${f(p[0] + Math.cos(a2) * o1)},${f(p[1] + Math.sin(a2) * o1)} `; }
      s += `<path class="v-th" d="${d}" stroke-width="${f(w)}"/>`; }
    else if (l.type === 'contrast' && cs === 'ticks') { // a comb: the thread crossed by short bars
      s += `<path class="v-th" d="${qd(C)}" stroke-width="${f(w)}"/>`; const m = Math.max(3, Math.round(len / (11 * k)));
      for (let j = 1; j < m; j++) { const p = C.at(j / m), a2 = C.dir(j / m) + Math.PI / 2, h = amp * 1.4; s += `<path class="v-th" d="M${f(p[0] - Math.cos(a2) * h)},${f(p[1] - Math.sin(a2) * h)} L${f(p[0] + Math.cos(a2) * h)},${f(p[1] + Math.sin(a2) * h)}" stroke-width="${f(w)}"/>`; } }
    else s += `<path class="v-th" d="${qd(C)}" stroke-width="${f(w)}"/>`;
    if (l.type === 'sequence') { const p = C.q, a2 = C.dir(1), h = 11 * k;
      s += `<path class="v-th" d="M${f(p[0] - Math.cos(a2 - .45) * h)},${f(p[1] - Math.sin(a2 - .45) * h)} L${f(p[0])},${f(p[1])} L${f(p[0] - Math.cos(a2 + .45) * h)},${f(p[1] - Math.sin(a2 + .45) * h)}" stroke-width="${f(w)}"/>`; }
    if (l.type === 'proximity') { const h = 5 * k; [[.47, 1], [.53, -1]].forEach(([t, d]) => { const p = C.at(t), a0 = C.dir(t) + (d < 0 ? Math.PI : 0);
      s += `<path class="v-th" style="stroke-linejoin:miter" d="M${f(p[0] - Math.cos(a0 - .7) * h)},${f(p[1] - Math.sin(a0 - .7) * h)} L${f(p[0])},${f(p[1])} L${f(p[0] - Math.cos(a0 + .7) * h)},${f(p[1] - Math.sin(a0 + .7) * h)}" stroke-width="${f(w)}"/>`; }); }
    // affinity: a small open circle in the middle of the thread (the two works meet). Contrast: bars at the ends. Proximity: points facing in the middle
    if (l.type === 'affinity' && len > 18 * k) { const m = C.at(.5), r = 3.6 * k;
      s += `<circle class="v-ring" cx="${f(m[0])}" cy="${f(m[1])}" r="${f(r)}" fill="var(--paper)" stroke="var(--ink)" stroke-width="${f(w)}"/>`; }
    // what two works share: the pattern of the thread (theme plain, material dashed, gesture dotted, context dash-dot), on its first stroke
    // what two works share changes the shape of the thread, never its weight: theme single · material double · gesture wavy · context dashed
    if (l.c4 && l.type !== 'proximity') { const main = s.match(/<path class="v-th" d="[^"]*" stroke-width="[^"]*"\/>/);
      if (main && l.c4 === 'materia') s = s.replace(main[0], `<path class="v-th" d="${offsetPath(C, 1.9 * k)}" stroke-width="${f(w)}"/><path class="v-th" d="${offsetPath(C, -1.9 * k)}" stroke-width="${f(w)}"/>`);
      if (main && l.c4 === 'gesto') { const n = Math.max(24, Math.round(len / (1.6 * k))), per = Math.max(3, Math.round(len / (10 * k)));
        s = s.replace(main[0], `<path class="v-th" d="${offsetPath(C, (i, t) => Math.sin(t * per * Math.PI * 2) * 2.6 * k * Math.min(1, t * 8, (1 - t) * 8), 0, 1, n)}" stroke-width="${f(w)}"/>`); }
      if (main && l.c4 === 'contesto') s = s.replace(main[0], main[0].replace('<path class="v-th"', `<path class="v-th" stroke-dasharray="${f(6 * k)} ${f(4 * k)}" style="stroke-linecap:butt"`)); }
    if (o.word) { const m = C.at(.5), ang = C.dir(.5) * 180 / Math.PI, up = Math.abs(ang) > 90, deg = ang + (up ? 180 : 0);
      s += `<text class="v-word" style="font-size:${f(12 * k)}px;stroke-width:${f(5 * k)}px" transform="translate(${f(m[0])},${f(m[1])}) rotate(${f(deg)})" text-anchor="middle" dy="${f((l.type === 'contrast' ? -10 : -8) * k)}">${o.word}</text>`; }
    if (o.hit) s += `<path class="v-hit" d="${qd(C)}" stroke-width="${f(16 * k)}"/>`;
    return `<g class="v-thread${o.cls ? ' ' + o.cls : ''}"${o.attr || ''}>${s}</g>`;
  }

  // the constellation: a soft area around the works of one nucleus, with its name
  function constellation(pts, name, pad = 34) {
    if (!pts.length) return '';
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    // points around each star, then the hull, then a smooth closed curve through it
    const ring = []; pts.forEach(p => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ring.push([p[0] + Math.cos(a) * pad, p[1] + Math.sin(a) * pad]); } });
    ring.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    ring.forEach(p => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    ring.slice().reverse().forEach(p => { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); });
    const H = lo.slice(0, -1).concat(hi.slice(0, -1));
    let d = ''; H.forEach((p, i) => { const q = H[(i + 1) % H.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; d += i ? `Q${f(p[0])},${f(p[1])} ${f(m[0])},${f(m[1])} ` : `M${f(m[0])},${f(m[1])} `; });
    const p0 = H[0], m0 = [(p0[0] + H[1][0]) / 2, (p0[1] + H[1][1]) / 2]; d += `Q${f(p0[0])},${f(p0[1])} ${f(m0[0])},${f(m0[1])} Z`;
    const top = Math.min(...H.map(p => p[1]));
    return `<g class="v-con"><path class="v-area" d="${d}"/><text class="v-cname" x="${f(cx)}" y="${f(top - 10)}" text-anchor="middle">${name}</text></g>`;
  }

  // a label next to a star: number and surname
  const label = (x, y, n, name, r = 13) => `<text class="v-num" x="${f(x + r * .7)}" y="${f(y - r * .7)}">${n}</text>` + (name ? `<text class="v-name" x="${f(x)}" y="${f(y + r + 16)}" text-anchor="middle">${name}</text>` : '');
  const elsewhere = (x, y, n, r = 13) => n ? `<text class="v-out" x="${f(x + r + 6)}" y="${f(y + 4)}">+${n}</text>` : '';

  const sentence = (l, it = true, A = l.a, B = l.b) => { const i = it ? 1 : 0;
    return `<b>${A}</b> ${WORD.verb[l.type][i]} <b>${B}</b> ${WORD.per[cat(l)][i]}`; };

  const CSS = `.v-star{fill:none;stroke:var(--ink);stroke-linecap:round}
.v-th{fill:none;stroke:var(--ink);stroke-linecap:round;stroke-linejoin:round}
.v-dot{fill:var(--ink)}
.v-hit{fill:none;stroke:transparent;cursor:pointer}
.v-word{font-family:var(--sans);font-size:12px;letter-spacing:.06em;text-transform:uppercase;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:5px;stroke-linejoin:round}
.v-area{fill:var(--soft);opacity:.55;stroke:none}
.v-cname{font-family:var(--sans);font-size:12px;letter-spacing:.06em;text-transform:uppercase;fill:var(--muted)}
.v-num{font-family:var(--sans);font-size:14px;font-weight:500;fill:var(--ink)}
.v-name{font-family:var(--sans);font-size:13px;letter-spacing:.03em;text-transform:uppercase;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:5px;stroke-linejoin:round}
.v-out{font-family:var(--sans);font-size:13px;fill:var(--muted)}`;
  return { CAT4, WORD, cat, key, star, arms, size, curve, thread, constellation, label, elsewhere, sentence, CSS };
})();
