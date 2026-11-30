/* Asterism — the visual grammar of the connections (data vis).
   Drawn in the language of the asterisk of the landing: thin black lines of the same weight, straight, meeting in a point,
   at irregular angles and of uneven lengths; some lines run on through the centre.
   A work is an asterisk; every connection is one of its rays, pointing at the other work.
     category (the sign, 6 families)      → the TEXTURE of the ray (continuous, dashed, double, dotted, ticked, dash-dot)
     type (how the sign behaves, 3 types) → what the ray DOES (stops, runs on through the centre, leaves the centre…)
     relevance (1–3)                       → the LENGTH of the ray (as in the landing: long and short rays)
   Each family has two or three variants (A, B, C) to compare; the chosen ones are kept in `choice`.
   Used by the lab (datavis-lab.html) and, once chosen, by the map of the platform. */
window.ASTGRAMMAR = (() => {
  const f = n => (+n).toFixed(2);
  const CATS = ['theme', 'concept', 'material', 'place', 'time', 'practice'];
  const TYPES = ['affinity', 'contrast', 'sequence'];
  const NAMES = { theme: 'Tematica', concept: 'Concettuale', material: 'Materiale', place: 'Geografica', time: 'Temporale', practice: 'Pratica', affinity: 'Affinità', contrast: 'Contrasto', sequence: 'Sequenza' };
  const HINTS = {
    theme: 'condivisione di temi o questioni', concept: 'idee, significati o riferimenti comuni', material: 'materiali, tecniche o caratteristiche fisiche',
    place: 'luoghi, territori, provenienze o contesti', time: 'periodi, durate o rapporti tra temporalità', practice: 'modalità operative, gesti, processi o approcci',
    affinity: 'i due elementi condividono qualcosa', contrast: 'assumono posizioni opposte o entrano in tensione', sequence: 'un elemento conduce a un altro'
  };
  // a straight stroke from x=a to x=b on the ray, with a dash pattern (in units of k)
  const seg = (a, b, sw, dash, cap = 'butt') => `<path d="M${f(a)},0 H${f(b)}" fill="none" stroke="var(--ink)" stroke-width="${f(sw)}" stroke-linecap="${cap}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;

  /* ---- textures: (s, e) start/end along the ray, sw = line weight, k = unit ---- */
  const BODY = {
    theme: {
      A: { name: 'Linea continua', why: 'il raggio dell’asterisco così com’è: il tema è la base comune', draw: (s, e, sw) => seg(s, e, sw) },
      B: { name: 'Linea con punto finale', why: 'la linea continua che si chiude in un punto, come una stella', draw: (s, e, sw, k) => seg(s, e - 2.4 * k, sw) + `<circle cx="${f(e - 2.4 * k)}" cy="0" r="${f(2.4 * k)}"/>` }
    },
    concept: {
      A: { name: 'Tratteggio lungo', why: 'un’idea si legge a intermittenza: la linea c’è ma non è piena', draw: (s, e, sw, k) => seg(s, e, sw, `${f(7 * k)} ${f(4 * k)}`) },
      B: { name: 'Tratteggio corto', why: 'più rarefatto, quasi un sussurro', draw: (s, e, sw, k) => seg(s, e, sw, `${f(3 * k)} ${f(3.5 * k)}`) }
    },
    material: {
      A: { name: 'Doppia linea', why: 'due fili paralleli, come una cucitura o una trama', draw: (s, e, sw, k) => `<g transform="translate(0,${f(-2.2 * k)})">${seg(s, e, sw * .7)}</g><g transform="translate(0,${f(2.2 * k)})">${seg(s, e, sw * .7)}</g>` },
      B: { name: 'Tripla linea', why: 'più fili insieme fanno una materia', draw: (s, e, sw, k) => [-1, 0, 1].map(i => `<g transform="translate(0,${f(i * 2.6 * k)})">${seg(s, e, sw * .55)}</g>`).join('') }
    },
    place: {
      A: { name: 'Puntinato', why: 'tappe di un percorso, punti su una carta', draw: (s, e, sw, k) => seg(s + sw, e, sw * 1.35, `0.01 ${f(4.2 * k)}`, 'round') },
      B: { name: 'Linea con spillo', why: 'il segno di un luogo sulla mappa: una linea che finisce in un cerchio', draw: (s, e, sw, k) => seg(s, e - 4 * k, sw) + `<circle cx="${f(e - 2 * k)}" cy="0" r="${f(3 * k)}" fill="var(--paper)" stroke="var(--ink)" stroke-width="${f(sw * .8)}"/>` }
    },
    time: {
      A: { name: 'Linea con tacche', why: 'una linea del tempo, con le sue scansioni', draw: (s, e, sw, k) => seg(s, e, sw) + seg(s + 5 * k, e, 7 * k, `${f(sw * .8)} ${f(6 * k)}`) },
      B: { name: 'Tratti che crescono', why: 'il tempo che passa: segmenti sempre più lunghi', draw: (s, e, sw, k) => { let o = '', x = s, l = 2.5 * k; while (x < e) { o += seg(x, Math.min(x + l, e), sw); x += l + 2.5 * k; l *= 1.5; } return o; } }
    },
    practice: {
      A: { name: 'Tratto-punto', why: 'un gesto ripetuto: lungo, breve, lungo', draw: (s, e, sw, k) => seg(s, e, sw, `${f(9 * k)} ${f(3 * k)} ${f(1.5 * k)} ${f(3 * k)}`) },
      B: { name: 'Linea spezzata', why: 'il movimento della mano che lavora', draw: (s, e, sw, k) => { const st = 5 * k, n = Math.max(2, Math.round((e - s) / st)); let d = `M${f(s)},0`; for (let i = 1; i <= n; i++) d += ` L${f(s + i * (e - s) / n)},${f(i === n ? 0 : (i % 2 ? -2.6 * k : 2.6 * k))}`; return `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="${f(sw * .8)}" stroke-linejoin="round"/>`; } }
    }
  };

  /* ---- types: what the ray does. back = how far it runs on behind the centre (share of its length); gap = it leaves the centre ---- */
  const TIP = {
    affinity: {
      A: { name: 'Raggio semplice', why: 'il raggio parte dal centro e si ferma: nessun attrito', back: 0, draw: () => '', len: () => 0 }
    },
    contrast: {
      A: { name: 'Attraversa il centro', why: 'la linea passa oltre il centro e prosegue dall’altra parte: due direzioni opposte, come nell’asterisco della home', back: .55, draw: () => '', len: () => 0 },
      B: { name: 'Barretta finale', why: 'il raggio si ferma contro un breve segno trasversale', back: 0, draw: (role, e, sw, k) => `<path d="M${f(e)},${f(-5 * k)} V${f(5 * k)}" stroke="var(--ink)" stroke-width="${f(sw)}"/>`, len: (role, sw) => sw / 2 }
    },
    sequence: {
      A: { name: 'Freccia aperta', why: 'il raggio di chi conduce finisce con una piccola freccia; chi segue ha un raggio semplice', back: 0, draw: (role, e, sw, k) => role === 'a' ? `<path d="M${f(e - 5 * k)},${f(-4 * k)} L${f(e)},0 L${f(e - 5 * k)},${f(4 * k)}" fill="none" stroke="var(--ink)" stroke-width="${f(sw)}" stroke-linejoin="miter"/>` : '', len: () => 0 },
      B: { name: 'Staccato dal centro', why: 'il raggio di chi conduce si stacca dal centro e parte: è già in movimento', back: 0, gapA: 7, draw: () => '', len: () => 0 }
    }
  };
  // relevance
  const REL = {
    A: { name: 'Lunghezza', why: 'raggi lunghi e corti, come nell’asterisco della home: più conta, più è lungo', sw: () => 2, l: r => [0, .55, .8, 1.15][r] },
    B: { name: 'Spessore', why: 'tutti i raggi lunghi uguali, più conta più la linea è spessa', sw: r => [0, 1.3, 2.2, 3.4][r], l: () => .9 },
    C: { name: 'Lunghezza e spessore', why: 'le due cose insieme: più evidente, ma meno pulito', sw: r => [0, 1.4, 2.1, 3][r], l: r => [0, .6, .85, 1.1][r] }
  };
  // the centre
  const HUB = {
    A: { name: 'Solo il punto d’incontro', why: 'come nella home: le linee si incontrano e basta; il numero dell’opera accanto', r: 0, draw: (p, r, n, k, on) => `${n !== undefined ? `<text x="${f(p[0] + 5 * k)}" y="${f(p[1] - 5 * k)}" font-size="${f(10 * k)}" style="font-family:var(--sans);font-weight:500">${n}</text>` : ''}${on ? `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(9 * k)}" fill="none" stroke="var(--ink)" stroke-width="${f(1.2 * k)}"/>` : ''}` },
    B: { name: 'Piccolo punto', why: 'un punto pieno segna l’opera dove le linee si incontrano', r: 0, draw: (p, r, n, k, on) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(2.8 * k)}"/>${n !== undefined ? `<text x="${f(p[0] + 6 * k)}" y="${f(p[1] - 6 * k)}" font-size="${f(10 * k)}" style="font-family:var(--sans);font-weight:500">${n}</text>` : ''}${on ? `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(9 * k)}" fill="none" stroke="var(--ink)" stroke-width="${f(1.2 * k)}"/>` : ''}` },
    C: { name: 'Anello con numero', why: 'come la pianta della sala: il numero al centro, i raggi partono dal bordo', r: 8, draw: (p, r, n, k, on) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(8 * k)}" fill="${on ? 'var(--ink)' : 'var(--paper)'}" stroke="var(--ink)" stroke-width="${f(1.2 * k)}"/>${n !== undefined ? `<text x="${f(p[0])}" y="${f(p[1] + 3.3 * k)}" text-anchor="middle" font-size="${f(9 * k)}" fill="${on ? 'var(--paper)' : 'var(--ink)'}" style="font-family:var(--sans);font-weight:500">${n}</text>` : ''}` }
  };

  const DEFAULT = { theme: 'A', concept: 'A', material: 'A', place: 'A', time: 'A', practice: 'A', affinity: 'A', contrast: 'A', sequence: 'A', rel: 'A', hub: 'A', spread: 'even' };
  const valid = c => { const o = Object.assign({}, DEFAULT); Object.keys(DEFAULT).forEach(k => { const src = { ...BODY, ...TIP }[k] || (k === 'rel' ? REL : k === 'hub' ? HUB : null); if (c[k] && (!src || src[c[k]] || k === 'spread')) o[k] = c[k]; }); return o; };
  let choice = Object.assign({}, DEFAULT);
  try { choice = valid(JSON.parse(localStorage.getItem('asterism-grammar') || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem('asterism-grammar', JSON.stringify(choice)); } catch (e) {} };

  /* one ray. l = { cat, type, rel }; role 'a' (the work that leads) or 'b'; dir = unit vector; len = base length */
  function arm(p, dir, l, role, k, hubIgnored, len, ch = choice) {
    const R = REL[ch.rel], sw = R.sw(l.rel || 2) * k, L = len * R.l(l.rel || 2), tip = TIP[l.type][ch[l.type]] || TIP[l.type].A;
    const s = (HUB[ch.hub].r || 0) * k + (role === 'a' && tip.gapA ? tip.gapA * k : 0), e = s + L;
    const deg = Math.atan2(dir[1], dir[0]) * 180 / Math.PI, body = BODY[l.cat][ch[l.cat]] || BODY[l.cat].A;
    let g = body.draw(s, e, sw, k) + tip.draw(role, e, sw, k);
    // contrast A: the line runs on behind the centre, the other way
    if (tip.back) g += `<g transform="scale(-1,1)">${body.draw((HUB[ch.hub].r || 0) * k, (HUB[ch.hub].r || 0) * k + L * tip.back, sw, k)}</g>`;
    return `<g transform="translate(${f(p[0])},${f(p[1])}) rotate(${f(deg)})" fill="var(--ink)">${g}</g>`;
  }
  const reach = (l, role, k, hubIgnored, len, ch = choice) => { const R = REL[ch.rel], tip = TIP[l.type][ch[l.type]] || TIP[l.type].A; return (HUB[ch.hub].r || 0) * k + (role === 'a' && tip.gapA ? tip.gapA * k : 0) + len * R.l(l.rel || 2) + tip.len(role, R.sw(l.rel || 2) * k, k); };
  const hub = (p, r, n, k, on, ch = choice) => HUB[ch.hub].draw(p, r, n, k, on);
  // a small label written along the ray, after its tip (the number of the work it points to)
  function label(p, dir, l, role, k, len, text, ch = choice) {
    const d = reach(l, role, k, 0, len, ch) + 3 * k; let deg = Math.atan2(dir[1], dir[0]) * 180 / Math.PI; const flip = deg > 90 || deg < -90;
    const x = p[0] + dir[0] * d, y = p[1] + dir[1] * d; if (flip) deg += 180;
    return `<text transform="translate(${f(x)},${f(y)}) rotate(${f(deg)})" text-anchor="${flip ? 'end' : 'start'}" dy="${f(3.3 * k)}" font-size="${f(9.5 * k)}" style="font-family:var(--sans);font-weight:500" fill="var(--ink)">${text}</text>`;
  }
  // the rays of one asterisk: straight at each work (irregular, like the landing), or spread evenly
  // rose of the categories: every category has its own direction, as on the six arms of an asterisk (like the axes of a radar chart);
  // more connections of the same category open into a small fan around that direction
  const ROSE = { theme: -90, concept: -30, material: 30, place: 90, time: 150, practice: 210 };
  function spread(p, targets, mode = choice.spread, cats) {
    if (mode === 'rose' && cats) { const out = [], by = {};
      cats.forEach((c, i) => (by[c] = by[c] || []).push(i));
      Object.entries(by).forEach(([c, ids]) => ids.forEach((i, j) => { const a = (ROSE[c] + (j - (ids.length - 1) / 2) * 17) * Math.PI / 180; out[i] = [Math.cos(a), Math.sin(a)]; }));
      return out; }
    const want = targets.map((o, i) => ({ i, ang: Math.atan2(o[1] - p[1], o[0] - p[0]) })).sort((a, b) => a.ang - b.ang);
    const out = []; if (!want.length) return out;
    if (mode === 'direct') { want.forEach(o => { out[o.i] = [Math.cos(o.ang), Math.sin(o.ang)]; }); return out; }
    const n = want.length, step = 2 * Math.PI / n; let sx = 0, sy = 0;
    want.forEach((o, i) => { sx += Math.cos(o.ang - i * step); sy += Math.sin(o.ang - i * step); });
    const base = Math.atan2(sy, sx); want.forEach((o, i) => { const a = base + i * step; out[o.i] = [Math.cos(a), Math.sin(a)]; });
    return out;
  }
  return { CATS, TYPES, NAMES, HINTS, BODY, TIP, REL, HUB, DEFAULT, get choice() { return choice; }, set(k, v) { choice[k] = v; save(); }, reset() { choice = Object.assign({}, DEFAULT); save(); }, arm, reach, hub, spread, label, ROSE };
})();
