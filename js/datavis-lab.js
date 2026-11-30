/* Asterism — data vis lab: compare the variants of the grammar, choose one per family, preview it on Sala 2.
   The choice is kept in the browser (localStorage 'asterism-grammar') and read by the map of the platform. */
(() => {
  const G = window.ASTGRAMMAR, D = window.AST_DATA;
  const $ = s => document.querySelector(s);
  const svgw = (vb, inner, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
  const ch = () => G.choice;
  const mix = o => Object.assign({}, ch(), o);

  // a pair of asterisks reaching for each other: the basic unit of the map
  function pair(l, c, wpx = 300, h = 70) {
    const k = 1, hubR = 0, len = wpx * .2, y = h / 2, a = [wpx * .17, y], b = [wpx * .83, y];
    const ta = [a[0] + G.reach(l, 'a', k, hubR, len, c) + 4, y], tb = [b[0] - G.reach(l, 'b', k, hubR, len, c) - 4, y];
    const m = (ta[0] + tb[0]) / 2;
    const hair = l.type === 'contrast' ? `<path d="M${ta[0]},${y} H${m - 7} M${m + 7},${y} H${tb[0]}" stroke="var(--ink)" stroke-width=".9" opacity=".55"/>` : `<path d="M${ta[0]},${y} H${tb[0]}" stroke="var(--ink)" stroke-width=".9" opacity=".55"/>`;
    return svgw(`0 0 ${wpx} ${h}`, hair + G.arm(a, [1, 0], l, 'a', k, hubR, len, c) + G.arm(b, [-1, 0], l, 'b', k, hubR, len, c) + G.hub(a, hubR, undefined, k, false, c) + G.hub(b, hubR, undefined, k, false, c));
  }
  // one asterisk with n rays: irregular angles and uneven lengths, like the asterisk of the landing (seeded, so it does not change at every click)
  function star(n, l, c, size = 150, num) {
    const k = 1, len = size * .34, p = [size / 2, size / 2]; let seed = n * 97 + 13; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const dirs = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n + (n > 1 ? (rnd() - .5) * .45 : 0); return [Math.cos(a), Math.sin(a)]; });
    const rels = [3, 2, 3, 1, 2, 3, 1, 2];
    const ls = Array.isArray(l) ? l : Array.from({ length: n }, (_, i) => Object.assign({}, l, { rel: l.rel === 'mix' ? rels[i % 8] : l.rel }));
    return svgw(`0 0 ${size} ${size}`, dirs.map((d, i) => G.arm(p, d, ls[i], 'a', k, 0, len, c)).join('') + G.hub(p, 0, num, k, false, c));
  }
  const card = (fam, key, v, art) => `<button type="button" class="vcard ${ch()[fam] === key ? 'on' : ''}" data-fam="${fam}" data-key="${key}" aria-pressed="${ch()[fam] === key}">
      <span class="vart">${art}</span><span class="vtx"><b>${({ even: 'A', direct: 'B', rose: 'C' })[key] || key} · ${v.name}</b><span>${v.why}</span></span>${ch()[fam] === key ? '<span class="vsel">Scelta</span>' : ''}</button>`;

  function sections() {
    // 01 the asterisk
    const hubCards = Object.entries(G.HUB).map(([k, v]) => card('hub', k, v, star(6, { cat: 'theme', type: 'affinity', rel: 'mix' }, mix({ hub: k }), 150, 9))).join('');
    const growth = [1, 2, 3, 4, 5, 6, 8].map(n => `<figure>${star(n, { cat: 'theme', type: 'affinity', rel: 'mix' }, ch(), 120)}<figcaption>${n} ${n === 1 ? 'collegamento' : 'collegamenti'}</figcaption></figure>`).join('');
    const spreadCards = [['even', { name: 'Raggi a raggiera, verso le opere', why: 'distribuiti attorno al centro e ruotati verso le opere collegate; una linea sottile unisce le punte (l’asterismo)' }],
      ['direct', { name: 'Raggi dritti verso l’opera', why: 'ogni raggio punta esattamente all’altra opera: preciso, ma se le opere stanno da una parte sola l’asterisco diventa un ventaglio' }],
      ['rose', { name: 'Rosa delle categorie', why: 'ogni categoria ha la sua direzione, come gli assi di un radar: la forma dell’asterisco dice subito che tipo di relazioni ha l’opera. L’opera collegata è il numero scritto sul raggio, come sulla mappa dell’Apollo 11' }]]
      .map(([k, v]) => card('spread', k, v, demoSpread(k))).join('');
    $('#s-star').innerHTML = `<h3 class="sub">Il modello · dove puntano i raggi</h3><div class="vrow">${spreadCards}</div><h3 class="sub">Come cresce</h3><div class="grow">${growth}</div><h3 class="sub">Il centro</h3><div class="vrow">${hubCards}</div>`;

    // 02 categories → body
    $('#s-cat').innerHTML = G.CATS.map(c => `<div class="fam"><div class="fam-h"><b>${G.NAMES[c]}</b><span>${G.HINTS[c]}</span></div>
      <div class="vrow">${Object.entries(G.BODY[c]).map(([k, v]) => card(c, k, v, `<span class="arm1">${pair({ cat: c, type: 'affinity', rel: 2 }, mix({ [c]: k, affinity: 'A' }), 260, 56)}</span>${star(5, { cat: c, type: 'affinity', rel: 'mix' }, mix({ [c]: k }), 120)}`)).join('')}</div></div>`).join('');

    // 03 types → tip
    $('#s-type').innerHTML = G.TYPES.map(y => `<div class="fam"><div class="fam-h"><b>${G.NAMES[y]}</b><span>${G.HINTS[y]}</span></div>
      <div class="vrow">${Object.entries(G.TIP[y]).map(([k, v]) => card(y, k, v, pair({ cat: 'theme', type: y, rel: 2 }, mix({ [y]: k }), 300, 70))).join('')}</div></div>`).join('');

    // 04 relevance
    $('#s-rel').innerHTML = `<div class="vrow">${Object.entries(G.REL).map(([k, v]) => card('rel', k, v, `<span class="rels">${[1, 2, 3].map(r => pair({ cat: 'theme', type: 'affinity', rel: r }, mix({ rel: k }), 260, 44)).join('')}</span>`)).join('')}</div>`;

    // 05 the chosen grammar: categories × types
    $('#s-matrix').innerHTML = `<table class="mx"><thead><tr><th></th>${G.TYPES.map(y => `<th>${G.NAMES[y]}</th>`).join('')}</tr></thead><tbody>
      ${G.CATS.map(c => `<tr><th>${G.NAMES[c]}</th>${G.TYPES.map(y => `<td>${pair({ cat: c, type: y, rel: 2 }, ch(), 260, 56)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

    // 06 preview on Sala 2
    $('#s-preview').innerHTML = preview();
    const sum = ['hub', 'spread', ...G.CATS, ...G.TYPES, 'rel'].map(f => `${G.NAMES[f] || ({ hub: 'Centro',  rel: 'Rilevanza', spread: 'Modello' })[f]} ${({ even: 'raggiera', direct: 'verso l’opera', rose: 'rosa delle categorie' })[ch()[f]] || ch()[f]}`).join(' · ');
    $('#summary').textContent = sum;
  }
  function demoSpread(mode) {
    const p = [130, 80], targets = [[250, 30], [250, 60], [240, 140], [20, 125], [30, 22]], nums = [4, 6, 10, 2, 11];
    const ls = [{ cat: 'theme', type: 'affinity', rel: 3 }, { cat: 'practice', type: 'sequence', rel: 3 }, { cat: 'theme', type: 'affinity', rel: 2 }, { cat: 'place', type: 'affinity', rel: 2 }, { cat: 'concept', type: 'contrast', rel: 1 }];
    const c = mix({ spread: mode }), d = G.spread(p, targets, mode, ls.map(l => l.cat));
    let g = targets.map((t, i) => `<circle cx="${t[0]}" cy="${t[1]}" r="3.5" fill="var(--muted)"/><text x="${t[0] + 6}" y="${t[1] + 3}" font-size="9" fill="var(--muted)" style="font-family:var(--sans)">${nums[i]}</text>`).join('');
    g += d.map((v, i) => G.arm(p, v, ls[i], 'a', 1, 0, 46, c) + (mode === 'rose' ? G.label(p, v, ls[i], 'a', 1, 46, nums[i], c) : '')).join('') + G.hub(p, 0, undefined, 1, false, c);
    if (mode !== 'rose') g = d.map((v, i) => { const e = G.reach(ls[i], 'a', 1, 0, 46, c) + 3; return `<path d="M${p[0] + v[0] * e},${p[1] + v[1] * e} L${targets[i][0]},${targets[i][1]}" stroke="var(--ink)" stroke-width=".6" opacity=".35"/>`; }).join('') + g;
    return svgw('0 0 270 160', g);
  }
  // Sala 2 as a ring, with the chosen grammar (the same data as the platform: the cores of the alberatura + the links read from the texts)
  function linksData() {
    const ws = D.works.list, L = (window.AST_LINKS || []).map(l => Object.assign({}, l)), seen = new Set(L.map(l => [l.a, l.b].sort().join('|')));
    ws.forEach((a, i) => ws.slice(i + 1).forEach(b => { const s = (a.cores || []).filter(c => (b.cores || []).includes(c)); const k = [a.artist, b.artist].sort().join('|');
      if (s.length && !seen.has(k)) { L.push({ a: a.artist, b: b.artist, cat: 'theme', type: 'affinity', rel: 2 }); seen.add(k); } }));
    return L;
  }
  function preview() {
    const pl = D.plans['sala-2'], S = .5, W = pl.w * S, H = pl.h * S, k = 1, len = 52, rose = ch().spread === 'rose';
    const P = {}; D.works.list.forEach(w => { const sp = pl.spots[w.pos]; if (sp) P[w.artist] = { p: [sp[0] * S, sp[1] * S], w }; });
    const L = linksData().filter(l => P[l.a] && P[l.b]), dir = {};
    Object.values(P).forEach(({ p, w }) => { const mine = L.filter(l => l.a === w.artist || l.b === w.artist);
      const d = G.spread(p, mine.map(l => P[l.a === w.artist ? l.b : l.a].p), ch().spread, mine.map(l => l.cat));
      mine.forEach((l, i) => { dir[l.a + '|' + l.b + '|' + w.artist] = d[i]; }); });
    let hairs = '', arms = '', hubs = '';
    L.forEach(l => { const A = P[l.a], B = P[l.b], da = dir[l.a + '|' + l.b + '|' + l.a], db = dir[l.a + '|' + l.b + '|' + l.b];
      arms += G.arm(A.p, da, l, 'a', k, 0, len) + G.arm(B.p, db, l, 'b', k, 0, len);
      if (rose) { arms += G.label(A.p, da, l, 'a', k, len, B.w.pos) + G.label(B.p, db, l, 'b', k, len, A.w.pos); return; }
      const ea = G.reach(l, 'a', k, 0, len) + 3, eb = G.reach(l, 'b', k, 0, len) + 3, ta = [A.p[0] + da[0] * ea, A.p[1] + da[1] * ea], tb = [B.p[0] + db[0] * eb, B.p[1] + db[1] * eb];
      hairs += `<path d="M${ta[0]},${ta[1]} L${tb[0]},${tb[1]}" pathLength="100" ${l.type === 'contrast' ? 'stroke-dasharray="43 14 43"' : ''} stroke="var(--ink)" stroke-width=".6" opacity=".35"/>`; });
    Object.values(P).forEach(({ p, w }) => { hubs += G.hub(p, 0, w.pos, k, false); });
    return `<svg id="preview-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><image href="${pl.src}" width="${W}" height="${H}" opacity=".13"/>${hairs}${arms}${hubs}</svg>
      <p class="pvcap">Le 11 opere sulla pianta della Sala 2, con i loro collegamenti. ${rose ? 'Ogni raggio porta scritto il numero dell’opera a cui è collegato.' : 'La linea sottile unisce i raggi delle due opere collegate.'}</p>`;
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-fam]'); if (b) { G.set(b.dataset.fam, b.dataset.key); sections(); return; }
    if (e.target.closest('#reset')) { G.reset(); sections(); return; }
    const dl = e.target.closest('[data-dl]'); if (dl) { download(dl.dataset.dl); }
  });
  // export: the matrix or the preview as SVG (for Figma and the thesis), the choice as JSON
  function download(what) {
    let name, data, type = 'image/svg+xml';
    const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue('--ink').trim(), paper = css.getPropertyValue('--paper').trim(), muted = css.getPropertyValue('--muted').trim();
    const fix = s => s.replace(/var\(--ink\)/g, ink).replace(/var\(--paper\)/g, paper).replace(/var\(--muted\)/g, muted).replace(/var\(--sans\)/g, 'Akzidenz-Grotesk Next, Inter, Arial');
    if (what === 'json') { name = 'asterism-grammatica.json'; data = JSON.stringify(ch(), null, 2); type = 'application/json'; }
    else if (what === 'preview') { name = 'asterism-sala2.svg'; data = fix(document.getElementById('preview-svg').outerHTML.replace('class="pl"', 'font-size="12" font-family="Akzidenz-Grotesk Next, Inter, Arial"')); }
    else { // matrix: rebuild it as one SVG
      const cw = 280, rh = 70, lw = 140; let g = '';
      G.TYPES.forEach((y, j) => { g += `<text x="${lw + j * cw + 20}" y="24" font-size="13" font-family="Akzidenz-Grotesk Next, Inter, Arial">${G.NAMES[y].toUpperCase()}</text>`; });
      G.CATS.forEach((c, i) => { g += `<text x="0" y="${40 + i * rh + rh / 2 + 4}" font-size="13" font-family="Akzidenz-Grotesk Next, Inter, Arial">${G.NAMES[c].toUpperCase()}</text>`;
        G.TYPES.forEach((y, j) => { g += `<g transform="translate(${lw + j * cw},${40 + i * rh})">${pair({ cat: c, type: y, rel: 2 }, ch(), 260, rh).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`; }); });
      name = 'asterism-grammatica.svg'; data = fix(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${lw + 3 * cw} ${40 + 6 * rh}" width="${lw + 3 * cw}" height="${40 + 6 * rh}"><rect width="100%" height="100%" fill="${paper}"/>${g}</svg>`);
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  sections();
})();
