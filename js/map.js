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
  const F = { cat: 'tema', type: '-', core: '', status: '' };
  const typeOk = () => true; // relations are not a filter: the ticks only say which signs to draw
  const markOn = ty => F.type !== '-' && (!F.type || F.type.split(',').includes(ty));
  const catOk = l => !F.cat || F.cat.split(',').includes(c4(l));
  const CAT4 = { theme: 'tema', concept: 'tema', material: 'materia', practice: 'gesto', place: 'contesto', time: 'contesto' };
  const CATS = ['tema', 'materia', 'gesto', 'contesto'];
  const CAT_SAVE = { tema: 'theme', materia: 'material', gesto: 'practice', contesto: 'place' };
  // two relations only: the sequence (an arrow, one work before the other) was ambiguous and has been dropped
  // three relations: affinity, contrast, and proximity (works placed next to each other, with the spatial reason)
  const TYPES = ['affinity', 'contrast']; // proximity was dropped: the visitor already sees which works stand next to each other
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
  /* the work, the same in every view and scale: a small asterisk whose arms are as many as its connections (at least three),
     evenly spread and turned a little differently for each work, so a work that speaks with more works has more arms */
  const ast = (p, n, R, sw, seed = '') => { if ((n | 0) < 1 && !(STY3 && STY3.pic)) return `<circle class="ln ar0" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(Math.max(sw * 1.4, R * .22))}"/>`; n = Math.max(1, Math.min(30, n | 0)); const r0 = rnd(seed) * Math.PI * 2 / n - Math.PI / 2;
    // chosen in 06 Style: the photo of the work in a small square, in place of the asterisk (as in the other drawings)
    if (STY3 && STY3.pic) { const u = STY3.pic(seed); if (u) { const r = Math.max(R * 1.25, 8), id = 'wp' + Math.round(rnd(seed + 'p') * 1e8);
      return `<g class="wpic"><defs><pattern id="${id}" patternContentUnits="objectBoundingBox" width="1" height="1"><rect width="1" height="1" fill="var(--paper,#F2F1EE)"/><image href="${esc(u)}" width="1" height="1" preserveAspectRatio="xMidYMid slice"${STY3.bw ? ' style="filter:grayscale(1)"' : ''}/></pattern></defs><rect class="ln wpc" x="${f1(p[0] - r)}" y="${f1(p[1] - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" fill="url(#${id})" style="fill:url(#${id})" stroke-width="${f1(sw * .7)}"/></g>`; } }
    if (STY3 && STY3.star) { const o = STY3.star(p, n, R, sw * (STY3.sw || 1), r0); if (o) return o; } sw *= (STY3 && STY3.sw) || 1;
    return `<path class="ln ar" stroke-width="${f1(sw)}" d="${Array.from({ length: n }, (_, i) => { const a = r0 + i * Math.PI * 2 / n; return `M${f1(p[0])},${f1(p[1])} L${f1(p[0] + Math.cos(a) * R)},${f1(p[1] + Math.sin(a) * R)}`; }).join(' ')}"/>`; };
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
    // 3 · the alberatura also joins one core to another (the lines between the titles of the diagram), or one work to another core:
    // the works on the two sides of such a line speak to each other too
    const has = (w, c) => (w.cores || []).includes(c);
    CORE_LINKS.forEach(([c1, c2, en, it, via]) => ws.forEach(a => ws.forEach(b => {
      if (a === b || !(via ? a.artist === via : has(a, c1)) || !has(b, c2) || has(a, c2) || has(b, c1)) return;
      const k = key(a.artist, b.artist); if (seen[k] || L.some(l => key(l.a, l.b) === k)) return;
      const ci = c => (A.D.coresIt || {})[c] || c;
      L.push({ id: 'k' + L.length, a: a.artist, b: b.artist, cat: 'theme', type: 'affinity', rel: 2, status: 'suggested', note: '', from: 'core', core: c1, content: en, content_it: it,
        ev: [`In the alberatura “${via || c1}” is joined to “${c2}”.`], ev_it: [`Nell’alberatura “${via || ci(c1)}” è collegato a “${ci(c2)}”.`] }); })));
    return L;
  }
  // the lines between cores in the alberatura (Palinsesto narrativo, Room 2): [core, core, what joins them (en, it), the one work that carries the line]
  const CORE_LINKS = [
    ['Rest and wonder', 'Space of freedom', 'The garden as a place of rest and freedom', 'Il giardino come luogo di riposo e di libertà'],
    ['Rest and wonder', 'Enchantment', 'Slowing down and letting listening change you', 'Rallentare e lasciarsi cambiare dall’ascolto', 'Guadalupe Maravilla'],
    ['Enchantment', 'Gap between the everyday, the natural and the cosmic', 'The poetry of the everyday', 'La poesia del quotidiano']];
  const links = () => A.S.links;
  // the connections with the rest of the exhibition: read from the alberatura, not edited here
  let EXT = null;
  /* connections towards works of other rooms: proposed by Asterism from the alberatura of the whole exhibition, then reviewed
     like the others (same panel, same statuses). They live in the project (S.xlinks) so the curator's changes are kept */
  const simX = () => (window.AST_SIM_LINKS ? window.AST_SIM_LINKS() : []).map(([a, b, cat, type, rel, en, it], i) => ({ id: 's' + i, a, b, cat, type, rel, content: en, content_it: it, status: 'suggested', from: 'sim' }));
  const allXAll = () => { if (!A.S.xlinks) { A.S.xlinks = (window.AST_TREE_LINKS || []).map(([a, b, cat, type, rel, r], i) => ({ id: 'x' + i, a, b, cat, type: type === 'contrast' ? 'contrast' : 'affinity', rel, content: r, content_it: r, status: 'suggested', from: 'tree' })); A.save(); }
    // simulated connections between works of other rooms (js/sim-texts.js), added once to older projects too
    if (!A.S.xlinks.some(l => l.from === 'sim' && l.v === 2)) { A.S.xlinks = A.S.xlinks.filter(l => l.from !== 'sim'); A.S.xlinks.push(...simX().map(l => Object.assign(l, { v: 2 }))); A.save(); } // v2: the whole Corderie connected
    return A.S.xlinks; };
  // one venue at a time: the connections that leave Arsenale · Corderie (towards the Giardini or the Artiglierie) are not drawn
  const corOf = n => byArtist(n) || /Corderie/.test(window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
  const allX = () => allXAll().filter(l => corOf(l.a) && corOf(l.b));
  const ext = () => allX().filter(l => (byArtist(l.a) ? 1 : 0) + (byArtist(l.b) ? 1 : 0) === 1);
  const isX = id => /^[xs]/.test(String(id));
  const roomOf = n => byArtist(n) ? X('Room 2', 'Sala 2') : (window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
  const lc = (l, f) => A.ITL ? (l[f + '_it'] || l[f]) : l[f];
  const coreOf = w => { const c = w.cores || []; return c.length ? c[c.length - 1] : ''; };
  const passCore = l => { if (!F.core) return true; return [l.a, l.b].some(n => { const w = byArtist(n); return w && (w.cores || []).includes(F.core); }); };
  const visible = l => {
    if (F.status ? l.status !== F.status : l.status === 'rejected') return false;
    if (!catOk(l)) return false;
    if (!typeOk(l)) return false;
    if (!passCore(l)) return false;
    if (keyOnly && !isKey(l)) return false;
    return !!(byArtist(l.a) && byArtist(l.b));
  };
  const visibleExt = l => outsideOn() && (F.status ? l.status === F.status : l.status !== 'rejected') && catOk(l) && typeOk(l) && passCore(l) && (!keyOnly || isKey(l));
  const visibleAll = l => (F.status ? l.status === F.status : l.status !== 'rejected') && catOk(l) && typeOk(l) && (!keyOnly || isKey(l)) && (!F.core || passCore(l));
  const anyLink = id => links().find(x => x.id === id) || allX().find(x => x.id === id);

  // the works of the other rooms that the visible connections reach (level 3), with their core from the alberatura
  const treeWork = n => ((window.AST_TREE || {}).works || []).find(w => w.a === n);
  const treeCore = n => { const w = treeWork(n), c = w && ((window.AST_TREE || {}).cores || []).find(x => x.id === w.core); return c ? c.name : ''; };
  const outName = l => byArtist(l.a) ? l.b : l.a, inName = l => byArtist(l.a) ? l.a : l.b;

  /* ---------- geometry ---------- */
  const W = { constellation: [1100, 820], plan: [2000, 907], '3d': [1100, 820] };
  let ROT3 = 0, ROTX = 0, IN3D = false; // the turn of the 3D constellation: around the vertical axis (Y) and the horizontal one (X), in radians
  // smooth motion: one drawing per frame, a little inertia after a drag, eased turns from the buttons
  let R3 = { pend: false, vx: 0, vy: 0, inert: 0, tw: 0 };
  function frame3d(root) { if (R3.pend) return; R3.pend = true; requestAnimationFrame(() => { R3.pend = false; redraw3d(root); }); }
  function spin3d(root) { cancelAnimationFrame(R3.inert); const step = () => { R3.vx *= .92; R3.vy *= .92; if (Math.abs(R3.vx) < .0004 && Math.abs(R3.vy) < .0004) return;
    ROT3 += R3.vx; redraw3d(root); R3.inert = requestAnimationFrame(step); }; R3.inert = requestAnimationFrame(step); }
  function turn3d(root, dY, dX) { cancelAnimationFrame(R3.inert); cancelAnimationFrame(R3.tw); const y0 = ROT3, x0 = ROTX, t0 = performance.now(), T = 420;
    const step = now => { const u = Math.min(1, (now - t0) / T), e = 1 - Math.pow(1 - u, 3); ROT3 = y0 + dY * e; ROTX = Math.max(-1.2, Math.min(1.2, x0 + dX * e)); redraw3d(root); if (u < 1) R3.tw = requestAnimationFrame(step); };
    R3.tw = requestAnimationFrame(step); }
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
    LAY = { sig, P };
    // the same positions are used by Style, Download and the visitor's page: one map everywhere
    try { A.S.lay = { sig, P }; A.save && A.save(); } catch (x) {}
    return P;
  }
  let STY3 = null; // the curator's style, when 06 Style draws this map: { line: l => colour, node: n => colour, sw: weight, star: fn }
  const LC = l => { const c = STY3 && STY3.line && STY3.line(l), o = DZ ? Math.min(DZ[l.a] ?? 1, DZ[l.b] ?? 1) : 1, st = (c ? `--ink:${c};` : '') + (o < .99 ? `opacity:${o.toFixed(2)};` : ''); return st ? ` style="${st}"` : ''; };
  const NC = n => { const c = STY3 && STY3.node && STY3.node(n), o = DZ ? DZ[n] ?? 1 : 1; return (c ? `--ink:${c};` : '') + (o < .99 ? `opacity:${o.toFixed(2)};` : ''); };
  const D3 = 1800; // the eye's distance in the 3D view: closer than before, so the depth reads
  let DZ = null;
  // while the 3D turns, the names and the theme words keep the place they had in the flat map (otherwise they jump from side to side)
  const LABC = {}, THC = {}; let LABK = ''; const FROZEN = () => !!DZ && Math.abs(Math.sin(ROT3)) > 1e-4; // in 3D, how far each work is (as an opacity): the far ones step back
  let P3OVR = null; // the turned positions of the 3D view: the room is then drawn exactly as the flat constellation
  function positions() {
    if (P3OVR) return P3OVR;
    if (view === 'plan') { const P = {}, p = Object.values(A.D.plans).find(q => q.spots); works().forEach(w => { if (w.pos && p.spots[w.pos]) P[w.artist] = p.spots[w.pos]; }); return P; }
    return layout();
  }

  /* ---------- the suggested route ----------
     a visiting order, separate from the numbers of the works. Asterism proposes it from the plan
     (from the entrance side to the nearest work, then the nearest to that one…); the curator can reorder it */
  let ROVER = null; // a route drawn in orange over the plan, on the visitor's phone
  const PLAN_ARCS = true; // the plan's connections as arcs (false: the right-angled tracks of a circuit)
  let HALLARC = 0; let HXHTML = ''; // the list of works under the plan, on the site's map page: plain text beside the drawing, so it keeps one size whatever the plan's scale
  let RBARE = false, ROUTE = false, NUM = false, RLIST = null, RI = null, TITLES = null, ELB = null, LBL = null;
  function proposeRoute() { const pl = Object.values(A.D.plans || {}).find(q => q.spots), ws = works().filter(w => w.pos && pl && pl.spots[w.pos]);
    if (!ws.length) return works().slice().sort((a, b) => (a.pos || 99) - (b.pos || 99)).map(w => w.artist);
    const P = w => pl.spots[w.pos], left = ws.slice().sort((a, b) => P(a)[0] - P(b)[0] || P(a)[1] - P(b)[1]), out = [left[0]], rest = new Set(ws.slice(1).length ? ws.filter(w => w !== left[0]) : []);
    while (rest.size) { const c = P(out[out.length - 1]); let best = null, bd = 1e12; rest.forEach(w => { const q = P(w), d = Math.hypot(q[0] - c[0], q[1] - c[1]); if (d < bd) { bd = d; best = w; } }); out.push(best); rest.delete(best); }
    return [...out.map(w => w.artist), ...works().filter(w => !ws.includes(w)).map(w => w.artist)]; }
  function route() { const names = works().map(w => w.artist); if (RLIST) return RLIST.filter(n => names.includes(n)); const r = (A.S.route || []).filter(n => names.includes(n));
    if (r.length !== names.length) { const add = proposeRoute().filter(n => !r.includes(n)); return A.S.route && A.S.route.length ? [...r, ...add] : proposeRoute(); } return r; }
  // the route on the drawing: a dashed line from stop to stop, and the number of the stop in a small circle (not the number of the work)
  function routeSvg(P, k) { const R = route().filter(n => P[n]); if (R.length < 2) return { line: '', marks: '' };
    // during a visit (RI = the stop you are at): what you saw is solid, the way to the next stop is orange, the rest is faint;
    // the stop you are at is a full orange disc with "you are here", the next one an orange ring with "next"
    if (RI != null) { const i0 = Math.min(RI, R.length - 1), seg = (a, b) => R.slice(a, b + 1).map((n, i) => (i ? 'L' : 'M') + f1(P[n][0]) + ',' + f1(P[n][1])).join(' ');
      const line = (i0 > 0 ? `<path class="rt-l rt-done" d="${seg(0, i0)}" stroke-width="${f1(2.2 * k)}"/>` : '') + (i0 < R.length - 1 ? `<path class="rt-l rt-nx" d="${seg(i0, i0 + 1)}" stroke-width="${f1(2.6 * k)}" stroke-dasharray="${f1(7 * k)} ${f1(5 * k)}"/>` : '') + (i0 < R.length - 2 ? `<path class="rt-l rt-fut" d="${seg(i0 + 1, R.length - 1)}" stroke-width="${f1(1.3 * k)}" stroke-dasharray="${f1(4 * k)} ${f1(6 * k)}"/>` : '');
      const tag = (x, y, t, cls) => `<g class="rt-tag ${cls}"><text x="${f1(x)}" y="${f1(y)}" text-anchor="middle" style="font-size:${f1(13 * k)}px">${t}</text></g>`;
      const marks = R.map((n, i) => { const [x, y] = P[n], st = i < i0 ? 'done' : i === i0 ? 'cur' : i === i0 + 1 ? 'nx' : 'fut', cx = x - 24 * k, cy = y + 24 * k;
        const halo = st === 'cur' ? `<circle class="rt-halo" cx="${f1(x)}" cy="${f1(y)}" r="${f1(30 * k)}"/>` : st === 'nx' ? `<circle class="rt-halo nx" cx="${f1(x)}" cy="${f1(y)}" r="${f1(30 * k)}" stroke-width="${f1(2 * k)}"/>` : '';
        const lab = st === 'cur' ? tag(x, y - 38 * k, X('YOU ARE HERE', 'SEI QUI'), 'cur') : st === 'nx' ? tag(x, y - 38 * k, X('NEXT', 'PROSSIMA'), 'nx') : '';
        return `<g class="rt-m ${st}">${halo}<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1((st === 'cur' || st === 'nx' ? 13 : 11) * k)}"/><text x="${f1(cx)}" y="${f1(cy + 4.2 * k)}" text-anchor="middle" style="font-size:${f1(12 * k)}px">${st === 'done' ? '✓' : i + 1}</text></g>${lab}`; }).join('');
      return { line, marks }; }
    const line = `<path class="rt-l" d="${R.map((n, i) => (i ? 'L' : 'M') + f1(P[n][0]) + ',' + f1(P[n][1])).join(' ')}" stroke-width="${f1(2.6 * k)}" stroke-dasharray="${f1(7 * k)} ${f1(5 * k)}"/>`;
    const marks = R.map((n, i) => { const [x, y] = P[n], cx = x - 24 * k, cy = y + 24 * k; return `<g class="rt-m"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(11 * k)}"/><text x="${f1(cx)}" y="${f1(cy + 4.2 * k)}" text-anchor="middle" style="font-size:${f1(12 * k)}px">${i + 1}</text></g>`; }).join('');
    return { line, marks }; }
  function routePanel() { const R = route(), edited = A.S.route && A.S.route.length && R.join() !== proposeRoute().join();
    return `<div class="pn-sec"><p class="lab">${X('Suggested route', 'Percorso consigliato')}</p><p class="t-body h">${X('Asterism proposes it from the plan, from the entrance to the nearest work. Drag the works to change the order.', 'Asterism lo propone dalla pianta, dall’ingresso all’opera più vicina. Trascina le opere per cambiare l’ordine.')}</p></div>
      <ol class="rt-list">${R.map((n, i) => { const w = byArtist(n); return `<li class="rt-li" draggable="true" data-ri="${i}"><span class="rt-h" aria-hidden="true">⋮⋮</span><span class="rt-n">${i + 1}</span><span class="rt-a"><b>${esc(n)}</b><i>${X('Work', 'Opera')} ${w && w.pos || ''}</i></span>
        <span class="rt-mv"><button type="button" data-rmv="${i}|-1" aria-label="${X('Earlier', 'Prima')}"${i ? '' : ' disabled'}>↑</button><button type="button" data-rmv="${i}|1" aria-label="${X('Later', 'Dopo')}"${i < R.length - 1 ? '' : ' disabled'}>↓</button></span></li>`; }).join('')}</ol>
      ${edited ? `<div class="pn-sec"><button class="link" data-rreset>${X('Back to Asterism’s proposal', 'Torna alla proposta di Asterism')}</button></div>` : ''}`; }
  function moveRoute(i, j) { const R = route(); if (j < 0 || j >= R.length || i === j) return; const [x] = R.splice(i, 1); R.splice(j, 0, x); A.S.route = R; save(); draw(); }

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
  // on the room's plan a connection bends, like the arcs over the whole hall: a soft curve to one side, the same side every time for the same connection
  const curvePts = (p, q, l) => { const len = Math.hypot(q[0] - p[0], q[1] - p[1]), h = [...String(l.id || l.a + l.b)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), sg = h % 2 ? 1 : -1;
    const nx = -(q[1] - p[1]) / (len || 1), ny = (q[0] - p[0]) / (len || 1), bow = len * .2 * sg, c = [(p[0] + q[0]) / 2 + nx * bow, (p[1] + q[1]) / 2 + ny * bow], n = Math.max(16, Math.round(len / 6));
    return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * p[0] + 2 * u * t * c[0] + t * t * q[0], u * u * p[1] + 2 * u * t * c[1] + t * t * q[1]]; }); };
  const curveD = pts => pts.map((pt, i) => (i ? 'L' : 'M') + f1(pt[0]) + ',' + f1(pt[1])).join(' ');
  function line(p, q, l, k, forward = true, cls = '', ends = [46, 46]) {
    // on the room plan the lines follow the room instead of cutting across it: from each work straight to the long axis of the hall,
    // along it, then to the other work. Each connection keeps its own lane on the axis, so they run side by side and do not pile up
    if (ELB && ELB.route && !l.__s && !l.sample && [p, q].every(z => z[0] >= ELB.x0 && z[0] <= ELB.x1 && z[1] >= ELB.y0 && z[1] <= ELB.y1)) {
      const h = [...String(l.id || l.a + l.b)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), LN = ELB.lanes && ELB.lanes[l.id], lane = LN ? LN.y : ELB.y + ((h % 9) - 4) * 7 * k;
      if (LN) { p = [p[0] + LN.dp, p[1]]; q = [q[0] + LN.dq, q[1]]; }
      const a1 = [p[0], lane], b1 = [q[0], lane], solo = Object.assign({}, l, { __s: 1, type: 'line', content: '', content_it: '', sample: 0 }), mid = Object.assign({}, l, { __s: 1 });
      if (Math.abs(p[0] - q[0]) < 4 * k) return line(p, q, mid, k, forward, cls, ends);
      return line(p, a1, solo, k, forward, cls, [ends[0], 0]) + line(a1, b1, mid, k, forward, cls, [0, 0]) + line(b1, q, solo, k, forward, cls, [0, ends[1]]); }
    const w = 1.6 * k * (STY3 && STY3.sw || 1) * (window.AST_PHONE ? (k > 1.5 ? .6 : k < 1 ? 2.6 : 1.8) : 1), ang = Math.atan2(q[1] - p[1], q[0] - p[0]), dx = Math.cos(ang), dy = Math.sin(ang), len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (ELB && ELB.curve && !l.__s) { const pts = curvePts(p, q, l), n = pts.length - 1, cat = l.type === 'proximity' ? '' : (l.cat ? c4(l) : l.c4 || ''), cc = cat ? ' c-' + cat : '';
      if (THS && THS.dry) { THS.segs.push({ id: l.id, p: [...p], q: [...q] }); return ''; }
      const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / dl, (b[0] - a[0]) / dl]; };
      let cum = 0; const C = pts.map((pt, i) => (cum += i ? Math.hypot(pt[0] - pts[i - 1][0], pt[1] - pts[i - 1][1]) : 0)), L2 = cum;
      const off = f => pts.map((pt, i) => { const [nx, ny] = nrm(i), o = f(i); return (i ? 'L' : 'M') + f1(pt[0] + nx * o) + ',' + f1(pt[1] + ny * o); }).join(' ');
      const d = cat === 'materia' ? off(() => 2.2 * k) + ' ' + off(() => -2.2 * k) : cat === 'gesto' ? off(i => Math.sin(C[i] / (9 * k) * Math.PI * 2) * 2.8 * k * Math.min(1, C[i] / (5 * k), (L2 - C[i]) / (5 * k))) : curveD(pts);
      let o = `<path class="ln main${cc} ${cls}" stroke-width="${f1(w)}" d="${d}"/>`;
      // the sign of the relation sits at the top of the curve, as on the arcs of the hall
      const mk = !!l.sample || markOn(l.type), m = pts[Math.round(n / 2)], [tx, ty] = (() => { const a = pts[Math.round(n / 2) - 1], b = pts[Math.round(n / 2) + 1], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl]; })();
      if (mk && l.type === 'affinity' && L2 > 16 * k) o += `<circle class="ln ring ${cls}" cx="${f1(m[0])}" cy="${f1(m[1])}" r="${f1(4.2 * k)}" stroke-width="${f1(w)}"/>`;
      if (mk && l.type === 'contrast' && L2 > 16 * k) [-1, 1].forEach(sg => { const x = m[0] + tx * 2.4 * k * sg, y = m[1] + ty * 2.4 * k * sg, h = 5.2 * k;
        o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linecap="butt" d="M${f1(x - ty * h)},${f1(y + tx * h)} L${f1(x + ty * h)},${f1(y - tx * h)}"/>`; });
      return o; }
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
    const mk = !!l.sample || markOn(l.type);
    // proximity: two small chevrons in the middle of the line, pointing at each other (the two works drawn close)
    if (mk && l.type === 'proximity' && len > 16 * k) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, g = 6 * k, h = 5 * k;
      [[-1, 1], [1, -1]].forEach(([side, dir]) => { const tx = mx + dx * side * g * .4, ty = my + dy * side * g * .4, bx = tx - dx * dir * h, by = ty - dy * dir * h;
        o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linejoin="miter" d="M${f1(bx + nx * h)},${f1(by + ny * h)} L${f1(tx)},${f1(ty)} L${f1(bx - nx * h)},${f1(by - ny * h)}"/>`; }); }
    // affinity: a small open circle in the middle of the line
    if (mk && l.type === 'affinity' && len > 16 * k) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; o += `<circle class="ln ring ${cls}" cx="${f1(mx)}" cy="${f1(my)}" r="${f1(4.2 * k)}" stroke-width="${f1(w)}"/>`; }
    // contrast: two short bars across the middle of the line (the sign sits in the centre, like affinity's circle)
    if (mk && l.type === 'contrast' && len > 16 * k) { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, h = 5.2 * k, g = 2.4 * k;
      [-1, 1].forEach(sg => { const x = mx + dx * g * sg, y = my + dy * g * sg;
        o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linecap="butt" d="M${f1(x - dy * h)},${f1(y + dx * h)} L${f1(x + dy * h)},${f1(y - dx * h)}"/>`; }); }
    if (l.type === 'sequence') {
      // the arrow points where the sequence arrives; if that end has no sign (a short arm's star), it sits at the other end pointing back
      let tgt = forward ? 1 : 0, dir = forward ? ang : ang + Math.PI;
      if (ends[tgt] == null) { tgt = 1 - tgt; }
      const [x, y] = at(tgt ? 'q' : 'p', ends[tgt] || 0), s = (9 + w / k * 2) * k;
      o += `<path class="ln ${cls}" stroke-width="${f1(w)}" stroke-linejoin="miter" d="M${f1(x - Math.cos(dir - .45) * s)},${f1(y - Math.sin(dir - .45) * s)} L${f1(x)},${f1(y)} L${f1(x - Math.cos(dir + .45) * s)},${f1(y - Math.sin(dir + .45) * s)}"/>`; }
    // theme is the category that matters most: its line carries the theme itself, written small along it
    const th = cat === 'tema' && ends[0] !== null && (l.content || l.content_it) ? X(l.content || l.content_it, l.content_it || l.content) : '';
    // every theme line carries its name: first the full name in a free spot (either side of the line), then smaller, then shortened; if nothing is free it goes in the middle anyway, on its halo
    if (THS && THS.dry) { THS.segs.push({ id: l.id, p: [...p], q: [...q] }); return o; }
    if (th && len > 40 * k && !(THS && THS.only && !THS.only(l))) { const R = THS ? THS : { stars: [], pts: [] }, a = ang * 180 / Math.PI, flip = Math.abs(a) > 90, deg = a + (flip ? 180 : 0), nx = -dy, ny = dx;
      const SW = /^(the|of|a|an|and|or|with|for|to|by|il|lo|la|i|gli|le|un|una|di|del|della|dei|degli|delle|e|o|per|con|da|in|su)$/i;
      const cut = (s, m) => { if (s.length <= m) return s; const ws = s.slice(0, m).split(/\s+/); if (s[m] && !/\s/.test(s[m])) ws.pop(); while (ws.length > 1 && SW.test(ws[ws.length - 1].replace(/[,:;]$/, ''))) ws.pop(); return (ws.join(' ').replace(/[,:;]$/, '') || s.slice(0, m - 1)) + '…'; };
      const tries = [];
      for (const [fs, cap] of [[14 * k, 40], [14 * k, 26]]) { const m = Math.min(cap, Math.max(4, Math.floor((len - 46 * k) / (fs * .52)))); const tx = cut(th, m); for (const side of [1, -1]) tries.push({ fs, tx, side }); }
      const sample = (o2, tt) => { const hw = o2.tx.length * o2.fs * .26, off = (-9 * k - o2.fs * .35) * o2.side, cx = p[0] + (q[0] - p[0]) * tt + nx * off * (flip ? -1 : 1), cy = p[1] + (q[1] - p[1]) * tt + ny * off * (flip ? -1 : 1), n = Math.max(3, Math.ceil(hw * 2 / (o2.fs * .7)));
        return Array.from({ length: n + 1 }, (_, i) => -1 + 2 * i / n).map(u => [cx + dx * hw * u, cy + dy * hw * u]); };
      const dseg = (x, y, a2, b2) => { const vx = b2[0] - a2[0], vy = b2[1] - a2[1], L2 = vx * vx + vy * vy || 1, u = Math.max(0, Math.min(1, ((x - a2[0]) * vx + (y - a2[1]) * vy) / L2)); return Math.hypot(a2[0] + vx * u - x, a2[1] + vy * u - y); };
      // a star or another theme under the words is a clash; crossing a line is only a small one (the words have a halo)
      const hits = (pts, fs) => pts.reduce((h, [x, y]) => h + (R.stars.some(s2 => Math.hypot(s2[0] - x, s2[1] - y) <= 24 * k) || R.pts.some(([u, v]) => Math.hypot(u - x, v - y) <= fs * 1.05) ? 10 : (R.segs || []).some(s2 => s2.id !== l.id && dseg(x, y, s2.p, s2.q) < fs * .6) ? 1 : 0), 0);
      // the first spot with no clash; failing that, the one with the fewest
      let pick = FROZEN() && THC[l.id] ? THC[l.id] : null, best = null;
      if (!pick) for (const o2 of tries) { const hw = o2.tx.length * o2.fs * .26; for (const tt of [.5, .42, .58, .34, .66, .27, .73, .2, .8].filter(tt => Math.min(tt, 1 - tt) * len > hw + 14 * k)) { const h = hits(sample(o2, tt), o2.fs) + (o2.tx !== th ? 1.5 : 0); if (h < 6 && o2.tx === th || !h) { pick = { ...o2, t: tt }; break; } if (!best || h < best.h) best = { ...o2, t: tt, h }; } if (pick) break; }
      if (!pick) pick = best || { ...tries[tries.length - 2], t: .5 }; if (!FROZEN() || !THC[l.id]) THC[l.id] = pick;
      R.pts.push(...sample(pick, pick.t)); const mx = p[0] + (q[0] - p[0]) * pick.t, my = p[1] + (q[1] - p[1]) * pick.t, dyy = pick.side > 0 ? -9 * k : 9 * k + pick.fs * .72;
      o += `<text class="th-w ${cls}" style="font-size:${f1(pick.fs)}px" transform="translate(${f1(mx)},${f1(my)}) rotate(${f1(deg)})" text-anchor="middle" dy="${f1(dyy)}"><title>${esc(th)}</title>${esc(pick.tx)}</text>`; }
    return o;
  }
  // small samples for the legend, the filters and the panel
  const lineSample = (type, rel = 2, wpx = 56, cat = '') => `<svg class="smp" viewBox="0 0 ${wpx} 16" width="${wpx}" height="16" aria-hidden="true">${line([4, 8], [wpx - 4, 8], { type, rel, c4: cat, sample: 1 }, .9, true, '', [0, 0])}</svg>`;
  const starSample = (n = 7, wpx = 40) => { const c = wpx / 2, L = [16, 9, 13, 7, 15, 10, 12, 8];
    return `<svg class="smp" viewBox="0 0 ${wpx} 36" width="${wpx}" height="36" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const a = i * Math.PI * 2 / n + .4; return `<path class="ln" stroke-width="1.3" d="M${c},18 L${f1(c + Math.cos(a) * L[i])},${f1(18 + Math.sin(a) * L[i])}"/>`; }).join('')}</svg>`; };
  const pairSample = l => { const wpx = 320, a = [20, 26], b = [wpx - 20, 26], arm = (p, ang, len) => `<path class="ln" stroke-width="1.3" d="M${p[0]},${p[1]} L${f1(p[0] + Math.cos(ang) * len)},${f1(p[1] + Math.sin(ang) * len)}"/>`;
    const st = (p, s) => [1.2, 2.1, 2.9, 3.9, 4.8, 5.6].map((g, i) => arm(p, g + s, [18, 11, 15, 9, 16, 12][i])).join('');
    return `<svg class="smp" viewBox="0 0 ${wpx} 52" width="100%" height="52" preserveAspectRatio="xMinYMid meet" aria-hidden="true">${st(a, 0)}${st(b, 2.2)}${line(a, b, l, 1, true, '', [22, 22])}</svg>`; };

  /* ---------- drawing ---------- */
  /* spaces: the whole exhibition, a venue, or Room 2. Each work knows its room (Room 2 from the project, the others simulated) */
  const SPACES = [['corderie', 'Arsenale · Corderie', 'Arsenale · Corderie'], ['room', 'Room 2', 'Sala 2']]; // only the Corderie and Room 2: the Giardini and the Artiglierie are out of the prototype
  const fullRoom = n => byArtist(n) ? 'Arsenale · Corderie · Sala 2' : (window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
  const venueOf = n => { const r = fullRoom(n); return /Corderie/.test(r) ? 'corderie' : /Artiglierie/.test(r) ? 'artiglierie' : /Giardini/.test(r) ? 'giardini' : ''; };
  const roomNo = n => +((fullRoom(n).match(/Sala (\d+)/) || [])[1] || 0);
  const inScope = n => scope === 'all' || venueOf(n) === scope;
  // the plans of the spaces in view, stacked, each scaled to the width of the map; works sit on the marker of their room
  function planLayout(names) {
    const PL = A.D.plans, keys = ['arsenale'];
    const W2 = 1400, P = {}, imgs = []; let y = 20;
    keys.forEach(key => { const p = PL[key]; if (!p) return; const sc = Math.min(W2 / p.w, 640 / p.h), x0 = (W2 - p.w * sc) / 2;
      imgs.push(`<image href="${p.src.replace('.svg', '-line.svg')}" x="${f1(x0)}" y="${f1(y)}" width="${f1(p.w * sc)}" height="${f1(p.h * sc)}" opacity=".5"/>`);
      const here = names.filter(n => (key === 'central-pavilion') === (venueOf(n) === 'giardini'));
      const byRoom = {}; here.forEach(n => { const r = roomNo(n); (byRoom[r] = byRoom[r] || []).push(n); });
      if (key === 'arsenale') { // where the works are: Room 2 from the curator's plan (exact), the other rooms in two rows along their walls (indicative)
        const IW = p.w * sc, IH = p.h * sc, at = (fx, fy) => [x0 + fx * IW, y + fy * IH], S2 = (PL['sala-2'] || {}).spots || {};
        const B = [40, 245, 595, 1085, 1262, 1478, 1835, 2240].map(v => v / 2288); // room bounds along the hall, as fractions of the drawing
        Object.entries(byRoom).forEach(([r, ns]) => { r = +r; if (r === 2) { const rest = [];
            ns.forEach(n => { const w = byArtist(n), sp = w && w.pos && S2[w.pos]; if (sp) P[n] = at((227.1 + .194 * sp[0]) / 2288, (6 + .195 * sp[1]) / 180); else rest.push(n); }); ns = rest; }
          if (!ns.length || !B[r]) return; const a = B[r - 1], b = B[r], top = ns.filter((_, i) => i % 2 === 0), bot = ns.filter((_, i) => i % 2 === 1);
          [[top, .24], [bot, .78]].forEach(([row, fy]) => row.forEach((n, i) => { P[n] = at(a + (b - a) * (i + 1) / (row.length + 1), fy); })); });
        y += p.h * sc + 40; return; }
      Object.entries(byRoom).forEach(([r, ns]) => { const m = p.rooms && p.rooms[r]; if (!m) return; const mx = x0 + (m[0] - p.ox) * sc, my = y + (m[1] - p.oy) * sc, rr = ns.length < 2 ? 0 : 14 + ns.length * 3;
        ns.forEach((n, i) => { const a = -Math.PI / 2 + i / ns.length * Math.PI * 2; P[n] = [mx + Math.cos(a) * rr, my + Math.sin(a) * rr]; }); });
      y += p.h * sc + 40; });
    return { P, W2, H2: y, bg: imgs.join('') };
  }

  /* Arsenale · Corderie as one drawing, after a reference index map: every work is a number on the plan, its name is in the index
     under the plan, grouped by room; the connections are thin arcs over the hall, from one number to the other.
     Room 2, where Asterism is active, has its numbers in ink */
  function svgHall(T, P, L, bg, focus, fl, o = {}) {
    // the frame is measured on all the connections, not only the ones the filters show: changing a filter never moves or resizes the map
    let FIX = 0; if (o.allL && !o.probe) { svgHall(T, P, o.allL, bg, null, null, Object.assign({}, o, { probe: true, allL: null })); FIX = HALLARC; }
    // o.sc scales the signs for a drawing in other units (a single room's plan); o.x0 and o.w are where the index runs; o.cols splits a single room's index
    const sc = o.sc || 1, ss = o.ss || sc * 1.4, si = o.si || sc, swk = (STY3 && STY3.sw) || 1; // swk: the weight chosen in 06 Style // sc: the arcs; ss: stars, numbers and strokes; si: the index
    const names = Object.keys(P).sort((a, b) => (roomNo(a) - roomNo(b)) || (P[a][0] - P[b][0])), NO = {};
    // one numbering for the whole hall, the same as Room 2's own: Room 2 keeps the numbers of its works, the rooms before count up to it, the rooms after go on from it
    { const p2 = names.filter(n => roomNo(n) === 2).map(n => +((byArtist(n) || {}).pos || 0)).filter(Boolean); let c = 0, top2 = p2.length ? Math.max(...p2) : 0;
      names.forEach(n => { const r = roomNo(n), w = byArtist(n); if (r === 2 && w && w.pos) { NO[n] = w.pos; c = Math.max(c, top2); return; } if (r > 2) c = Math.max(c, top2); NO[n] = ++c; });
      names.forEach(n => { NO[n] = String(NO[n]).padStart(2, '0'); }); }
    const R = 8.5 * sc, top = ELB.y0 - 16 * sc; let arcs = '', dots = '', idx = '', minY = top - 20 * sc;
    const lit = l => fl === l.id || (focus && (l.a === focus || l.b === focus));
    // each connection is an arc, over the hall or under it (towards the works of its side), drawn with the grammar of the legend:
    // what they share is the shape of the line (theme single, material double, gesture wavy, context dashed), the relation is the sign at its top
    let maxArc = 0; const PAIR = {}; // two works joined more than once (theme and material, say): each arc a little higher, so they do not sit on top of each other
    const ls = o.ls || sc; // the weight of the lines: the hall keeps them thin, so many connections stay readable
    // like the traces of a circuit: every connection has its own track over or under the hall and its own way out of each work,
    // so two lines never run on top of each other (they may only cross); the shorter connections run nearer the hall
    const CIR = {}; if (!o.straight) { const sideOf = l => { const [a, b] = [P[l.a], P[l.b]], hsh = [...String(l.id)].reduce((x, c) => (x * 31 + c.charCodeAt(0)) % 9973, 7); return a[1] < ELB.y && b[1] < ELB.y ? 1 : a[1] > ELB.y && b[1] > ELB.y ? 0 : hsh % 2 === 0 ? 1 : 0; };
      const GAP = 8 * sc;
      [1, 0].forEach(up => { const ls2 = L.filter(l => P[l.a] && P[l.b] && sideOf(l) === up).map(l => { const x0 = Math.min(P[l.a][0], P[l.b][0]), x1 = Math.max(P[l.a][0], P[l.b][0]); return { l, x0, x1 }; }).sort((u, v) => (u.x1 - u.x0) - (v.x1 - v.x0) || u.x0 - v.x0);
        const lanes = []; ls2.forEach(it => { let k = 0; while (lanes[k] && lanes[k].some(o2 => !(it.x1 + GAP < o2.x0 || it.x0 - GAP > o2.x1))) k++; (lanes[k] = lanes[k] || []).push(it); CIR[it.l.id] = { up, k }; });
        // the ways out of each work: towards the left the inner tracks leave first, towards the right the outer ones, so nothing crosses at the work
        const at = {}; ls2.forEach(it => [it.l.a, it.l.b].forEach(n => (at[n] = at[n] || []).push(it)));
        Object.entries(at).forEach(([n, its]) => { const x = P[n][0], left = its.filter(it => (it.l.a === n ? P[it.l.b] : P[it.l.a])[0] < x).sort((u, v) => CIR[u.l.id].k - CIR[v.l.id].k), right = its.filter(it => !left.includes(it)).sort((u, v) => CIR[v.l.id].k - CIR[u.l.id].k), ord = [...left, ...right], pp = 6 * sc;
          ord.forEach((it, i) => { const c = CIR[it.l.id]; c[n === it.l.a ? 'pa' : 'pb'] = x + (i - (ord.length - 1) / 2) * pp; }); }); }); }
    [...L].sort((x, y) => (lit(x) ? 1 : 0) - (lit(y) ? 1 : 0)).forEach(l => { let [p, q] = [P[l.a], P[l.b]]; if (p[0] > q[0]) [p, q] = [q, p];
      const hsh = [...String(l.id)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), up = p[1] < ELB.y && q[1] < ELB.y ? true : p[1] > ELB.y && q[1] > ELB.y ? false : hsh % 2 === 0, sg = up ? -1 : 1;
      const pk = [l.a, l.b].sort().join('|'), dup = PAIR[pk] = (PAIR[pk] || 0) + 1;
      const dx = q[0] - p[0], h = (12 + 100 * (1 - Math.exp(-dx / (420 * sc)))) * sc + (dup - 1) * 9 * sc, e0 = up ? ELB.y0 - 4 * sc : ELB.y1 + 4 * sc, ctl = e0 + sg * h * 1.33;
      // from the work straight to the edge of the hall, then the arc, then straight down (or up) to the other work
      const B3 = t => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[0] + 3 * u * t * t * q[0] + t * t * t * q[0], u * u * u * e0 + 3 * u * u * t * ctl + 3 * u * t * t * ctl + t * t * t * e0]; };
      const stub = (a, b) => { const m = Math.max(2, Math.round(Math.abs(b[1] - a[1]) / (3 * sc))); return Array.from({ length: m }, (_, i) => [a[0], a[1] + (b[1] - a[1]) * i / m]); };
      const na = Math.max(24, Math.round(dx / (3 * sc))), arc = Array.from({ length: na + 1 }, (_, i) => B3(i / na));
      // on the phone the connections run straight from work to work, as in the constellation
      const LIN = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], dd = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, cut = Math.min(.45, 9 * ss / dd);
      const CR = CIR[l.id]; let cmid = null, cY = 0;
      // the same small step all along the line, so the wavy and the double lines stay regular on the curves
      const even = pts0 => { const st = 1.2 * sc, r2 = [pts0[0]]; let acc = 0; for (let i = 1; i < pts0.length; i++) { let [ax, ay] = pts0[i - 1]; const [bx, by] = pts0[i]; let d = Math.hypot(bx - ax, by - ay); while (acc + d >= st) { const t = (st - acc) / d; ax += (bx - ax) * t; ay += (by - ay) * t; r2.push([ax, ay]); d = Math.hypot(bx - ax, by - ay); acc = 0; } acc += d; } r2.push(pts0[pts0.length - 1]); return r2; };
      const cirPts = () => { const A0 = P[l.a] === p ? CR.pa : CR.pb, B0 = P[l.a] === p ? CR.pb : CR.pa, upS = CR.up ? -1 : 1, edge = CR.up ? ELB.y0 - 4 * sc : ELB.y1 + 4 * sc, y = edge + upS * (14 * sc + CR.k * 7.5 * sc); cY = y;
        const r = Math.min(28 * sc, Math.abs(B0 - A0) / 2, Math.abs(y - p[1]) * .8, Math.abs(y - q[1]) * .8), ya = p[1] + Math.sign(y - p[1]) * 26 * ss, yb = q[1] + Math.sign(y - q[1]) * 26 * ss, out = [], seg = (a, b) => { const m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (3 * sc))); for (let i = 0; i < m; i++) out.push([a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m]); };
        const ease = (a, b) => { const m = 14, h = (b[1] - a[1]) / 2; for (let i = 0; i < m; i++) { const t = i / m, u = 1 - t; out.push([u * u * u * a[0] + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * b[0], u * u * u * a[1] + 3 * u * u * t * (a[1] + h) + 3 * u * t * t * (b[1] - h) + t * t * t * b[1]]); } }; const arcP = (cx, cy, a0, a1) => { for (let i = 0; i < 12; i++) { const t = a0 + (a1 - a0) * i / 12; out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } };
        const dir = Math.sign(B0 - A0) || 1; ease([p[0], p[1]], [A0, ya]);
        if (PLAN_ARCS) { // the soft arcs of before, each on its own height, so two never lie on top of each other
          const E = edge, C = E + (y - E) / .75; seg([A0, ya], [A0, E]); const na = Math.max(24, Math.round(Math.abs(B0 - A0) / (3 * sc)));
          for (let i = 0; i < na; i++) { const t = i / na, u = 1 - t; out.push([u * u * u * A0 + 3 * u * u * t * A0 + 3 * u * t * t * B0 + t * t * t * B0, u * u * u * E + 3 * u * u * t * C + 3 * u * t * t * C + t * t * t * E]); }
          seg([B0, E], [B0, yb]); ease([B0, yb], [q[0], q[1]]); out.push([q[0], q[1]]); cmid = [(A0 + B0) / 2, y]; return even(out); }
        seg([A0, ya], [A0, y - upS * r]);
        // corner from going up (or down) to going sideways, then the track, then the corner back towards the other work
        if (r > .2) { arcP(A0 + dir * r, y - upS * r, dir > 0 ? Math.PI : 0, dir > 0 ? (upS < 0 ? 1.5 * Math.PI : .5 * Math.PI) : (upS < 0 ? -.5 * Math.PI : .5 * Math.PI)); seg([A0 + dir * r, y], [B0 - dir * r, y]); arcP(B0 - dir * r, y - upS * r, upS < 0 ? -.5 * Math.PI : .5 * Math.PI, dir > 0 ? 0 : (upS < 0 ? -Math.PI : Math.PI)); }
        else seg([A0, y], [B0, y]);
        seg([B0, y - upS * r], [B0, yb]); ease([B0, yb], [q[0], q[1]]); out.push([q[0], q[1]]); cmid = [(A0 + B0) / 2, y]; return out; };
      const NS = Math.max(8, Math.round(dd / (3 * sc))), pts = o.straight ? Array.from({ length: NS + 1 }, (_, i) => LIN(cut + (1 - 2 * cut) * i / NS)) : [...stub([p[0], p[1] + Math.sign(e0 - p[1]) * 9 * ss], [p[0], e0]), ...arc, ...stub([q[0], e0], [q[0], q[1] + Math.sign(e0 - q[1]) * 9 * ss]).slice(1), [q[0], q[1] + Math.sign(e0 - q[1]) * 9 * ss]], n = pts.length - 1, cat = l.cat ? c4(l) : l.c4 || '';
      const nrm = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / dl, (b[0] - a[0]) / dl]; };
      const pl = off => pts.map((pt, i) => { const [nx, ny] = nrm(i), o = off(i); return (i ? 'L' : 'M') + f1(pt[0] + nx * o) + ',' + f1(pt[1] + ny * o); }).join(' ');
      let len = 0; const cum = pts.map((pt, i) => (len += i ? Math.hypot(pt[0] - pts[i - 1][0], pt[1] - pts[i - 1][1]) : 0));
      const d = cat === 'materia' ? pl(() => 1.1 * ls) + ' ' + pl(() => -1.1 * ls) : cat === 'gesto' ? pl(i => Math.sin(cum[i] / (5 * sc) * Math.PI * 2) * 1.3 * sc * Math.min(1, cum[i] / (6 * sc), (len - cum[i]) / (6 * sc))) : pl(() => 0);
      if (!o.straight) maxArc = Math.max(maxArc, cmid ? Math.abs(cY - e0) + 10 * sc : Math.abs(ctl - e0) * .75 + 10 * sc);
      const [mx, my] = o.straight ? LIN(.5) : cmid || B3(.5), sgn = l.type === 'contrast' ? [-1.4, 1.4].map(o => `<path class="ln" stroke-width="${f1(.8 * ss * swk)}" d="M${f1(mx + o * ss)},${f1(my - 3.4 * ss)} L${f1(mx + o * ss)},${f1(my + 3.4 * ss)}"/>`).join('') : `<circle class="ln ring" cx="${f1(mx)}" cy="${f1(my)}" r="${f1(2.6 * ss)}" stroke-width="${f1(.8 * ss * swk)}"/>`;
      const r2 = !!(byArtist(l.a) && byArtist(l.b)), on = lit(l), dim = (focus || fl) && !on, tip = `<title>${esc(l.a)} — ${esc(l.b)} · ${esc(lc(l, 'content'))}</title>`;
      arcs += `<g class="hk${on ? ' on' : ''}${focus && (l.a === focus || l.b === focus) ? ' mine' : ''}${dim ? ' dim' : ''}"${LC(l)}><path class="ln main${cat ? ' c-' + cat : ''}" stroke-width="${f1(1.1 * ls * swk)}" d="${d}"/>${o.straight || !(l.sample || markOn(l.type)) ? '' : sgn}<path class="hit" data-link="${l.id}" d="${pl(() => 0)}" fill="none" stroke-width="${f1(9 * ss)}">${tip}</path></g>`; });
    maxArc = Math.max(maxArc, FIX); HALLARC = maxArc;
    minY = Math.min(minY, ELB.y0 - maxArc);
    names.forEach(n => { const [x, y] = P[n], inR = !!byArtist(n), on = focus === n, mine = L.some(l => (l.a === n || l.b === n) && lit(l)), dim = (focus || fl) && !on && !mine;
      // the work as in the room's plan: an asterisk with one ray for each of its connections, its number beside it, towards the middle of the hall
      const k = L.filter(l => l.a === n || l.b === n).length, rays = Math.max(k, 0), RR = 7.5 * ss, ty = y < ELB.y ? y + RR + 8.5 * ss : y - RR - 3 * ss;
      const arms = rays ? ast([x, y], rays, RR, 1.3 * ss, n) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(1.8 * ss)}"/>`; // the same asterisk as everywhere, so the star chosen in 06 Style shows here too
      dots += `<g class="hn${on ? ' on' : ''}${focus && !on && mine ? ' nb' : ''}${dim && !(o.route && o.route.includes(n)) ? ' dim' : ''}" style="${NC(n)}" ${inR ? `data-node="${esc(n)}"` : `data-onode="${esc(n)}"`} tabindex="0" role="button" aria-label="${NO[n]} ${esc(n)}"><circle class="hub" cx="${f1(x)}" cy="${f1(y)}" r="${f1(RR + 2 * ss)}"/><g class="xa">${arms}</g><text x="${f1(x)}" y="${f1(ty)}" text-anchor="middle" style="font-size:${f1((o.straight ? 5.5 : 7.5) * ss)}px;stroke-width:${f1(2 * ss)}px">${o.straight ? (on ? esc(n.toUpperCase()) : '') : NO[n]}</text><title>${NO[n]} · ${esc(n)} · ${esc(fullRoom(n))}</title></g>`; });
    // the index: one column per room, in the order of the hall
    const PX0 = o.x0 || 0, PXW = o.w || 1400, FS = 14 * si, LH = 19 * si, groups = o.cols ? (() => { const per = Math.ceil(names.length / o.cols), srt = names.slice().sort((a, b) => +NO[a] - +NO[b]); return Array.from({ length: o.cols }, (_, i) => [i ? '' : o.head || '', srt.slice(i * per, i * per + per)]).filter(g => g[1].length); })()
      : [...new Set(names.map(roomNo))].map(r => [`${X('Room', 'Sala')} ${r}`, names.filter(n => roomNo(n) === r).sort((a, b) => +NO[a] - +NO[b])]);
    const cw = PXW / groups.length, iy = ELB.y1 + maxArc + 30 * si, MX = Math.floor((cw - 44 * si) / (FS * .53)); let maxY = iy;
    groups.forEach(([hd, ns], ci) => { const x = PX0 + ci * cw; let yy = iy + 30 * si; idx += `<text class="hx-h" x="${f1(x)}" y="${f1(iy)}"${si !== 1 ? ` style="font-size:${f1(12 * si)}px"` : ''}>${esc(hd)}</text><path class="hx-r" d="M${f1(x)},${f1(iy + 6 * si)} H${f1(x + cw - 14 * si)}"${si !== 1 ? ` stroke-width="${f1(.5 * si)}"` : ''}/>`;
      // whole names: a long one goes on a second line, under the first word
      ns.forEach(n => { const on = focus === n, dim = (focus || fl) && !on && !L.some(l => (l.a === n || l.b === n) && lit(l));
        const rows = []; n.split(' ').forEach(wd => { const lst = rows[rows.length - 1]; if (lst && (lst + ' ' + wd).length <= MX) rows[rows.length - 1] = lst + ' ' + wd; else rows.push(wd); });
        const y = yy; yy += LH * rows.length + 2 * si; maxY = Math.max(maxY, yy - LH);
        idx += `<g class="hx${on ? ' on' : ''}${dim ? ' dim' : ''}" ${byArtist(n) ? `data-node="${esc(n)}"` : `data-onode="${esc(n)}"`}><text x="${f1(x)}" y="${f1(y)}"${si !== 1 ? ` style="font-size:${f1(FS)}px"` : ''}><tspan class="hx-n">${NO[n]}</tspan>${rows.map((t, i) => i ? `<tspan x="${f1(x + 22 * si)}" dy="${f1(LH)}">${esc(t)}</tspan>` : `<tspan x="${f1(x + 22 * si)}">${esc(t)}</tspan>`).join('')}</text></g>`; }); });
    // a route over the plan: one orange line from stop to stop
    let rv = ''; if (o.route && o.route.length > 1) { const pts = o.route.filter(n => P[n]).map(n => P[n]);
      rv = `<g class="hrv"><path d="${pts.map((q, i2) => (i2 ? 'L' : 'M') + f1(q[0]) + ',' + f1(q[1])).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="${f1((o.rw || 2.6) * ss)}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${f1(pts[0][0])}" cy="${f1(pts[0][1])}" r="${f1(5.5 * ss)}" fill="var(--accent)"/></g>`; }
    if (!o.noIdx && typeof document !== 'undefined' && document.body.dataset.page === 'map') {
      HXHTML = `<div class="hx-list" style="--cols:${groups.length}">${groups.map(([hd, ns]) => `<div class="hx-col"><p class="hx-h">${esc(hd)}</p><ul>${ns.map(n => { const on = focus === n, dim = (focus || fl) && !on && !L.some(l => (l.a === n || l.b === n) && lit(l)); return `<li class="hx${on ? ' on' : ''}${dim ? ' dim' : ''}${focus && !on && !dim ? ' nb' : ''}" ${byArtist(n) ? `data-node="${esc(n)}"` : `data-onode="${esc(n)}"`} tabindex="0" role="button"><span class="hx-n">${NO[n]}</span><span class="hx-t">${esc(n)}</span></li>`; }).join('')}</ul></div>`).join('')}</div>`;
      idx = ''; maxY = ELB.y1 + 10 * sc + Math.max(0, maxArc - 0); }
    if (o.noIdx) { idx = ''; maxY = ELB.y1 + 10 * sc; minY = top - 4 * sc; } // on the phone's route the plan alone, as large as the screen allows: the connections are in the constellation
    const vx0 = PX0 - 10 * sc, vw2 = PXW + 20 * sc, vy0 = minY - 10 * sc, vh2 = maxY + 20 * sc - vy0;
    const clip = `<defs><clipPath id="hallclip"><rect x="${f1(vx0)}" y="${f1(ELB.y0 - 20 * sc)}" width="${f1(vw2)}" height="${f1(ELB.y1 - ELB.y0 + 44 * sc)}"/></clipPath></defs><g class="hall" clip-path="url(#hallclip)">${bg}</g>`;
    return `<svg class="mapsvg allx hallx${o.room ? ' roomx' : ''}" viewBox="${f1(vx0)} ${f1(vy0)} ${f1(vw2)} ${f1(vh2)}" role="img" aria-label="${X('Map of Arsenale · Corderie', 'Mappa di Arsenale · Corderie')}">${clip}${o.noIdx ? '' : `<rect class="hx-fr" x="${f1(PX0)}" y="${f1(ELB.y0 - maxArc)}" width="${f1(PXW)}" height="${f1(ELB.y1 - ELB.y0 + 2 * maxArc)}" fill="none" stroke="none" pointer-events="none"/>`}${rv || arcs}${dots}${idx ? `<g class="hx-idx">${idx}</g>` : ''}</svg>`;
  }
  // the whole exhibition as a constellation: each core is a small ring of works, the rings sit on a large ellipse (the 3D view starts from the same drawing)
  function allConst(T, names, W2 = 1400, H2 = 900) {
    const P = {}, CI = {}, CL = []; let coreLabs = ''; const cx = W2 / 2, cy = H2 / 2, cores = T.cores.filter(c => T.works.some(w => w.core === c.id && names.includes(w.a)));
    cores.forEach((c, i) => { const a = -Math.PI / 2 + i / cores.length * Math.PI * 2, gx = cx + Math.cos(a) * 470, gy = cy + Math.sin(a) * 300;
      const ws = T.works.filter(w => w.core === c.id && names.includes(w.a)), r = ws.length < 2 ? 0 : 22 + ws.length * 7;
      ws.forEach((w, j) => { const b = a + Math.PI + (j / ws.length) * Math.PI * 2; P[w.a] = [gx + Math.cos(b) * r, gy + Math.sin(b) * r]; CI[w.a] = i; });
      const q = [cx + Math.cos(a) * 600, cy + Math.sin(a) * 405], left = Math.cos(a) < -.2, right = Math.cos(a) > .2;
      coreLabs += `<text class="acore" x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="${left ? 'end' : right ? 'start' : 'middle'}">${esc(c.name || c.id)}</text>`;
      CL.push({ x: q[0], y: q[1], i, t: c.name || c.id, an: left ? 'end' : right ? 'start' : 'middle' }); });
    return { P, coreLabs, CI, CL, n: cores.length };
  }
  function svgAll() {
    const T = window.AST_TREE || { works: [], cores: [] }, names = T.works.map(w => w.a).filter(inScope);
    let W2 = 1400, H2 = 900, P = {}, bg = '', coreLabs = '';
    if (view === 'plan') ({ P, W2, H2, bg } = planLayout(names));
    else ({ P, coreLabs } = allConst(T, names, W2, H2));
    return allDraw(T, P, W2, H2, bg, coreLabs, '');
  }
  // the drawing of the whole exhibition, from the positions of its works: the flat map, and the 3D one (with the turned positions) use the same
  function allDraw(T, P, W2, H2, bg, coreLabs, cls) {
    const k = .62, L = [...links().filter(visible), ...allX().filter(visibleAll)].filter(l => P[l.a] && P[l.b]);
    // the Corderie are one long hall: on its plan the lines run along its axis (as in the room plan) and the names sit outside, above and below
    ELB = null; if (view === 'plan' && scope === 'corderie') { const pts = Object.values(P); if (pts.length) { const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), y0 = Math.min(...ys) - 12, y1 = Math.max(...ys) + 12;
      ELB = { x0: Math.min(...xs) - 20, x1: Math.max(...xs) + 20, y0, y1, y: (y0 + y1) / 2 }; } }
    THS = { stars: Object.values(P).flatMap(([x, y]) => [[x, y], [x, y - 26 * K0()], [x - 34 * K0(), y - 26 * K0()], [x + 34 * K0(), y - 26 * K0()], [x, y + 30 * K0()], [x - 34 * K0(), y + 30 * K0()], [x + 34 * K0(), y + 30 * K0()]]), pts: [] };
    const focus = sel && (sel.kind === 'node' ? sel.id : sel.kind === 'onode' ? sel.id : null), fl = sel && sel.kind === 'link' ? sel.id : null;
    let lines = '', dots = '', labs = '', LB = [];
    if (ELB) return svgHall(T, P, L, bg, focus, fl, Object.assign(ROVER ? { route: ROVER, noIdx: true, ss: .9, ls: .9, rw: 2 } : (document.body.classList.contains('vb-app') || location.pathname.includes('visita') || window.AST_PHONE) ? { noIdx: true } : {}, ROVER ? {} : { allL: [...links(), ...allX()].filter(l => l.status !== 'rejected' && P[l.a] && P[l.b]) })); // on the phone: the whole Corderie with the route, no index under it
    // on the whole exhibition the theme names appear only on the lines of the work (or the connection) you pick: otherwise they would cover everything
    THS.only = l => !!(focus || fl) && (l.id === fl || l.a === focus || l.b === focus);
    [...L].sort((x, y) => ((fl === y.id || (focus && (y.a === focus || y.b === focus))) ? 1 : 0) - ((fl === x.id || (focus && (x.a === focus || x.b === focus))) ? 1 : 0)).forEach(l => { const on = fl === l.id || (focus && (l.a === focus || l.b === focus)), dim = (focus || fl) && !on;
      lines += `<g class="lk${dim ? ' dim' : ''}${on ? ' on' : ''}${focus && on && fl !== l.id ? ' mine' : ''}"${LC(l)}>${line(P[l.a], P[l.b], l, k, true, '', [14, 14])}<path class="hit" data-link="${l.id}" d="${ELB ? (() => { const h = [...String(l.id || l.a + l.b)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7), ln = ELB.y + ((h % 9) - 4) * 7 * k; return `M${f1(P[l.a][0])},${f1(P[l.a][1])} L${f1(P[l.a][0])},${f1(ln)} L${f1(P[l.b][0])},${f1(ln)} L${f1(P[l.b][0])},${f1(P[l.b][1])}`; })() : `M${f1(P[l.a][0])},${f1(P[l.a][1])} L${f1(P[l.b][0])},${f1(P[l.b][1])}`}" fill="none" stroke-width="12"><title>${esc(l.a)} — ${esc(l.b)} · ${esc(lc(l, 'content'))}</title></path></g>`; });
    // every work is the same small asterisk (six arms); its connections are the lines that leave its centre. Room 2 in black, the others in grey
    T.works.forEach(w => { const p = P[w.a]; if (!p) return; const inR = !!byArtist(w.a), mine = L.filter(l => l.a === w.a || l.b === w.a), d = mine.length;
      const on = focus === w.a || mine.some(l => l.a === focus || l.b === focus || l.id === fl), dim = (focus || fl) && !on;
      const R = inR ? 9 : 6.5, nuc = ast(p, d, R, inR ? 1.8 : 1.3, w.a);
      dots += `<g class="anode${inR ? ' r2' : ' ot'}${d ? '' : ' alone'}${dim ? ' dim' : ''}${focus === w.a ? ' on' : ''}" style="${NC(w.a)}" ${inR ? `data-node="${esc(w.a)}"` : `data-onode="${esc(w.a)}"`} tabindex="0" role="button" aria-label="${esc(w.a)}">${nuc}<circle class="hub" cx="${f1(p[0])}" cy="${f1(p[1])}" r="14"/><title>${esc(w.a)} · ${esc(fullRoom(w.a))}</title></g>`;
      LB.push({ n: w.a, p, R, dim, pr: focus === w.a ? 3 : on && focus ? 2 : inR ? 1 : 0 }); });
    // names: all the same size; each tries above, below, right, left of its asterisk and is left out where it would cover another
    // (the chosen work and its connections first, then Room 2, then the rest). A name left out shows on hover, or when you pick the work
    const FS = 10, box = [], stars = Object.entries(P).map(([n, q]) => ({ n, q }));
    let vy0 = 0, vy1 = H2; if (ELB) { vy0 = ELB.y0 - 20; vy1 = ELB.y1 + 20; }
    if (ELB) { // every name in rows above (upper half of the hall) and below (lower half), joined to its asterisk by a thin leader
      const wd = n => n.length * FS * .66 + 14, rows = { t: [], b: [] }; LB.forEach(o => rows[o.p[1] < ELB.y ? 't' : 'b'].push(o));
      Object.entries(rows).forEach(([r, arr]) => { const right = []; arr.sort((u, v) => u.p[0] - v.p[0]).forEach(o => { const w = wd(o.n);
        let x = Math.min(Math.max(o.p[0], ELB.x0 - 30 + w / 2), ELB.x1 + 30 - w / 2), t = right.findIndex(R => R <= x - w / 2);
        if (t < 0) { if (right.length < 5) { t = right.length; right.push(-1e9); } else { t = right.indexOf(Math.min(...right)); x = right[t] + w / 2; } }
        right[t] = x + w / 2;
        const ty = r === 't' ? ELB.y0 - 30 - t * 15 : ELB.y1 + 38 + t * 15, edge = r === 't' ? ELB.y0 - 6 : ELB.y1 + 6, ly = r === 't' ? ty + 4 : ty - FS - 1;
        vy0 = Math.min(vy0, ty - FS - 8); vy1 = Math.max(vy1, ty + 8);
        labs += `<path class="lead${o.dim ? ' dim' : ''}" d="M${f1(o.p[0])},${f1(o.p[1] + (r === 't' ? -o.R - 2 : o.R + 2))} L${f1(o.p[0])},${f1(edge)} L${f1(x)},${f1(ly)}" fill="none"/>`
          + `<text class="al${o.dim ? ' dim' : ''}${o.pr >= 2 ? ' hl' : ''}" x="${f1(x)}" y="${f1(ty)}" text-anchor="middle">${esc(o.n)}</text>`; }); });
      LB.length = 0; }
    LB.sort((a, b) => b.pr - a.pr).forEach(o => { const w = o.n.length * FS * .64 + 4, h = FS + 2, [x, y] = o.p;
      const cand = [[x, y - o.R - 4, 'middle'], [x, y + o.R + FS + 2, 'middle'], [x + o.R + 4, y + FS * .35, 'start'], [x - o.R - 4, y + FS * .35, 'end']];
      const rect = ([cx, cy, an]) => { const x0 = an === 'middle' ? cx - w / 2 : an === 'start' ? cx : cx - w; return [x0, cy - FS, x0 + w, cy - FS + h]; };
      const free = r => box.every(b => r[2] < b[0] || r[0] > b[2] || r[3] < b[1] || r[1] > b[3]) && stars.every(s => s.n === o.n || s.q[0] < r[0] - 5 || s.q[0] > r[2] + 5 || s.q[1] < r[1] - 5 || s.q[1] > r[3] + 5);
      let c; if (FROZEN() && o.n in LABC) c = LABC[o.n] < 0 ? null : cand[LABC[o.n]]; else { c = cand.find(c => free(rect(c))); if (!c && o.pr >= 2) c = cand[0]; if (!FROZEN() || !(o.n in LABC)) LABC[o.n] = c ? cand.indexOf(c) : -1; }
      if (!c) return; box.push(rect(c));
      labs += `<text class="al${o.dim ? ' dim' : ''}${o.pr >= 2 ? ' hl' : ''}" x="${f1(c[0])}" y="${f1(c[1])}" text-anchor="${c[2]}">${esc(o.n)}</text>`; });
    const vx0 = ELB ? ELB.x0 - 40 : 0, vw2 = ELB ? ELB.x1 - ELB.x0 + 80 : W2;
    if (ELB) bg = `<defs><clipPath id="hallclip"><rect x="${f1(vx0)}" y="${f1(ELB.y0 - 20)}" width="${f1(vw2)}" height="${f1(ELB.y1 - ELB.y0 + 44)}"/></clipPath></defs><g clip-path="url(#hallclip)">${bg}</g>`;
    return `<svg class="mapsvg allx${cls}" viewBox="${f1(vx0)} ${f1(vy0)} ${f1(vw2)} ${f1(vy1 - vy0)}" role="img" aria-label="${X('Map of the exhibition', 'Mappa della mostra')}">${bg}${lines}${dots}${labs}${coreLabs}</svg>`;
  }
  /* ---------- 3D: the constellation in depth, turning around the vertical (Y) axis ----------
     depth is not decoration: in a room it is the curatorial core of each work (one plane per core),
     on the whole exhibition each core is a ring of works and the rings stand around a circle */
  /* 3D = the flat constellation, explorable in space: every work keeps the x, y of the 2D map and only gains a depth (its core).
     x and y are divided by the perspective of that depth, so the 3D view, before turning it, is exactly the flat map */
  function nodes3d() {
    const N = {}, D = D3, [vw, vh] = W['3d'], put = (n, x, y, z) => { const k = (D - z) / D; N[n] = [x * k, y * Math.pow(k, .35), z]; }; // the height feels the distance less: the map turns without growing up and down
    if (scope === 'room') { const P0 = layout(), [cw, ch] = W.constellation, cs = [...new Set(works().map(coreOf).filter(Boolean))], n = cs.length;
      works().forEach(w => { const p = P0[w.artist]; if (!p) return; const i = cs.indexOf(coreOf(w)); put(w.artist, (p[0] - cw / 2) * vw / cw, (p[1] - ch / 2) * vh / ch, n > 1 ? (i / (n - 1) - .5) * vw * .55 : 0); }); }
    else { const T = window.AST_TREE || { works: [], cores: [] }, names = T.works.map(w => w.a).filter(inScope), G = allConst(T, names), zc = i => G.n > 1 ? (i / (G.n - 1) - .5) * 1400 * .8 : 0;
      // deeper: the cores spread further apart, and each work steps a little in front or behind its core, so turning it reads as a volume and not a sheet
      Object.entries(G.P).forEach(([nm, p]) => put(nm, p[0] - 700, p[1] - 450, zc(G.CI[nm]) + (rnd('z' + nm) - .5) * 340));
      G.CL.forEach((c, j) => put('\u0000core' + j, c.x - 700, c.y - 450, zc(c.i))); N.__cl = G.CL; }
    return N;
  }
  function svg3d() {
    const [vw, vh] = scope === 'room' ? W['3d'] : [1400, 900], cx = vw / 2, cy = vh / 2, D = D3, c = Math.cos(ROT3), s = Math.sin(ROT3), cX = Math.cos(ROTX), sX = Math.sin(ROTX), N = nodes3d();
    const CL = N.__cl || []; delete N.__cl; const CP = {}; Object.keys(N).filter(n => n.startsWith('\u0000core')).forEach(n => { CP[n] = N[n]; delete N[n]; });
    const turnedY = Math.min(1, Math.abs(Math.sin(ROT3)) * 2.2), depth = Z => { const zs = Object.values(Z), z0 = Math.min(...zs), z1 = Math.max(...zs), o = {}; Object.entries(Z).forEach(([n, z]) => { o[n] = z1 > z0 ? 1 - turnedY * .45 * (1 - (z - z0) / (z1 - z0)) : 1; }); return o; };
    if (scope === 'room') { const P3 = {}, Z = {}; Object.entries(N).forEach(([n, [x, y, z]]) => { const x2 = x * c + z * s, z2 = -x * s + z * c, y3 = y * cX - z2 * sX, z3 = y * sX + z2 * cX, k = D / (D - z3); P3[n] = [cx + x2 * k, cy + y3 * Math.pow(k, .35)]; Z[n] = z3; });
      const v0 = view; view = 'constellation'; P3OVR = P3; DZ = depth(Z); let out; try { out = svg(); } finally { view = v0; P3OVR = null; DZ = null; }
      return out.replace('class="mapsvg constellation', 'class="mapsvg constellation v3d'); }
    if (scope !== 'room') { // the same drawing as the flat map, with the turned positions (nothing else changes: names, stars, lines)
      const pr = ([x, y, z]) => { const x2 = x * c + z * s, z2 = -x * s + z * c, y3 = y * cX - z2 * sX, z3 = y * sX + z2 * cX, k = D / (D - z3); return [cx + x2 * k, cy + y3 * Math.pow(k, .35), z3]; };
      const P3 = {}, Z = {}; Object.entries(N).forEach(([n, v]) => { const q = pr(v); P3[n] = [q[0], q[1]]; Z[n] = q[2]; });
      const labs = CL.map((cl, j) => { const v = CP['\u0000core' + j]; if (!v) return ''; const q = pr(v); return `<text class="acore" x="${f1(q[0])}" y="${f1(q[1])}" text-anchor="${cl.an}">${esc(cl.t)}</text>`; }).join('');
      DZ = depth(Z); try { return allDraw(window.AST_TREE || { works: [], cores: [] }, P3, vw, vh, '', labs, ' v3d'); } finally { DZ = null; } }
    const L = (scope === 'room' ? links().filter(visible) : [...links().filter(visible), ...allX().filter(visibleAll)]).filter(l => N[l.a] && N[l.b]);
    const Q = {}; Object.entries(N).forEach(([n, [x, y, z]]) => { const x2 = x * c + z * s, z2 = -x * s + z * c, y3 = y * cX - z2 * sX, z3 = y * sX + z2 * cX, k = D / (D - z3); Q[n] = { x: cx + x2 * k, y: cy + y3 * k, z: z3, k }; });
    const zs = Object.values(Q).map(q => q.z), zSorted = [...zs].sort((a, b) => b - a), zFront = zSorted[Math.max(0, Math.ceil(zSorted.length * .35) - 1)], z0 = Math.min(...zs), z1 = Math.max(...zs), turned = Math.min(1, (Math.abs(Math.sin(ROT3)) + Math.abs(Math.sin(ROTX))) * 2.2), fade = z => z1 > z0 ? 1 - turned * .7 * (1 - (z - z0) / (z1 - z0)) : 1;
    const focus = sel && (sel.kind === 'node' || sel.kind === 'onode') ? sel.id : null, fl = sel && sel.kind === 'link' ? sel.id : null;
    const lit = l => (!focus && !fl) || (focus && (l.a === focus || l.b === focus)) || fl === l.id;
    const big = scope === 'room', items = [];
    // the lines, each at the depth of its middle, so the near ones pass over the far ones
    L.forEach(l => { const p = Q[l.a], q = Q[l.b], kk = (p.k + q.k) / 2 * (big ? 1 : .62), op = fade((p.z + q.z) / 2);
      items.push([(p.z + q.z) / 2, `<g class="lk ${l.status}${focus && (l.a === focus || l.b === focus) ? ' mine' : ''}${lit(l) ? '' : ' dim'}${fl === l.id ? ' on' : ''}" opacity="${op.toFixed(2)}">${line([p.x, p.y], [q.x, q.y], l, kk, true, '', [null, null])}<path class="hit" data-link="${l.id}" d="M${f1(p.x)},${f1(p.y)} L${f1(q.x)},${f1(q.y)}" stroke-width="14"><title>${esc(l.a)} — ${esc(l.b)} · ${esc(lc(l, 'content'))}</title></path></g>`]); });
    // the works: an asterisk with one arm towards each connection, smaller and paler when far
    Object.entries(Q).forEach(([n, q]) => { const mine = L.filter(l => l.a === n || l.b === n), on = focus === n, dim = (focus || fl) && !on && !mine.some(lit), k = q.k * (big ? 1 : .7), op = fade(q.z);
      // the same nucleus as the other views: one ray for each connection (towards the other rooms too)
      const xo = scope === 'room' ? ext().filter(visibleExt).filter(l => l.a === n || l.b === n).length : 0, arms = ast([q.x, q.y], mine.length + xo, 15 * k, 1.8 * k, n);
      const w = byArtist(n), lab = true; // every name is always shown, as in the other views
      items.push([q.z + .01, `<g class="node${on ? ' on' : ''}${dim ? ' dim' : ''}${focus && !on && mine.some(l => l.a === focus || l.b === focus) ? ' nb' : ''}" style="--k:${f1(k)}" opacity="${op.toFixed(2)}" data-${w ? 'node' : 'onode'}="${esc(n)}" tabindex="0" role="button" aria-label="${esc(n)}"><g class="xa">${arms}</g><circle class="hub" cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(18 * k)}"/><text class="nl${lab ? '' : ' far'}" x="${f1(q.x)}" y="${f1(q.y - 22 * k)}" text-anchor="middle" style="font-size:${big ? 16 : 10}px">${esc(n)}</text>${w && w.pos && big && NUM ? `<text class="nn${lab ? '' : ' far'}" x="${f1(q.x)}" y="${f1(q.y - 22 * k - 16 * Math.min(1.25, q.k))}" text-anchor="middle" style="font-size:${f1(13 * Math.min(1.25, q.k))}px">${w.pos}</text>` : ''}<title>${esc(n)}</title></g>`]); });
    // lines first, then the works on top (so a work is always clickable), each group from far to near
    CL.forEach((cl, j) => { const v = CP['\u0000core' + j]; if (!v) return; const [x, y, z] = v, x2 = x * c + z * s, z2 = -x * s + z * c, y3 = y * cX - z2 * sX, z3 = y * sX + z2 * cX, k = D / (D - z3);
      items.push([-1e6, `<text class="acore" x="${f1(cx + x2 * k)}" y="${f1(cy + y3 * k)}" text-anchor="${cl.an}" opacity="${fade(z3).toFixed(2)}">${esc(cl.t)}</text>`]); });
    items.sort((a, b) => (a[1].startsWith('<g class="node') - b[1].startsWith('<g class="node')) || a[0] - b[0]);
    return `<svg class="mapsvg v3d${scope === 'room' ? '' : ' allx'}" viewBox="${scope === 'room' ? `${-40} ${-50} ${vw + 80} ${vh + 90}` : `0 0 ${vw} ${vh}`}" role="img" aria-label="${X('The constellation in 3D: drag sideways to turn it', 'La costellazione in 3D: trascina di lato per ruotarla')}">${items.map(i => i[1]).join('')}</svg>`;
  }
  // turning: the frame is fitted again on the turned drawing, so it is never cut
  function svg3dFlat() { const r = ROT3; ROT3 = 0; try { return svg3d().length; } finally { ROT3 = r; } }
  // turning keeps the frame (it was made for every angle): the map only turns, it does not grow or shrink
  const markSel = (svgEl, n) => { if (!svgEl || !n) return; svgEl.classList.add('hsel'); const near = new Set([n]);
    svgEl.querySelectorAll('.lk,.hk').forEach(g => { const h = g.querySelector('[data-link]'), l = h && anyLink(h.dataset.link); if (l && (l.a === n || l.b === n)) { g.classList.add('hs'); near.add(l.a); near.add(l.b); } });
    svgEl.querySelectorAll('[data-node],[data-onode]').forEach(x => { if (near.has(x.dataset.node || x.dataset.onode)) x.classList.add('hs'); }); };
  const selMark = root => { const sv = root && root.querySelector('.mcanvas .mapsvg'); if (sv && sel && (sel.kind === 'node' || sel.kind === 'onode')) markSel(sv, sel.id); };
  function redraw3d(root) { const s = root.querySelector('.mcanvas .mapsvg'); if (!s) return; const vb = s.getAttribute('viewBox'), b0 = s.dataset.vb0; s.outerHTML = svg3d(); const n = root.querySelector('.mcanvas .mapsvg'); if (b0) { n.dataset.vb0 = b0; n.setAttribute('viewBox', vb); } selMark(root); }
  function svg() {
    if (view === '3d') return svg3d();
    if (scope !== 'room') return svgAll();
    const RV = rvOn() ? rvCur() : null, P0 = positions(), k = K(), E = RV ? ext().filter(l => l.status !== 'rejected' && (l.a === RV || l.b === RV)) : ext().filter(visibleExt), L = RV ? links().filter(l => l.status !== 'rejected' && (l.a === RV || l.b === RV)) : links().filter(visible);
    let [vw, vh] = W[view], P = P0, O = {}, ox = 0, oy = 0;
    // while reviewing, the other rooms' works sit around the room with their names, like in “with the other rooms”
    const OUT2 = RV ? E.length > 0 : outM === 2;
    if (OUT2 && E.length) ({ P, O, vw, vh, ox, oy } = withOutside(P0, E, vw, vh));
    const focus = RV && !(sel && sel.kind === 'link') ? RV : sel && sel.kind === 'node' ? sel.id : null, fl = sel && sel.kind === 'link' ? sel.id : null;
    const lit = l => (!focus && !fl) || (focus && (l.a === focus || l.b === focus)) || fl === l.id;
    // the room's plan speaks the language of the whole hall: numbered stars on the plan, the connections as arcs over and under it, the names in an index below
    if (view === 'plan' && !ROUTE && !OUT2) { const p = Object.values(A.D.plans).find(q => q.spots), bgi = `<image href="${p.line || p.src}" x="0" y="0" width="${p.w}" height="${p.h}"/>`;
      ELB = { x0: 0, x1: p.w, y0: 0, y1: p.h, y: p.axis || p.h / 2 }; LBL = null; const Pr = {}; Object.entries(P0).forEach(([n, q]) => { Pr[n] = q; });
      return svgHall(window.AST_TREE || { works: [], cores: [] }, Pr, L.filter(l => Pr[l.a] && Pr[l.b]), bgi, focus, fl, { allL: RV ? null : links().filter(l => l.status !== 'rejected' && Pr[l.a] && Pr[l.b]), sc: 2.2, ss: 4.2, si: 2.8, ls: 3.6, x0: 0, w: p.w, cols: 4, head: `${X('Room', 'Sala')} 2`, room: 1, route: ROVER, rw: 1.2, noIdx: !!ROVER || location.pathname.includes('visita') || !!window.AST_PHONE, straight: false }); }
    let g = ''; THS = { stars: Object.values(P).flatMap(([x, y]) => [[x, y], [x, y - 26 * K0()], [x - 34 * K0(), y - 26 * K0()], [x + 34 * K0(), y - 26 * K0()], [x, y + 30 * K0()], [x - 34 * K0(), y + 30 * K0()], [x + 34 * K0(), y + 30 * K0()]]), pts: [] };
    // the room as a line drawing: walls and works traced in thin ink on the paper, no grey fill
    ELB = null; LBL = null;
    if (view === 'plan' && !ROUTE) { const p = Object.values(A.D.plans).find(q => q.spots); ELB = { x0: ox, x1: ox + p.w, y0: oy, y1: oy + p.h, y: oy + (p.axis || p.h / 2), route: false, curve: true }; // Room 2: curved lines from work to work, like the arcs of the whole hall; the names outside
      // names out of the plan: in a row above it (works in the upper half) and below it (lower half), joined to their star by a thin leader
      const k0 = K(), rows = { t: [], b: [] }; Object.entries(P).forEach(([n, q]) => { if (O[n]) return; rows[q[1] < ELB.y ? 't' : 'b'].push({ n, x: q[0], y: q[1] }); });
      const fsL = 12 * k0, wd = n => (n.length + 3) * fsL * .68 + 18 * k0; // the number goes before the name
      LBL = {}; Object.entries(rows).forEach(([r, arr]) => { arr.sort((u, v) => u.x - v.x); let right = -1e9; arr.forEach(o => { const x = Math.max(o.x, right + wd(o.n) / 2); right = x + wd(o.n) / 2; LBL[o.n] = { x, y: r === 't' ? ELB.y0 - 34 * k0 : ELB.y1 + 44 * k0, r }; }); }); }
    if (view === 'plan') { const p = Object.values(A.D.plans).find(q => q.spots); g += p.line ? `<image class="pl-line" href="${p.line}" x="${ox}" y="${oy}" width="${p.w}" height="${p.h}" opacity=".55"/>` : `<image href="${p.src}" x="${ox}" y="${oy}" width="${p.w}" height="${p.h}" opacity=".14"/>`; }
    // the lines between two stars: an arm of each, continuing until it reaches the other
    let lines = '';
    // the chosen work's lines go first, so their themes get the free places
    // first where every line goes, so a theme does not sit across another line
    // the theme names appear only when a work (or a connection) is picked
    THS.only = l => !!(focus || fl) && (l.id === fl || l.a === focus || l.b === focus);
    // lanes: connections that do not overlap along the hall share a lane, the others get the next one, from the axis outwards;
    // where a work has several connections, each leaves it a little apart, ordered by where it goes, so the lines never run on top of each other
    if (ELB && ELB.route) { const LL = L.filter(l => P[l.a] && P[l.b]).map(l => ({ l, x0: Math.min(P[l.a][0], P[l.b][0]), x1: Math.max(P[l.a][0], P[l.b][0]) })).sort((u, v) => (u.x0 - v.x0) || (v.x1 - u.x1));
      const ends = [], gap = 30 * k; LL.forEach(o => { let i = ends.findIndex(e => e < o.x0 - gap); if (i < 0) { i = ends.length; ends.push(0); } ends[i] = o.x1; o.i = i; });
      const st = Math.min(11 * k, 120 * k / Math.max(1, ends.length)), ly = i => ELB.y + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * st;
      const off = {}; Object.keys(P).forEach(n => { const mine = LL.filter(o => o.l.a === n || o.l.b === n).map(o => ({ id: o.l.id, ox: P[o.l.a === n ? o.l.b : o.l.a][0] })).sort((u, v) => u.ox - v.ox);
        mine.forEach((m, i) => { (off[m.id] = off[m.id] || {})[n] = (i - (mine.length - 1) / 2) * 4 * k; }); });
      ELB.lanes = {}; LL.forEach(o => { ELB.lanes[o.l.id] = { y: ly(o.i), dp: (off[o.l.id] || {})[o.l.a] || 0, dq: (off[o.l.id] || {})[o.l.b] || 0 }; }); }
    THS.segs = []; THS.dry = true; L.forEach(l => { if (P[l.a] && P[l.b]) line(P[l.a], P[l.b], l, k); }); THS.dry = false;
    // a work that steps back takes its lines with it: a line is never darker than the stars it joins
    const nOff = n => { const w = byArtist(n); if (!w) return false; const mine = L.filter(l => l.a === n || l.b === n), away = OUT2 ? [] : E.filter(l => l.a === n || l.b === n);
      const inCore = !F.core || (w.cores || []).includes(F.core) || mine.some(l => [l.a, l.b].some(m => (byArtist(m) && (byArtist(m).cores || []).includes(F.core))));
      return !inCore || (focus && focus !== n && !mine.some(l => l.a === focus || l.b === focus)) || (fl && !mine.some(l => l.id === fl) && !away.some(l => l.id === fl)); };
    const litL = l => lit(l) && !nOff(l.a) && !nOff(l.b);
    [...L].sort((x, y) => (litL(y) ? 1 : 0) - (litL(x) ? 1 : 0)).forEach(l => { const p = P[l.a], q = P[l.b]; if (!p || !q) return;
      const tip = `<title>${esc(l.a)} — ${esc(l.b)} · ${esc(lc(l, 'content'))}</title>`;
      lines += `<g class="lk ${l.status}${focus && (l.a === focus || l.b === focus) ? ' mine' : ''}${litL(l) ? '' : ' dim'}${fl === l.id ? ' on' : ''}"${LC(l)}>${line(p, q, l, k)}<path class="hit" data-link="${l.id}" d="${ELB && ELB.curve ? curveD(curvePts(p, q, l)) : ELB && ELB.lanes && ELB.lanes[l.id] ? (N => `M${f1(p[0] + N.dp)},${f1(p[1])} L${f1(p[0] + N.dp)},${f1(N.y)} L${f1(q[0] + N.dq)},${f1(N.y)} L${f1(q[0] + N.dq)},${f1(q[1])}`)(ELB.lanes[l.id]) : `M${f1(p[0])},${f1(p[1])} L${f1(q[0])},${f1(q[1])}`}" fill="none" stroke-width="${10 * k}">${tip}</path></g>`; });
    // the stars
    let stars = '';
    works().forEach(w => { const p = P[w.artist]; if (!p) return;
      const mine = L.filter(l => l.a === w.artist || l.b === w.artist);
      const used = mine.map(l => { const o = P[l.a === w.artist ? l.b : l.a]; return o ? Math.atan2(o[1] - p[1], o[0] - p[0]) : null; }).filter(a => a != null);
      const away = OUT2 ? [] : E.filter(l => l.a === w.artist || l.b === w.artist);
      // short arms towards the rest of the exhibition, put in the widest gaps between the lines
      const arms = []; away.forEach((l, i) => { let best = 0, gap = -1;
        for (let s = 0; s < 36; s++) { const a = s / 36 * Math.PI * 2 + rnd(w.artist + i) * .17, d = Math.min(9, ...[...used, ...arms.map(o => o.a)].map(u => Math.abs(Math.atan2(Math.sin(a - u), Math.cos(a - u)))));
          if (d > gap) { gap = d; best = a; } }
        arms.push({ a: best, l, len: (isKey(l) ? 58 : 38) * k }); });
      const on = focus === w.artist || (adding && adding.first === w.artist);
      // a core chosen in the filter: its works stay lit, with the works they speak with; the others step back
      const inCore = !F.core || (w.cores || []).includes(F.core) || mine.some(l => [l.a, l.b].some(n => (byArtist(n) && (byArtist(n).cores || []).includes(F.core))));
      const off = !inCore || (focus && !on && !mine.some(l => l.a === focus || l.b === focus)) || (fl && !mine.some(l => l.id === fl) && !away.some(l => l.id === fl));
      // the nucleus: one ray for each connection, in the room and towards the other rooms
      const armsSvg = ast(p, mine.length + away.length, 19 * k, 2 * k, w.artist), bare = '';
      const yName = p[1] - 26 * k, tt = TITLES && TITLES[w.artist], LB = LBL && LBL[w.artist], lab = LB ? `<path class="lead" d="M${f1(p[0])},${f1(p[1] + (LB.r === 't' ? -22 : 22) * k)} L${f1(p[0])},${f1(LB.r === 't' ? ELB.y0 - 8 * k : ELB.y1 + 8 * k)} L${f1(LB.x)},${f1(LB.r === 't' ? LB.y + 8 * k : LB.y - 18 * k)}" stroke-width="${f1(.8 * k)}"/><text class="nl out" x="${f1(LB.x)}" y="${f1(LB.y)}" text-anchor="middle" style="font-size:${f1(12 * k)}px">${w.pos ? `<tspan class="nlno">${String(w.pos).padStart(2, '0')}</tspan> ` : ''}${esc(w.artist)}</text>` : `<text class="nl" x="${f1(p[0])}" y="${f1(yName)}" text-anchor="middle">${esc(w.artist)}</text>${tt ? `<text class="ntt" x="${f1(p[0])}" y="${f1(p[1] + 42 * k)}" text-anchor="middle" style="font-size:${f1(15 * k)}px">${esc(tt.length > 34 ? tt.slice(0, 32) + '…' : tt)}</text>` : ''}`;
      stars += `<g class="node${on ? ' on' : ''}${off ? ' dim' : ''}${focus && !on && mine.some(l => l.a === focus || l.b === focus) ? ' nb' : ''}" style="--k:${f1(k)};${NC(w.artist)}" data-node="${esc(w.artist)}" tabindex="0" role="button" aria-label="${w.pos || ''} ${esc(w.artist)}">
        <g class="xa"${mine.length + away.length ? '' : ' opacity=".4"'}>${armsSvg}</g><circle class="hub" cx="${f1(p[0])}" cy="${f1(p[1])}" r="${20 * k}"/>${on ? `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${16 * k}" fill="none" stroke="var(--ink)" stroke-width="${1.2 * k}"/>` : ''}
        ${NUM ? `<text class="nn" x="${f1(p[0])}" y="${f1(yName - 19 * k)}" text-anchor="middle" style="font-size:${16 * k}px">${w.pos || ''}</text>` : ''}${LB && w.pos ? `<text class="pnum" x="${f1(p[0] + 15 * k)}" y="${f1(p[1] + (LB.r === 't' ? 24 : -14) * k)}" style="font-size:${f1(11 * k)}px">${String(w.pos).padStart(2, '0')}</text>` : ''}${lab}<title>${esc(w.artist)}</title></g>`; });
    // level 3: a thin line to each work of another room, and the work as a small named point
    let outs = '';
    if (OUT2) {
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
    const RT = ROUTE && !RBARE ? routeSvg(P, k) : { line: '', marks: '' };
    return `<svg class="mapsvg ${view} out${outM}${ROUTE && !RBARE ? ' route' : ''}${RBARE && ROUTE ? ' bare' : ''}" viewBox="${-40 * k} ${-50 * k} ${vw + 80 * k} ${vh + 90 * k}" role="img" aria-label="${X('Map of the connections', 'Mappa delle connessioni')}">${g}${RT.line}${outs}${lines}${stars}${RT.marks}</svg>`;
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
  /* where a connection comes from, and what the curator did with it: proposed by Asterism and not looked at yet,
     confirmed as it was, changed by the curator, or drawn by the curator */
  const PROV = ['ai', 'ok', 'edited', 'added'];
  const provOf = l => l.from === 'added' || l.status === 'added' ? 'added' : l.edited ? 'edited' : l.status === 'confirmed' ? 'ok' : 'ai';
  const provName = p => ({ ai: X('Proposed by Asterism', 'Proposta da Asterism'), ok: X('Confirmed by you', 'Confermata da te'), edited: X('Changed by you', 'Modificata da te'), added: X('Added by you', 'Aggiunta da te') })[p];
  const provMark = p => `<i class="pv pv-${p}" aria-hidden="true"></i>`;
  const provTag = l => { const p = provOf(l); return `<span class="pv-t">${provMark(p)}${provName(p)}</span>`; };
  const provSum = Ls => { const c = {}; Ls.forEach(l => { const p = provOf(l); c[p] = (c[p] || 0) + 1; }); return c; };
  /* review, one work at a time: the curator never faces the whole network first.
     Each work shows only its own connections; the full map is what you get at the end */
  const rvOn = () => false;
  const rvWorks = () => works().slice().sort((a, b) => (a.pos || 99) - (b.pos || 99));
  const rvCur = () => { const W = rvWorks(); return (W.find(w => w.artist === A.S.revAt) || W[0] || {}).artist; };
  const rvLinks = n => [...links(), ...allX()].filter(l => l.a === n || l.b === n);
  /* the works of the space in view, grouped by room: the list on the right is how you move through the map */
  const sameRoom = (a, b) => fullRoom(a) === fullRoom(b);
  // room names come in Italian from the plans: in English they are said in English
  const roomEn = s => A.ITL ? s : String(s || '').replace(/Padiglione Centrale/g, 'Central Pavilion').replace(/Spazi esterni/g, 'Outdoor spaces').replace(/Sale d’Armi/g, 'Sale d’Armi').replace(/\bSala\b/g, 'Room').replace(/\bSpazio\b/g, 'Space');
  function listNames() { const T = window.AST_TREE || { works: [] };
    if (scope === 'room') return rvWorks().map(w => w.artist);
    const ns = [...new Set([...T.works.map(w => w.a), ...works().map(w => w.artist)])].filter(inScope);
    const vo = n => ['giardini', 'corderie', 'artiglierie'].indexOf(venueOf(n));
    return ns.sort((a, b) => vo(a) - vo(b) || roomNo(a) - roomNo(b) || fullRoom(a).localeCompare(fullRoom(b)) || ((byArtist(a) || {}).pos || 0) - ((byArtist(b) || {}).pos || 0) || a.localeCompare(b)); }
  const todoOf = n => rvLinks(n).filter(l => l.status !== 'rejected').length;
  let PANEL = false;  // the side panel (works list) opens with its button, or when you pick something
  let OPEN = null, LASTW = null, Q = '';  // which room groups are open; the work you came from; the search
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const allNames = () => { const T = window.AST_TREE || { works: [] }; return [...new Set([...works().map(w => w.artist), ...T.works.map(w => w.a)])]; };
  // filter a list in place, without redrawing: the field keeps the focus while you type
  function filterList(box, q) { if (!box) return; const k = norm(q).trim();
    box.querySelectorAll('[data-q]').forEach(li => { li.hidden = !!k && !li.dataset.q.includes(k); });
    box.querySelectorAll('.wk-g').forEach(g => { const ul = g.querySelector('.wk-list'), any = [...g.querySelectorAll('[data-q]')].some(li => !li.hidden);
      g.hidden = !!k && !any; if (ul) ul.hidden = k ? false : !g.classList.contains('open'); });
    const none = box.querySelector('.wk-none'); if (none) none.hidden = !k || [...box.querySelectorAll('[data-q]')].some(li => !li.hidden); }
  // a new connection between any two works: in Room 2 it joins the room's map, otherwise the exhibition's
  function connect(a, b) {
    if (!a || !b || a === b) return;
    const both = byArtist(a) && byArtist(b), pool = both ? links() : allXAll();
    const ex = pool.find(l => key(l.a, l.b) === key(a, b));
    if (ex) { if (ex.status === 'rejected') ex.status = 'suggested'; sel = { kind: 'link', id: ex.id }; adding = null; save(); draw(); return; }
    const l = { id: (both ? 'u' : 's') + Date.now(), a, b, cat: 'theme', type: 'affinity', rel: 2, status: 'added', from: 'added', content: '', content_it: '', note: '', ev: [], ev_it: [] };
    pool.push(l); adding = null; sel = { kind: 'link', id: l.id }; LAY = null; save(); draw(); const i = document.getElementById('pn-content'); if (i) i.focus();
  }
  // the legend, always visible under the map: what the pattern says, what the sign says
  function viewSeg() {
    const o = [['constellation', X('Constellation', 'Costellazione')], ['plan', X('Plan', 'Pianta')], ['3d', '3D']];
    return `<div class="segs mviewseg" role="radiogroup" aria-label="${X('View', 'Vista')}">${o.map(([v, l]) => `<button type="button" role="radio" aria-checked="${view === v}" class="${view === v ? 'on' : ''}" data-view="${v}"><span>${l}</span></button>`).join('')}</div>`;
  }
  function fCount(k, v) { if (k === 'type') return [...links().filter(visible), ...(scope === 'room' ? ext().filter(visibleExt) : allX().filter(visibleAll))].filter(l => l.type === v).length; const s = F[k]; F[k] = v; const n = links().filter(visible).length + (scope === 'room' ? ext().filter(visibleExt) : allX().filter(visibleAll)).length; F[k] = s; return n; }
  function viewBox() {
    const grp = (k, all, head, sample, label) => { const on = !F[k] ? all.slice() : F[k] === '-' ? [] : F[k].split(',');
      return `<p class="ml-h">${head}</p>${all.map(v => { const a = on.includes(v); return `<button type="button" class="mcat-t${a ? ' on' : ''}" data-mtog="${k}" data-v="${v}" aria-pressed="${a}"><span class="mcat-ck" aria-hidden="true"></span>${sample(v)}<span class="mcat-l">${esc(label(v))}</span><span class="mcat-n">${fCount(k, v)}</span></button>`; }).join('')}`; };
    const onlyTheme = F.cat === 'tema';
    return `<div class="mviewbox mcats">${grp('cat', CATS, X('What they share', 'Che cosa le unisce'), c => lineSample('', 2, 30, c), c => t('cat', c))}
      ${onlyTheme ? `<p class="mcat-inv">${X('You are seeing only the connections by theme. Tick the other categories to see more.', 'Stai vedendo solo le connessioni per tema. Spunta le altre categorie per vederne di più.')}</p>` : ''}
      <div class="mcat-gap"></div>${grp('type', TYPES, X('Relation', 'Rapporto'), y => lineSample(y, 2, 30), y => t('typeShort', y))}
      <p class="mcat-inv">${X('You can change this choice in 06 Style too.', 'Puoi cambiare questa scelta anche in 06 Stile.')}</p></div>`;
  }
  function legendBar() {
    const it = (sv, l) => `<span class="ml-i">${sv}<span>${esc(l)}</span></span>`;
    return `<div class="mleg" aria-label="${X('Legend', 'Legenda')}">
      <div class="ml-r"><p class="ml-h">${X('Work', 'Opera')}</p>${it(`<svg class="smp" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => { const a = -Math.PI / 2 + i * Math.PI / 3; return `<path class="ln" stroke-width="1.2" d="M8,8 L${f1(8 + Math.cos(a) * 7)},${f1(8 + Math.sin(a) * 7)}"/>`; }).join('')}</svg>`, X('A work, one ray per connection', 'Un’opera, un raggio per connessione'))}</div>
      <div class="ml-r"><p class="ml-h">${X('Relation', 'Rapporto')}</p>${TYPES.map(y => it(lineSample(y, 2, 30), t('typeShort', y))).join('')}${scope === 'room' && outM === 1 ? it(`<svg class="smp" viewBox="0 0 30 16" width="30" height="16" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => { const a = -Math.PI / 2 + i * Math.PI / 3; return `<path class="ln" stroke-width="1.2" d="M6,8 L${f1(6 + Math.cos(a) * 5)},${f1(8 + Math.sin(a) * 5)}"/>`; }).join('')}<path class="ln" stroke-width="1.3" d="M6,8 L26,8"/></svg>`, X('to a work in another room', 'verso un’opera di un’altra sala')) : ''}</div></div>`;
  }
  function worksPanel() {
    const ns = listNames(), groups = []; ns.forEach(n => { const r = fullRoom(n) || X('Other', 'Altro'); let g = groups.find(x => x.r === r); if (!g) groups.push(g = { r, ns: [] }); g.ns.push(n); });
    if (!OPEN) OPEN = new Set([fullRoom((works()[0] || {}).artist || '')]);
    const one = groups.length === 1, inL = new Set(ns), todo = [...links(), ...allX()].filter(l => l.status !== 'rejected' && (inL.has(l.a) || inL.has(l.b))).length;
    const KM = A.kwMap ? A.kwMap() : {};
    const item = n => { const w = byArtist(n), d = todoOf(n), kw = w && A.kw ? A.kw(w, KM) : [];
      return `<li data-q="${esc(norm(n + ' ' + (w ? A.Lw(w, 'work') : '') + ' ' + kw.join(' ') + ' ' + fullRoom(n)))}"><button class="wk" data-wk="${esc(n)}"><span class="wk-a">${esc(n)}</span>${w ? `<span class="wk-t">${esc(A.Lw(w, 'work'))}</span>` : ''}${kw.length ? `<span class="wk-kw">${kw.slice(0, 3).map(k => `<i>${esc(k)}</i>`).join('')}${kw.length > 3 ? `<i class="more">+${kw.length - 3}</i>` : ''}</span>` : ''}<span class="wk-s">${(() => { const c = provSum(rvLinks(n).filter(l => l.status !== 'rejected')); return PROV.filter(p => c[p]).map(p => `<span class="pv-n" title="${provName(p)}">${provMark(p)}${c[p]}</span>`).join('') || d; })()}</span></button></li>`; };
    return `<div class="pn-sec wk-head"><button class="madd wk-new" data-add>${A.PLUS}<span>${X('New connection', 'Nuova connessione')}</span></button><p class="lab">${X('Works', 'Opere')} · ${ns.length}</p><input class="wk-q" type="search" value="${esc(Q)}" placeholder="${X('Search an artist or a work', 'Cerca un artista o un’opera')}" aria-label="${X('Search the works', 'Cerca tra le opere')}"><p class="t-body h">${todo} ${todo === 1 ? X('connection', 'connessione') : X('connections', 'connessioni')}</p>
      ${(() => { const c = provSum([...links(), ...allX()].filter(l => l.status !== 'rejected' && (inL.has(l.a) || inL.has(l.b)))); return `<ul class="pv-sum">${PROV.map(p => `<li>${provMark(p)}<span>${provName(p)}</span><b>${c[p] || 0}</b></li>`).join('')}</ul>`; })()}</div>
      ${groups.map(g => { const open = one || OPEN.has(g.r), d = g.ns.reduce((s, n) => s + todoOf(n), 0), short = roomEn(g.r.split(' · ').slice(-2).join(' · '));
        return `<div class="wk-g${open ? ' open' : ''}">${one ? '' : `<button class="wk-gh" data-wkg="${esc(g.r)}" aria-expanded="${open}"><span>${esc(short)}</span><span class="wk-gc">${g.ns.length} ${g.ns.length === 1 ? X('work', 'opera') : X('works', 'opere')} · ${d} ${d === 1 ? X('connection', 'connessione') : X('connections', 'connessioni')}</span></button>`}
          <ul class="wk-list"${open ? '' : ' hidden'}>${g.ns.map(item).join('')}</ul></div>`; }).join('')}<p class="t-body h wk-none" hidden>${X('No work with this name.', 'Nessuna opera con questo nome.')}</p>
`;
  }
  const rvDone = n => !rvLinks(n).some(l => l.status === 'suggested');
  function reviewPanel(name) {
    LASTW = name;
    const W = listNames().map(n => byArtist(n) || { artist: n, ext: true }), i = W.findIndex(w => w.artist === name), w = W[i] || { artist: name, ext: true };
    const Ls = rvLinks(name).filter(l => l.status !== 'rejected');
    const last = i < 0 || i === W.length - 1;
    // each connection: who, what they share, how; you can edit it or delete it
    const item = l => { const o = other(l, name), away = !sameRoom(o, name);
      return `<li class="rv-it"><div class="rv-h">${lineSample(l.type, l.rel, 40, l.type === 'proximity' ? '' : c4(l))}<b>${esc(o)}${away && roomOf(o) ? `<span class="rv-room">${esc(roomEn(roomOf(o)))}</span>` : ''}</b></div>
        <p class="t-body rv-c">${esc(lc(l, 'content'))}</p><p class="t-body h rv-k">${l.type === 'proximity' ? '' : t('cat', c4(l)) + ', '}${typeWord(l, name)}${(() => { const W = n => ((A.S.wo.works.find(w => w.artist === n) || {}).cores || []), cr = l.core || W(l.a).find(c => W(l.b).includes(c)); return cr && A.coreName(cr) !== lc(l, 'content') ? `<span class="rv-core">${X('Core', 'Nucleo')} · ${esc(A.coreName(cr))}</span>` : ''; })()}</p>
        <p class="rv-pv">${provTag(l)}</p>
        <div class="rv-act">${provOf(l) === 'ai' ? `<button class="btn ghost" data-rv="${l.id}|confirmed">${X('Confirm', 'Conferma')}</button>` : ''}<button class="btn ghost" data-pick="${l.id}">${X('Edit', 'Modifica')}</button><button class="link rv-del" data-rv="${l.id}|rejected">${X('Delete', 'Elimina')}</button></div></li>`; };
    const next = last ? `<button class="btn" data-wk-back>${X('All the works', 'Tutte le opere')}</button>` : `<button class="btn" data-wk="${esc(W[i + 1].artist)}">${X('Next work', 'Opera successiva')} →</button>`;
    const tw = treeWork(name);
    return `<button class="link pn-back" data-wk-back>← ${X('All the works', 'Tutte le opere')}</button>
      <div class="pn-sec pn-work">${w.img ? `<img src="${w.img}" alt="">` : ''}<div><p class="lab">${esc(roomEn(fullRoom(name).split(' · ').slice(-2).join(' · ')))}</p><h3>${esc(name)}</h3>${w.ext ? (tw && tw.d ? `<p class="t-body h">${esc(tw.d)}</p>` : '') : `<p class="t-body">${esc(A.Lw(w, 'work'))}</p>${A.kw && A.kw(w).length ? `<p class="pn-kw">${A.kw(w).map(k => `<span>${esc(k)}</span>`).join('')}</p>` : ''}`}</div></div>
      <div class="pn-sec rv-sec"><p class="lab">${Ls.length ? `${Ls.length} ${Ls.length === 1 ? X('connection', 'connessione') : X('connections', 'connessioni')}` : X('No connection yet', 'Ancora nessuna connessione')}</p>
        ${(() => { const In = Ls.filter(l => sameRoom(other(l, name), name)), Out = Ls.filter(l => !sameRoom(other(l, name), name));
          return `${In.length ? `<p class="rv-g">${X('In the same room', 'Nella stessa sala')} · ${In.length}</p><ul class="rv-list">${In.map(item).join('')}</ul>` : ''}${Out.length ? `<p class="rv-g">${X('With the other rooms', 'Con le altre sale')} · ${Out.length}</p><ul class="rv-list">${Out.map(item).join('')}</ul>` : ''}`; })()}
        ${byArtist(name) ? `<div class="rv-more"><button class="madd" data-add-from="${esc(name)}">${A.PLUS}<span>${X('Add a connection', 'Aggiungi una connessione')}</span></button></div>` : ''}</div>
      <div class="rv-nav">${i > 0 ? `<button class="btn ghost" data-wk="${esc(W[i - 1].artist)}">← ${X('Previous', 'Precedente')}</button>` : '<span></span>'}${next}</div>`;
  }
  const typeWord = (l, from) => l.type === 'sequence' ? (from === l.a ? X('comes before', 'viene prima') : X('comes after', 'viene dopo')) : t('type', l.type).toLowerCase();
  function workPanel(name) {
    const w = byArtist(name); if (!w) return legend();
    const L = links().filter(l => (l.a === name || l.b === name) && visible(l)), E = ext().filter(l => (l.a === name || l.b === name) && visibleExt(l));
    const item = (l, ro) => `<li><button data-pick="${l.id}">${lineSample(l.type, l.rel, 48)}<span><b>${esc(other(l, name))}</b><span class="h">${ro && roomOf(other(l, name)) ? `${esc(roomOf(other(l, name)))} · ` : ''}${esc(lc(l, 'content'))} · ${t('cat', c4(l))}, ${typeWord(l, name)}</span></span>${ro || l.status === 'suggested' ? '' : `<span class="st ${l.status}">${t('status', l.status)}</span>`}</button></li>`;
    return `<div class="pn-sec pn-work">${w.img ? `<img src="${w.img}" alt="">` : ''}<div><p class="lab">${w.pos ? X('Work ', 'Opera ') + w.pos : ''}</p><h3>${esc(w.artist)}</h3><p class="t-body">${esc(A.Lw(w, 'work'))}</p>
      <p class="t-label pn-core">${esc((w.cores || []).map(A.coreName).join('  /  ') || '—')}</p>${A.kw && A.kw(w).length ? `<p class="pn-kw">${A.kw(w).map(k => `<span>${esc(k)}</span>`).join('')}</p>` : ''}<button class="link" data-open-work="${A.S.wo.works.indexOf(w)}">${X('Open the work card', 'Apri la scheda dell’opera')}</button></div></div>
      <div class="pn-sec"><p class="lab">${X('In Room 2', 'Nella Sala 2')} · ${L.length}</p>
      <ul class="pn-list">${L.map(l => item(l)).join('') || `<li class="t-body h">${X('No connection with these filters.', 'Nessuna connessione con questi filtri.')}</li>`}</ul></div>
      ${outsideOn() && E.length ? `<div class="pn-sec"><p class="lab">${X('With the rest of the exhibition', 'Con il resto della mostra')} · ${E.length}</p><ul class="pn-list ro">${E.map(l => item(l, true)).join('')}</ul></div>` : ''}`;
  }
  const seg = (name, opts, cur) => `<div class="segs" role="radiogroup" aria-label="${esc(name)}">${opts.map(([v, l, s]) => `<button type="button" role="radio" aria-checked="${v === cur}" class="${v === cur ? 'on' : ''}" data-set="${name}" data-v="${v}">${s || ''}<span>${esc(l)}</span></button>`).join('')}</div>`;
  function extPanel(l) {
    const inRoom = byArtist(l.a) ? l.a : l.b;
    return `<div class="pn-sec"><p class="lab pn-head"><span>${X('Connection', 'Connessione')}</span><span class="st ext">${t('status', 'ext')}</span></p>
        <h3 class="pn-pair">${l.a === inRoom ? `<button class="link" data-pick-node="${esc(l.a)}">${esc(l.a)}</button>` : `<span>${esc(l.a)}</span>`}<span class="pn-b"><span class="pn-dir">—</span>${l.b === inRoom ? `<button class="link" data-pick-node="${esc(l.b)}">${esc(l.b)}</button>` : `<span>${esc(l.b)}</span>`}</span></h3>
        <div class="pn-big">${pairSample(l)}</div><p class="rv-pv">${provTag(l)}</p></div>
      <div class="pn-sec"><p class="lab">${X('What they share', 'Che cosa condividono')}</p><p class="t-body-l">${esc(l.content || '')}</p>
        <p class="t-body h">${t('cat', c4(l))} · ${t('type', l.type)}</p></div>
      <div class="pn-sec"><p class="t-body h">${X('The other work is outside Room 2, so this connection comes from the alberatura and is not edited here.', 'L’altra opera è fuori dalla Sala 2: questa connessione viene dall’alberatura e non si modifica qui.')}</p></div>`;
  }
  const pick = n => byArtist(n) ? `<button class="link" data-pick-node="${esc(n)}">${esc(n)}</button>` : `<button class="link" data-onode="${esc(n)}">${esc(n)}</button>`;
  function linkPanel(id) {
    const l = anyLink(id); if (!l) return legend();
    const ev = A.ITL ? (l.ev_it || l.ev || []) : (l.ev || []);
    return `${LASTW && (l.a === LASTW || l.b === LASTW) ? `<button class="link pn-back" data-wk="${esc(LASTW)}">← ${esc(LASTW)}</button>` : `<button class="link pn-back" data-wk-back>← ${X('All the works', 'Tutte le opere')}</button>`}<div class="pn-sec"><p class="lab pn-head"><span>${X('Connection', 'Connessione')}</span></p>
        <h3 class="pn-pair">${pick(l.a)}<span class="pn-b"><span class="pn-dir">—</span>${pick(l.b)}</span></h3>
        ${isX(l.id) ? `<p class="t-body h pn-other">${[l.a, l.b].filter(n => !byArtist(n)).map(n => `${esc(n)}: ${esc(roomEn(roomOf(n)))}`).join(' · ')}</p>` : ''}
        <div class="pn-big">${pairSample(l)}</div></div>
      ${l.type === 'proximity' ? `<div class="pn-sec"><label class="lab" for="pn-content">${X('Why they are next to each other', 'Perché sono vicine')}</label><textarea id="pn-content" class="pn-in" data-edit="content" rows="3" placeholder="${X('The spatial reason: the wall, the light, the path, what one sees from the other…', 'La ragione spaziale: la parete, la luce, il percorso, cosa si vede dall’una all’altra…')}">${esc(lc(l, 'content'))}</textarea></div>`
        : `<div class="pn-sec"><label class="lab" for="pn-content">${X('What they share', 'Che cosa condividono')}</label><input id="pn-content" class="pn-in" data-edit="content" value="${esc(lc(l, 'content'))}"></div>`}
      <div class="pn-sec"><p class="lab">${X('Type of relation · the line', 'Tipo di rapporto · la linea')}</p>${seg('type', TYPES.map(y => [y, t('typeShort', y), lineSample(y, 2, 56)]), l.type)}</div>
      ${l.type === 'proximity' ? '' : `<div class="pn-sec"><p class="lab">${X('What they share · the filter', 'Che cosa le unisce · il filtro')}</p>${seg('cat', CATS.map(c => [c, t('cat', c)]), c4(l))}<p class="t-body h pn-hint">${t('catHint', c4(l))}</p></div>`}
      <div class="pn-sec"><label class="lab" for="pn-note">${X('Your sentence for visitors', 'La tua frase per il pubblico')} <span class="opt">${X('Optional', 'Facoltativa')}</span></label>
        <textarea id="pn-note" class="pn-in" data-edit="note" rows="3" placeholder="${X('Why do these two works speak to each other?', 'Perché queste due opere si parlano?')}">${esc(l.note || '')}</textarea></div>
      <div class="pn-sec"><p class="lab">${l.from === 'added' ? X('Added by you', 'Aggiunto da te') : l.from === 'near' ? X('Why Asterism drew it · from the plan', 'Perché Asterism l’ha tracciata · dalla pianta') : isX(l.id) ? X('Why Asterism drew it · from the whole exhibition', 'Perché Asterism l’ha tracciata · da tutta la mostra') : X('Why Asterism drew it · from your material', 'Perché Asterism l’ha tracciato · dai tuoi materiali')}</p>
        ${ev.length ? `<ul class="pn-ev">${ev.map(e => `<li class="t-body">${esc(e)}</li>`).join('')}</ul>` : l.from === 'near' ? `<p class="t-body h">${X('The two works are next to each other on the plan of Room 2. The reason above is simulated for the prototype: write the real one.', 'Le due opere sono vicine sulla pianta della Sala 2. La ragione qui sopra è simulata per il prototipo: scrivi quella vera.')}</p>` : isX(l.id) ? `<p class="t-body h">${X('Both works sit in the same curatorial core of the alberatura, and their descriptions share this point. The other room’s materials are not loaded yet: check it against them when you can.', 'Le due opere stanno nello stesso nucleo curatoriale dell’alberatura e le loro descrizioni condividono questo punto. I materiali dell’altra sala non sono ancora caricati: verificala con quelli quando puoi.')}</p>` : `<p class="t-body h">${X('No evidence: you drew this connection.', 'Nessuna evidenza: questa connessione l’hai tracciata tu.')}</p>`}</div>
      <div class="pn-act"><button class="link rv-del" data-rv="${l.id}|rejected">${X('Delete', 'Elimina')}</button><button class="btn primary" data-lsave>${X('Save changes', 'Salva le modifiche')}</button></div>`;
  }
  function outPanel(n) {
    const E = (scope !== 'room' ? allX().filter(visibleAll) : ext().filter(visibleExt)).filter(l => l.a === n || l.b === n), tw = treeWork(n);
    return `<div class="pn-sec"><p class="lab">${esc(roomOf(n)) || X('Another room', 'Un’altra sala')}</p><h3>${esc(n)}</h3>${treeCore(n) ? `<p class="t-label pn-core">${esc(treeCore(n))}</p>` : ''}${tw && tw.d ? `<p class="t-body">${esc(tw.d)}</p>` : ''}</div>
      <div class="pn-sec"><p class="lab">${X('Connections', 'Connessioni')} · ${E.length}</p><ul class="pn-list ro">${E.map(l => { const o = l.a === n ? l.b : l.a; return `<li><button data-pick="${l.id}">${lineSample(l.type, l.rel, 48)}<span><b>${esc(o)}</b><span class="h">${esc(roomOf(o))} · ${esc(lc(l, 'content'))} · ${t('cat', c4(l))}, ${t('type', l.type).toLowerCase()}</span></span></button></li>`; }).join('')}</ul></div>`;
  }
  function panel() {
    if (sel && sel.kind === 'onode') return reviewPanel(sel.id);
    if (adding) { const ns = allNames().filter(n => n !== adding.first).sort((a, b) => a.localeCompare(b));
      return `<div class="pn-sec ad-sec"><p class="lab">${X('New connection', 'Nuova connessione')}</p><p class="t-body-l">${adding.first ? X(`From <b>${esc(adding.first)}</b> to…`, `Da <b>${esc(adding.first)}</b> a…`) : X('Which work does it start from?', 'Da quale opera parte?')}</p>
        <input class="wk-q ad-q" type="search" placeholder="${X('Search an artist or a work', 'Cerca un artista o un’opera')}" aria-label="${X('Search the works', 'Cerca tra le opere')}">
        <p class="t-body h">${X('Or click it on the map.', 'Oppure cliccala sulla mappa.')}</p>
        <ul class="wk-list ad-list">${ns.map(n => { const w = byArtist(n); return `<li data-q="${esc(norm(n + ' ' + (w ? A.Lw(w, 'work') : '') + ' ' + fullRoom(n)))}"><button class="wk" data-pick2="${esc(n)}"><span class="wk-a">${esc(n)}</span><span class="wk-t">${esc(roomEn(fullRoom(n).split(' · ').slice(-2).join(' · ')))}</span></button></li>`; }).join('')}</ul>
        <p class="t-body h wk-none" hidden>${X('No work with this name.', 'Nessuna opera con questo nome.')}</p>
        <button class="btn ghost" data-add-cancel>${X('Cancel', 'Annulla')}</button></div>`; }
    if (sel && sel.kind === 'node') return reviewPanel(sel.id);
    if (sel && sel.kind === 'link') return linkPanel(sel.id);
    const tabs = scope === 'room' ? `<div class="pn-tabs" role="tablist"><button type="button" role="tab" aria-selected="${!ROUTE}" class="${ROUTE ? '' : 'on'}" data-ptab="works">${X('Works', 'Opere')}</button><button type="button" role="tab" aria-selected="${ROUTE}" class="${ROUTE ? 'on' : ''}" data-ptab="route">${X('Route', 'Percorso')}</button></div>` : '';
    return tabs + (ROUTE && scope === 'room' ? routePanel() : worksPanel());
  }

  /* ---------- page ---------- */
  function toolbar() {
    const all = links(), n = s => all.filter(l => l.status === s).length;
    const inUse = CORE_ORDER().filter(c => works().some(w => (w.cores || []).includes(c)));
    const cnt = (f, v) => { const s = F[f]; F[f] = v; const r = all.filter(visible).length; /* only the connections inside Room 2, like the line below */ F[f] = s; return r; };
    const chips = (f, opts) => `<div class="segs mf" role="radiogroup" aria-label="${esc(f)}">${opts.map(([v, l, s]) => `<button type="button" role="radio" aria-checked="${F[f] === v}" class="${F[f] === v ? 'on' : ''}" data-f="${f}" data-v="${v}">${s || ''}<span>${esc(l)}</span><span class="c">${cnt(f, v)}</span></button>`).join('')}</div>`;
    const ddCore = A.dd('mcore', { v: '', l: X('All cores', 'Tutti i nuclei'), n: cnt('core', '') }, F.core, inUse.map(c => ({ v: c, l: A.coreName(c), n: cnt('core', c) })));
    const ddStat = A.dd('mstatus', { v: '', l: X('All but rejected', 'Tutte tranne le rifiutate'), n: all.filter(l => l.status !== 'rejected').length }, F.status, STAT.map(s => ({ v: s, l: t('status', s), n: n(s) })));
    const shown = all.filter(visible).length, active = F.cat !== 'tema' || F.type !== '-' || F.core || F.status || keyOnly || outM !== 1;
    const nOut = new Set(ext().filter(visibleExt).map(outName)).size;
    // the toolbar, on one grid: label column, then the controls, all the same height.
    // Row 1: view and how much to show (the main choices) · Row 2: the two filters · Row 3: the count, with the two dropdowns on the right
    const seg = (key, cur, opts, label) => `<div class="segs mf" role="radiogroup" aria-label="${esc(label)}">${opts.map(([v, l, tip]) => `<button type="button" role="radio" aria-checked="${cur === v}" class="${cur === v ? 'on' : ''}" data-${key}="${v}"${tip ? ` title="${esc(tip)}"` : ''}><span>${l}</span></button>`).join('')}</div>`;
    const nKey = all.filter(l => isKey(l)).length;
    if (rvOn()) { const W = rvWorks(), cur = rvCur(), done = W.filter(w => rvDone(w.artist)).length;
      return `<div class="mtool rv">
      <div class="mrow">
        <div class="mg"><span class="lab">${X('View', 'Vista')}</span>${seg('view', view, [['constellation', X('Constellation', 'Costellazione')], ['plan', X('Plan', 'Pianta')]], X('View', 'Vista'))}</div>
        <div class="mg"><span class="lab">${X('Works of Room 2', 'Opere della Sala 2')} · ${done} ${X('of', 'di')} ${W.length} ${X('reviewed', 'riviste')}</span><div class="rvs" role="list">${W.map(w => `<button type="button" role="listitem" class="${rvDone(w.artist) ? 'ok' : ''}${w.artist === cur ? ' cur' : ''}" data-rv-to="${esc(w.artist)}" title="${esc(w.artist)}" aria-current="${w.artist === cur}">${w.pos || ''}</button>`).join('')}</div></div></div>
      <div class="mrow mrow-s">
        <p class="t-body mstat">${(() => { const r = n('suggested') + ext().filter(l => l.status === 'suggested').length;
          return r ? X(`${r} connections to review`, `${r} connessioni da rivedere`) : X('All connections reviewed', 'Tutte le connessioni riviste'); })()}</p>
        <div class="mdd2"><button class="madd" data-add>${A.PLUS}<span>${X('New connection', 'Nuova connessione')}</span></button><button class="madd" data-mode="all"><span>${X('See the whole map', 'Vedi tutta la mappa')}</span></button></div></div>
    </div>`; }
    // one row: where, how, what to show, then the actions; every filter is a dropdown, so the map gets the page
    const ddCat = A.dd('mcat', { v: '', l: X('All categories', 'Tutte le categorie'), n: cnt('cat', '') }, F.cat, CATS.map(c => ({ v: c, l: t('cat', c), n: cnt('cat', c) })));
    const ddType = A.dd('mtype', { v: '', l: X('All relations', 'Tutti i rapporti'), n: cnt('type', '') }, F.type, TYPES.map(y => ({ v: y, l: t('typeShort', y), n: cnt('type', y) })));
    const nAll = (() => { const inL = new Set(listNames()); return [...links(), ...allX()].filter(l => l.status !== 'rejected' && (inL.has(l.a) || inL.has(l.b))).length; })();
    const pOpen = PANEL || !!sel || !!adding;
    const lb = (l, c) => `<div class="mg1"><span class="lab">${l}</span>${c}</div>`;
    return `<div class="mtop"><div class="mtl">${viewSeg()}</div></div><div class="mtool mtool1">
        ${lb(X('Space', 'Spazio'), (() => { const T = window.AST_TREE || { works: [] }, cnt2 = v => v === 'room' ? works().filter(w => w.pos).length : T.works.filter(w => v === 'all' || venueOf(w.a) === v).length;
          return A.dd('mscope', { v: 'corderie', l: X('Arsenale · Corderie', 'Arsenale · Corderie'), n: cnt2('corderie') }, scope, SPACES.filter(x => x[0] !== 'all' && x[0] !== 'corderie').map(([v, en, it]) => ({ v, l: X(en, it), n: cnt2(v) }))); })())}
        ${lb(X('Core', 'Nucleo'), ddCore)}
        <button class="madd mpanel-btn${pOpen ? ' on' : ''}" data-panel aria-expanded="${pOpen}" title="${pOpen ? X('Close the list', 'Chiudi l’elenco') : X('Open the list of works and connections', 'Apri l’elenco delle opere e delle connessioni')}"><span>${X('Works', 'Opere')}</span><svg class="mpb-i" viewBox="0 0 16 12" aria-hidden="true">${pOpen ? '<path d="M4 1.5l8 9M12 1.5l-8 9" fill="none" stroke="currentColor" stroke-width="1.3"/>' : '<rect x="0.6" y="0.6" width="14.8" height="10.8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M10.5 0.6v10.8" stroke="currentColor" stroke-width="1.1"/>'}</svg></button>
    </div>`;
  }
  function addNear() {
    return; // proximity is no longer a relation of the map
    if (A.S.nearV || !window.AST_SIM_NEAR || !links().length) return;
    const at = p => works().find(w => w.pos === p);
    window.AST_SIM_NEAR.forEach(([pa, pb, en, it], i) => { const a = at(pa), b = at(pb); if (!a || !b) return;
      A.S.links.push({ id: 'p' + i, a: a.artist, b: b.artist, type: 'proximity', rel: 2, content: en, content_it: it, status: 'suggested', from: 'near' }); });
    A.S.nearV = 1; A.save();
  }
  // zoom and drag on the map: the viewBox moves, so the lines stay sharp at every scale
  let ZM = { key: '', z: 1, x: 0, y: 0 }, PAN = null, NOCLICK = false;
  const zKey = () => [scope, view, outM].join('|');
  // the starting view: what is drawn, in the middle of the whole frame, kept clear of the legend on the left (and as much on the right)
  // the space the map takes while it turns: the drawing measured at every angle around the vertical axis, put together.
  // The constellation and the 3D are framed on it, so they start the same and the 3D never leaves the frame, nor changes size, while it turns
  const BOXC = {};
  function turnBox(draw, key) { if (BOXC[key]) return BOXC[key]; const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-99999px;top:0;width:1200px;height:900px;visibility:hidden';
    document.body.appendChild(host); let u = null, c0 = null; const r0 = ROT3;
    try { for (let i = 0; i < 24; i++) { ROT3 = i / 24 * Math.PI * 2; host.innerHTML = draw(); const sv = host.querySelector('svg'); if (!sv) continue; const b = sv.getBBox(); if (!i) c0 = [b.x + b.width / 2, b.y + b.height / 2];
        u = u ? [Math.min(u[0], b.x), Math.min(u[1], b.y), Math.max(u[2], b.x + b.width), Math.max(u[3], b.y + b.height)] : [b.x, b.y, b.x + b.width, b.y + b.height]; } }
    finally { ROT3 = r0; host.remove(); }
    if (!u) return null; // the box is made even around the map as it starts, so that, flat, it sits in the middle
    const hx = Math.max(c0[0] - u[0], u[2] - c0[0]), hy = Math.max(c0[1] - u[1], u[3] - c0[1]);
    return (BOXC[key] = { x: c0[0] - hx, y: c0[1] - hy, width: 2 * hx, height: 2 * hy }); }
  function zBase(s) { if (!s.dataset.vb0) { let v = s.getAttribute('viewBox');
      try { const b = (view === '3d' || view === 'constellation') ? (() => { const v0 = view; view = '3d'; try { const k = scope + '|' + svg3dFlat(); return turnBox(svg3d, k); } finally { view = v0; } })() : s.getBBox(), r = s.getBoundingClientRect(); if (b.width && r.width && r.height) {
        // the frame is the part right of the filters, to the right edge: the map is centred there
        const lg = document.body.dataset.page === 'map' ? 16 : r.width > 900 ? 230 : 16, rg = r.width > 900 ? 24 : 16, uw = Math.max(.4, (r.width - lg - rg) / r.width), uh = (r.height - 70) / r.height, A = r.width / r.height;
        const W2 = Math.max(b.width / uw, b.height / uh * A), H2 = W2 / A, fx = (lg + (r.width - lg - rg) / 2) / r.width;
        v = [b.x + b.width / 2 - fx * W2, b.y + b.height / 2 - H2 / 2, W2, H2].map(n => n.toFixed(1)).join(' '); } } catch (e) {}
      s.dataset.vb0 = v; }
    return s.dataset.vb0.split(/[\s,]+/).map(Number); }
  function zApply(root) {
    const s = root.querySelector('.mcanvas .mapsvg'); if (!s) return;
    if (ZM.key !== zKey()) ZM = { key: zKey(), z: 1, x: 0, y: 0 };
    const [bx, by, bw, bh] = zBase(s), w = bw / ZM.z, h = bh / ZM.z;
    // keep at least half of the map inside the frame
    // the view never leaves the drawing: at the start everything is in the frame, zoomed in you move only within it
    ZM.x = Math.min(Math.max(ZM.x, 0), bw - w); ZM.y = Math.min(Math.max(ZM.y, 0), bh - h);
    s.setAttribute('viewBox', `${bx + ZM.x} ${by + ZM.y} ${w} ${h}`);
    // the list of works under the plan stays as it is: only the map zooms
    const ix = s.querySelector('.hx-idx'); if (ix) { const vx = bx + ZM.x, vy = by + ZM.y, z = ZM.z;
      ix.setAttribute('transform', z === 1 && !ZM.x && !ZM.y ? '' : `translate(${(vx - bx / z).toFixed(2)},${(vy - by / z).toFixed(2)}) scale(${(1 / z).toFixed(5)})`);
      let bg = ix.querySelector('.hx-bg'); if (!bg) { try { const bb = ix.getBBox(); bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); bg.setAttribute('class', 'hx-bg'); const pd = 14; bg.setAttribute('x', bb.x - pd); bg.setAttribute('y', bb.y - pd); bg.setAttribute('width', bb.width + 2 * pd); bg.setAttribute('height', bb.height + 2 * pd); ix.prepend(bg); } catch (x) {} }
      if (bg) bg.style.display = z === 1 ? 'none' : ''; }
    const c = root.querySelector('.mcanvas'); c.classList.toggle('zoomed', true);
    const o = root.querySelector('.mzoom [data-mz="0"]'); if (o) o.disabled = ZM.z === 1 && !ZM.x && !ZM.y;
  }
  function zTo(root, nz, cx, cy) { // cx, cy: client point that stays still
    const s = root.querySelector('.mcanvas .mapsvg'); if (!s) return;
    nz = Math.min(Math.max(nz, 1), 8); if (nz === ZM.z) return;
    const [bx, by, bw, bh] = zBase(s), m = s.getScreenCTM(); if (!m) return;
    if (cx == null) { const r = s.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const pt = new DOMPoint(cx, cy).matrixTransform(m.inverse()), k = ZM.z / nz;
    const vx = bx + ZM.x, vy = by + ZM.y;
    ZM.x = pt.x - (pt.x - vx) * k - bx; ZM.y = pt.y - (pt.y - vy) * k - by; ZM.z = nz; zApply(root);
  }
  function draw() {
    addNear();
    if (rvOn()) { scope = 'room'; if (!sel || (sel.kind === 'node' && !byArtist(sel.id)) || sel.kind === 'onode') sel = { kind: 'node', id: rvCur() }; if (sel.kind === 'node') A.S.revAt = sel.id; }
    // also after the demo is loaded: no sequence left
    [...(A.S.links || []), ...(A.S.xlinks || [])].forEach(l => { if (l.type === 'sequence') l.type = 'affinity'; });
    const root = document.querySelector('.mapapp'); if (!root) return;
    // the panel keeps its scroll while you edit the same thing, and starts from the top when you pick something else
    const sig = JSON.stringify([sel, !!adding]), scrollP = root.querySelector('.mpanel') && root.dataset.sig === sig ? root.querySelector('.mpanel').scrollTop : 0; root.dataset.sig = sig;
    const empty = !works().length ? `<div class="mempty"><p class="lab">${X('No works yet', 'Ancora nessuna opera')}</p><h2>${X('The map needs the works', 'La mappa ha bisogno delle opere')}</h2>
      <p class="t-body-l">${X('Asterism draws the connections from the works you load in step 03 and from your texts. Load them, or try the map with the case study.', 'Asterism traccia le connessioni a partire dalle opere caricate nella fase 03 e dai tuoi testi. Caricale, oppure prova la mappa con il caso studio.')}</p>
      <div class="row"><button class="btn" data-demo>${X('Use the case study · Room 2', 'Usa il caso studio · Sala 2')}</button><a class="btn ghost" href="works.html">${X('Go to step 03 · Works', 'Vai alla fase 03 · Opere')}</a></div></div>` : '';
    const PE = !!(adding || (sel && sel.kind === 'link'));
    root.innerHTML = toolbar() + `<div class="mwrap${PANEL || sel || adding ? ' pon' : ''}${PE ? ' pedit' : ''}"><div class="mcanvas ${adding ? 'adding' : ''}">${empty || (HXHTML = '', svg()) + HXHTML + `<div class="mcol">${viewBox()}</div><div class="mzoom" role="group" aria-label="${X('Zoom', 'Zoom')}"><button type="button" data-mz="+" aria-label="${X('Zoom in', 'Ingrandisci')}">+</button><button type="button" data-mz="-" aria-label="${X('Zoom out', 'Riduci')}">−</button><button type="button" data-mz="0" aria-label="${X('Fit the map', 'Adatta la mappa')}">${X('Fit', 'Adatta')}</button></div>`}</div>${PE ? `<button type="button" class="mdim" data-panel-x aria-label="${X('Close the editing', 'Chiudi la modifica')}"></button>` : ''}<aside class="mpanel" aria-live="polite"${PE ? ` role="dialog" aria-label="${adding ? X('New connection', 'Nuova connessione') : X('Edit the connection', 'Modifica la connessione')}"` : ''}>${PE ? `<div class="pe-bar"><span>${adding ? X('New connection', 'Nuova connessione') : X('Edit the connection', 'Modifica la connessione')}</span><button type="button" data-panel-x aria-label="${X('Close', 'Chiudi')}">×</button></div><p class="pe-note">${X('Connections are edited only here, on the map.', 'Le connessioni si modificano solo qui, nella mappa.')}</p>` : `<button class="mpanel-x" data-panel-x aria-label="${X('Close the panel', 'Chiudi il pannello')}">×</button>`}${panel()}</aside></div>`;
    root.querySelector('.mpanel').scrollTop = scrollP;
    if (Q && !adding && !sel) filterList(root.querySelector('.mpanel'), Q);
    fitPlan(root); zApply(root); selMark(root);
    // entering 3D: it opens exactly as the flat map; you turn it around the vertical axis
    if (view === '3d' && !IN3D) { IN3D = true; if (ROT3 || ROTX) { ROT3 = 0; ROTX = 0; redraw3d(root); } }
    else if (view !== '3d') IN3D = false;
  }
  // site map page, plan: the drawing shrinks so the plan and its list of works fit above the bottom bar
  function fitPlan(root) {
    const sv = root.querySelector('.mcanvas .mapsvg'), li = root.querySelector('.hx-list');
    if (!sv) return; sv.style.removeProperty('height'); if (!li || document.body.dataset.page !== 'map') return;
    const bar = document.querySelector('.stepnav'), bh = bar ? bar.getBoundingClientRect().height : 0;
    const r = sv.getBoundingClientRect(), top = r.top + scrollY, lh = root.querySelector('.mcanvas').getBoundingClientRect().bottom - r.bottom;
    const h = Math.round(innerHeight - bh - top - lh - 16);
    sv.style.setProperty('height', Math.max(230, Math.min(h, r.height)) + 'px', 'important');
  }
  let FPT = 0; window.addEventListener('resize', () => { clearTimeout(FPT); FPT = setTimeout(() => { const r = document.querySelector('.mapapp'); if (r) { fitPlan(r); zApply(r); } }, 120); });
  function save() { A.save(); }
  function mount(api) {
    A = api;
    // the demo account opens on the case study: the first time it loads In Minor Keys · Room 2, then goes on to the page it was headed to
    let go = null; try { go = localStorage.getItem('asterism-loaddemo'); localStorage.removeItem('asterism-loaddemo'); } catch (x) {}
    // "try the case study" from the notice: load it here, then open the map
    if (!go && /demo/.test(location.search)) go = 'map.html';
    if (go && !(A.S.wo && A.S.wo.works && A.S.wo.works.length)) { const D = A.D, c = o => JSON.parse(JSON.stringify(o)), e = D.exhibition;
      Object.assign(A.S.ex, { files: c(e.files), details: c(e.details), details_it: c(e.details_it), concept: e.concept, concept_it: e.concept_it, theme: e.theme, theme_it: e.theme_it, cores: c(e.cores) });
      A.S.sp = { files: c(D.spaces.files), venues: c(D.spaces.venues) }; A.S.wo = { files: c(D.works.files), works: c(D.works.list) };
      A.S.links = generate(); LAY = null; A.save(); location.replace(go); return; }
    // projects made before the sequence was dropped: those connections become affinities
    [...(A.S.links || []), ...(A.S.xlinks || [])].forEach(l => { if (l.type === 'sequence') l.type = 'affinity'; });
    // generate again when the list is empty but the works are there (e.g. the map was opened before the works were loaded)
    if (!A.S.links || (!A.S.links.length && works().length)) { A.S.links = generate(); A.S.linksV = 2; save(); }
    else if ((A.S.linksV || 0) < 2 && works().length) { const k0 = new Set(A.S.links.map(l => key(l.a, l.b))); generate().filter(l => /^k/.test(l.id) && !k0.has(key(l.a, l.b))).forEach(l => A.S.links.push(Object.assign(l, { id: 'k' + Date.now().toString(36) + A.S.links.length }))); A.S.linksV = 2; LAY = null; save(); }
    if (typeof A.S.mapCat === 'string') F.cat = A.S.mapCat;
    if (typeof A.S.mapType === 'string') F.type = A.S.mapType;
    const root = document.querySelector('.mapapp');
    if (!root.dataset.bound) { root.dataset.bound = 1; bind(root); }
    draw();
  }
  function bind(root) {
    // zoom buttons, wheel / trackpad pinch, drag to move
    root.addEventListener('click', e => {
      if (NOCLICK) { NOCLICK = false; e.stopPropagation(); e.preventDefault(); return; }
      const rb = e.target.closest('[data-rot]'); if (rb) { e.stopPropagation(); const [ax, d] = rb.dataset.rot.split('|'); ax === 'y' ? turn3d(root, +d * Math.PI / 6, 0) : turn3d(root, 0, +d * Math.PI / 10); return; }
      const b = e.target.closest('[data-mz]'); if (!b) return; e.stopPropagation();
      const v = b.dataset.mz;      if (v === '0') { ZM.z = 1; ZM.x = 0; ZM.y = 0; zApply(root); } else zTo(root, ZM.z * (v === '+' ? 1.5 : 1 / 1.5));
    }, true);
    root.addEventListener('wheel', e => {
      if (!e.target.closest('.mcanvas .mapsvg')) return; if (!e.ctrlKey && !e.metaKey && document.documentElement.scrollHeight > innerHeight + 4) return; e.preventDefault();
      zTo(root, ZM.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY);
    }, { passive: false });
    root.addEventListener('pointerdown', e => {
      const s = e.target.closest('.mcanvas .mapsvg'); if (!s || e.button !== 0) return;
      const m = s.getScreenCTM(); if (!m) return;
      PAN = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: ZM.x, y: ZM.y, k: 1 / m.a, moved: false, s, rot: view === '3d' && !e.shiftKey, r0: ROT3, x0: ROTX, lx: e.clientX, ly: e.clientY, lt: performance.now() };
      if (view === '3d') { cancelAnimationFrame(R3.inert); cancelAnimationFrame(R3.tw); R3.vx = R3.vy = 0; }
    });
    window.addEventListener('pointermove', e => {
      if (!PAN || e.pointerId !== PAN.id) return;
      const dx = e.clientX - PAN.sx, dy = e.clientY - PAN.sy;
      if (!PAN.moved && Math.hypot(dx, dy) < 5) return;
      if (!PAN.moved) { PAN.moved = true; try { PAN.s.setPointerCapture(e.pointerId); } catch (x) {} root.querySelector('.mcanvas').classList.add('panning'); }
      if (PAN.rot) { const now = performance.now(), dt = Math.max(8, now - PAN.lt);
        // speed in radians per frame, for the glide after letting go
        R3.vx = (e.clientX - PAN.lx) * .006 * 16 / dt; R3.vy = 0; PAN.lx = e.clientX; PAN.ly = e.clientY; PAN.lt = now;
        ROT3 = PAN.r0 + dx * .006; frame3d(root); return; } // only around the vertical axis
      ZM.x = PAN.x - dx * PAN.k; ZM.y = PAN.y - dy * PAN.k; zApply(root);
    });
    const end = e => { if (!PAN || e.pointerId !== PAN.id) return; if (PAN.moved) { NOCLICK = true; setTimeout(() => { NOCLICK = false; }, 0); if (PAN.rot && performance.now() - PAN.lt < 80) spin3d(root); } PAN = null; const c = root.querySelector('.mcanvas'); if (c) c.classList.remove('panning'); };
    window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    // hover on a work (mouse only): the others fade, its connections and the works they reach stay
    const hvOff = () => { const s = root.querySelector('.mcanvas .mapsvg.hov'); if (!s) return; s.classList.remove('hov'); s.querySelectorAll('.hv').forEach(x => x.classList.remove('hv')); };
    root.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse' || PAN) return;
      const g = e.target.closest('.mcanvas .mapsvg [data-node],.mcanvas .mapsvg [data-onode]'); if (!g) return;
      const svgEl = g.closest('svg'), n = g.dataset.node || g.dataset.onode; if (svgEl.dataset.hvn === n && svgEl.classList.contains('hov')) return; hvOff(); svgEl.dataset.hvn = n;
      const near = new Set([n]);
      svgEl.querySelectorAll('.lk,.hk').forEach(k => { const h = k.querySelector('[data-link]'), l = h && anyLink(h.dataset.link); if (l && (l.a === n || l.b === n)) { k.classList.add('hv'); near.add(l.a); near.add(l.b); } });
      svgEl.querySelectorAll('[data-node],[data-onode]').forEach(x => { if (near.has(x.dataset.node || x.dataset.onode)) x.classList.add('hv'); });
      svgEl.classList.add('hov');
    });
    root.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse') return; const g = e.target.closest('.mcanvas .mapsvg [data-node],.mcanvas .mapsvg [data-onode]'); if (!g) return; const to = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('[data-node],[data-onode]'); if (to === g) return; const s = g.closest('svg'); hvOff(); if (s) delete s.dataset.hvn; });
    // review: move between works, confirm or remove, switch to the whole map and back
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-wk],[data-wk-back],[data-wkg],[data-add-from],[data-rv],[data-rv-all],[data-lsave],[data-pick2],[data-panel],[data-panel-x],[data-ptab],[data-rmv],[data-rreset]'); if (!b) return; e.stopPropagation();
      const d = b.dataset, top = () => { const pn = root.querySelector('.mpanel'); if (pn) pn.scrollTop = 0; };
      if (d.wk) { adding = null; sel = { kind: byArtist(d.wk) ? 'node' : 'onode', id: d.wk }; draw(); top(); return; }
      if (d.panel !== undefined) { const open = PANEL || sel || adding; PANEL = !open; if (open) { sel = null; adding = null; } draw(); return; }
      // the route is a way through the room: it opens on the plan (on the constellation the stops would jump around)
      if (d.ptab !== undefined) { ROUTE = d.ptab === 'route'; if (ROUTE) { view = 'plan'; LAY = LAY; } PANEL = true; sel = null; adding = null; draw(); return; }
      if (d.rmv !== undefined) { const [i, s] = d.rmv.split('|').map(Number); moveRoute(i, i + s); return; }
      if (d.rreset !== undefined) { A.S.route = null; save(); draw(); return; }
      if (d.panelX !== undefined) { ROUTE = false; PANEL = false; sel = null; adding = null; LASTW = null; draw(); return; }
      if (d.pick2) { if (!adding.first) { adding.first = d.pick2; draw(); const f = root.querySelector('.ad-q'); if (f) f.focus(); } else connect(adding.first, d.pick2); return; }
      if (d.lsave !== undefined) { save(); A.toast(X('Changes saved', 'Modifiche salvate')); sel = LASTW ? { kind: byArtist(LASTW) ? 'node' : 'onode', id: LASTW } : null; draw(); top(); return; }
      if (d.wkBack !== undefined) { adding = null; sel = null; LASTW = null; PANEL = true; draw(); return; }
      if (d.wkg) { OPEN.has(d.wkg) ? OPEN.delete(d.wkg) : OPEN.add(d.wkg); draw(); return; }
      if (d.addFrom) { sel = null; adding = { first: d.addFrom }; draw(); const f = root.querySelector('.ad-q'); if (f) f.focus(); return; }
      if (d.rvAll) { rvLinks(d.rvAll).forEach(l => { if (l.status === 'suggested') l.status = 'confirmed'; }); save(); draw(); return; }
      if (d.rv) { const [id, st] = d.rv.split('|'), l = anyLink(id); if (!l) return;
        const prev = l.status, at = links().indexOf(l);
        if (st === 'rejected' && l.from === 'added' && at >= 0) { links().splice(at, 1); LAY = null; }
        else l.status = st === 'suggested' && l.from === 'added' ? 'added' : st;
        if (st === 'rejected') A.toast(X('Connection deleted', 'Connessione eliminata'), () => { if (l.from === 'added' && at >= 0) { links().splice(at, 0, l); LAY = null; } else l.status = prev; save(); draw(); });
        if (st === 'rejected' && sel && sel.kind === 'link' && sel.id === id) sel = LASTW ? { kind: byArtist(LASTW) ? 'node' : 'onode', id: LASTW } : null;
        save(); draw(); }
    }, true);
    root.addEventListener('click', e => {
      const el = e.target.closest('[data-catedit],[data-catsave],[data-catcancel],[data-catreset],[data-demo],[data-view],[data-scope],[data-out],[data-key],[data-onode],[data-outside],[data-f],[data-node],[data-link],[data-pick],[data-pick-node],[data-set],[data-status],[data-swap],[data-add],[data-add-cancel],[data-mreset],[data-mtog],[data-open-work]');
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
      if (d.scope) { scope = d.scope === 'all' ? 'corderie' : d.scope; sel = null; draw(); return; }
      if (d.view) { view = d.view; draw(); return; }
      if (d.out !== undefined) { outM = +d.out; if (sel && ((sel.kind === 'link' && isX(sel.id) && outM < 1) || (sel.kind === 'onode' && outM < 2))) sel = null; draw(); return; }
      if (d.key !== undefined) { keyOnly = d.key === '1'; if (sel && sel.kind === 'link' && !isX(sel.id) && keyOnly && !isKey(anyLink(sel.id) || {})) sel = null; draw(); return; }
      if (d.onode !== undefined && !e.target.closest('.hit')) { if (adding) return; sel = sel && sel.kind === 'onode' && sel.id === d.onode ? null : { kind: 'onode', id: d.onode }; draw(); return; }
      if (d.f) { F[d.f] = F[d.f] === d.v ? '' : d.v; if (sel && sel.kind === 'link') { const l = anyLink(sel.id); if (l && !(isX(l.id) ? visibleAll(l) : visible(l))) sel = null; } draw(); return; }
      if (d.add !== undefined) { adding = { first: null }; sel = null; draw(); return; }
      if (d.addCancel !== undefined) { adding = null; draw(); return; }
      if (d.mtog !== undefined) { const k = d.mtog, all = k === 'cat' ? CATS : TYPES, v = d.v; const on = !F[k] ? all.slice() : F[k] === '-' ? [] : F[k].split(','); const i = on.indexOf(v); if (i >= 0) on.splice(i, 1); else on.push(v); F[k] = on.length === all.length ? '' : on.length ? all.filter(x => on.includes(x)).join(',') : '-'; if (k === 'cat') { A.S.mapCat = F.cat; save(); } if (k === 'type') { A.S.mapType = F.type; save(); } if (sel && sel.kind === 'link') { const l = anyLink(sel.id); if (l && !(isX(l.id) ? visibleAll(l) : visible(l))) sel = null; } draw(); return; }
      if (d.mreset !== undefined) { F.cat = 'tema'; A.S.mapCat = 'tema'; F.type = '-'; A.S.mapType = '-'; F.core = F.status = ''; keyOnly = false; outM = 1; draw(); return; }
      if (d.openWork !== undefined) { A.openWork(+d.openWork); return; }
      if (d.node !== undefined && e.target.closest('.hit')) { /* a click on an arm picks the connection, not the star */ }
      else if (d.node !== undefined || d.pickNode !== undefined) { const n = d.node || d.pickNode;
        if (adding) { if (!adding.first) { adding.first = n; draw(); return; }
          connect(adding.first, n); return; }
        sel = sel && sel.kind === 'node' && sel.id === n ? null : { kind: 'node', id: n }; draw(); return; }
      const hit = e.target.closest('[data-link],[data-pick]');
      if (hit) { if (adding) return; sel = { kind: 'link', id: hit.dataset.link || hit.dataset.pick }; draw(); return; }
      const l = sel && sel.kind === 'link' && anyLink(sel.id); if (!l) return;
      if (d.set) { if (d.set === 'rel') l.rel = +d.v; else if (d.set === 'cat') l.cat = CAT_SAVE[d.v]; else l[d.set] = d.v; if (l.from !== 'added') l.edited = 1; save(); draw(); return; }
      if (d.swap !== undefined) { [l.a, l.b] = [l.b, l.a]; save(); draw(); return; }
      if (d.status) {
        if (d.status === 'rejected' && l.from === 'added') { const i = links().indexOf(l); links().splice(i, 1); sel = null; save(); draw();
          A.toast(X('Connection deleted', 'Connessione eliminata'), () => { links().splice(i, 0, l); save(); draw(); }); return; }
        const prev = l.status; l.status = d.status; save();
        if (d.status === 'rejected') { sel = null; draw(); A.toast(X('Connection rejected: it leaves the map', 'Connessione rifiutata: esce dalla mappa'), () => { l.status = prev; save(); draw(); }); return; }
        draw(); return; }
    });
    root.addEventListener('input', e => { if (e.target.matches('.wk-q')) { if (!e.target.matches('.ad-q')) Q = e.target.value; filterList(e.target.closest('.mpanel'), e.target.value); return; }
      const f = e.target.dataset.edit; if (!f) return; const l = sel && anyLink(sel.id); if (!l) return;
      if (f === 'content') { l[A.ITL ? 'content_it' : 'content'] = e.target.value; if (!A.ITL && !l.content_it) l.content_it = ''; } else l.note = e.target.value; if (l.from !== 'added') l.edited = 1; save();
      const tt = document.querySelector(`.hit[data-link="${l.id}"] title`); if (tt) tt.textContent = `${l.a} — ${l.b} · ${lc(l, 'content')}`; });
    // reorder the route by dragging a row onto another
    let RDRAG = null;
    root.addEventListener('dragstart', e => { const li = e.target.closest && e.target.closest('.rt-li'); if (!li) return; RDRAG = +li.dataset.ri; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(RDRAG)); } catch (x) {} li.classList.add('drag'); });
    root.addEventListener('dragover', e => { const li = e.target.closest && e.target.closest('.rt-li'); if (!li || RDRAG == null) return; e.preventDefault(); root.querySelectorAll('.rt-li.over').forEach(x => x.classList.remove('over')); li.classList.add('over'); });
    root.addEventListener('drop', e => { const li = e.target.closest && e.target.closest('.rt-li'); if (!li || RDRAG == null) return; e.preventDefault(); const j = +li.dataset.ri, i = RDRAG; RDRAG = null; moveRoute(i, j); });
    root.addEventListener('dragend', () => { RDRAG = null; root.querySelectorAll('.rt-li.drag,.rt-li.over').forEach(x => x.classList.remove('drag', 'over')); });
    root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.node')) { e.preventDefault(); e.target.querySelector('.hub').dispatchEvent(new MouseEvent('click', { bubbles: true })); }
      if (e.key === 'Escape' && (adding || sel)) { adding = null; sel = null; draw(); } });
  }
  function filter(k, v) { if (k === 'view') { view = v || 'constellation'; sel = sel; draw(); return; } if (k === 'scope') { scope = v && v !== 'all' ? v : 'corderie'; sel = null; adding = null; LASTW = null; draw(); return; } F[k] = v; if (sel && sel.kind === 'link') { const l = anyLink(sel.id); if (l && !(isX(l.id) ? visibleAll(l) : visible(l))) sel = null; } draw(); }
  /* the same drawing for the visitor's phone: the map exactly as the curator sees it in 05, for one work, the room or the whole exhibition */
  function render(api, o = {}) { if (!A) A = api;
    // the connections are read the first time the map is drawn, also when the map is first seen from another step (06 Style)
    if (!A.S.links || (!A.S.links.length && works().length)) { A.S.links = generate(); A.S.linksV = 2; } const keep = [view, scope, sel, F.cat, F.type, outM, ROT3, ROTX, ROUTE, NUM, RLIST, RI, TITLES]; ROUTE = !!o.route; RBARE = !!o.bare; ROVER = o.rover || null; NUM = !!o.num; RLIST = o.rlist || null; RI = o.ri == null ? null : o.ri; TITLES = o.titles || null;
    view = o.view || 'constellation'; scope = o.scope === 'all' ? 'corderie' : o.scope || 'room'; outM = o.out == null ? 1 : o.out; F.cat = o.cat == null ? 'tema' : o.cat; F.type = o.type == null ? '-' : o.type;
    { const lk = [o.scope, o.view, o.cat, o.type, o.sel || ''].join('|'); if (lk !== LABK) { LABK = lk; for (const k in LABC) delete LABC[k]; for (const k in THC) delete THC[k]; } }
    sel = o.link ? { kind: 'link', id: o.link } : o.sel ? { kind: byArtist(o.sel) ? 'node' : 'onode', id: o.sel } : null; if (o.rot) [ROT3, ROTX] = o.rot; STY3 = o.style || null;
    let s = ''; try { s = svg(); } finally { STY3 = null; ROVER = null; RBARE = false; [view, scope, sel, F.cat, F.type, outM, ROT3, ROTX, ROUTE, NUM, RLIST, RI, TITLES] = keep; } return s; }
  const routeOf = api => { if (!A) A = api; return route(); };
  // a route chosen by the visitor: these works, from the one in front of them, each time to the nearest on the plan
  const order = (api, names, start) => { if (!A) A = api; const pl = Object.values(A.D.plans || {}).find(q => q.spots), W = n => byArtist(n), P = n => { const w = W(n); return w && w.pos && pl && pl.spots[w.pos]; };
    const rest = names.filter(n => n !== start && W(n)), out = [start]; while (rest.length) { const c = P(out[out.length - 1]); let bi = 0, bd = 1e12;
      rest.forEach((n, i) => { const q = P(n), d = c && q ? Math.hypot(q[0] - c[0], q[1] - c[1]) : 1e9 + i; if (d < bd) { bd = d; bi = i; } }); out.push(rest.splice(bi, 1)[0]); } return out; };
  // the map's own line, for the drawings that explain it (the visitor's welcome)
  const part = (p, q, l, k = 1) => line(p, q, Object.assign({ type: 'affinity' }, l), k, true, '', [null, null]);
  // 06 Style asks for the same box: the map at every angle, with its options
  function box(api, o = {}) { if (!A) A = api; const k = JSON.stringify(Object.assign({}, o, { style: o.style ? [o.style.sw, !!o.style.star] : 0, rot: 0, sel: o.sel || '' }));
    return turnBox(() => render(api, Object.assign({}, o, { view: '3d', rot: [ROT3, 0] })), 'sty|' + k); }
  return { mount, filter, render, part, star: ast, route: routeOf, order, box, markSel: (svgEl, n) => { if (!A) return; markSel(svgEl, n); } };
})();
