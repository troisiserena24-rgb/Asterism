/* Asterism — the alberatura as a constellation.
   Like fireworks: In Minor Keys at the centre, every curatorial core is a burst, every work a point at the end of a ray.
   The eleven works of Sala 2 are asterisks: from each of them the connections reach the other works of the exhibition,
   and every connection is drawn with the grammar of the thesis: category → texture of the line, type → what the line does, relevance → weight. */
(() => {
  const T = window.AST_TREE, NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s), f = n => (+n).toFixed(1);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* the grammar, simplified (20.11.2026): four categories, each answering one question; affinity is the neutral bond,
     only contrast and sequence are marked; relevance has two levels, key connections and the others */
  const CAT = { tema: 'Tema', materia: 'Materia', gesto: 'Gesto', contesto: 'Contesto' };
  const TYP = { affinity: 'Affinità', contrast: 'Contrasto', sequence: 'Sequenza' };
  const HINT = { tema: 'di che cosa parlano? temi, idee, riferimenti', materia: 'con che cosa sono fatte? materiali e caratteristiche fisiche', gesto: 'come sono fatte? gesti, processi, modi di lavorare', contesto: 'dove e quando? luoghi, territori, periodi',
    affinity: 'condividono qualcosa: è il legame di base, senza segno', contrast: 'posizioni opposte, in tensione', sequence: 'una conduce all’altra: il filo da seguire' };
  const CAT4 = { theme: 'tema', concept: 'tema', material: 'materia', practice: 'gesto', place: 'contesto', time: 'contesto' };
  const REL2 = r => r >= 3 ? 2 : 1;

  /* ---------- data ---------- */
  const W = T.works.map(w => Object.assign({}, w)), byA = {}; W.forEach(w => { byA[w.a] = w; });
  const links = [];
  T.works.length && (window.AST_TREE_LINKS || []).forEach(([a, b, cat, type, rel, r]) => { if (byA[a] && byA[b]) links.push({ a, b, cat: CAT4[cat] || cat, type, rel: REL2(rel), r, inside: false }); });
  (window.AST_LINKS || []).forEach(l => { if (byA[l.a] && byA[l.b]) links.push({ a: l.a, b: l.b, cat: CAT4[l.cat] || l.cat, type: l.type, rel: REL2(l.rel), r: l.content_it || l.content, inside: true }); });
  links.forEach((l, i) => { l.id = i; });
  const S2 = W.filter(w => w.s2);

  /* ---------- layout: a radial tree ---------- */
  // the eleven Sala 2 works sit on an inner ring, near their core; the rest of the exhibition on the outer ring.
  // So every Sala 2 work becomes an asterisk whose rays reach out to the works it speaks with.
  const SIZE = 1700, C = SIZE / 2, RW = 590, RH = 440, RS = 250;
  const GROUPS = [['corpo', ['mano', 'carto']], ['riposo'], ['liberta'], ['incanto'], ['scarto'], ['immagine'], ['processione'], ['tracce']];
  const coreName = id => T.cores.find(c => c.id === id).name;
  const P = {}, HUB = {};
  (function layout() {
    const outer = W.filter(w => !w.s2), GAP = 1.6, total = outer.length + GROUPS.length * GAP; let s = GAP / 2;
    const ang = slot => -Math.PI / 2 + slot / total * 2 * Math.PI;
    GROUPS.forEach(([g, subs]) => {
      const g0 = s;
      (subs || [g]).forEach((c, ci) => {
        const ws = outer.filter(w => w.core === c), start = s;
        ws.forEach(w => { const a = ang(s + .5); w.ang = a; P[w.a] = [C + RW * Math.cos(a), C + RW * Math.sin(a)]; s += 1; });
        const a0 = ang(start + .5), a1 = ang(s - .5), am = (a0 + a1) / 2, r = subs ? RH + 30 : RH;
        HUB[c] = { a: am, a0, a1, p: [C + r * Math.cos(am), C + r * Math.sin(am)] };
        // the Sala 2 works of this core, on the inner ring, spread over the core's angle
        const s2 = W.filter(w => w.s2 && w.core === c), span = Math.min(a1 - a0, s2.length * .3);
        s2.forEach((w, i) => { const a = s2.length === 1 ? am : am - span / 2 + span * i / (s2.length - 1); w.ang = a; P[w.a] = [C + RS * Math.cos(a), C + RS * Math.sin(a)]; });
        if (subs && ci < subs.length - 1) s += .6;
      });
      if (subs) { const am = (ang(g0 + .5) + ang(s - .5)) / 2; HUB[g] = { a: am, p: [C + (RH - 110) * Math.cos(am), C + (RH - 110) * Math.sin(am)] }; }
      s += GAP;
    });
  })();

  /* ---------- drawing ---------- */
  const F = { cats: new Set(Object.keys(CAT)), types: new Set(Object.keys(TYP)), scope: 'all', lines: 'rays' };
  let focus = null; // a work (name) or null
  const visible = l => F.cats.has(l.cat) && F.types.has(l.type) && (F.scope === 'all' || (F.scope === 'out' ? !l.inside : l.inside));
  const ctrl = (p, q, inside) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (!inside) return m; const k = .55; return [m[0] + (C - m[0]) * k, m[1] + (C - m[1]) * k]; };
  const qpt = (p, c, q, u) => [(1 - u) ** 2 * p[0] + 2 * (1 - u) * u * c[0] + u * u * q[0], (1 - u) ** 2 * p[1] + 2 * (1 - u) * u * c[1] + u * u * q[1]];
  const qtan = (p, c, q, u) => { const x = 2 * (1 - u) * (c[0] - p[0]) + 2 * u * (q[0] - c[0]), y = 2 * (1 - u) * (c[1] - p[1]) + 2 * u * (q[1] - c[1]), d = Math.hypot(x, y) || 1; return [x / d, y / d]; };
  const sub = (p, c, q, u0, u1) => { const n = 14; let d = ''; for (let i = 0; i <= n; i++) { const pt = qpt(p, c, q, u0 + (u1 - u0) * i / n); d += (i ? 'L' : 'M') + f(pt[0]) + ',' + f(pt[1]); } return d; };
  // the textures: thin lines, as in the asterisk of the landing
  function stroke(d, cat, w) {
    const base = `fill="none" stroke="var(--ink)" stroke-linecap="butt"`;
    switch (cat) {
      case 'concept': return `<path d="${d}" ${base} stroke-width="${w}" stroke-dasharray="9 5"/>`;
      case 'material': return `<path d="${d}" ${base} stroke-width="${w + 3.6}"/><path d="${d}" fill="none" stroke="var(--paper)" stroke-width="${3.6 - w * .2}"/>`;
      case 'place': return `<path d="${d}" fill="none" stroke="var(--ink)" stroke-linecap="round" stroke-width="${w * 1.9}" stroke-dasharray="0.01 6"/>`;
      case 'time': return `<path d="${d}" ${base} stroke-width="${w}"/><path d="${d}" ${base} stroke-width="9" stroke-dasharray="${Math.max(1.1, w * .9)} 8"/>`;
      case 'practice': return `<path d="${d}" ${base} stroke-width="${w}" stroke-dasharray="12 4 2 4"/>`;
      default: return `<path d="${d}" ${base} stroke-width="${w}"/>`;
    }
  }
  const WREL = [0, .9, 1.5, 2.3];
  function linkSvg(l, p, c, q) {
    const w = WREL[l.rel]; let g = '';
    if (l.type === 'contrast') {
      g += stroke(sub(p, c, q, 0, .43), l.cat, w) + stroke(sub(p, c, q, .57, 1), l.cat, w);
      [.43, .57].forEach(u => { const m = qpt(p, c, q, u), t = qtan(p, c, q, u), n = [-t[1], t[0]]; g += `<path d="M${f(m[0] + n[0] * 8)},${f(m[1] + n[1] * 8)} L${f(m[0] - n[0] * 8)},${f(m[1] - n[1] * 8)}" stroke="var(--ink)" stroke-width="1.4"/>`; });
    } else {
      g += stroke(`M${f(p[0])},${f(p[1])} Q${f(c[0])},${f(c[1])} ${f(q[0])},${f(q[1])}`, l.cat, w);
      if (l.type === 'sequence') { const m = qpt(p, c, q, .5), t = qtan(p, c, q, .5), n = [-t[1], t[0]];
        g += `<path d="M${f(m[0] - t[0] * 7 + n[0] * 7)},${f(m[1] - t[1] * 7 + n[1] * 7)} L${f(m[0] + t[0] * 3)},${f(m[1] + t[1] * 3)} L${f(m[0] - t[0] * 7 - n[0] * 7)},${f(m[1] - t[1] * 7 - n[1] * 7)}" fill="none" stroke="var(--ink)" stroke-width="1.5"/>`; }
    }
    return g;
  }
  // a ray of the asterisk: a short stretch of the connection, from the Sala 2 work towards the other work
  function ray(l, from, to, leads) {
    const d = [to[0] - from[0], to[1] - from[1]], n0 = Math.hypot(d[0], d[1]) || 1, u = [d[0] / n0, d[1] / n0], len = [0, 34, 48, 64][l.rel];
    const e = [from[0] + u[0] * (len + 10), from[1] + u[1] * (len + 10)], s0 = [from[0] + u[0] * 10, from[1] + u[1] * 10], w = WREL[l.rel], nn = [-u[1], u[0]];
    let g = stroke(`M${f(s0[0])},${f(s0[1])} L${f(e[0])},${f(e[1])}`, l.cat, w);
    if (l.type === 'contrast') g += `<path d="M${f(e[0] + nn[0] * 7)},${f(e[1] + nn[1] * 7)} L${f(e[0] - nn[0] * 7)},${f(e[1] - nn[1] * 7)}" stroke="var(--ink)" stroke-width="1.4"/>`;
    if (l.type === 'sequence') { const dir = leads ? 1 : -1, tip = leads ? [e[0] + u[0] * 4, e[1] + u[1] * 4] : [e[0] - u[0] * 6, e[1] - u[1] * 6];
      g += `<path d="M${f(tip[0] - dir * u[0] * 8 + nn[0] * 6)},${f(tip[1] - dir * u[1] * 8 + nn[1] * 6)} L${f(tip[0])},${f(tip[1])} L${f(tip[0] - dir * u[0] * 8 - nn[0] * 6)},${f(tip[1] - dir * u[1] * 8 - nn[1] * 6)}" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`; }
    return g;
  }
  // an asterisk, for the Sala 2 works (8 thin rays, like the mark)
  const ast = (p, r, w = 1.4) => [0, 45, 90, 135].map(a => { const x = Math.cos(a * Math.PI / 180) * r, y = Math.sin(a * Math.PI / 180) * r; return `<path d="M${f(p[0] - x)},${f(p[1] - y)} L${f(p[0] + x)},${f(p[1] + y)}" stroke="var(--ink)" stroke-width="${w}"/>`; }).join('');

  /* an arm of an artist's asterisk, drawn like the lines of the Pioneer pulsar map:
     a thin line from the centre, then a code of dashes and ticks that says the CATEGORY,
     and an ending that says the TYPE (contrast: a bar across; sequence: an arrow on the work that leads, a ring on the one that follows).
     Its length says the RELEVANCE. */
  // four signs in the language of the landing asterisk: thin lines that differ in how they are drawn, not in a code to learn
  const ALEN = [0, 62, 108];
  function body(cat, x0, x1, sw, k) {
    const ln = d => `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (cat === 'materia') return ln(`M${f(x0)},${f(-1.9 * k)}H${f(x1)}M${f(x0)},${f(1.9 * k)}H${f(x1)}`);
    if (cat === 'gesto') { const st = 4.6 * k, a = 2.8 * k; let d = `M${f(x0)},0H${f(x0 + 6 * k)}`, x = x0 + 6 * k, i = 0; while (x + st <= x1) { x += st; d += `L${f(x)},${f(i++ % 2 ? a : -a)}`; } d += `L${f(x1)},0`; return ln(d); }
    if (cat === 'contesto') return `<path d="M${f(x0 + 1)},0H${f(x1)}" fill="none" stroke="var(--ink)" stroke-width="${f(sw * 2.2)}" stroke-linecap="round" stroke-dasharray="0.01 ${f(4.6 * k)}"/>`;
    return ln(`M${f(x0)},0H${f(x1)}`);
  }
  function arm(p, u, l, leads, k = 1) {
    const L = ALEN[l.rel] * k, r0 = 3 * k, deg = Math.atan2(u[1], u[0]) * 180 / Math.PI, sw = (l.rel === 2 ? 1.5 : 1) * k;
    let g = body(l.cat, r0, L, sw, k);
    if (l.type === 'contrast') g += `<path d="M${f(L + 2.5 * k)},${f(-7 * k)}V${f(7 * k)}" stroke="var(--ink)" stroke-width="${f(Math.max(sw, 1.3 * k))}"/>`;
    if (l.type === 'sequence') g += leads ? `<path d="M${f(L - 1 * k)},${f(-4.5 * k)}L${f(L + 5 * k)},0L${f(L - 1 * k)},${f(4.5 * k)}" fill="none" stroke="var(--ink)" stroke-width="${f(Math.max(sw, 1.2 * k))}"/>` : `<circle cx="${f(L + 4 * k)}" cy="0" r="${f(3 * k)}" fill="none" stroke="var(--ink)" stroke-width="${f(sw)}"/>`;
    return `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(deg)})">${g}</g>`;
  }
  // the word of the connection, written along the arm (only for the chosen work)
  function armWord(p, u, l, text, k = 1) {
    let deg = Math.atan2(u[1], u[0]) * 180 / Math.PI; const flip = deg > 90 || deg < -90, d = ALEN[l.rel] * k + 12 * k, x = p[0] + u[0] * d, y = p[1] + u[1] * d; if (flip) deg += 180;
    return `<text transform="translate(${f(x)},${f(y)}) rotate(${f(deg)})" text-anchor="${flip ? 'end' : 'start'}" dy="3.5" class="aw">${esc(text)}</text>`;
  }
  const armEnd = (p, u, l, k = 1) => [p[0] + u[0] * (ALEN[l.rel] * k + 6 * k), p[1] + u[1] * (ALEN[l.rel] * k + 6 * k)];
  const unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(d[0], d[1]) || 1; return [d[0] / n, d[1] / n]; };
  const K = w => w.s2 ? 1 : .55;

  function draw() {
    const L = links.filter(visible), lit = l => !focus || l.a === focus || l.b === focus;
    const near = new Set(); if (focus) { near.add(focus); L.forEach(l => { if (l.a === focus) near.add(l.b); if (l.b === focus) near.add(l.a); }); }
    let g = '';
    // the tree: centre → cores → works (thin grey lines)
    g += `<g class="tree">`;
    Object.entries(HUB).forEach(([id, h]) => { const core = T.cores.find(c => c.id === id); const from = core.parent ? HUB[core.parent].p : [C, C];
      g += `<path d="M${f(from[0])},${f(from[1])} L${f(h.p[0])},${f(h.p[1])}"/>`; });
    W.forEach(w => { const from = HUB[w.core].p; g += `<path d="M${f(from[0])},${f(from[1])} L${f(P[w.a][0])},${f(P[w.a][1])}" class="${w.s2 ? 'to-s2' : ''} ${focus && !near.has(w.a) ? 'dim' : ''}"/>`; });
    g += `</g>`;
    // the connections
    g += `<g class="links">`;
    const full = F.lines === 'all' || !!focus;
    L.forEach(l => { const p = P[l.a], q = P[l.b], c = ctrl(p, q, l.inside);
      // overview: only the rays of the asterisks; a work chosen (or "all the lines"): the whole connections
      // every artist is an asterisk: one arm for each connection, pointing at the other work; the thin line between the tips appears when a work is chosen
      const ua = unit(p, l.inside ? c : q), ub = unit(q, l.inside ? c : p), ka = K(byA[l.a]), kb = K(byA[l.b]);
      let art = arm(p, ua, l, true, ka) + arm(q, ub, l, false, kb);
      if (focus && (l.a === focus || l.b === focus)) art += l.a === focus ? armWord(p, ua, l, l.r, ka) : armWord(q, ub, l, l.r, kb);
      if (full) { const ta = armEnd(p, ua, l, ka), tb = armEnd(q, ub, l, kb), cc = l.inside ? ctrl(ta, tb, true) : [(ta[0] + tb[0]) / 2, (ta[1] + tb[1]) / 2];
        art = `<path d="M${f(ta[0])},${f(ta[1])} Q${f(cc[0])},${f(cc[1])} ${f(tb[0])},${f(tb[1])}" fill="none" stroke="var(--ink)" stroke-width=".7" stroke-dasharray="${l.type === 'contrast' ? '1 3' : 'none'}"/>` + art; }
      g += `<g class="lk ${lit(l) ? '' : 'off'}" data-link="${l.id}">${art}<path class="hit" d="${full ? `M${f(p[0])},${f(p[1])} Q${f(c[0])},${f(c[1])} ${f(q[0])},${f(q[1])}` : 'M0,0'}"><title>${esc(l.a)} — ${esc(l.b)} · ${esc(l.r)} (${CAT[l.cat]}, ${TYP[l.type].toLowerCase()})</title></path></g>`; });
    g += `</g>`;
    // centre and cores
    g += `<g class="hubs">${ast([C, C], 16, 1.6)}<text x="${C}" y="${C + 36}" text-anchor="middle" class="root">In Minor Keys</text>`;
    Object.entries(HUB).forEach(([id, h]) => { const name = coreName(id), lines = name.length > 22 ? splitName(name) : [name];
      g += `<circle cx="${f(h.p[0])}" cy="${f(h.p[1])}" r="4.5"/>` + lines.map((t, i) => `<text x="${f(h.p[0])}" y="${f(h.p[1] - 12 - (lines.length - 1 - i) * 15)}" text-anchor="middle" class="core">${esc(t.toUpperCase())}</text>`).join(''); });
    g += `</g>`;
    // the works
    g += `<g class="works">`;
    W.forEach(w => { const p = P[w.a], a = w.ang, deg = a * 180 / Math.PI, flip = Math.cos(a) < 0, rot = flip ? deg + 180 : deg;
      const off = focus && !near.has(w.a), on = focus === w.a;
      const lab = w.s2 ? `<text x="${f(p[0] + Math.cos(a) * 20)}" y="${f(p[1] + Math.sin(a) * 20 + 4)}" text-anchor="${Math.abs(Math.cos(a)) < .3 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'}" class="wl s2">${esc(w.a.toUpperCase())}</text>`
        : `<text transform="translate(${f(p[0] + Math.cos(a) * 16)},${f(p[1] + Math.sin(a) * 16)}) rotate(${f(rot)})" text-anchor="${flip ? 'end' : 'start'}" dy="4" class="wl ${w.s2 ? 's2' : ''}">${esc(w.s2 ? w.a.toUpperCase() : w.a)}</text>`;
      g += `<g class="wk ${w.s2 ? 's2' : ''} ${off ? 'off' : ''} ${on ? 'on' : ''}" data-work="${esc(w.a)}" tabindex="0" role="button" aria-label="${esc(w.a)}">
        <circle cx="${f(p[0])}" cy="${f(p[1])}" r="${w.s2 ? (on ? 5 : 3.6) : 2.2}"/>${on ? `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="11" fill="none" stroke="var(--ink)" stroke-width="1.2"/>` : ''}${lab}<title>${esc(w.a)}</title></g>`; });
    g += `</g>`;
    $('#viz').innerHTML = `<svg viewBox="0 0 ${SIZE} ${SIZE}" xmlns="${NS}" role="img" aria-label="Alberatura di In Minor Keys con i collegamenti delle opere della Sala 2">${g}</svg>`;
    panel(L);
  }
  function splitName(n) { const w = n.split(' '); let a = '', b = ''; for (const x of w) { if ((a + ' ' + x).trim().length <= Math.ceil(n.length / 2) + 3 && !b) a = (a + ' ' + x).trim(); else b = (b + ' ' + x).trim(); } return [a, b]; }

  /* ---------- side panel ---------- */
  const sample = (cat, type, rel = 2, w = 130) => { const k = Math.min(1, (w - 14) / ALEN[2]); return `<svg class="smp" viewBox="0 0 ${w} 22" width="${w}" height="22"><circle cx="3" cy="11" r="2.2"/>${arm([3, 11], [1, 0], { cat, type, rel }, true, k)}</svg>`; };
  function panel(L) {
    let h = '';
    if (!focus) {
      h += `<p class="lb">Come si legge</p><p class="t-body">Al centro la mostra; ogni nucleo dell’alberatura è un’esplosione, ogni opera è alla fine di un raggio. Ogni artista è un asterisco: ha un braccio per ogni collegamento, che punta verso l’altra opera, come le linee della mappa delle pulsar della Pioneer. Le undici opere della Sala 2 sono gli asterischi grandi, sull’anello interno. Clicca un artista per vedere i suoi collegamenti.</p>
        <p class="lb">Categoria · come è disegnato il braccio</p><ul class="lg">${Object.keys(CAT).map(c => `<li>${sample(c, 'affinity')}<span><b>${CAT[c]}</b> ${HINT[c]}</span></li>`).join('')}</ul>
        <p class="lb">Tipo di rapporto · la fine del braccio</p><ul class="lg">${Object.keys(TYP).map(t => `<li>${sample('tema', t)}<span><b>${TYP[t]}</b> ${HINT[t]}</span></li>`).join('')}</ul>
        <p class="lb">Rilevanza · lunghezza e peso del braccio</p><ul class="lg">${[1, 2].map(r => `<li>${sample('tema', 'affinity', r)}<span><b>${['', 'Collegamento', 'Collegamento chiave'][r]}</b></span></li>`).join('')}</ul>
        <p class="lb">Le opere della Sala 2</p><ul class="s2l">${S2.map(w => `<li><button data-work="${esc(w.a)}">${esc(w.a)}<span>${links.filter(l => visible(l) && (l.a === w.a || l.b === w.a)).length}</span></button></li>`).join('')}</ul>`;
    } else {
      const w = byA[focus], mine = L.filter(l => l.a === focus || l.b === focus);
      h += `<button class="back" data-work="">← Tutta l’alberatura</button><p class="lb">${w.s2 ? 'Sala 2 · ' : ''}${esc(coreName(w.core))}</p><h3>${esc(w.a)}</h3><p class="t-body">${esc(w.d)}</p>
        <p class="lb">${mine.length} ${mine.length === 1 ? 'collegamento' : 'collegamenti'}</p>
        <ul class="cl">${mine.map(l => { const o = l.a === focus ? l.b : l.a, ow = byA[o]; return `<li><button data-work="${esc(o)}">${sample(l.cat, l.type, l.rel, 96)}<span><b>${esc(o)}</b>${ow.s2 ? ' · Sala 2' : ''}<span class="h">${esc(l.r)}</span><span class="h">${CAT[l.cat]} · ${TYP[l.type]}${l.type === 'sequence' ? (l.a === focus ? ' (conduce a)' : ' (segue da)') : ''} · ${l.rel === 2 ? 'collegamento chiave' : ''}</span></span></button></li>`; }).join('') || '<li class="h">Nessun collegamento con questi filtri.</li>'}</ul>`;
    }
    $('#panel').innerHTML = h;
  }
  function filters() {
    const chip = (k, v, l, on) => `<button class="chip ${on ? 'on' : ''}" data-f="${k}" data-v="${v}" aria-pressed="${on}">${l}</button>`;
    $('#filters').innerHTML = `<div class="fg"><span class="lb">Categoria</span>${Object.keys(CAT).map(c => chip('cats', c, sample(c, 'affinity', 2, 70) + CAT[c], F.cats.has(c))).join('')}</div>
      <div class="fg"><span class="lb">Rapporto</span>${Object.keys(TYP).map(t => chip('types', t, sample('tema', t, 2, 70) + TYP[t], F.types.has(t))).join('')}</div>
      <div class="fg"><span class="lb">Linee</span>${[['rays', 'Solo i raggi'], ['all', 'Tutte le linee']].map(([v, l]) => chip('lines', v, l, F.lines === v)).join('')}</div>
      <div class="fg"><span class="lb">Collegamenti</span>${[['all', 'Tutti'], ['out', 'Sala 2 → resto della mostra'], ['in', 'Dentro la Sala 2']].map(([v, l]) => chip('scope', v, l, F.scope === v)).join('')}</div>`;
  }
  document.addEventListener('click', e => {
    const fb = e.target.closest('[data-f]');
    if (fb) { const k = fb.dataset.f, v = fb.dataset.v; if (k === 'scope' || k === 'lines') F[k] = v; else { const s = F[k]; if (s.has(v) && s.size > 1) s.delete(v); else if (s.has(v)) { s.clear(); Object.keys(k === 'cats' ? CAT : TYP).forEach(x => s.add(x)); } else s.add(v); } filters(); draw(); return; }
    const wb = e.target.closest('[data-work]'); if (wb) { const n = wb.dataset.work; focus = !n || focus === n ? null : n; draw(); return; }
    const lk = e.target.closest('[data-link]'); if (lk) { const l = links[+lk.dataset.link]; focus = byA[l.a].s2 ? l.a : l.b; draw(); return; }
    if (e.target.closest('#viz')) { focus = null; draw(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && focus) { focus = null; draw(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.wk')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  // export
  $('#dl').addEventListener('click', () => { const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue('--ink').trim(), paper = css.getPropertyValue('--paper').trim(), muted = css.getPropertyValue('--muted').trim();
    let s = $('#viz svg').outerHTML.replace(/var\(--ink\)/g, ink).replace(/var\(--paper\)/g, paper);
    s = s.replace('<svg ', `<svg width="${SIZE}" height="${SIZE}" `).replace(/<g class="tree">/, `<rect width="100%" height="100%" fill="${paper}"/><g class="tree" stroke="${muted}" stroke-width=".7" fill="none">`)
      .replace(/class="root"/g, 'font-size="15" font-family="Arial" text-transform="uppercase"').replace(/class="core"/g, 'font-size="12" font-family="Arial" font-weight="bold"').replace(/class="wl s2"/g, 'font-size="12" font-family="Arial" font-weight="bold"').replace(/class="wl "/g, `font-size="11" font-family="Arial" fill="${muted}"`).replace(/<path class="hit"[^>]*>.*?<\/path>/g, '');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml' })); a.download = 'asterism-alberatura.svg'; document.body.appendChild(a); a.click(); a.remove(); });
  filters(); draw();
})();
