/* Asterism — step 05 · Map.
   An asterism: every work is a star, and the star is made only of its connections.
   Each connection is an arm of the asterisk; when the other work is on the map, the arm keeps going until it reaches it.
   The grammar, kept to what anyone can read with a short legend:
     type of relation → the line   affinity: a plain line · contrast: a bar across the ends
     relevance        → the weight key connection: thick · connection: thin
     category         → not drawn: it is a filter (theme, material, gesture, context), so the map can be simplified
   Short arms that end in nothing lead to works of the rest of the exhibition (from the alberatura).
   How much to show (4 levels) goes from the key connections of the room to the whole exhibition, with the other works named.
   Two views of the same network: Constellation (positions follow the connections) and On the plan (the room layout). */
window.ASTMAP = (() => {
  let A, view = 'constellation', sel = null, adding = null, LAY = null;
  /* two separate questions instead of one scale:
     keyOnly — the weight filter: all the connections, or only the key ones;
     outM — the other rooms: 0 hidden · 1 as short arms (where a connection leaves the room) · 2 with the names of the works */
  let keyOnly = false, outM = 1;
  /* scope: one room (the case study, Room 2) or the whole exhibition. The whole exhibition shows every work of the alberatura,
     grouped by curatorial core; the connections are those read so far (Room 2 and its links out): the rooms not yet analysed
     have their works but no connections among them until their materials are loaded */
  let scope = 'room';
  const outsideOn = () => scope !== 'room' || outM >= 1;
  const F = { cat: '', type: '', core: '', status: '' };
  const CAT4 = { theme: 'tema', concept: 'tema', material: 'materia', practice: 'gesto', place: 'contesto', time: 'contesto' };
  const CATS = ['tema', 'materia', 'gesto', 'contesto'];
  const CAT_SAVE = { tema: 'theme', materia: 'material', gesto: 'practice', contesto: 'place' };
  // two relations only: the sequence (an arrow, one work before the other) was ambiguous and has been dropped
  // three relations: affinity, contrast, and proximity (works placed next to each other, with the spatial reason)
  const TYPES = ['affinity', 'contrast', 'proximity'];
  const STAT = ['suggested', 'confirmed', 'added', 'rejected'];
  const CORE_ORDER = () => A.D.exhibition.cores;
  const T = {
    cat: { tema: ['Theme', 'Tema'], materia: ['Material', 'Materia'], gesto: ['Gesture', 'Gesto'], contesto: ['Context', 'Contesto'] },
    catHint: { tema: ['what they are about', 'di che cosa parlano'], materia: ['what they are made of', 'con che cosa sono fatte'], gesto: ['how they are made', 'come sono fatte'], contesto: ['where and when they come from', 'da dove e da quando vengono'] },
    type: { proximity: ['Proximity', 'Vicinanza'], affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], sequence: ['Sequence', 'Sequenza'] },
    typeHint: { proximity: ['placed next to each other: two marks pointing at each other in the middle', 'messe una vicino all’altra: due segni al centro che si puntano'], affinity: ['they resemble each other', 'si somigliano'], contrast: ['they pull in opposite directions: a bar at the ends', 'vanno in direzioni opposte: una barra alle estremità'], sequence: ['one comes before the other: the arrow points to the second', 'una viene prima dell’altra: la freccia indica la seconda'] },
    typeShort: { proximity: ['Proximity', 'Vicinanza'], affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], sequence: ['Sequence', 'Sequenza'] },
    status: { suggested: ['To review', 'Da rivedere'], confirmed: ['Confirmed', 'Confermata'], added: ['Added by you', 'Aggiunta da te'], rejected: ['Rejected', 'Rifiutata'], ext: ['From the alberatura', 'Dall’alberatura'] },
    rel: { 2: ['Connection', 'Connessione'], 3: ['Key connection', 'Connessione chiave'] }
  };
  // the categories can be renamed for this exhibition (only the name: the four kinds stay the same underneath)
  const catName = k => ((A.S.catNames || {})[k] || '').trim();
  const t = (g, k) => g === 'cat' && catName(k) ? catName(k) : (T[g][k] || [k, k])[A.ITL ? 1 : 0];
  let catEdit = false;
  const X = (en, it) => A.X(en, it);
  const esc = s => A.esc(s);
  let THS = null; // where the theme labels went in this drawing, so they do not overlap
  const K0 = () => (scope === 'room' ? 1 : .62);
  const f1 = n => (+n).toFixed(1);
  const rnd = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
  const c4 = l => CAT4[l.cat] || l.cat;
  const isKey = l => (l.rel || 2) >= 3;

  /* ---------- data ---------- */
  const works = () => A.S.wo.works.filter(w => !w.removed);
  const byArtist = n => works().find(w => w.artist === n);
  const key = (a, b) => [a, b].sort().join('|');
  function generate() {
    // 1 · from your texts (links.js); 2 · from the alberatura: two works under the same core
    const L = [], seen = {};
    (window.AST_LINKS || []).forEach((l, i) => { if (!byArtist(l.a) || !byArtist(l.b)) return;
      const o = Object.assign({ id: 'l' + i, status: 'suggested', note: '', from: 'text' }, JSON.parse(JSON.stringify(l))); L.push(o); seen[key(l.a, l.b)] = o; });
    const ws = works();
    ws.forEach((a, i) => ws.slice(i + 1).forEach(b => {
      const shared = (a.cores || []).filter(c => (b.cores || []).includes(c)); if (!shared.length) return;
      const evEn = `Both works sit under “${shared.join(', ')}” in the alberatura.`, evIt = `Entrambe le opere stanno sotto “${shared.map(c => (A.D.coresIt || {})[c] || c).join(', ')}” nell’alberatura.`;
      const k = key(a.artist, b.artist);
      if (seen[k]) { seen[k].ev.unshift(evEn); seen[k].ev_it.unshift(evIt); seen[k].core = shared[0]; return; }
      L.push({ id: 'c' + L.length, a: a.artist, b: b.artist, cat: 'theme', type: 'affinity', rel: 2, status: 'suggested', note: '', from: 'core', core: shared[0],
        content: shared[0], content_it: (A.D.coresIt || {})[shared[0]] || shared[0], ev: [evEn], ev_it: [evIt] });
    }));
    return L;
  }
  const links = () => A.S.links;
  // the connections with the rest of the exhibition: read from the alberatura, not edited here
  let EXT = null;
  /* connections towards works of other rooms: proposed by Asterism from the alberatura of the whole exhibition, then reviewed
     like the others (same panel, same statuses). They live in the project (S.xlinks) so the curator's changes are kept */
  const simX = () => (window.AST_SIM_LINKS ? window.AST_SIM_LINKS() : []).map(([a, b, cat, type, rel, en, it], i) => ({ id: 's' + i, a, b, cat, type, rel, content: en, content_it: it, status: 'suggested', from: 'sim' }));
  const allX = () => { if (!A.S.xlinks) { A.S.xlinks = (window.AST_TREE_LINKS || []).map(([a, b, cat, type, rel, r], i) => ({ id: 'x' + i, a, b, cat, type: type === 'contrast' ? 'contrast' : 'affinity', rel, content: r, content_it: r, status: 'suggested', from: 'tree' })); A.save(); }
    // simulated connections between works of other rooms (js/sim-texts.js), added once to older projects too
    if (!A.S.xlinks.some(l => l.from === 'sim')) { A.S.xlinks.push(...simX()); A.save(); }
    return A.S.xlinks; };
  const ext = () => allX().filter(l => (byArtist(l.a) ? 1 : 0) + (byArtist(l.b) ? 1 : 0) === 1);
  const isX = id => /^[xs]/.test(String(id));
  const roomOf = n => byArtist(n) ? X('Room 2', 'Sala 2') : (window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
  const lc = (l, f) => A.ITL ? (l[f + '_it'] || l[f]) : l[f];
  const coreOf = w => { const c = w.cores || []; return c.length ? c[c.length - 1] : ''; };
  const passCore = l => { if (!F.core) return true; return [l.a, l.b].some(n => { const w = byArtist(n); return w && (w.cores || []).includes(F.core); }); };
  const visible = l => {
    if (F.status ? l.status !== F.status : l.status === 'rejected') return false;
    if (F.cat && c4(l) !== F.cat) return false;
    if (F.type && l.type !== F.type) return false;
    if (!passCore(l)) return false;
    if (keyOnly && !isKey(l)) return false;
    return !!(byArtist(l.a) && byArtist(l.b));
  };
  const visibleExt = l => outsideOn() && (F.status ? l.status === F.status : l.status !== 'rejected') && (!F.cat || c4(l) === F.cat) && (!F.type || l.type === F.type) && passCore(l) && (!keyOnly || isKey(l));
  const visibleAll = l => (F.status ? l.status === F.status : l.status !== 'rejected') && (!F.cat || c4(l) === F.cat) && (!F.type || l.type === F.type) && (!keyOnly || isKey(l)) && (!F.core || passCore(l));
  const anyLink = id => links().find(x => x.id === id) || allX().find(x => x.id === id);

  // the works of the other rooms that the visible connections reach (level 3), with their core from the alberatura
  const treeWork = n => ((window.AST_TREE || {}).works || []).find(w => w.a === n);
  const treeCore = n => { const w = treeWork(n), c = w && ((window.AST_TREE || {}).cores || []).find(x => x.id === w.core); return c ? c.name : ''; };
  const outName = l => byArtist(l.a) ? l.b : l.a, inName = l => byArtist(l.a) ? l.a : l.b;

  /* ---------- geometry ---------- */
  const W = { constellation: [1100, 820], plan: [2000, 907] };
  const K = () => view === 'plan' ? 2.0 : 1;
  // a small force layout, seeded and run on every connection that is not rejected, so the stars do not move when you filter
  function layout() {
    const ws = works(), L = links().filter(l => l.status !== 'rejected' && byArtist(l.a) && byArtist(l.b));
    const sig = ws.map(w => w.artist).join() + '/' + L.map(l => l.a + l.b).join();
    if (LAY && LAY.sig === sig) return LAY.P;
    const [vw, vh] = W.constellation;
    const N = ws.map((w, i) => { const a = -Math.PI / 2 + i / ws.length * Math.PI * 2; return { n: w.artist, x: vw / 2 + Math.cos(a) * 260, y: vh / 2 + Math.sin(a) * 260, vx: 0, vy: 0 }; });
    const ix = Object.fromEntries(N.map((d, i) => [d.n, i]));
    for (let it = 0; it < 500; it++) {
      const k = 1 - it / 500;
      for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
        const p = N[i], q = N[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy || 1, d = Math.sqrt(d2), r = 30000 / d2;
        p.vx -= dx / d * r; p.vy -= dy / d * r; q.vx += dx / d * r; q.vy += dy / d * r; }
      L.forEach(l => { const p = N[ix[l.a]], q = N[ix[l.b]], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, s = (d - 240) * .02;
        p.vx += dx / d * s; p.vy += dy / d * s; q.vx -= dx / d * s; q.vy -= dy / d * s; });
      N.forEach(d => { d.vx += (vw / 2 - d.x) * .006; d.vy += (vh / 2 - d.y) * .006; d.x += Math.max(-30, Math.min(30, d.vx)) * k; d.y += Math.max(-30, Math.min(30, d.vy)) * k; d.vx *= .6; d.vy *= .6; });
    }
    // fit, leaving room for the short arms and the names
    const xs = N.map(d => d.x), ys = N.map(d => d.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const mx = 90, my = 70, sc = Math.min((vw - 2 * mx) / (x1 - x0 || 1), (vh - 2 * my) / (y1 - y0 || 1));
    const P = {}; N.forEach(d => { P[d.n] = [mx + (d.x - x0) * sc + ((vw - 2 * mx) - (x1 - x0) * sc) / 2, my + (d.y - y0) * sc + ((vh - 2 * my) - (y1 - y0) * sc) / 2]; });
    LAY = { sig, P }; return P;
  }
  function positions() {
    if (view === 'plan') { const P = {}, p = Object.values(A.D.plans).find(q => q.spots); works().forEach(w => { if (w.pos && p.spots[w.pos]) P[w.artist] = p.spots[w.pos]; }); return P; }
    return layout();
  }

  // names of the other works on lines of at most 20 characters
  const wrapName = n => n.split(' ').reduce((ls, w) => { const last = ls[ls.length - 1]; if (last && (last + ' ' + w).length <= 20) ls[ls.length - 1] = last + ' ' + w; else ls.push(w); return ls; }, []);
  /* level 3: the room stays in the middle and the works of the other rooms are listed in two columns beside it,
     each on the side and at the height of the works it is connected to, so the lines cross as little as possible */
  function withOutside(P0, E, vw, vh) {
    const names = [...new Set(E.map(outName))], P = {}, O = {};
    const toward = n => { const ps = E.filter(l => outName(l) === n).map(l => P0[inName(l)]).filter(Boolean); return [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length]; };
    const side = view === 'plan' ? 760 : 480, W2 = vw + 2 * side, fs = 13 * W2 / 960, gap = fs * 1.35;
    const hOf = n => 1 + (wrapName(n).length - 1) * .85, rows = arr => arr.reduce((s, n) => s + hOf(n), 0);
    let L = [], R = []; names.map(n => [n, toward(n)]).sort((x, y) => x[1][0] - y[1][0]).forEach(([n, t], i, all) => (i < all.length / 2 ? L : R).push([n, t]));
    const H2 = Math.max(vh, Math.max(rows(L.map(x => x[0])), rows(R.map(x => x[0]))) * gap + 2 * fs), oy = (H2 - vh) / 2;
    Object.entries(P0).forEach(([n, p]) => { P[n] = [p[0] + side, p[1] + oy]; });
    const place = (arr, x, sd) => { arr.sort((p, q) => p[1][1] - q[1][1]); const need = rows(arr.map(v => v[0])) * gap; let y = (H2 - need) / 2 + gap / 2;
      arr.forEach(([n]) => { const h = hOf(n); O[n] = [x, y + (h - 1) * gap / 2, sd, fs]; y += h * gap; }); };
    place(L, side - 30 * W2 / 960, 'L'); place(R, side + vw + 30 * W2 / 960, 'R');
    return { P, O, vw: W2, vh: H2, ox: side, oy };
  }

  /* one connection, drawn by its type, with a sign at its ends like a labelled diagram:
     affinity: a plain line · contrast: a bar across each end · sequence: an arrowhead where it arrives (from a to b).
     ends = how far from p and from q the sign sits (in k units, so it stops before the star); null = no sign at that end */
  function line(p, q, l, k, forward = true, cls = '', ends = [46, 46]) {
    const w = 1.6 * k, ang = Math.atan2(q[1] - p[1], q[0] - p[0]), dx = Math.cos(ang), dy = Math.sin(ang), len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const at = (end, inset) => end === 'p' ? [p[0] + dx * inset * k, p[1] + dy * inset * k] : [q[0] - dx * inset * k, q[1] - dy * inset * k];
    const cat = l.type === 'proximity' ? '' : (l.cat ? c4(l) : l.c4 || ''), cc = cat ? ' c-' + cat : '';
    // what they share changes the shape of the line, never its weight: theme single · material double · gesture wavy · context dashed
    const nx = -dy, ny = dx, seg = (o1, o2) => `M${f1(p[0] + nx * o1)},${f1(p[1] + ny * o1)} L${f1(q[0] + nx * o2)},${f1(q[1] + ny * o2)}`;
    let d;
    if (cat === 'materia') { const g = 2.2 * k; d = seg(g, g) + ' ' + seg(-g, -g); }
    else if (cat === 'gesto') { const amp = 2.8 * k, per = 9 * k, n = Math.max(8, Math.round(len / (per / 4))); d = '';
      for (let i = 0; i <= n; i++) { const t = i / n, ease = Math.min(1, t * len / (per * .6), (1 - t) * len / (per * .6)), off = Math.sin(t * len / per * Math.PI * 2) * amp * ease;
        d += (i ? 'L' : 'M') + f1(p[0] + (q[0] - p[0]) * t + nx * off) + ',' + f1(p[1] + (q[1] - p[1]) * t + ny * off) + ' '; } }
    else d = seg(0, 0);
    let o = `<path class="ln main${cc} ${cls}" stroke-width="${f1(w)}" d="${d}"/>`;
    // proximity: two small chevrons in the middle of the line, pointing at each other (the two works drawn close)
    if (l.type === 'proximity' && len > 16 * k) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, g = 6 * k, h = 5 * k;
      [[-1, 1], [1, -1]].forEach(([side, dir]) => { const tx = mx + dx * side * g * .4, ty = my + dy * side * g * .4, bx = tx - dx * dir * h, by = ty - dy * dir * h;
        o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linejoin="miter" d="M${f1(bx + nx * h)},${f1(by + ny * h)} L${f1(tx)},${f1(ty)} L${f1(bx - nx * h)},${f1(by - ny * h)}"/>`; }); }
    // affinity: a small open circle in the middle of the line
    if (l.type === 'affinity' && len > 16 * k) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; o += `<circle class="ln ring ${cls}" cx="${f1(mx)}" cy="${f1(my)}" r="${f1(4.2 * k)}" stroke-width="${f1(w)}"/>`; }
    if (l.type === 'contrast') { const h = (12 + w / k) * k;
      ['p', 'q'].forEach((e, i) => { if (ends[i] == null || len < (ends[i] * 2 + 8) * k) return; const [x, y] = at(e, ends[i]);
        o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linecap="butt" d="M${f1(x - dy * h)},${f1(y + dx * h)} L${f1(x + dy * h)},${f1(y - dx * h)}"/>`; }); }
    if (l.type === 'sequence') {
      // the arrow points where the sequence arrives; if that end has no sign (a short arm's star), it sits at the other end pointing back
      let tgt = forward ? 1 : 0, dir = forward ? ang : ang + Math.PI;
      if (ends[tgt] == null) { tgt = 1 - tgt; }
      const [x, y] = at(tgt ? 'q' : 'p', ends[tgt] || 0), s = (9 + w / k * 2) * k;
      o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linejoin="miter" d="M${f1(x - Math.cos(dir - .45) * s)},${f1(y - Math.sin(dir - .45) * s)} L${f1(x)},${f1(y)} L${f1(x - Math.cos(dir + .45) * s)},${f1(y - Math.sin(dir + .45) * s)}"/>`; }
    // theme is the category that matters most: its line carries the theme itself, written small along it
    const th = cat === 'tema' && ends[0] !== null && (l.content || l.content_it) ? X(l.content || l.content_it, l.content_it || l.content) : '';
    if (th && len > 110 * k) { const fs = 17 * k, room = len - 90 * k, max = Math.max(8, Math.floor(room / (fs * .5)));
      const tx = th.length > max ? th.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : th, a = ang * 180 / Math.PI, flip = Math.abs(a) > 90, deg = a + (flip ? 180 : 0);
      // try a few places along the line: the first that touches neither a star nor another theme
      const hw = tx.length * fs * .26, nx = -dy, ny = dx, off = -9 * k - fs * .35, R = THS ? THS : { stars: [], pts: [] };
      const sample = t => { const cx = p[0] + (q[0] - p[0]) * t + nx * off * (flip ? -1 : 1), cy = p[1] + (q[1] - p[1]) * t + ny * off * (flip ? -1 : 1); const n = Math.max(3, Math.ceil(hw * 2 / (fs * .7))); return Array.from({ length: n + 1 }, (_, i) => -1 + 2 * i / n).map(u => [cx + dx * hw * u, cy + dy * hw * u]); };
      const free = pts => pts.every(([x, y]) => R.stars.every(s2 => Math.hypot(s2[0] - x, s2[1] - y) > 26 * k) && R.pts.every(([u, v]) => Math.hypot(u - x, v - y) > fs * 1.05));
      const ts = [.5, .4, .6, .32, .68, .26, .74].filter(t => Math.min(t, 1 - t) * len > hw + 20 * k), t = ts.find(t => free(sample(t)));
      if (t !== undefined) { R.pts.push(...sample(t)); const mx = p[0] + (q[0] - p[0]) * t, my = p[1] + (q[1] - p[1]) * t;
        o += `<text class="th-w ${cls}" style="font-size:${f1(fs)}px" transform="translate(${f1(mx)},${f1(my)}) rotate(${f1(deg)})" text-anchor="middle" dy="${f1(-9 * k)}">${esc(tx)}</text>`; } }
    return o;
  }
  // small samples for the legend, the filters and the panel
  const lineSample = (type, rel = 2, wpx = 56, cat = '') => `<svg class="smp" viewBox="0 0 ${wpx} 16" width="${wpx}" height="16" aria-hidden="true">${line([4, 8], [wpx - 4, 8], { type, rel, c4: cat }, .9, true, '', [0, 0])}</svg>`;
  const starSample = (n = 7, wpx = 40) => { const c = wpx / 2, L = [16, 9, 13, 7, 15, 10, 12, 8];
    return `<svg class="smp" viewBox="0 0 ${wpx} 36" width="${wpx}" height="36" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n + .4; return `<path class="ln" stroke-width="1.3" d="M${c},18 L${f1(c + Math.cos(a) * L[i])},${f1(18 + Math.sin(a) * L[i])}"/>`; }).join('')}</svg>`; };
  const pairSample = l => { const wpx = 320, a = [20, 26], b = [wpx - 20, 26], arm = (p, ang, len) => `<path class="ln" stroke-width="1.3" d="M${p[0]},${p[1]} L${f1(p[0] + Math.cos(ang) * len)},${f1(p[1] + Math.sin(ang) * len)}"/>`;
    const st = (p, s) => [1.2, 2.1, 2.9, 3.9, 4.8, 5.6].map((g, i) => arm(p, g + s, [18, 11, 15, 9, 16, 12][i])).join('');
    return `<svg class="smp" viewBox="0 0 ${wpx} 52" width="100%" height="52" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${st(a, 0)}${st(b, 2.2)}${line(a, b, l, 1, true, '', [22, 22])}</svg>`; };

  /* ---------- drawing ---------- */
  /* spaces: the whole exhibition, a venue, or Room 2. Each work knows its room (Room 2 from the project, the others simulated) */
  const SPACES = [['all', 'Whole exhibition', 'Tutta la mostra'], ['giardini', 'Giardini · Central Pavilion', 'Giardini · Padiglione Centrale'], ['corderie', 'Arsenale · Corderie', 'Arsenale · Corderie'], ['artiglierie', 'Arsenale · Artiglierie', 'Arsenale · Artiglierie'], ['room', 'Room 2', 'Sala 2']];
  const fullRoom = n => byArtist(n) ? 'Arsenale · Corderie · Sala 2' : (window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
  const venueOf = n => { const r = fullRoom(n); return /Corderie/.test(r) ? 'corderie' : /Artiglierie/.test(r) ? 'artiglierie' : /Giardini/.test(r) ? 'giardini' : ''; };
  const roomNo = n => +((fullRoom(n).match(/Sala (\d+)/) || [])[1] || 0);
  const inScope = n => scope === 'all' || venueOf(n) === scope;
  // the plans of the spaces in view, stacked, each scaled to the width of the map; works sit on the marker of their room
  function planLayout(names) {
    const PL = A.D.plans, keys = scope === 'giardini' ? ['central-pavilion'] : scope === 'all' ? ['arsenale', 'central-pavilion'] : ['arsenale'];
    const W2 = 1400, P = {}, imgs = []; let y = 20;
    keys.forEach(key => { const p = PL[key]; if (!p) return; const sc = Math.min(W2 / p.w, 640 / p.h), x0 = (W2 - p.w * sc) / 2;
      imgs.push(`<image href="${p.src}" x="${f1(x0)}" y="${f1(y)}" width="${f1(p.w * sc)}" height="${f1(p.h * sc)}" opacity=".22"/>`);
      const here = names.filter(n => (key === 'central-pavilion') === (venueOf(n) === 'giardini'));
      const byRoom = {}; here.forEach(n => { const r = roomNo(n); (byRoom[r] = byRoom[r] || []).push(n); });
      Object.entries(byRoom).forEach(([r, ns]) => { const m = p.rooms && p.rooms[r]; if (!m) return; const mx = x0 + (m[0] - p.ox) * sc, my = y + (m[1] - p.oy) * sc, rr = ns.length < 2 ? 0 : 14 + ns.length * 3;
        ns.forEach((n, i) => { const a = -Math.PI / 2 + i / ns.length * Math.PI * 2; P[n] = [mx + Math.cos(a) * rr, my + Math.sin(a) * rr]; }); });
      y += p.h * sc + 40; });
    return { P, W2, H2: y, bg: imgs.join('') };
  }
  function svgAll() {
    const T = window.AST_TREE || { works: [], cores: [] }, names = T.works.map(w => w.a).filter(inScope);
    let W2 = 1400, H2 = 900, P = {}, bg = '', coreLabs = '';
    if (view === 'plan') ({ P, W2, H2, bg } = planLayout(names));
    else { const cx = W2 / 2, cy = H2 / 2, cores = T.cores.filter(c => T.works.some(w => w.core === c.id && names.includes(w.a)));
      // each core is a small ring of works, the rings sit on a large ellipse
      cores.forEach((c, i) => { const a = -Math.PI / 2 + i / cores.length * Math.PI * 2, gx = cx + Math.cos(a) * 470, gy = cy + Math.sin(a) * 300;
        const ws = T.works.filter(w => w.core === c.id && names.includes(w.a)), r = ws.length < 2 ? 0 : 22 + ws.length * 7;
        ws.forEach((w, j) => { const b = a + Math.PI + (j / ws.length) * Math.PI * 2; P[w.a] = [gx + Math.cos(b) * r, gy + Math.sin(b) * r]; });
        const q = [cx + Math.cos(a) * 600, cy + Math.sin(a) * 405], left = Math.cos(a) < -.2, right = Math.cos(a) > .2;
        coreLabs += `<text class="acore" x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="${left ? 'end' : right ? 'start' : 'middle'}">${esc(c.name || c.id)}</text>`; }); }
    const k = .62, L = [...links().filter(visible), ...allX().filter(visibleAll)].filter(l => P[l.a] && P[l.b]);
    THS = { stars: Object.values(P).flatMap(([x, y]) => [[x, y], [x, y - 26 * K0()], [x - 34 * K0(), y - 26 * K0()], [x + 34 * K0(), y - 26 * K0()], [x, y + 30 * K0()], [x - 34 * K0(), y + 30 * K0()], [x + 34 * K0(), y + 30 * K0()]]), pts: [] };
    const focus = sel && (sel.kind === 'node' ? sel.id : sel.kind === 'onode' ? sel.id : null), fl = sel && sel.kind === 'link' ? sel.id : null;
    let lines = '', dots = '', labs = '';
    [...L].sort((x, y) => ((fl === y.id || (focus && (y.a === focus || y.b === focus))) ? 1 : 0) - ((fl === x.id || (focus && (x.a === focus || x.b === focus))) ? 1 : 0)).forEach(l => { const on = fl === l.id || (focus && (l.a === focus || l.b === focus)), dim = (focus || fl) && !on;
      lines += `<g class="lk${dim ? ' dim' : ''}${on ? ' on' : ''}">${line(P[l.a], P[l.b], l, k, true, '', [14, 14])}<path class="hit" data-link="${l.id}" d="M${f1(P[l.a][0])},${f1(P[l.a][1])} L${f1(P[l.b][0])},${f1(P[l.b][1])}" stroke-width="12"><title>${esc(l.a)} — ${esc(l.b)} · ${esc(lc(l, 'content'))}</title></path></g>`; });
    // every work is the same small asterisk (six arms); its connections are the lines that leave its centre. Room 2 in black, the others in grey
    T.works.forEach(w => { const p = P[w.a]; if (!p) return; const inR = !!byArtist(w.a), mine = L.filter(l => l.a === w.a || l.b === w.a), d = mine.length;
      const on = focus === w.a || mine.some(l => l.a === focus || l.b === focus || l.id === fl), dim = (focus || fl) && !on;
      const R = inR ? 9 : 6.5, arms = [0, 1, 2, 3, 4, 5].map(i => { const a = -Math.PI / 2 + i * Math.PI / 3; return `M${f1(p[0] - Math.cos(a) * R * .15)},${f1(p[1] - Math.sin(a) * R * .15)} L${f1(p[0] + Math.cos(a) * R)},${f1(p[1] + Math.sin(a) * R)}`; }).join(' ');
      dots += `<g class="anode${inR ? ' r2' : ' ot'}${d ? '' : ' alone'}${dim ? ' dim' : ''}${focus === w.a ? ' on' : ''}" ${inR ? `data-node="${esc(w.a)}"` : `data-onode="${esc(w.a)}"`} tabindex="0" role="button" aria-label="${esc(w.a)}"><path class="ar" d="${arms}" stroke-width="${inR ? 1.8 : 1.3}"/><circle class="hub" cx="${f1(p[0])}" cy="${f1(p[1])}" r="14"/><title>${esc(w.a)} · ${esc(fullRoom(w.a))}</title></g>`;
      labs += `<text class="al${inR ? ' r2' : ' ot'}${d ? '' : ' alone'}${dim ? ' dim' : ''}${on || focus === w.a ? ' hl' : ''}" x="${f1(p[0])}" y="${f1(p[1] - R - 4)}" text-anchor="middle">${esc(w.a.split(' ').slice(-1)[0])}</text>`; });
    return `<svg class="mapsvg allx" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="${X('Map of the exhibition', 'Mappa della mostra')}">${bg}${lines}${dots}${labs}${coreLabs}</svg>`;
  }
  function svg() {
    if (scope !== 'room') return svgAll();
    const P0 = positions(), k = K(), E = ext().filter(visibleExt), L = links().filter(visible);
    let [vw, vh] = W[view], P = P0, O = {}, ox = 0, oy = 0;
    if (outM === 2 && E.length) ({ P, O, vw, vh, ox, oy } = withOutside(P0, E, vw, vh));
    const focus = sel && sel.kind === 'node' ? sel.id : null, fl = sel && sel.kind === 'link' ? sel.id : null;
    const lit = l => (!focus && !fl) || (focus && (l.a === focus || l.b === focus)) || fl === l.id;
    let g = ''; THS = { stars: Object.values(P).flatMap(([x, y]) => [[x, y], [x, y - 26 * K0()], [x - 34 * K0(), y - 26 * K0()], [x + 34 * K0(), y - 26 * K0()], [x, y + 30 * K0()], [x - 34 * K0(), y + 30 * K0()], [x + 34 * K0(), y + 30 * K0()]]), pts: [] };
    if (view === 'plan') { const p = Object.values(A.D.plans).find(q => q.spots); g += `<image href="${p.src}" x="${ox}" y="${oy}" width="${p.w}" height="${p.h}" opacity=".14"/>`; }
    // the lines between two stars: an arm of each, continuing until it reaches the other
    let lines = '';
    // the chosen work's lines go first, so their themes get the free places
    [...L].sort((x, y) => (lit(y) ? 1 : 0) - (lit(x) ? 1 : 0)).forEach(l => { const p = P[l.a], q = P[l.b]; if (!p || !q) return;
      const tip = `<title>${esc(l.a)} — ${esc(l.b)} · ${esc(lc(l, 'content'))}</title>`;
      lines += `<g class="lk ${l.status}${lit(l) ? '' : ' dim'}${fl === l.id ? ' on' : ''}">${line(p, q, l, k)}<path class="hit" data-link="${l.id}" d="M${f1(p[0])},${f1(p[1])} L${f1(q[0])},${f1(q[1])}" stroke-width="${16 * k}">${tip}</path></g>`; });
    // the stars
    let stars = '';
    works().forEach(w => { const p = P[w.artist]; if (!p) return;
      const mine = L.filter(l => l.a === w.artist || l.b === w.artist);
      const used = mine.map(l => { const o = P[l.a === w.artist ? l.b : l.a]; return o ? Math.atan2(o[1] - p[1], o[0] - p[0]) : null; }).filter(a => a != null);
      const away = outM === 2 ? [] : E.filter(l => l.a === w.artist || l.b === w.artist);
      // short arms towards the rest of the exhibition, put in the widest gaps between the lines
      const arms = []; away.forEach((l, i) => { let best = 0, gap = -1;
        for (let s = 0; s < 36; s++) { const a = s / 36 * Math.PI * 2 + rnd(w.artist + i) * .17, d = Math.min(9, ...[...used, ...arms.map(o => o.a)].map(u => Math.abs(Math.atan2(Math.sin(a - u), Math.cos(a - u)))));
          if (d > gap) { gap = d; best = a; } }
        arms.push({ a: best, l, len: (isKey(l) ? 58 : 38) * k }); });
      const on = focus === w.artist || (adding && adding.first === w.artist);
      const off = (focus && !on && !mine.some(l => l.a === focus || l.b === focus)) || (fl && !mine.some(l => l.id === fl) && !away.some(l => l.id === fl));
      const armsSvg = arms.map(o => { const q = [p[0] + Math.cos(o.a) * o.len, p[1] + Math.sin(o.a) * o.len], other = o.l.a === w.artist ? o.l.b : o.l.a;
        const dimA = (focus && focus !== w.artist) || (fl && fl !== o.l.id);
        const word = focus === w.artist ? (() => { const fl2 = Math.cos(o.a) < 0, x = p[0] + Math.cos(o.a) * (o.len + 6 * k), y = p[1] + Math.sin(o.a) * (o.len + 6 * k);
          return `<text class="aw" style="font-size:${12 * k}px" transform="translate(${f1(x)},${f1(y)}) rotate(${f1(o.a * 180 / Math.PI + (fl2 ? 180 : 0))})" text-anchor="${fl2 ? 'end' : 'start'}" dy="${f1(4 * k)}">${esc(other.split(' ').slice(-1)[0])}</text>`; })() : '';
        return `<g class="xa${dimA && !off ? ' dim' : ''}">${line(p, q, o.l, k, o.l.a === w.artist, '', [null, 0])}<path class="hit" data-link="${o.l.id}" d="M${f1(p[0])},${f1(p[1])} L${f1(q[0])},${f1(q[1])}" stroke-width="${12 * k}"><title>${esc(w.artist)} — ${esc(other)} · ${esc(o.l.content)}</title></path>${word}</g>`; }).join('');
      // a work with no connection on the map still shows as a small, faint asterisk
      const bare = !mine.length && !arms.length ? `<g opacity=".35">${[0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + .3; return `<path class="ln" stroke-width="${1.2 * k}" d="M${f1(p[0])},${f1(p[1])} L${f1(p[0] + Math.cos(a) * 9 * k)},${f1(p[1] + Math.sin(a) * 9 * k)}"/>`; }).join('')}</g>` : '';
      const lab = view === 'plan' ? '' : `<text class="nl" x="${f1(p[0])}" y="${f1(p[1] + 38)}" text-anchor="middle">${esc(w.artist.split(' ').slice(-1)[0])}</text>`;
      stars += `<g class="node${on ? ' on' : ''}${off ? ' dim' : ''}" data-node="${esc(w.artist)}" tabindex="0" role="button" aria-label="${w.pos || ''} ${esc(w.artist)}">
        ${armsSvg}${bare}<circle class="hub" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${20 * k}"/>${on ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${16 * k}" fill="none" stroke="var(--ink)" stroke-width="${1.2 * k}"/>` : ''}
        <text class="nn" x="${f1(p[0] + 13 * k)}" y="${f1(p[1] - 12 * k)}" style="font-size:${17 * k}px">${w.pos || ''}</text>${lab}<title>${esc(w.artist)}</title></g>`; });
    // level 3: a thin line to each work of another room, and the work as a small named point
    let outs = '';
    if (outM === 2) {
      const ofocus = sel && sel.kind === 'onode' ? sel.id : null;
      E.forEach(l => { const p = P[inName(l)], q = O[outName(l)]; if (!p || !q) return;
        const on = fl === l.id || (focus && inName(l) === focus) || (ofocus && outName(l) === ofocus), dim = (focus || fl || ofocus) && !on;
        outs += `<g class="ox${dim ? ' dim' : ''}${fl === l.id ? ' on' : ''}">${line(p, q, l, k * .8, l.a === inName(l), '', [34, 10])}<path class="hit" data-link="${l.id}" d="M${f1(p[0])},${f1(p[1])} L${f1(q[0])},${f1(q[1])}" stroke-width="${12 * k}"><title>${esc(inName(l))} — ${esc(outName(l))} · ${esc(l.content)}</title></path></g>`; });
      Object.entries(O).forEach(([n, q]) => { const mine = E.filter(l => outName(l) === n), on = ofocus === n || mine.some(l => l.id === fl || inName(l) === focus), dim = (focus || fl || ofocus) && !on;
        const [x, y, sd, fs] = q, L = sd === 'L', tx = x + (L ? -1 : 1) * fs * .8;
        // long names on two lines, split near the middle
        const parts = wrapName(n);
        const tsp = parts.map((p, i) => `<tspan x="${f1(tx)}" dy="${i ? f1(fs * 1.1) : f1(fs * .35 - (parts.length - 1) * fs * .55)}">${esc(p)}</tspan>`).join('');
        outs += `<g class="onode${dim ? ' dim' : ''}${ofocus === n ? ' on' : ''}" data-onode="${esc(n)}" tabindex="0" role="button" aria-label="${esc(n)}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(fs * .28)}"/><rect class="hub" x="${f1(L ? x - fs * 12 : x - fs)}" y="${f1(y - fs * parts.length * .7)}" width="${f1(fs * 13)}" height="${f1(fs * parts.length * 1.4)}"/>
          <text class="ol" x="${f1(tx)}" y="${f1(y)}" style="font-size:${f1(fs)}px" text-anchor="${L ? 'end' : 'start'}">${tsp}</text><title>${esc(n)}${treeCore(n) ? ' · ' + esc(treeCore(n)) : ''}</title></g>`; });
    }
    return `<svg class="mapsvg ${view} out${outM}" viewBox="${-40 * k} ${-50 * k} ${vw + 80 * k} ${vh + 90 * k}" role="img" aria-label="${X('Map of the connections', 'Mappa delle connessioni')}">${g}${outs}${lines}${stars}</svg>`;
  }

  /* ---------- side panel ---------- */
  // the legend: one line on how to read it, then the signs, without long explanations
  function legend() {
    const row = (sv, l) => `<li>${sv}<span><b>${esc(l)}</b></span></li>`;
    return `<div class="pn-sec"><p class="lab">${X('How to read the map', 'Come si legge la mappa')}</p>
      <p class="t-body pn-intro">${X('Each asterisk is a work, each line a connection. The pattern says what they share, the sign on it the relation.', 'Ogni asterisco è un’opera, ogni linea una connessione. Il tratto dice che cosa condividono, il segno sopra il rapporto.')}</p></div>
      <div class="pn-sec"><p class="lab">${X('What they share', 'Che cosa le unisce')}</p><ul class="lg lg-s">${CATS.map(c => row(lineSample('', 2, 56, c), t('cat', c))).join('')}</ul></div>
      <div class="pn-sec"><p class="lab">${X('Relation', 'Rapporto')}</p><ul class="lg lg-s">${TYPES.map(y => row(lineSample(y), t('type', y))).join('')}</ul></div>
      ${scope === 'room' && outM === 1 ? `<div class="pn-sec"><ul class="lg lg-s">${row(`<svg class="smp" viewBox="0 0 56 16" width="56" height="16" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => { const a = -Math.PI / 2 + i * Math.PI / 3; return `<path class="ln" stroke-width="1.2" d="M8,8 L${f1(8 + Math.cos(a) * 6)},${f1(8 + Math.sin(a) * 6)}"/>`; }).join('')}<path class="ln" stroke-width="1.3" d="M8,8 L40,8"/></svg>`, X('A line that stops: a connection with a work in another room', 'Linea che si interrompe: connessione con un’opera di un’altra sala'))}</ul></div>` : ''}
      ${scope !== 'room' ? `<div class="pn-sec"><p class="t-body h">${X('Larger asterisks: Room 2. The connections of the other rooms are simulated.', 'Asterischi più grandi: Sala 2. Le connessioni delle altre sale sono simulate.')}</p></div>` : ''}`;
  }
  const other = (l, a) => l.a === a ? l.b : l.a;
  const typeWord = (l, from) => l.type === 'sequence' ? (from === l.a ? X('comes before', 'viene prima') : X('comes after', 'viene dopo')) : t('type', l.type).toLowerCase();
  function workPanel(name) {
    const w = byArtist(name); if (!w) return legend();
    const L = links().filter(l => (l.a === name || l.b === name) && visible(l)), E = ext().filter(l => (l.a === name || l.b === name) && visibleExt(l));
    const item = (l, ro) => `<li><button data-pick="${l.id}">${lineSample(l.type, l.rel, 48)}<span><b>${esc(other(l, name))}</b><span class="h">${ro && roomOf(other(l, name)) ? `${esc(roomOf(other(l, name)))} · ` : ''}${esc(lc(l, 'content'))} · ${t('cat', c4(l))}, ${typeWord(l, name)}</span></span>${ro || l.status === 'suggested' ? '' : `<span class="st ${l.status}">${t('status', l.status)}</span>`}</button></li>`;
    return `<div class="pn-sec pn-work">${w.img ? `<img src="${w.img}" alt="">` : ''}<div><p class="lab">${w.pos ? X('Work ', 'Opera ') + w.pos : ''}</p><h3>${esc(w.artist)}</h3><p class="t-body">${esc(A.Lw(w, 'work'))}</p>
      <p class="t-label pn-core">${esc((w.cores || []).map(A.coreName).join('  /  ') || '—')}</p><button class="link" data-open-work="${A.S.wo.works.indexOf(w)}">${X('Open the work card', 'Apri la scheda dell’opera')}</button></div></div>
      <div class="pn-sec"><p class="lab">${X('In Room 2', 'Nella Sala 2')} · ${L.length}</p>
      <ul class="pn-list">${L.map(l => item(l)).join('') || `<li class="t-body h">${X('No connection with these filters.', 'Nessuna connessione con questi filtri.')}</li>`}</ul></div>
      ${outsideOn() && E.length ? `<div class="pn-sec"><p class="lab">${X('With the rest of the exhibition', 'Con il resto della mostra')} · ${E.length}</p><ul class="pn-list ro">${E.map(l => item(l, true)).join('')}</ul></div>` : ''}`;
  }
  const seg = (name, opts, cur) => `<div class="segs" role="radiogroup" aria-label="${esc(name)}">${opts.map(([v, l, s]) => `<button type="button" role="radio" aria-checked="${v === cur}" class="${v === cur ? 'on' : ''}" data-set="${name}" data-v="${v}">${s || ''}<span>${esc(l)}</span></button>`).join('')}</div>`;
  function extPanel(l) {
    const inRoom = byArtist(l.a) ? l.a : l.b;
    return `<div class="pn-sec"><p class="lab pn-head"><span>${X('Connection', 'Connessione')}</span><span class="st ext">${t('status', 'ext')}</span></p>
        <h3 class="pn-pair">${l.a === inRoom ? `<button class="link" data-pick-node="${esc(l.a)}">${esc(l.a)}</button>` : `<span>${esc(l.a)}</span>`}<span class="pn-b"><span class="pn-dir">—</span>${l.b === inRoom ? `<button class="link" data-pick-node="${esc(l.b)}">${esc(l.b)}</button>` : `<span>${esc(l.b)}</span>`}</span></h3>
        <div class="pn-big">${pairSample(l)}</div></div>
      <div class="pn-sec"><p class="lab">${X('What they share', 'Che cosa condividono')}</p><p class="t-body-l">${esc(l.content || '')}</p>
        <p class="t-body h">${t('cat', c4(l))} · ${t('type', l.type)}</p></div>
      <div class="pn-sec"><p class="t-body h">${X('The other work is outside Room 2, so this connection comes from the alberatura and is not edited here.', 'L’altra opera è fuori dalla Sala 2: questa connessione viene dall’alberatura e non si modifica qui.')}</p></div>`;
  }
  const pick = n => byArtist(n) ? `<button class="link" data-pick-node="${esc(n)}">${esc(n)}</button>` : `<button class="link" data-onode="${esc(n)}">${esc(n)}</button>`;
  function linkPanel(id) {
    const l = anyLink(id); if (!l) return legend();
    const ev = A.ITL ? (l.ev_it || l.ev || []) : (l.ev || []);
    return `<div class="pn-sec"><p class="lab pn-head"><span>${X('Connection', 'Connessione')}</span>${l.status === 'suggested' ? '' : `<span class="st ${l.status}">${t('status', l.status)}</span>`}</p>
        <h3 class="pn-pair">${pick(l.a)}<span class="pn-b"><span class="pn-dir">—</span>${pick(l.b)}</span></h3>
        ${isX(l.id) ? `<p class="t-body h pn-other">${[l.a, l.b].filter(n => !byArtist(n)).map(n => `${esc(n.split(' ').slice(-1)[0])}: ${esc(roomOf(n))}`).join(' · ')}</p>` : ''}
        <div class="pn-big">${pairSample(l)}</div></div>
      ${l.type === 'proximity' ? `<div class="pn-sec"><label class="lab" for="pn-content">${X('Why they are next to each other', 'Perché sono vicine')}</label><textarea id="pn-content" class="pn-in" data-edit="content" rows="3" placeholder="${X('The spatial reason: the wall, the light, the path, what one sees from the other…', 'La ragione spaziale: la parete, la luce, il percorso, cosa si vede dall’una all’altra…')}">${esc(lc(l, 'content'))}</textarea></div>`
        : `<div class="pn-sec"><label class="lab" for="pn-content">${X('What they share', 'Che cosa condividono')}</label><input id="pn-content" class="pn-in" data-edit="content" value="${esc(lc(l, 'content'))}"></div>`}
      <div class="pn-sec"><p class="lab">${X('Type of relation · the line', 'Tipo di rapporto · la linea')}</p>${seg('type', TYPES.map(y => [y, t('typeShort', y), lineSample(y, 2, 56)]), l.type)}</div>
      ${l.type === 'proximity' ? '' : `<div class="pn-sec"><p class="lab">${X('What they share · the filter', 'Che cosa le unisce · il filtro')}</p>${seg('cat', CATS.map(c => [c, t('cat', c)]), c4(l))}<p class="t-body h pn-hint">${t('catHint', c4(l))}</p></div>`}
      <div class="pn-sec"><label class="lab" for="pn-note">${X('Your sentence for visitors', 'La tua frase per il pubblico')} <span class="opt">${X('Optional', 'Facoltativa')}</span></label>
        <textarea id="pn-note" class="pn-in" data-edit="note" rows="3" placeholder="${X('Why do these two works speak to each other?', 'Perché queste due opere si parlano?')}">${esc(l.note || '')}</textarea></div>
      <div class="pn-sec"><p class="lab">${l.from === 'added' ? X('Added by you', 'Aggiunto da te') : l.from === 'near' ? X('Why Asterism drew it · from the plan', 'Perché Asterism l’ha tracciata · dalla pianta') : isX(l.id) ? X('Why Asterism drew it · from the whole exhibition', 'Perché Asterism l’ha tracciata · da tutta la mostra') : X('Why Asterism drew it · from your material', 'Perché Asterism l’ha tracciato · dai tuoi materiali')}</p>
        ${ev.length ? `<ul class="pn-ev">${ev.map(e => `<li class="t-body">${esc(e)}</li>`).join('')}</ul>` : l.from === 'near' ? `<p class="t-body h">${X('The two works are next to each other on the plan of Room 2. The reason above is simulated for the prototype: write the real one.', 'Le due opere sono vicine sulla pianta della Sala 2. La ragione qui sopra è simulata per il prototipo: scrivi quella vera.')}</p>` : isX(l.id) ? `<p class="t-body h">${X('Both works sit in the same curatorial core of the alberatura, and their descriptions share this point. The other room’s materials are not loaded yet: check it against them when you can.', 'Le due opere stanno nello stesso nucleo curatoriale dell’alberatura e le loro descrizioni condividono questo punto. I materiali dell’altra sala non sono ancora caricati: verificala con quelli quando puoi.')}</p>` : `<p class="t-body h">${X('No evidence: you drew this connection.', 'Nessuna evidenza: questa connessione l’hai tracciata tu.')}</p>`}</div>
      <div class="pn-act">${l.status === 'rejected'
        ? `<button class="btn" data-status="suggested">${X('Restore', 'Ripristina')}</button>`
        : `<button class="btn ghost" data-status="rejected">${l.from === 'added' ? X('Delete', 'Elimina') : X('Reject', 'Rifiuta')}</button><button class="btn ${l.status === 'confirmed' ? 'ghost' : ''}" data-status="${l.status === 'confirmed' ? (l.from === 'added' ? 'added' : 'suggested') : 'confirmed'}">${l.status === 'confirmed' ? X('Confirmed ✓', 'Confermato ✓') : X('Confirm', 'Conferma')}</button>`}</div>`;
  }
  function outPanel(n) {
    const E = (scope !== 'room' ? allX().filter(visibleAll) : ext().filter(visibleExt)).filter(l => l.a === n || l.b === n), tw = treeWork(n);
    return `<div class="pn-sec"><p class="lab">${esc(roomOf(n)) || X('Another room', 'Un’altra sala')}</p><h3>${esc(n)}</h3>${treeCore(n) ? `<p class="t-label pn-core">${esc(treeCore(n))}</p>` : ''}${tw && tw.d ? `<p class="t-body">${esc(tw.d)}</p>` : ''}</div>
      <div class="pn-sec"><p class="lab">${X('Connections', 'Connessioni')} · ${E.length}</p><ul class="pn-list ro">${E.map(l => { const o = l.a === n ? l.b : l.a; return `<li><button data-pick="${l.id}">${lineSample(l.type, l.rel, 48)}<span><b>${esc(o)}</b><span class="h">${esc(roomOf(o))} · ${esc(lc(l, 'content'))} · ${t('cat', c4(l))}, ${t('type', l.type).toLowerCase()}</span></span></button></li>`; }).join('')}</ul></div>`;
  }
  function panel() {
    if (sel && sel.kind === 'onode') return outPanel(sel.id);
    if (adding) return `<div class="pn-sec"><p class="lab">${X('New connection', 'Nuova connessione')}</p><p class="t-body-l">${adding.first ? X(`From ${adding.first}: now click the second work.`, `Da ${adding.first}: ora clicca la seconda opera.`) : X('Click the first work on the map.', 'Clicca la prima opera sulla mappa.')}</p><button class="btn ghost" data-add-cancel>${X('Cancel', 'Annulla')}</button></div>`;
    if (sel && sel.kind === 'node') return workPanel(sel.id);
    if (sel && sel.kind === 'link') return linkPanel(sel.id);
    return legend();
  }

  /* ---------- page ---------- */
  function toolbar() {
    const all = links(), n = s => all.filter(l => l.status === s).length;
    const inUse = CORE_ORDER().filter(c => works().some(w => (w.cores || []).includes(c)));
    const cnt = (f, v) => { const s = F[f]; F[f] = v; const r = all.filter(visible).length; /* only the connections inside Room 2, like the line below */ F[f] = s; return r; };
    const chips = (f, opts) => `<div class="segs mf" role="radiogroup" aria-label="${esc(f)}">${opts.map(([v, l, s]) => `<button type="button" role="radio" aria-checked="${F[f] === v}" class="${F[f] === v ? 'on' : ''}" data-f="${f}" data-v="${v}">${s || ''}<span>${esc(l)}</span><span class="c">${cnt(f, v)}</span></button>`).join('')}</div>`;
    const ddCore = A.dd('mcore', { v: '', l: X('All cores', 'Tutti i nuclei'), n: cnt('core', '') }, F.core, inUse.map(c => ({ v: c, l: A.coreName(c), n: cnt('core', c) })));
    const ddStat = A.dd('mstatus', { v: '', l: X('All but rejected', 'Tutte tranne le rifiutate'), n: all.filter(l => l.status !== 'rejected').length }, F.status, STAT.map(s => ({ v: s, l: t('status', s), n: n(s) })));
    const shown = all.filter(visible).length, active = F.cat || F.type || F.core || F.status || keyOnly || outM !== 1;
    const nOut = new Set(ext().filter(visibleExt).map(outName)).size;
    // the toolbar, on one grid: label column, then the controls, all the same height.
    // Row 1: view and how much to show (the main choices) · Row 2: the two filters · Row 3: the count, with the two dropdowns on the right
    const seg = (key, cur, opts, label) => `<div class="segs mf" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, l, tip]) => `<button type="button" role="radio" aria-checked="${cur === v}" class="${cur === v ? 'on' : ''}" data-${key}="${v}"${tip ? ` title="${esc(tip)}"` : ''}><span>${l}</span></button>`).join('')}</div>`;
    const nKey = all.filter(l => isKey(l)).length;
    return `<div class="mtool">
      <div class="mrow">
        <div class="mg"><span class="lab">${X('Space', 'Spazio')}</span>${(() => { const T = window.AST_TREE || { works: [] }, cnt = v => v === 'room' ? works().filter(w => w.pos).length : T.works.filter(w => v === 'all' || venueOf(w.a) === v).length;
          return A.dd('mscope', { v: 'all', l: X('Whole exhibition', 'Tutta la mostra'), n: cnt('all') }, scope, SPACES.filter(x => x[0] !== 'all').map(([v, en, it]) => ({ v, l: X(en, it), n: cnt(v) }))); })()}</div>
        <div class="mg"><span class="lab">${X('View', 'Vista')}</span>${seg('view', view, [['constellation', X('Constellation', 'Costellazione')], ['plan', X('Plan', 'Pianta')]], X('View', 'Vista'))}</div></div>
      <div class="mrow" role="search" aria-label="${X('Filter the connections', 'Filtra le connessioni')}">
        <div class="mg"><span class="lab">${X('Category', 'Categoria')}</span>${chips('cat', [['', X('All', 'Tutto')], ...CATS.map(c => [c, t('cat', c), lineSample('', 2, 26, c)])])}</div>
        <div class="mg"><span class="lab">${X('Relation', 'Rapporto')}</span>${chips('type', [['', X('All', 'Tutti')], ...TYPES.map(y => [y, t('typeShort', y), lineSample(y, 2, 26)])])}</div></div>
      <div class="mrow mrow-s">
        <p class="t-body mstat">${X('Generated from the data you loaded', 'Generata dai dati caricati')} · ${scope !== 'room' ? (() => { const T = window.AST_TREE || { works: [] }, ns = T.works.map(w => w.a).filter(inScope), inS = l => ns.includes(l.a) && ns.includes(l.b);
          const n2 = links().filter(visible).filter(inS).length, ax = allX().filter(visibleAll).filter(inS).length;
          return X(`${ns.length} works · ${n2 + ax} connections`, `${ns.length} opere · ${n2 + ax} connessioni`); })() + (active ? ` <button class="link" data-mreset>${X('Reset filters', 'Azzera i filtri')}</button>` : '') : `${X(`${shown} of ${all.length} connections in Room 2`, `${shown} di ${all.length} connessioni nella Sala 2`)}${outM >= 1 ? X(` · ${ext().filter(visibleExt).length} with ${nOut} works of other rooms (${ext().filter(l => l.status === 'suggested').length} to review)`, ` · ${ext().filter(visibleExt).length} con ${nOut} opere di altre sale (${ext().filter(l => l.status === 'suggested').length} da rivedere)`) : ''} · ${n('confirmed')} ${X('confirmed', 'confermate')} · ${n('suggested')} ${X('to review', 'da rivedere')}${n('added') ? ` · ${n('added')} ${X('added', 'aggiunte')}` : ''}${n('rejected') ? ` · ${n('rejected')} ${X('rejected', 'rifiutate')}` : ''}${active ? ` <button class="link" data-mreset>${X('Reset filters', 'Azzera i filtri')}</button>` : ''}`}</p>
        <div class="mdd2">${ddCore}<button class="madd" data-add>${A.PLUS}<span>${X('New connection', 'Nuova connessione')}</span></button></div></div>
    </div>`;
  }
  function addNear() {
    if (A.S.nearV || !window.AST_SIM_NEAR || !links().length) return;
    const at = p => works().find(w => w.pos === p);
    window.AST_SIM_NEAR.forEach(([pa, pb, en, it], i) => { const a = at(pa), b = at(pb); if (!a || !b) return;
      A.S.links.push({ id: 'p' + i, a: a.artist, b: b.artist, type: 'proximity', rel: 2, content: en, content_it: it, status: 'suggested', from: 'near' }); });
    A.S.nearV = 1; A.save();
  }
  function draw() {
    addNear();
    // also after the demo is loaded: no sequence left
    [...(A.S.links || []), ...(A.S.xlinks || [])].forEach(l => { if (l.type === 'sequence') l.type = 'affinity'; });
    const root = document.querySelector('.mapapp'); if (!root) return;
    // the panel keeps its scroll while you edit the same thing, and starts from the top when you pick something else
    const sig = JSON.stringify([sel, !!adding]), scrollP = root.querySelector('.mpanel') && root.dataset.sig === sig ? root.querySelector('.mpanel').scrollTop : 0; root.dataset.sig = sig;
    const empty = !works().length ? `<div class="mempty"><p class="lab">${X('No works yet', 'Ancora nessuna opera')}</p><h2>${X('The map needs the works', 'La mappa ha bisogno delle opere')}</h2>
      <p class="t-body-l">${X('Asterism draws the connections from the works you load in step 03 and from your texts. Load them, or try the map with the case study.', 'Asterism traccia le connessioni a partire dalle opere caricate nella fase 03 e dai tuoi testi. Caricale, oppure prova la mappa con il caso studio.')}</p>
      <div class="row"><button class="btn" data-demo>${X('Use the case study · Room 2', 'Usa il caso studio · Sala 2')}</button><a class="btn ghost" href="works.html">${X('Go to step 03 · Works', 'Vai alla fase 03 · Opere')}</a></div></div>` : '';
    root.innerHTML = toolbar() + `<div class="mwrap"><div class="mcanvas ${adding ? 'adding' : ''}">${empty || svg()}</div><aside class="mpanel" aria-live="polite">${panel()}</aside></div>`;
    root.querySelector('.mpanel').scrollTop = scrollP;
  }
  function save() { A.save(); }
  function mount(api) {
    A = api;
    // the demo account opens on the case study: the first time it loads In Minor Keys · Room 2, then goes on to the page it was headed to
    let go = null; try { go = localStorage.getItem('asterism-loaddemo'); localStorage.removeItem('asterism-loaddemo'); } catch (x) {}
    if (go && !(A.S.wo && A.S.wo.works && A.S.wo.works.length)) { const D = A.D, c = o => JSON.parse(JSON.stringify(o)), e = D.exhibition;
      Object.assign(A.S.ex, { files: c(e.files), details: c(e.details), details_it: c(e.details_it), concept: e.concept, concept_it: e.concept_it, theme: e.theme, theme_it: e.theme_it, cores: c(e.cores) });
      A.S.sp = { files: c(D.spaces.files), venues: c(D.spaces.venues) }; A.S.wo = { files: c(D.works.files), works: c(D.works.list) };
      A.S.links = generate(); LAY = null; A.save(); location.replace(go); return; }
    // projects made before the sequence was dropped: those connections become affinities
    [...(A.S.links || []), ...(A.S.xlinks || [])].forEach(l => { if (l.type === 'sequence') l.type = 'affinity'; });
    // generate again when the list is empty but the works are there (e.g. the map was opened before the works were loaded)
    if (!A.S.links || (!A.S.links.length && works().length)) { A.S.links = generate(); save(); }
    const root = document.querySelector('.mapapp');
    if (!root.dataset.bound) { root.dataset.bound = 1; bind(root); }
    draw();
  }
  function bind(root) {
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-catedit],[data-catsave],[data-catcancel],[data-catreset],[data-demo],[data-view],[data-scope],[data-out],[data-key],[data-onode],[data-outside],[data-f],[data-node],[data-link],[data-pick],[data-pick-node],[data-set],[data-status],[data-swap],[data-add],[data-add-cancel],[data-mreset],[data-open-work]');
      if (!el) { if (e.target.closest('.mcanvas') && !adding) { sel = null; draw(); } return; }
      const d = el.dataset;
      if (d.catedit !== undefined) { catEdit = true; draw(); const i = root.querySelector('[data-catname]'); if (i) i.focus(); return; }
      if (d.catcancel !== undefined) { catEdit = false; draw(); return; }
      if (d.catsave !== undefined || d.catreset !== undefined) {
        const old = Object.assign({}, A.S.catNames || {}), nu = {};
        if (d.catsave !== undefined) root.querySelectorAll('[data-catname]').forEach(i => { const v = i.value.trim(); if (v) nu[i.dataset.catname] = v; });
        // the connections of a category whose name changed go back to "to review"
        const changed = CATS.filter(c => (old[c] || '') !== (nu[c] || '')); let n = 0;
        links().forEach(l => { if (changed.includes(c4(l)) && l.status === 'confirmed') { l.status = 'suggested'; n++; } });
        A.S.catNames = nu; catEdit = false; save(); draw();
        A.toast(changed.length ? X(`Names saved${n ? ` · ${n} connections to review again` : ''}`, `Nomi salvati${n ? ` · ${n} connessioni da rivedere` : ''}`) : X('Nothing changed', 'Nessun cambiamento')); return; }
      if (d.demo !== undefined) { const D = A.D, c = o => JSON.parse(JSON.stringify(o)), e = D.exhibition;
        Object.assign(A.S.ex, { files: c(e.files), details: c(e.details), details_it: c(e.details_it), concept: e.concept, concept_it: e.concept_it, theme: e.theme, theme_it: e.theme_it, cores: c(e.cores) });
        A.S.sp = { files: c(D.spaces.files), venues: c(D.spaces.venues) }; A.S.wo = { files: c(D.works.files), works: c(D.works.list) };
        A.S.links = generate(); LAY = null; save(); location.reload(); return; }
      if (d.scope) { scope = d.scope; sel = null; draw(); return; }
      if (d.view) { view = d.view; draw(); return; }
      if (d.out !== undefined) { outM = +d.out; if (sel && ((sel.kind === 'link' && isX(sel.id) && outM < 1) || (sel.kind === 'onode' && outM < 2))) sel = null; draw(); return; }
      if (d.key !== undefined) { keyOnly = d.key === '1'; if (sel && sel.kind === 'link' && !isX(sel.id) && keyOnly && !isKey(anyLink(sel.id) || {})) sel = null; draw(); return; }
      if (d.onode !== undefined && !e.target.closest('.hit')) { if (adding) return; sel = sel && sel.kind === 'onode' && sel.id === d.onode ? null : { kind: 'onode', id: d.onode }; draw(); return; }
      if (d.f) { F[d.f] = F[d.f] === d.v ? '' : d.v; if (sel && sel.kind === 'link') { const l = anyLink(sel.id); if (l && !(isX(l.id) ? visibleAll(l) : visible(l))) sel = null; } draw(); return; }
      if (d.add !== undefined) { adding = { first: null }; sel = null; draw(); return; }
      if (d.addCancel !== undefined) { adding = null; draw(); return; }
      if (d.mreset !== undefined) { F.cat = F.type = F.core = F.status = ''; keyOnly = false; outM = 1; draw(); return; }
      if (d.openWork !== undefined) { A.openWork(+d.openWork); return; }
      if (d.node !== undefined && e.target.closest('.hit')) { /* a click on an arm picks the connection, not the star */ }
      else if (d.node !== undefined || d.pickNode !== undefined) { const n = d.node || d.pickNode;
        if (adding) { if (!adding.first) { adding.first = n; draw(); return; }
          if (n === adding.first) return;
          const ex = links().find(l => key(l.a, l.b) === key(adding.first, n));
          if (ex) { if (ex.status === 'rejected') ex.status = 'suggested'; sel = { kind: 'link', id: ex.id }; adding = null; save(); draw(); return; }
          const l = { id: 'u' + Date.now(), a: adding.first, b: n, cat: 'theme', type: 'affinity', rel: 2, status: 'added', from: 'added', content: '', content_it: '', note: '', ev: [], ev_it: [] };
          links().push(l); adding = null; sel = { kind: 'link', id: l.id }; LAY = null; save(); draw(); const i = document.getElementById('pn-content'); if (i) i.focus(); return; }
        sel = sel && sel.kind === 'node' && sel.id === n ? null : { kind: 'node', id: n }; draw(); return; }
      const hit = e.target.closest('[data-link],[data-pick]');
      if (hit) { if (adding) return; sel = { kind: 'link', id: hit.dataset.link || hit.dataset.pick }; draw(); return; }
      const l = sel && sel.kind === 'link' && anyLink(sel.id); if (!l) return;
      if (d.set) { if (d.set === 'rel') l.rel = +d.v; else if (d.set === 'cat') l.cat = CAT_SAVE[d.v]; else l[d.set] = d.v; save(); draw(); return; }
      if (d.swap !== undefined) { [l.a, l.b] = [l.b, l.a]; save(); draw(); return; }
      if (d.status) {
        if (d.status === 'rejected' && l.from === 'added') { const i = links().indexOf(l); links().splice(i, 1); sel = null; save(); draw();
          A.toast(X('Connection deleted', 'Connessione eliminata'), () => { links().splice(i, 0, l); save(); draw(); }); return; }
        const prev = l.status; l.status = d.status; save();
        if (d.status === 'rejected') { sel = null; draw(); A.toast(X('Connection rejected: it leaves the map', 'Connessione rifiutata: esce dalla mappa'), () => { l.status = prev; save(); draw(); }); return; }
        draw(); return; }
    });
    root.addEventListener('input', e => { const f = e.target.dataset.edit; if (!f) return; const l = sel && anyLink(sel.id); if (!l) return;
      if (f === 'content') { l[A.ITL ? 'content_it' : 'content'] = e.target.value; if (!A.ITL && !l.content_it) l.content_it = ''; } else l.note = e.target.value; save();
      const tt = document.querySelector(`.hit[data-link="${l.id}"] title`); if (tt) tt.textContent = `${l.a} — ${l.b} · ${lc(l, 'content')}`; });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.node')) { e.preventDefault(); e.target.querySelector('.hub').dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      if (e.key === 'Escape' && (adding || sel)) { adding = null; sel = null; draw(); } });
  }
  function filter(k, v) { if (k === 'scope') { scope = v || 'all'; sel = null; draw(); return; } F[k] = v; if (sel && sel.kind === 'link') { const l = anyLink(sel.id); if (l && !(isX(l.id) ? visibleAll(l) : visible(l))) sel = null; } draw(); }
  return { mount, filter };
})();
