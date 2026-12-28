/* Asterism — the exhibitions shared on the platform, with a small map each in its own style. Used by the website (mostre.html) and by the app (La mostra · Altre mostre) */
window.AST_EXH = (() => {
  const lang = () => { try { return localStorage.getItem('asterism-lang') === 'it' ? 'it' : 'en'; } catch (e) { return 'en'; } };
  const X = (en, it) => lang() === 'it' ? it : en, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // each exhibition keeps the style its curator chose in the platform (paper, colour, star, line, type): the same starting points as step 06
  const STY = {
    asterism: { bg: '#F2F1EE', fg: '#0B0B0B', acc: '#FF5A28', color: 'accent', font: 'g', sw: 1.4 },
    notte: { bg: '#0B0B0B', fg: '#F2F1EE', acc: '#FF5A28', color: 'accent', font: 'm', sw: 1.3 },
    atlante: { bg: '#F2F1EE', fg: '#0B0B0B', color: 'cat', font: 's', sw: 1.1 },
    museo: { bg: '#E9E4D8', fg: '#0B0B0B', acc: '#8A2B1E', color: 'accent', font: 's', sw: 1.4 },
    giardino: { bg: '#E4EAE1', fg: '#0B0B0B', acc: '#1F6B45', color: 'accent', font: 'g', sw: 1.4 },
    progetto: { bg: '#14213D', fg: '#F2F1EE', color: 'ink', font: 'm', sw: 1.1 },
    inchiostro: { bg: '#F2F1EE', fg: '#0B0B0B', acc: '#2B44FF', color: 'accent', font: 's', sw: 1.1 },
    contrasto: { bg: '#0B0B0B', fg: '#F2F1EE', acc: '#FFD400', color: 'accent', font: 'g', sw: 1.8 } };
  const CAT = { tema: '#2B3CFF', materia: '#D9480F', gesto: '#0E7C4A', contesto: '#8A3FD1' };
  // a sample of exhibitions on the platform, the most recent first. In Minor Keys is the case study; the others are real exhibitions whose maps are examples
  const EX = [
    { real: true, t: 'In Minor Keys', v: ['Biennale Arte 2026 · Arsenale', 'Biennale Arte 2026 · Arsenale'], c: ['Venice', 'Venezia'], a: '2026-05-09', z: '2026-11-22', w: 11, l: 44, by: 'Koyo Kouoh', href: 'visita.html', seed: 7, st: 'asterism' },
    { t: 'Stranieri Ovunque', v: ['Biennale Arte 2024 · Giardini and Arsenale', 'Biennale Arte 2024 · Giardini e Arsenale'], c: ['Venice', 'Venezia'], a: '2024-04-20', z: '2024-11-24', by: 'Adriano Pedrosa', w: 331, l: 812, seed: 21, st: 'atlante' },
    { t: 'Louise Bourgeois. L’inconscio della memoria', v: ['Galleria Borghese', 'Galleria Borghese'], c: ['Rome', 'Roma'], a: '2024-06-19', z: '2024-09-15', by: 'Cloé Perrone, Geraldine Leardi, Philip Larratt-Smith', w: 22, l: 61, seed: 34, st: 'museo' },
    { t: 'Anselm Kiefer. Angeli caduti', v: ['Palazzo Strozzi', 'Palazzo Strozzi'], c: ['Florence', 'Firenze'], a: '2024-03-22', z: '2024-07-21', by: 'Arturo Galansino', w: 26, l: 70, seed: 48, st: 'notte' },
    { t: 'Yoko Ono: Music of the Mind', v: ['Tate Modern', 'Tate Modern'], c: ['London', 'Londra'], a: '2024-02-15', z: '2024-09-01', by: 'Juliet Bingham', w: 200, l: 466, seed: 63, st: 'inchiostro' },
    { t: 'Choreographies of the Impossible', v: ['35th Bienal de São Paulo', '35ª Bienal de São Paulo'], c: ['São Paulo', 'San Paolo'], a: '2023-09-06', z: '2023-12-10', by: 'Diane Lima, Grada Kilomba, Hélio Menezes, Manuel Borja-Villel', w: 121, l: 356, seed: 77, st: 'giardino' },
    { t: 'Olafur Eliasson. Orizzonti tremanti', v: ['Castello di Rivoli', 'Castello di Rivoli'], c: ['Turin', 'Torino'], a: '2022-11-02', z: '2023-03-26', by: 'Marcella Beccaria', w: 9, l: 27, seed: 91, st: 'progetto' },
    { t: 'documenta fifteen', v: ['Fridericianum and other venues', 'Fridericianum e altre sedi'], c: ['Kassel', 'Kassel'], a: '2022-06-18', z: '2022-09-25', by: 'ruangrupa', w: 1500, l: 2240, seed: 105, st: 'contrasto' },
    { t: 'Still Present!', v: ['12th Berlin Biennale', '12ª Berlin Biennale'], c: ['Berlin', 'Berlino'], a: '2022-06-11', z: '2022-09-18', by: 'Kader Attia', w: 78, l: 191, seed: 119, st: 'asterism' },
    { t: 'Una storia di mare', v: ['Museo Madre', 'Museo Madre'], c: ['Naples', 'Napoli'], a: '2025-10-18', z: '2026-02-22', by: 'Chiara Esposito', w: 48, l: 117, seed: 147, st: 'inchiostro' },
    { t: 'Forme del lavoro', v: ['MAMbo', 'MAMbo'], c: ['Bologna', 'Bologna'], a: '2025-05-09', z: '2025-09-07', by: 'Luca Ferraresi', w: 35, l: 88, seed: 161, st: 'atlante' },
    { t: 'Paysages intérieurs', v: ['Palais de Tokyo', 'Palais de Tokyo'], c: ['Paris', 'Parigi'], a: '2025-02-14', z: '2025-05-18', by: 'Camille Moreau', w: 57, l: 139, seed: 175, st: 'notte' },
    { t: 'Common Ground', v: ['New Museum', 'New Museum'], c: ['New York', 'New York'], a: '2025-09-25', z: '2026-01-11', by: 'Maya Lindqvist', w: 73, l: 180, seed: 189, st: 'progetto' },
    { t: 'Il porto e la città', v: ['Palazzo Ducale', 'Palazzo Ducale'], c: ['Genoa', 'Genova'], a: '2026-03-06', z: '2026-07-12', by: 'Paolo Revelli', w: 31, l: 76, seed: 203, st: 'giardino' },
    { t: 'Cerith Wyn Evans. ….the Illuminating Gas', v: ['Pirelli HangarBicocca', 'Pirelli HangarBicocca'], c: ['Milan', 'Milano'], a: '2019-04-18', z: '2019-09-15', by: 'Vicente Todolí', w: 24, l: 58, seed: 133, st: 'contrasto' }].sort((x, y) => y.a.localeCompare(x.a));
  const NOW = new Date('2026-12-28'), day = 864e5;
  const MO = [['Jan', 'gen'], ['Feb', 'feb'], ['Mar', 'mar'], ['Apr', 'apr'], ['May', 'mag'], ['Jun', 'giu'], ['Jul', 'lug'], ['Aug', 'ago'], ['Sep', 'set'], ['Oct', 'ott'], ['Nov', 'nov'], ['Dec', 'dic']];
  const fd = s => { const d = new Date(s); return `${d.getDate()} ${X(...MO[d.getMonth()])} ${d.getFullYear()}`; };
  const NAMES = ['Abel', 'Bianchi', 'Costa', 'Dahl', 'Ekwueme', 'Ferri', 'Galli', 'Haas', 'Ito', 'Juárez', 'Kerr', 'Lund', 'Mori', 'Nakamura', 'Okafor', 'Pires', 'Quinn', 'Rossi', 'Sato', 'Tellez', 'Ueda', 'Valli', 'Weiss', 'Yildiz', 'Zanetti'];
  const draw = e => { const S = STY[e.st]; let h = e.seed * 9301 + 49297; const r = () => (h = (h * 9301 + 49297) % 233280) / 233280, f = n => n.toFixed(1);
    const N = Math.min(20, Math.max(12, Math.round(Math.sqrt(e.w) * 1.6))), P = []; let guard = 0;
    while (P.length < N && guard++ < 2000) { const q = [22 + r() * 276, 18 + r() * 140]; if (P.every(p => Math.hypot(p[0] - q[0], p[1] - q[1]) > 26)) P.push(q); }
    const L = [], has = (a, b) => L.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)), c4s = ['tema', 'materia', 'gesto', 'contesto'];
    P.forEach((p, i) => { const near = P.map((q, j) => [j, Math.hypot(p[0] - q[0], p[1] - q[1])]).filter(x => x[0] !== i).sort((a, b) => a[1] - b[1]); const m = r() > .6 ? 2 : 1;
      near.slice(0, m).forEach(([j]) => { if (!has(i, j)) L.push({ a: i, b: j, type: L.length % 3 === 1 ? 'contrast' : 'affinity', c4: c4s[Math.floor(r() * 4)] }); });
      if (r() > .82) { const j = Math.floor(r() * N); if (j !== i && !has(i, j)) L.push({ a: i, b: j, type: r() > .5 ? 'contrast' : 'affinity', c4: c4s[Math.floor(r() * 4)] }); } });
    const route = new Set(); let cur = 0; for (let k = 0; k < 7; k++) { const nx = L.find(l => !route.has(l) && (l.a === cur || l.b === cur)); if (!nx) break; route.add(nx); cur = nx.a === cur ? nx.b : nx.a; }
    const deg = P.map((_, i) => L.filter(l => l.a === i || l.b === i).length);
    const col = l => S.color === 'cat' ? CAT[l.c4] : S.color === 'accent' && route.has(l) ? S.acc : S.fg, dim = l => !(S.color === 'cat' || (S.color === 'accent' && route.has(l)));
    const lines = L.map(l => { const p = P[l.a], q = P[l.b], d = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d, g = 7, a = [p[0] + ux * g, p[1] + uy * g], b = [q[0] - ux * g, q[1] - uy * g], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c = col(l), w = S.sw * .75;
      const sign = l.type === 'affinity' ? `<circle cx="${f(m[0])}" cy="${f(m[1])}" r="2.4" fill="${S.bg}" stroke="${c}" stroke-width="${f(w)}"/>` : [-1.6, 1.6].map(o => `<line x1="${f(m[0] + ux * o - uy * 3.4)}" y1="${f(m[1] + uy * o + ux * 3.4)}" x2="${f(m[0] + ux * o + uy * 3.4)}" y2="${f(m[1] + uy * o - ux * 3.4)}" stroke="${c}" stroke-width="${f(w)}"/>`).join('');
      const nx = -uy, ny = ux, len = Math.hypot(b[0] - a[0], b[1] - a[1]); let body;
      if (l.c4 === 'materia') body = [-1, 1].map(sg => `<line x1="${f(a[0] + nx * sg)}" y1="${f(a[1] + ny * sg)}" x2="${f(b[0] + nx * sg)}" y2="${f(b[1] + ny * sg)}" stroke="${c}" stroke-width="${f(w * .8)}"/>`).join('');
      else if (l.c4 === 'gesto') { const n = Math.max(6, Math.round(len / 1.5)); let d = ''; for (let i = 0; i <= n; i++) { const t = i / n, o = Math.sin(t * len / 4.5 * Math.PI * 2) * 1.3 * Math.min(1, t * len / 3, (1 - t) * len / 3); d += (i ? 'L' : 'M') + f(a[0] + (b[0] - a[0]) * t + nx * o) + ',' + f(a[1] + (b[1] - a[1]) * t + ny * o); } body = `<path d="${d}" stroke="${c}" stroke-width="${f(w)}" fill="none" stroke-linejoin="round"/>`; }
      else body = `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${f(w)}"${l.c4 === 'contesto' ? ' stroke-dasharray="3 2"' : ''}/>`;
      return `<g class="${dim(l) ? 'dim' : ''}">${body}${sign}</g>`; }).join('');
    const stars = P.map((p, i) => { const n = Math.max(2, deg[i] + 1), R = 4.2 + Math.min(3, deg[i]) * .6; return `<path d="${Array.from({ length: n }, (_, k) => { const t = -Math.PI / 2 + k * 2 * Math.PI / n + i * .61 + Math.sin(k * 2.3 + n) * .12, l = R * [1, .86, .95, .9, 1, .88][k % 6]; return `M${f(p[0])},${f(p[1])}L${f(p[0] + Math.cos(t) * l)},${f(p[1] + Math.sin(t) * l)}`; }).join('')}" stroke="${S.fg}" stroke-width="${f(S.sw * .8)}" stroke-linecap="round" fill="none"/>`; }).join('');
    const names = P.map((p, i) => `<text x="${f(p[0])}" y="${f(p[1] - 8.5)}" text-anchor="middle">${NAMES[(i * 7 + e.seed) % NAMES.length].toUpperCase()}</text>`).join('');
    return `<svg viewBox="0 0 320 180" aria-hidden="true" class="f-${S.font}" style="background:${S.bg};--ink:${S.fg};--bg:${S.bg}">${lines}<g class="stars">${stars}</g><g class="nms">${names}</g></svg>`; };
  return { EX, draw, fd, X, esc };
})();
