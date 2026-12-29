// the arrow inside round buttons is drawn, so it sits in the exact centre whatever the font
var VB_ARR = '<svg class="vb-arr" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2.5 8h10.5M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
/* Asterism — platform pages. One script for Exhibition, Spaces, Works and Check (body[data-page]).
   The project is kept in the browser (localStorage), so moving between pages keeps what you filled in.
   "Choose from your computer" simulates Asterism reading the files: it fills the sections with the case study data (js/data.js). */
(() => {
const D = window.AST_DATA;
const PAGE = document.body.dataset.page; if (PAGE === 'visit') window.AST_PHONE = true;
const KEY = 'asterism-project-v2'; // v2: the Sala 2 works
const clone = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const blank = () => ({
  ex: { files: [], details: { title: '', curated: '', institution: '', venues: '', dates: '' }, concept: '', theme: '', cores: [] },
  sp: { files: [], venues: [{ name: '', rooms: [], plan: '' }] },
  wo: { files: [], works: [] },
  checked: false,
  open: { exhibition: 1, spaces: 1, works: 1 }
});
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || blank(); } catch (e) { S = blank(); }
// the prototype keeps only Arsenale · Corderie: projects saved before drop the Giardini and the Artiglierie
if (S && S.sp) { const keep = x => !/Giardini|Artiglierie/.test((x && (x.name || x.kind)) || ''); if (Array.isArray(S.sp.venues)) S.sp.venues = S.sp.venues.filter(keep); if (Array.isArray(S.sp.files)) S.sp.files = S.sp.files.filter(keep); }
// proximity is no longer a relation: the visitor already perceives which works stand side by side
try { if (S.links) S.links = S.links.filter(l => l.type !== 'proximity'); if (S.xlinks) S.xlinks = S.xlinks.filter(l => l.type !== 'proximity'); } catch (e) {}
// the numbers of Room 2 go on from Room 1 (two works): projects saved when they started at 1 move up to match
try { if (S.wo && Array.isArray(S.wo.works) && !S.posV) { const ref = {}; (D.works.list || []).forEach(w => { ref[w.artist] = w.pos; });
  S.wo.works.forEach(w => { if (w.pos && ref[w.artist] && +w.pos === ref[w.artist] - 2) w.pos = ref[w.artist]; }); S.posV = 1; localStorage.setItem(KEY, JSON.stringify(S)); } } catch (e) {}
// where the curator moved the works on a room layout (02 Spaces): kept per project, on top of the positions read from the plan
const SPOTS0 = {}; Object.entries(D.plans || {}).forEach(([k, p]) => { if (p.spots) SPOTS0[k] = JSON.parse(JSON.stringify(p.spots)); });
const applySpots = () => { Object.entries(SPOTS0).forEach(([k, sp]) => { D.plans[k].spots = Object.assign(JSON.parse(JSON.stringify(sp)), ((S && S.spotOv) || {})[k] || {}); }); };
if (new URLSearchParams(location.search).has('new')) { S = blank(); history.replaceState(null, '', location.pathname); }
// the visitor's page never writes: on a visitor's phone there is no project, so it reads the published one (here, the case study)
if (PAGE === 'visit' && !(S.wo && S.wo.works && S.wo.works.length)) { S.wo = { files: [], works: clone(D.works.list) };
  // what the curator published (here: the case study as it was published), so a phone sees the same map as the desktop
  const PUB = window.AST_PUB; if (PUB) ['links', 'xlinks', 'lay', 'style', 'mapCat', 'mapType', 'route'].forEach(k => { if (PUB[k] !== undefined) S[k] = clone(PUB[k]); }); if (S.links) S.links = S.links.filter(l => l.type !== 'proximity'); if (S.xlinks) S.xlinks = S.xlinks.filter(l => l.type !== 'proximity'); }
applySpots();
/* simulated "why is it here" and "artist's thought" for the case study (js/sim-texts.js): fill only empty fields, once, and mark them as simulated */
(() => { const SIM = window.AST_SIM || {}; const fill = w => { const t = SIM[w.artist]; if (!t) return; w.sim = w.sim || {};
  ['why', 'thought'].forEach(k => { if (!(w[k] || '').trim() && t[k]) { w[k] = t[k]; w.sim[k] = 1; } }); };
  (D.works.list || []).forEach(fill);
  if (S.wo && S.wo.works && !S.simV) { S.wo.works.forEach(fill); S.simV = 1; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} } })();
// the time of the last save moves only when something really changed (opening a page saves too, but changes nothing)
let LASTSIG = null; const sigOf = () => { const t = S.savedAt; S.savedAt = 0; const j = JSON.stringify(S); S.savedAt = t; return j; };
const save = () => { if (PAGE === 'visit') return; const sg = sigOf(); if (LASTSIG === null) { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { o.savedAt = 0; LASTSIG = JSON.stringify(o); } } catch (e) {} }
  if (sg !== LASTSIG || !S.savedAt) S.savedAt = Date.now(); LASTSIG = sg; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} snSaved(); };
// "saved" note in the bottom bar: the work is kept as you go, you can leave and come back
// when the project was last saved: the time today, the day and the time on another day
const savedWhen = t => { const hm = t.toLocaleTimeString(ITL ? 'it-IT' : 'en-GB', { hour: '2-digit', minute: '2-digit' }), today = new Date().toDateString() === t.toDateString();
  if (today) return X('Saved ', 'Salvato alle ') + hm;
  const dd = t.toLocaleDateString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short', year: t.getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
  return X(`Saved ${dd}, ${hm}`, `Salvato il ${dd} alle ${hm}`); };
const snSaved = () => { const el = document.querySelector('.sn-saved'); if (!el) return; const t = S.savedAt ? new Date(S.savedAt) : null;
  el.innerHTML = '<i aria-hidden="true"></i>' + (t ? savedWhen(t) : X('Saved as you go', 'Si salva da solo'));
  el.title = X('Every change is saved as you go: you can leave and pick up later from your account.', 'Ogni modifica si salva da sola: puoi uscire e riprendere più tardi dal tuo account.'); };
/* language: interface strings are swapped by js/i18n.js; the content picks its Italian field (_it) here */
const ITL = (window.ASTI18N || {}).lang === 'it';
const X = (en, it) => ITL ? it : en;
const srcW = w => D.works.list.find(x => x.artist === w.artist) || {};
const L = (o, f, fb) => ITL ? (o[f + '_it'] || (fb || {})[f + '_it'] || o[f] || '') : (o[f] || '');
const Lw = (w, f) => L(w, f, srcW(w));
const coreName = c => ITL ? ((D.coresIt || {})[c] || c) : c;
const det = () => ITL && S.ex.details_it ? Object.assign({}, S.ex.details, S.ex.details_it) : S.ex.details;
// projects saved before the two languages: the base fields become English, the Italian ones move to _it
(function migrate() {
  S.wo.works.forEach(w => { const s = srcW(w); if (!s.artist) return;
    ['catalogue', 'cap'].forEach(f => { if (s[f + '_it'] && w[f] === s[f + '_it']) w[f] = s[f]; });
    // cores from the alberatura: a work saved without cores takes them; the old name of one core is renamed
    w.cores = (w.cores || []).map(c => c === 'Between the everyday, the natural and the cosmic' ? 'Gap between the everyday, the natural and the cosmic' : c);
    if (!w.cores.length && (s.cores || []).length) w.cores = [...s.cores];
    // the artist's site or portfolio: added later, so saved works take it from the data
    if (!w.link && s.link) w.link = { ...s.link };
    // new photos: replace the old image and caption, unless the curator changed them
    if (s.imgOld && w.img === s.imgOld) w.img = s.img;
    if (w.cap === s.capOld || w.cap === s.capOld_it) { w.cap = s.cap; w.cap_it = s.cap_it; }
    ['work', 'medium', 'short', 'desc', 'cap', 'catalogue'].forEach(f => { if (s[f + '_it'] !== undefined && w[f + '_it'] === undefined) w[f + '_it'] = s[f + '_it']; }); });
  const e = D.exhibition;
  if (S.ex.cores.length && S.ex.cores.every(c => e.cores.includes(c) || c === 'Between the everyday, the natural and the cosmic')) S.ex.cores = [...e.cores];
  ['concept', 'theme'].forEach(f => { if (e[f + '_it'] && S.ex[f] === e[f + '_it']) { S.ex[f] = e[f]; S.ex[f + '_it'] = e[f + '_it']; } });
  if (S.ex.details.title === e.details.title && !S.ex.details_it) S.ex.details_it = clone(e.details_it);
})();
save();

/* ---------- derived state ---------- */
const short = v => (v || '').split('·').pop().trim();
const venueByName = n => S.sp.venues.find(v => v.name === n);
const planOf = name => (venueByName(name) || {}).plan || (D.spaces.venues.find(v => v.name === name) || {}).plan || '';
const roomLabel = ([v, r]) => `${short(v)} · Room ${r}`;
const roomsText = rs => {
  // "Corderie · Rooms 6 and 7" style, grouped by venue
  const g = {}; rs.forEach(([v, r]) => (g[v] = g[v] || []).push(r));
  return Object.entries(g).map(([v, a]) => `${short(v)} · ${a.length > 1 ? X('Rooms ', 'Sale ') + a.slice(0, -1).join(', ') + X(' and ', ' e ') + a.at(-1) : X('Room ', 'Sala ') + a[0]}`).join('  /  ');
};
const done = {
  exhibition: () => [S.ex.files.length > 0, Object.values(S.ex.details).every(v => v.trim()), !!(S.ex.concept.trim() && S.ex.theme.trim()), S.ex.cores.length > 0],
  spaces: () => [S.sp.files.length > 0, S.sp.venues.some(v => v.name.trim()), S.sp.venues.length > 0 && S.sp.venues.every(v => v.name.trim() && v.rooms.length)],
  works: () => [S.wo.files.length > 0, S.wo.works.length > 0, S.wo.works.length > 0 && S.wo.works.every(w => w.rooms.length)],
  check: () => [S.checked],
  map: () => [!!(S.links && S.links.length), mapOk()],
  style: () => [!!(S.style && S.style.ok)],
  download: () => [!!S.dl],
  publish: () => [!!(S.pub && S.pub.at)]
};
// once published, the asterism is complete everywhere
const STEPKEYS = ['exhibition', 'spaces', 'works', 'check', 'map', 'style', 'download', 'publish'];
const stepOpen = i => !!(S.pub && S.pub.at) || STEPKEYS.slice(0, i).every(k => done[k]().every(Boolean));
const doneCount = () => S.pub && S.pub.at ? doneTotal() : Object.values(done).reduce((n, f) => n + f().filter(Boolean).length, 0);
const doneTotal = () => Object.values(done).reduce((n, f) => n + f().length, 0);
// the asterism in the grid grows with what is done; on the last step, Publish, it is complete.
// Insights is not a step: it comes after the opening, from the account

/* ---------- shared pieces ---------- */
// editing from Check: you go back to one step, the others are switched off (and kept as they are) until you are done
const FROMCHECK = (() => { const q = new URLSearchParams(location.search).get('from') === 'check' && ['exhibition', 'spaces', 'works'].includes(PAGE);
  try { if (q) sessionStorage.setItem('ast-fromcheck', PAGE); else if (sessionStorage.getItem('ast-fromcheck') !== PAGE) sessionStorage.removeItem('ast-fromcheck'); return q || sessionStorage.getItem('ast-fromcheck') === PAGE; } catch (e) { return q; } })();
if (FROMCHECK) document.body.classList.add('editing');
const STEPS = ['Exhibition', 'Spaces', 'Works', 'Check', 'Map', 'Style', 'Download', 'Publish'];
const LINKS = { 1: 'exhibition.html', 2: 'spaces.html', 3: 'works.html', 4: 'check.html', 5: 'map.html', 6: 'style.html', 7: 'download.html', 8: 'publish.html' };
const CUR = { exhibition: 1, spaces: 2, works: 3, check: 4, map: 5, style: 6, download: 7, publish: 8 }[PAGE];
const AST = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 1 11 1 11 8.27 17.29 4.63 18.29 6.37 12 10 18.29 13.63 17.29 15.37 11 11.73 11 19 9 19 9 11.73 2.71 15.37 1.71 13.63 8 10 1.71 6.37 2.71 4.63 9 8.27z"/></svg>';
const BIN = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M2.5 4h11M6 4V2.5h4V4M4 4l.7 9.5h6.6L12 4M6.6 6.5v4.5M9.4 6.5v4.5"/></svg>';
const PEN = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M10.5 2.5l3 3L5.5 13.5H2.5v-3z M9 4l3 3"/></svg>';
const UP = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M8 13V3M3.5 7.5L8 3l4.5 4.5"/></svg>';
const ARROW_L = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9.57 5.93 3.5 12l6.07 6.07M20.5 12H3.67" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
// + and ×: drawn, so they sit exactly in the centre (the type glyphs do not)
const PLUS = '<svg class="ico" viewBox="0 0 10 10" aria-hidden="true"><path d="M5 0v10M0 5h10" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>';
const CROSS = '<svg class="ico" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.2" fill="none"/></svg>';
const ARROW_R = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.43 5.93 20.5 12l-6.07 6.07M3.5 12h16.83" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function chrome() {
  const steps = STEPS.map((s, i) => {
    const n = String(i + 1).padStart(2, '0') + '&nbsp;&nbsp;' + s;
    // completed steps stay lit; the step you are on is also underlined
    const key = ['exhibition', 'spaces', 'works', 'check', 'map', 'style', 'download', 'publish'][i], ok = !!(S.pub && S.pub.at) || (key && done[key]().every(Boolean));
    const cls = [i + 1 === CUR ? 'cur' : '', ok ? 'done' : ''].join(' ').trim();
    // a step opens from here only when every step before it is complete: to move on from an unfinished step, use Continue
    if (LINKS[i + 1] && i + 1 !== CUR && !stepOpen(i)) return `<span class="s lock ${cls}" aria-disabled="true" title="${X('Complete the steps before this one first', 'Completa prima le fasi precedenti')}">${n}</span>` + (i < STEPS.length - 1 ? '<span class="sep">*</span>' : '');
    return (LINKS[i + 1] ? `<a class="${cls}" href="${LINKS[i + 1]}">${n}</a>` : `<span class="s ${cls}">${n}</span>`) + (i < STEPS.length - 1 ? '<span class="sep">*</span>' : '');
  }).join('');
  document.querySelector('.top').innerHTML = `
    <div class="bar">
      <a class="home" href="mostre.html">Asterism</a>
      <a class="mark" href="index.html" aria-label="Asterism home"><svg id="spin" viewBox="0 0 60 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round"><path class="ring"/><path class="arms"/></svg></a>
      <span class="right">${PAGE !== 'account' && PAGE !== 'login' && PAGE !== 'visit' ? '<span class="sn-saved" aria-live="polite"></span>' : ''}<a class="acc ${PAGE === 'account' || PAGE === 'login' ? 'cur' : ''}" href="${ACC && ACC.on ? 'account.html' : 'login.html'}">${ACC && ACC.on ? esc((ACC.name || 'Account').split(' ')[0]) : X('Log in', 'Accedi')}</a>${window.ASTI18N ? ASTI18N.sw() : ''}</span>
    </div>
    ${PAGE === 'account' || PAGE === 'login' ? `<div class="ticker" aria-hidden="true"><div class="track">${(() => { const q = [X('Every exhibition is held together by links no one sees', 'Ogni mostra si regge su legami che nessuno vede'), X('How do I make the links between the works visible?', 'Come rendo visibili i legami tra le opere?'), X('Will visitors understand why I put them side by side?', 'Chi visita capirà perché le ho messe vicine?'), X('How do I tell the thread I followed?', 'Come racconto il filo che ho seguito?'), X('Which routes will visitors choose?', 'Quali percorsi sceglieranno i visitatori?')]; const seq = `<span class="seq">${q.map(a => `<span>${a}</span><span class="ast-sep"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 1 11 1 11 8.27 17.29 4.63 18.29 6.37 12 10 18.29 13.63 17.29 15.37 11 11.73 11 19 9 19 9 11.73 2.71 15.37 1.71 13.63 8 10 1.71 6.37 2.71 4.63 9 8.27z"/></svg></span>`).join('')}</span>`; return seq + seq; })()}</div></div>` : `<nav class="steps" aria-label="Steps">${steps}</nav>`}`;
  spin();
}

function head(title, text) {
  const n = doneCount(), shown = n >= doneTotal() || PAGE === 'publish' || PAGE === 'login' || PAGE === 'insights' ? ORD().length : Math.round(n / doneTotal() * ORD().length);
  // the whole drawing faint in the background, the cells already done in black on top: it shows what is being built
  const cells = ORD().map(([x, y], i) => `<i class="${i < shown ? 'on' : 'g'}" style="left:${x * 16}px;top:${y * 16}px"></i>`).join('');
  const t = PAGE === 'login' ? 'Asterism' : PAGE === 'account' && ACC && ACC.on ? ACC.name : det().title || 'New exhibition';
  const inst = PAGE === 'login' ? X('Curatorial mapping platform', 'Piattaforma di mappatura curatoriale') : PAGE === 'account' && ACC && ACC.on ? (ACC.inst || '') : (det().institution.split('·')[1] || '').trim();
  const two = /^[^:]+:\s+.+$/.test(String(text)); document.querySelector('.head').classList.toggle('two', two);
  document.querySelector('.head').innerHTML = `
    <h1 class="t-display">${esc(title)}</h1>
    <p class="explain t-body-l">${(() => { const m = String(text).match(/^([^:]+):\s+(.+)$/); return m ? `<span>${esc(m[1])}.</span><br><span>${esc(m[2].charAt(0).toUpperCase() + m[2].slice(1))}</span>` : esc(text); })()}</p>
    <div class="pmap" role="img" aria-label="${n} sections completed">${cells}</div>
    <p class="meta t-body">${esc(t)}${inst ? '<br>' + esc(inst) : ''}${FROMCHECK ? `<br><span class="edit-tag">${X('Editing from Check', 'In modifica dalla Verifica')}</span>` : CUR ? `<br>${X('Step', 'Fase')} ${String(CUR).padStart(2, '0')} / ${String(STEPS.length).padStart(2, '0')}` : ''}</p>
    <div class="rule"></div>
    <div class="ticks"><i style="left:0"></i><i style="left:6.6%"></i><i style="left:40.4%"></i><i style="left:70.2%"></i><i style="right:0"></i></div>`;
}
/* side bars: fixed on the left and right edges; they move to a new place for every step and every open section */
function sideBars() { return; // removed: read as scrollbars
  let box = document.querySelector('.sbars');
  if (!box) { box = document.createElement('div'); box.className = 'sbars'; box.setAttribute('aria-hidden', 'true'); box.innerHTML = '<i class="sbar"></i><i class="sbar"></i><i class="sbar"></i>'; document.body.appendChild(box); }
  let seed = (CUR * 131 + (S.open[PAGE] || 0) * 977 + 7) % 2147483647;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const H = innerHeight, top0 = 100, bottom0 = H - 80;
  const [a, b, c] = box.children;
  const place = (el, side, from, to) => { const h = Math.round(48 + rnd() * 92), y = Math.round(from + rnd() * Math.max(0, to - from - h));
    el.style.left = side === 'l' ? '0' : 'auto'; el.style.right = side === 'r' ? '0' : 'auto'; el.style.top = y + 'px'; el.style.height = h + 'px'; };
  // one bar on one side, two on the other (which side alternates)
  const s1 = rnd() < .5 ? 'l' : 'r', s2 = s1 === 'l' ? 'r' : 'l';
  place(a, s1, top0, bottom0); place(b, s2, top0, top0 + (bottom0 - top0) / 2); place(c, s2, top0 + (bottom0 - top0) / 2 + 24, bottom0);
}
addEventListener('resize', () => sideBars());

// progress map: 9x9 asterisk, centred in the 15x9 grid (3 empty columns each side), drawn stroke by stroke
/* the asterisms: each account chooses its own, drawn on the 15 × 9 grid of the header. It is the profile picture,
   and it is the drawing that completes itself as the steps are done: the cells are listed in the order they are drawn, arm by arm. */
const AST_SHAPES = (() => {
  const mk = arms => { const o = [], seen = new Set(); arms.forEach(([x0, y0, x1, y1]) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n), k = x + ',' + y; if (!seen.has(k)) { seen.add(k); o.push([x, y]); } } }); return o; };
  const C = [7, 4], from = (x, y) => [C[0], C[1], x, y];
  const ring = (() => { const o = []; for (let a = 0; a < 360; a += 15) { const x = Math.round(7 + Math.cos(a * Math.PI / 180) * 2.4), y = Math.round(4 + Math.sin(a * Math.PI / 180) * 2.4); o.push([x, y, x, y]); } return o; })();
  // typographic asterisms, drawn in the large squares of the 15 × 9 grid: thin strokes from one centre (never a blot),
  // different in the number of arms, their direction, their length and how they end
  const glyph = ({ n = 6, rot = 0, kind = 'thin', len = 4.4, jit = null, sx = 1.5 }) => { const cx = 7, cy = 4, arms = [];
    for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n + (jit ? jit[i][0] : 0), L = jit ? len * jit[i][1] : len, ux = Math.sin(a) * sx, uy = -Math.cos(a), cells = [], seen = new Set();
      const put = (x, y) => { const X = Math.round(x), Y = Math.round(y), k = X + ',' + Y; if (X < 0 || X > 14 || Y < 0 || Y > 8 || seen.has(k)) return; seen.add(k); cells.push([X, Y, Math.hypot(X - cx, Y - cy)]); };
      // one square per step, like a line set in type: never two squares side by side across the stroke
      const ex = Math.round(cx + ux * L), ey = Math.round(cy + uy * L), t0 = kind === 'hollow' ? .4 : 0, sx0 = cx + (ex - cx) * t0, sy0 = cy + (ey - cy) * t0, st = Math.max(Math.abs(ex - sx0), Math.abs(ey - sy0)) || 1;
      for (let j = 0; j <= st; j++) put(sx0 + (ex - sx0) * j / st, sy0 + (ey - sy0) * j / st);
      if (kind === 'slab') { const h = Math.abs(ey - cy) >= Math.abs(ex - cx) / sx; [-1, 1].forEach(d => put(ex + (h ? d : 0), ey + (h ? 0 : d))); }
      cells.sort((p, q) => p[2] - q[2]); arms.push(kind === 'dotted' ? cells.filter((c, j) => j % 2 === 0) : cells); }
    // drawn arm by arm, from the centre outwards; a cell shared by two arms counts once
    const o = [], s2 = new Set(); if (kind === 'hollow') { o.push([cx, cy]); s2.add(cx + ',' + cy); }
    arms.forEach(c => c.forEach(([x, y]) => { const k = x + ',' + y; if (!s2.has(k)) { s2.add(k); o.push([x, y]); } })); return o; };
  const R = Math.PI;
  return {
    eight: glyph({ n: 8, sx: 1 }),
    six: glyph({ n: 6 }),
    sixh: glyph({ n: 6, rot: R / 6 }),
    five: glyph({ n: 5 }),
    tall: glyph({ n: 6, jit: [[0, 1], [0, .55], [0, .55], [0, 1], [0, .55], [0, .55]] }),
    open6: glyph({ n: 6, kind: 'hollow', rot: R / 6 }),
    open8: glyph({ n: 8, kind: 'hollow' }),
    turn: glyph({ n: 6, rot: R / 12, sx: 1.7 })
  };
})();
const myShape = () => { let a = null; try { a = JSON.parse(localStorage.getItem('asterism-account')); } catch (e) {} return (a && AST_SHAPES[a.shape]) ? a.shape : 'eight'; };
const ORD = (k = myShape()) => AST_SHAPES[k];
// the asterism as a small picture: all its cells (or the first `upto`), on a faint grid if asked
const astIcon = (k = myShape(), cell = 4, o = {}) => { const C = ORD(k), n = o.upto == null ? C.length : o.upto, g = o.grid ? Array.from({ length: 16 }, (_, i) => `<path d="M${i} 0V9" />`).join('') + Array.from({ length: 10 }, (_, i) => `<path d="M0 ${i}H15" />`).join('') : '';
  return `<svg class="asti" viewBox="0 0 15 9" width="${15 * cell}" height="${9 * cell}" aria-hidden="true">${g ? `<g stroke="currentColor" stroke-opacity=".35" stroke-width=".05" fill="none">${g}</g>` : ''}<g fill="currentColor">${C.slice(0, n).map(([x, y]) => `<rect x="${x}" y="${y}" width="1" height="1"/>`).join('')}</g></svg>`; };

function stepnav(back, next) {
  const nav = document.querySelector('.stepnav');
  nav.innerHTML = `<a href="${back.href}">${ARROW_L}<span>${back.label}</span></a><span></span>` +
    (!next ? '<span></span>' : next.end ? `<a class="next end" href="${next.href}"><span>${next.label}</span></a>` : next.href ? `<a class="next" href="${next.href}"><span>${next.label}</span>${ARROW_R}</a>` : `<button class="next" id="next-btn"><span>${next.label}</span>${ARROW_R}</button>`);
  snSaved();
}

function section(no, title, isDone, body) {
  const open = S.open[PAGE] === no;
  return `<section class="sec ${open ? 'open' : ''}" data-sec="${no}">
    <button class="sec-row" data-toggle="${no}" aria-expanded="${open}"><span class="no">${String(no).padStart(2, '0')}/</span><span class="tt">${title}</span><span class="badge ${isDone ? 'done' : ''}" title="${isDone ? 'Completed' : 'To complete'}">${AST}</span></button>
    <div class="sec-body">${body}</div></section>`;
}

function dropzone(formats) {
  return `<div class="drop" data-drop>
    <div class="idle" style="display:flex;flex-direction:column;align-items:center;gap:12px">
      <span class="up">${UP}</span><span class="big">Drag your files here</span>
      <button class="btn" data-choose>or choose from your computer</button>
      <span class="t-body">${formats}</span></div>
    <p class="reading-msg t-body">Asterism is reading your files…</p></div>
    ${S.pend && S.pend[PAGE] ? `<button type="button" class="btn primary extract-btn" data-extract>${X('Extract the data', 'Estrai i dati')}</button>` : ''}
    <p class="drop-name t-body">${X('Give every file a name that says what it holds', 'Dai a ogni file un nome che dica cosa contiene')}</p>`;
}
function files(list, expected, introEmpty, introFull, note) {
  const pend = !!(S.pend && S.pend[PAGE]); if (pend && !list.length) delete S.pend[PAGE];
  // uploaded but not read yet: the curator starts the extraction, then checks what Asterism filled in
  if (list.length && pend) return `<p class="intro t-body">${X('Files uploaded. Asterism will read them and fill in the sections below, then you can check and correct everything.', 'File caricati. Asterism li leggerà e compilerà le sezioni qui sotto, poi potrai controllare e correggere tutto.')}</p><div class="files">${list.map((f, i) =>
    `<div class="frow"><span class="kind">${esc(f.kind)}</span><span class="t-body">${esc(f.name)}</span><span class="stat opt">${X('Uploaded', 'Caricato')}</span><button class="ib" data-del-file="${i}" aria-label="Delete ${esc(f.name)}">${BIN}</button></div>`).join('')}</div>`;
  if (list.length) return `<p class="intro t-body">${introFull}</p><div class="files">${list.map((f, i) =>
    `<div class="frow"><span class="kind">${esc(f.kind)}</span><span class="t-body">${esc(f.name)}</span><button class="link stat" data-preview="${{ exhibition: 'ex', spaces: 'sp', works: 'wo' }[PAGE]}:${i}" title="Open a preview of ${esc(f.name)}">Read</button><button class="ib" data-del-file="${i}" aria-label="Delete ${esc(f.name)}">${BIN}</button></div>`).join('')}</div>`;
  return `<p class="intro t-body">${introEmpty}</p><div class="files">${expected.map(([k, d, s]) =>
    `<div class="frow empty"><span class="kind">${k}</span><span class="t-body">${d}</span><span class="stat${/^(Optional|Facoltativ)/i.test(s) ? ' opt' : ''}">${s}</span></div>`).join('')}</div>${note ? `<p class="note t-body">${note}</p>` : ''}`;
}

/* an editable field: text + pencil; click → box with Save / Cancel (Enter / Esc) */
function field(id, label, value, placeholder, long, delAttr) {
  return `<div class="field" data-field="${id}" data-long="${long ? 1 : ''}">
    <span class="lab">${esc(label)}</span>
    ${value ? `<span class="val ${long ? 'long' : ''}">${esc(value)}</span>`
      // empty (nothing uploaded, or filled by hand): it looks like a box to write in, and opens as one; the pen is only for changing what is there
      : `<button class="val fillin ${long ? 'long' : ''}" data-edit="${id}">${esc(placeholder)}</button>`}
    <span class="acts">${value ? `<button class="ib" data-edit="${id}" aria-label="Edit ${esc(label)}">${PEN}</button>` : ''}${delAttr ? `<button class="ib" ${delAttr} aria-label="Delete ${esc(label)}">${BIN}</button>` : ''}</span></div>`;
}
function startEdit(el) {
  const id = el.dataset.field, long = el.dataset.long, cur = getF(id);
  const lab = el.querySelector('.lab').outerHTML;
  el.classList.add('editing');
  el.innerHTML = lab + `<div class="edit-box">${long ? `<textarea>${esc(cur)}</textarea>` : `<input value="${esc(cur)}">`}
    <div class="edit-actions"><button class="txt-btn primary" data-save>Save</button><button class="txt-btn" data-cancel>Cancel</button><span class="hint">${long ? 'Esc to cancel' : 'Enter to save · Esc to cancel'}</span></div></div>`;
  const inp = el.querySelector('input,textarea'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
  const finish = ok => { if (ok) { setF(id, inp.value.trim()); save(); } ADD_ROOM = -1; render(); };
  el.querySelector('[data-save]').onclick = () => finish(true);
  el.querySelector('[data-cancel]').onclick = () => finish(false);
  inp.onkeydown = e => { if (e.key === 'Escape') finish(false); if (e.key === 'Enter' && !long) finish(true); };
}
// field ids → state
function getF(id) {
  const [a, b] = id.split(':');
  if (a === 'd') return det()[b];
  if (a === 'concept' || a === 'theme') return L(S.ex, a);
  if (a === 'venue') return S.sp.venues[+b].name;
  if (a === 'rooms') return S.sp.venues[+b].rooms.map(r => 'Room ' + r).join(' · ');
  if (a === 'room') { const r = S.sp.venues[+b].rooms[+id.split(':')[2]]; return r ? String(r) : ''; }
  return '';
}
function setF(id, v) {
  const [a, b] = id.split(':');
  if (a === 'd') { if (ITL) (S.ex.details_it = S.ex.details_it || {})[b] = v; else S.ex.details[b] = v; }
  if (a === 'concept' || a === 'theme') S.ex[ITL ? a + '_it' : a] = v;
  if (a === 'venue') { const old = S.sp.venues[+b].name; S.sp.venues[+b].name = v; S.wo.works.forEach(w => w.rooms.forEach(r => { if (r[0] === old) r[0] = v; })); }
  if (a === 'rooms') S.sp.venues[+b].rooms = [...new Set((v.match(/\d+/g) || []).map(Number))];
  if (a === 'room') { const R = S.sp.venues[+b].rooms, j = +id.split(':')[2], n = (v.match(/\d+/) || [])[0];
    if (n) { if (R.includes(+n) && R[j] !== +n) { toast(X('This room is already there', 'Questa sala c’è già')); } else R[j] = +n; } else if (j < R.length) R.splice(j, 1);
    S.sp.venues[+b].rooms = R.filter(x => x != null); ADD_ROOM = -1; }
}
let ADD_ROOM = -1;
/* the bin: what was deleted stays here until restored or emptied (works keep their place: they are only marked removed) */
const TR = () => (S.trash = S.trash || []);
const toBin = o => { TR().unshift(Object.assign({ at: Date.now() }, o)); };

/* plans with room markers */
function plan(key, mode, used) {
  const p = D.plans[key]; if (!p) return '';
  const ms = Object.entries(p.rooms).map(([n, [x, y]]) => {
    const on = used && used.has(+n), cls = mode === 'placement' ? (on ? 'on' : 'off') : '';
    return `<span class="m ${cls}" style="left:${((x - p.ox) / p.w * 100).toFixed(2)}%;top:${((y - p.oy) / p.h * 100).toFixed(2)}%">${n}</span>`;
  }).join('');
  return `<div class="plan ${key === 'arsenale' ? 'ar' : 'cp'}"><img src="${p.src}" alt="Floor plan · ${key === 'arsenale' ? 'Arsenale, Corderie' : 'Giardini, Central Pavilion'}">${ms}</div>`;
}

/* shared by the filters of Spaces and Works: a dropdown drawn by the platform, a numbered filter, a map of fixed size */
const dd = (key, all, cur, items) => { const sel = items.find(o => o.v === cur) || all;
      return `<div class="dd" data-dd="${key}"><button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span class="dd-v">${esc(sel.l)}</span><svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button>
        <ul class="dd-list" role="listbox">${[all, ...items].map(o => `<li><button type="button" role="option" class="${o.v === cur ? 'on' : ''}" data-ddv="${esc(o.v)}" aria-selected="${o.v === cur}" ${o.n === 0 && o.v !== cur ? 'disabled' : ''}><span class="l">${esc(o.l)}</span><span class="n">${o.t !== undefined ? o.t : o.n}</span></button></li>`).join('')}</ul></div>`; };
const fl = (n, label, ctrl) => `<div class="fl"><span class="lab"><span class="fn">${n}</span>${label}</span>${ctrl}</div>`;
const mapbox = (ratio, inner, cap) => `<figure class="mapbox"><div class="mapframe"><div class="mapfit" style="--r:${ratio.toFixed(3)}">${inner}</div></div><figcaption class="lab">${cap}</figcaption></figure>`;

/* Spaces · every plan read: the plan of each venue and the layout of single rooms, filtered from the venue to the room to the kind of plan */
const FP = { venue: '', room: '', type: '' };
function plansGallery() {
  const read = S.sp.files.flatMap(f => (f.preview && f.preview.pages) || []);
  // venue plans: one drawing can hold more venues (Corderie and Artiglierie are on the Arsenale plan)
  const vPlans = [...new Set(S.sp.venues.map(v => v.plan).filter(Boolean))].map(k => ({ kind: 'venue', key: k, venues: S.sp.venues.filter(v => v.plan === k).map(v => v.name),
    rooms: S.sp.venues.filter(v => v.plan === k).flatMap(v => v.rooms.map(r => v.name + '|' + r)), cap: k === 'arsenale' ? X('Arsenale · Corderie', 'Arsenale · Corderie') : X('Giardini · Central Pavilion', 'Giardini · Padiglione Centrale') }));
  // room layouts: any plan of a single room you uploaded
  const rPlans = Object.entries(D.plans).filter(([k, p]) => p.room && read.includes(p.src)).map(([k, p]) => ({ kind: 'room', key: k, venues: [p.room[0]], rooms: [p.room[0] + '|' + p.room[1]], cap: `${short(p.room[0])} · Room ${p.room[1]}` }));
  const all = [...vPlans, ...rPlans];
  if (!all.length) return `<p class="t-body" style="padding:12px 0">${X('No floor plan read yet: upload one in 1 Floor plans.', 'Nessuna planimetria letta: caricane una in 1 Planimetrie.')}</p>`;
  const ok = (p, skip) => (skip === 'venue' || skip === 'room' || !FP.venue || p.venues.includes(FP.venue)) && (skip === 'venue' || skip === 'room' || !FP.room || p.rooms.includes(FP.room)) && (skip === 'type' || !FP.type || p.kind === FP.type);
  const n = (skip, f) => all.filter(p => ok(p, skip) && f(p)).length;
  const venues = S.sp.venues.map(v => v.name).filter(Boolean);
  const rooms = S.sp.venues.filter(v => !FP.venue || v.name === FP.venue).flatMap(v => v.rooms.map(r => v.name + '|' + r));
  const venueDD = dd('pvenue', { v: '', l: 'All venues', n: n('venue', () => true) }, FP.venue, venues.map(v => ({ v, l: v, n: n('venue', p => p.venues.includes(v)) })));
  // a room without its own layout can still be chosen: it is shown on the plan of its venue
  const roomDD = dd('proom', { v: '', l: FP.venue ? 'All rooms of ' + short(FP.venue) : 'All rooms', n: n('room', p => !FP.venue || p.venues.includes(FP.venue)) }, FP.room,
    rooms.map(k => { const [v, r] = k.split('|'); return { v: k, l: `${short(v)} · ${X('Room', 'Sala')} ${r}`, n: n('room', p => p.rooms.includes(k)) }; }));
  const typeDD = dd('ptype', { v: '', l: 'All plans', n: n('type', () => true) }, FP.type, [{ v: 'venue', l: 'Venue plans', n: n('type', p => p.kind === 'venue') }, { v: 'room', l: 'Room layouts', n: n('type', p => p.kind === 'room') }]);
  const shown = all.filter(p => ok(p));
  const [rv, rn] = FP.room ? FP.room.split('|') : [];
  const box = p => { const d = D.plans[p.key];
    if (p.kind === 'room') return mapbox(d.w / d.h, `<div class="roomplan"><img src="${d.line || d.src}" alt="Layout of ${esc(p.cap)}, not to scale"></div>`, `${esc(p.cap)} · ${X('room layout', 'pianta della sala')}`);
    // a chosen room is marked in black on the venue plan, the others stay grey
    const used = FP.room ? new Set([+rn]) : null;
    return mapbox(d.w / d.h, plan(p.key, FP.room ? 'placement' : 'rooms', used), `${esc(p.cap)} · ${X('plan', 'pianta')}`); };
  const noLayout = FP.room && !rPlans.some(p => p.rooms.includes(FP.room)) && FP.type !== 'venue'
    ? `<p class="t-body fempty">${X(`No layout of ${short(rv)} · Room ${rn} yet: it is marked on the plan of its venue. Upload its layout in 1 Floor plans.`, `Ancora nessuna pianta di ${short(rv)} · Sala ${rn}: è segnata sulla pianta della sua sede. Carica la sua pianta in 1 Planimetrie.`)}</p>` : '';
  const active = FP.venue || FP.room || FP.type;
  return `<div class="filters" role="search" aria-label="Filter the floor plans">
      <div class="frow1">${fl(1, 'Venue', venueDD)}${fl(2, 'Room', roomDD)}${fl(3, 'Kind of plan', typeDD)}<div class="fl fcount-col"><span class="lab">&nbsp;</span><span class="fcount t-body">${X(`${shown.length} of ${all.length} plans`, `${shown.length} di ${all.length} piante`)}${active ? ' <button class="link" data-preset>Reset</button>' : ''}</span></div></div></div>
    ${noLayout}${shown.length ? `<div class="maps">${shown.map(box).join('')}</div>` : `<p class="t-body fempty">${X('No plan matches these filters.', 'Nessuna pianta corrisponde a questi filtri.')} <button class="link" data-preset>${X('Reset', 'Azzera')}</button></p>`}`;
}

/* Works · Placement: one room at a time. The room's layout, large, and its works beside it. Where the documents put a work is
   Asterism's proposal; a work you drag is "moved by you" and can go back. Works of the room without a place wait in "to place". */
let PLR = '', PLV = '';
function placement(live) {
  const keyOf = (v, r) => v + '|' + r, rooms = {};
  // every room the spaces know, even empty, and every room the works name
  S.sp.venues.forEach(v => (v.rooms || []).forEach(r => { rooms[keyOf(v.name, r)] = { v: v.name, r, ws: [] }; }));
  live.forEach(w => (w.rooms || []).forEach(([v, r]) => { const k = keyOf(v, r); (rooms[k] = rooms[k] || { v, r, ws: [] }).ws.push(w); }));
  const order = S.sp.venues.map(v => v.name), list = Object.values(rooms).sort((a, b) => order.indexOf(a.v) - order.indexOf(b.v) || a.r - b.r);
  const none = live.filter(w => !(w.rooms || []).length);
  const layoutOf = x => Object.entries(D.plans).find(([k, q]) => q.spots && q.room && q.room[0] === x.v && q.room[1] === x.r);
  // first time: the first room that has works and its own layout
  if (PLR !== '-' && !list.find(x => keyOf(x.v, x.r) === PLR)) { const f = list.find(x => x.ws.length && layoutOf(x)) || list.find(x => x.ws.length) || list[0]; PLR = f ? keyOf(f.v, f.r) : ''; }
  if (PLR && PLR !== '-') PLV = PLR.split('|')[0];
  const nW = n => `${n} ${n === 1 ? X('work', 'opera') : X('works', 'opere')}`;
  const venues = [...new Set(list.map(x => x.v))];
  const venDD = dd('plven', { v: '', l: X('All venues', 'Tutte le sedi'), t: nW(live.length) }, PLV, venues.map(v => ({ v, l: short(v), t: nW(list.filter(x => x.v === v).reduce((t, x) => t + x.ws.length, 0)) })));
  const roomItems = list.filter(x => !PLV || x.v === PLV).map(x => ({ v: keyOf(x.v, x.r), l: `${short(x.v)} · ${X('Room', 'Sala')} ${x.r}`, t: nW(x.ws.length) }));
  if (none.length) roomItems.push({ v: '-', l: X('No room yet', 'Senza sala'), t: nW(none.length) });
  const roomDD = dd('plroom', roomItems[0] || { v: '', l: '' }, PLR, roomItems.slice(1));
  const bar = `<div class="filters pl-f" role="search"><div class="frow1">${fl(1, X('Venue', 'Sede'), venDD)}${fl(2, X('Room', 'Sala'), roomDD)}</div></div>`;
  const row = (w, extra) => `<li class="pl-w"><span class="num">${w.pos || '–'}</span><span class="pl-a">${esc(w.artist)}<small>${esc(Lw(w, 'work') || '')}</small></span>${extra || ''}</li>`;
  if (PLR === '-') return bar + `<div class="pl-side solo"><p class="pl-h">${X('These works have no room yet. Give each one its room in 2 Works.', 'Queste opere non hanno ancora una sala. Assegnala in 2 Opere.')}</p><ol class="pl-list">${none.map(w => row(w)).join('')}</ol></div>`;
  const x = list.find(y => keyOf(y.v, y.r) === PLR); if (!x) return bar;
  const L0 = layoutOf(x), ws = x.ws.slice().sort((a, b) => (a.pos || 999) - (b.pos || 999));
  const empty = !ws.length ? `<p class="t-body pl-miss">${X('No work in this room yet. A work goes here when the list of works names this room, or when you set it in 2 Works.', 'Ancora nessuna opera in questa sala. Un’opera arriva qui quando la lista la assegna a questa sala, o quando la imposti in 2 Opere.')}</p>` : '';
  if (!L0) { const pk = planOf(x.v);
    return bar + `<div class="pl-grid"><div class="pl-plan">${pk ? `<div class="pl-venue">${plan(pk, 'placement', new Set([x.r]))}</div>` : ''}<p class="t-body pl-miss">${X('This room has no layout of its own: it is marked on the plan of its venue. To place the works, upload its layout in 02 Spaces.', 'Questa sala non ha una pianta propria ed è segnata sulla pianta della sede. Per collocare le opere carica la sua pianta in 02 Spazi.')} <a class="link" href="spaces.html">${X('Go to Spaces', 'Vai a Spazi')}</a></p></div><div class="pl-side">${empty}${ws.length ? `<p class="pl-h">${X('In the room', 'In sala')} · ${ws.length}</p><ol class="pl-list">${ws.map(w => row(w)).join('')}</ol>` : ''}</div></div>`; }
  const [pk, d] = L0, ov = ((S.spotOv || {})[pk]) || {};
  const placed = ws.filter(w => w.pos && d.spots[w.pos]), wait = ws.filter(w => !(w.pos && d.spots[w.pos]));
  const dots = placed.map(w => { const [sx, sy] = d.spots[w.pos]; return `<button type="button" class="spot mv${ov[w.pos] ? ' moved' : ''}" style="left:${(sx / d.w * 100).toFixed(2)}%;top:${(sy / d.h * 100).toFixed(2)}%" data-spmove="${pk}|${w.pos}" title="${esc(w.artist)}" aria-label="${w.pos} · ${esc(w.artist)}">${w.pos}</button>`; }).join('');
  const tag = w => ov[w.pos] ? `<span class="pv-t">${provMarkP('edited')}${X('Moved by you', 'Spostata da te')}</span><button type="button" class="link pl-back" data-spback="${pk}|${w.pos}">${X('Back', 'Ripristina')}</button>` : `<span class="pv-t">${provMarkP('ai')}${X('From the documents', 'Dai documenti')}</span>`;
  const nMoved = Object.keys(ov).length;
  return bar + `<div class="pl-grid"><div class="pl-plan"><div class="roomplan movable big" data-plan="${pk}"><img src="${d.line || d.src}" alt="${X('Layout of', 'Pianta di')} ${esc(short(x.v))} · ${X('Room', 'Sala')} ${x.r}">${dots}</div>
      <p class="pl-cap t-body">${X('Drag a number to move the work', 'Trascina un numero per spostare l’opera')}${nMoved ? ` · <button type="button" class="link" data-spreset="${pk}">${X('All back to the documents', 'Tutte come nei documenti')}</button>` : ''}</p></div>
    <div class="pl-side">${empty}${wait.length ? `<p class="pl-h">${X('To place', 'Da collocare')} · ${wait.length}</p><ol class="pl-list wait">${wait.map(w => `<li class="pl-w drag" data-spnew="${pk}|${S.wo.works.indexOf(w)}" title="${X('Drag onto the layout', 'Trascina sulla pianta')}"><span class="num">${w.pos || '+'}</span><span class="pl-a">${esc(w.artist)}<small>${esc(Lw(w, 'work') || '')}</small></span></li>`).join('')}</ol>` : ''}
      ${placed.length ? `<p class="pl-h">${X('In the room', 'In sala')} · ${placed.length}</p><ol class="pl-list">${placed.map(w => row(w, tag(w))).join('')}</ol>` : ''}</div></div>`;
}
const provMarkP = p => `<i class="pv pv-${p}" aria-hidden="true"></i>`;

/* ---------- 06 · validate ---------- */
/* Everything visitors will read, as they will read it: the work cards with “why it is here”, the connections as sentences,
   the keywords Asterism grouped. The curator confirms each item or corrects it; nothing is published before. */
const VF = { edit: '' };   // the item open for editing
const CAT4 = { theme: 'tema', concept: 'tema', material: 'materia', practice: 'gesto', place: 'contesto', time: 'contesto' };
const sur = n => String(n).split(' ').slice(-1)[0];
const CATW = { tema: ['theme', 'tema'], materia: ['material', 'materia'], gesto: ['gesture', 'gesto'], contesto: ['context', 'contesto'] };
// the names of the categories, renamed for this exhibition in 05 Map (S.catNames); CATW follows them everywhere (style, download, publish, visitor)
const CATW0 = JSON.parse(JSON.stringify(CATW));
const applyCats = () => { const N = (S && S.catNames) || {}; Object.keys(CATW0).forEach(k => { const v = (N[k] || '').trim().toLowerCase(); CATW[k] = v ? [v, v] : CATW0[k].slice(); }); };
// a connection is named by its kind, not described with a verb: “Bam and Maxim · connection of gesture”, “Maxim and Neves · contrast of theme”
const linkSentence = l => { const c = CATW[CAT4[l.cat] || 'tema'], con = l.type === 'contrast';
  return `<b>${esc(l.a)}</b> ${X('and', 'e')} <b>${esc(l.b)}</b> <span class="vkind">· ${con ? X(`contrast of ${c[0]}`, `contrasto di ${c[1]}`) : X(`connection of ${c[0]}`, `connessione di ${c[1]}`)}</span>`; };
// keyword groups: Asterism looks for variants of the same idea in the curator’s texts and proposes them as one keyword
const KW = [
  ['healing', 'Cura', 'Healing', ['cura$', 'curare$', 'guarigion', 'guarir'], ['heal', 'cure$', 'curing$']],
  ['grief', 'Lutto e perdita', 'Grief and loss', ['lutto', 'perdit', 'sepoltur', 'mort'], ['grief', 'griev', 'loss$', 'losses$', 'burial', 'death', 'dead$']],
  ['archive', 'Archivio e memoria', 'Archive and memory', ['archivi', 'memori'], ['archiv', 'memor']],
  ['sewing', 'Cucito', 'Sewing', ['cuci', 'ricam', 'tessut', 'tessil'], ['sew', 'stitch', 'textile', 'embroider']],
  ['body', 'Corpo', 'Body', ['corpo$', 'corpi$'], ['body$', 'bodies$']],
  ['water', 'Acqua e mare', 'Water and sea', ['mare$', 'mari$', 'acqua', 'ocean'], ['sea$', 'seas$', 'water', 'ocean']],
  ['listening', 'Ascolto e suono', 'Listening and sound', ['ascolt', 'suono$', 'suoni$', 'sonor'], ['listen', 'sound']],
  ['ancestors', 'Antenati', 'Ancestors', ['antenat', 'ancestral'], ['ancestor', 'ancestral']]
];
function kwGroups() {
  const live = S.wo.works.filter(w => !w.removed);
  // the texts in the language you are reading: an Italian keyword groups Italian words
  const text = w => [w.why, Lw(w, 'desc'), Lw(w, 'catalogue')].join(' ').toLowerCase();
  return KW.map(([id, it, en, sIt, sEn]) => { const stems = ITL ? sIt : sEn;
    const found = {}; live.forEach(w => { const t = text(w); stems.forEach(st => { const whole = st.endsWith('$'), re = new RegExp('(?<![\\p{L}])' + st.replace('$', '') + (whole ? '(?![\\p{L}])' : '\\p{L}*'), 'gu'); (t.match(re) || []).forEach(m => { (found[m] = found[m] || new Set()).add(w.artist); }); }); });
    const off = ((S.val && S.val.kwOff) || {})[id] || [];
    const variants = Object.entries(found).filter(([m]) => m.length > 2).map(([m, ws]) => ({ m, ws: [...ws], off: off.includes(m) })).sort((a, b) => b.ws.length - a.ws.length);
    const works = [...new Set(variants.filter(v => !v.off).flatMap(v => v.ws))];
    return { id, name: ((S.val && S.val.kwName) || {})[id] || X(en, it), variants, works };
  }).filter(g => g.works.length >= 2);
}
/* keywords of a work: the curator's own list if she wrote one, otherwise the keyword groups Asterism found in its texts
   plus the materials of the medium. They are editable in the work card and read by visitors on the phone */
function kwMap() { const m = {}; try { kwGroups().forEach(g => g.works.forEach(a => (m[a] = m[a] || []).push(g.name))); } catch (e) {} return m; }
function wKw(w, km) { if (Array.isArray(w.kw)) return w.kw;
  const g = (km || kwMap())[w.artist] || [], med = (Lw(w, 'medium') || '').split(/,|;| e | and /).map(x => x.trim()).filter(x => x && x.length < 22).slice(0, 3);
  const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
  return [...new Set([...g, ...med].map(cap))].slice(0, 6); }
/* the curatorial core a connection belongs to: the one written on it (theme links), otherwise the core the two works share */
function linkCore(l) { if (!l) return ''; if (l.core) return l.core; const W = n => (S.wo.works.find(w => w.artist === n) || {}).cores || [];
  const a = W(l.a), b = W(l.b); return a.find(c => b.includes(c)) || ''; }
// the map is validated in its own step: the curator corrects the connections on the map, then validates them all.
// Any change to a connection afterwards (kind, relation, status) asks to validate again.
const mapSig = () => JSON.stringify([...(S.links || []), ...(S.xlinks || [])].map(l => [l.a, l.b, l.cat, l.type, l.status]));
const mapOk = () => !!(S.links && S.links.length && S.val && S.val.mapSig && S.val.mapSig === mapSig());
function mapValidate() {
  const L = (S.links || []).filter(l => l.status !== 'rejected'), mine = L.filter(l => l.status === 'confirmed' || l.status === 'added').length, rej = (S.links || []).length - L.length, again = S.val && S.val.mapSig && !mapOk();
  const bg = document.querySelector('.modal-bg');
  bg.innerHTML = `<div class="modal ask" role="dialog" aria-modal="true" aria-label="${X('Confirm the connections', 'Conferma le connessioni')}"><p class="lbl">${again ? X('Changed after confirming', 'Cambiate dopo la conferma') : X('Confirm the connections', 'Conferma le connessioni')}</p>
    <p class="t-body-l">${X(`${L.length} connections will go to the public: ${mine} confirmed or added by you, ${L.length - mine} proposed by Asterism.`, `${L.length} connessioni andranno al pubblico: ${mine} confermate o aggiunte da te, ${L.length - mine} proposte da Asterism.`)}${rej ? X(` ${rej} rejected stay out.`, ` ${rej} rifiutate restano fuori.`) : ''}</p>
    <p class="t-body m">${X('Confirming, you take them on as yours. You can still change them later: you will be asked to confirm again.', 'Confermandole le fai tue. Potrai cambiarle anche dopo: ti verrà chiesto di confermarle di nuovo.')}</p>
    <div class="ask-act"><button class="btn" data-m-close>${X('Back to the map', 'Torna alla mappa')}</button><button class="btn primary" data-mapok>${X('Confirm and choose the style', 'Conferma e scegli lo stile')} →</button></div></div>`;
  MODAL = { ask: true }; bg.classList.add('show'); bg.querySelector('[data-mapok]').focus(); }
/* Publish: from the bottom bar. Online, then a pop-up with the completed asterisk: the project is finished, save it? */
function pubGo() {
  if (!mapOk()) { toast(X('To publish, confirm the map in 05 first', 'Per pubblicare, conferma prima la mappa in 05')); return; }
  const c0 = PUB(); if (!c0.slug) { toast(X('Choose an address first', 'Prima scegli un indirizzo')); return; }
  // one last question before going online: publish now, or keep editing
  const bg = document.querySelector('.modal-bg'), d = det() || {};
  bg.innerHTML = `<div class="modal ask" role="dialog" aria-modal="true" aria-label="${X('Publish the map', 'Pubblica la mappa')}"><p class="lbl">${X('Before publishing', 'Prima di pubblicare')}</p>
    <p class="t-body-l">${X('Publish', 'Vuoi pubblicare')} <b>${esc(d.title || 'In Minor Keys')}</b>${X(' now?', ' adesso?')}</p>
    <p class="t-body m">${X(`Visitors will see it at ${pubHost()}. You can still change it afterwards, and take it offline whenever you want.`, `Il pubblico la vedrà su ${pubHost()}. Potrai modificarla anche dopo e ritirarla quando vuoi.`)}</p>
    <div class="ask-act"><button class="btn" data-m-close>${X('Keep editing', 'Continua a modificare')}</button><button class="btn primary" data-pubok>${X('Yes, publish', 'Sì, pubblica')}</button></div></div>`;
  MODAL = { ask: true }; bg.classList.add('show'); bg.querySelector('[data-pubok]').focus(); }
function pubDone() {
  if (!mapOk()) { toast(X('To publish, confirm the map in 05 first', 'Per pubblicare, conferma prima la mappa in 05')); return; }
  const c = PUB(); if (!c.slug) { toast(X('Choose an address first', 'Prima scegli un indirizzo')); return; }
  S.pub = { at: (S.pub && S.pub.at) || Date.now(), cfg: JSON.parse(JSON.stringify(c)) }; save(); render();
  const bg = document.querySelector('.modal-bg'), grid = ORD().map(([x, y]) => `<i style="left:${x * 16}px;top:${y * 16}px"></i>`).join('');
  bg.innerHTML = `<div class="modal ask pb-done" role="dialog" aria-modal="true" aria-label="${X('Project finished', 'Progetto finito')}">
    <div class="pmap pb-grid" aria-hidden="true">${grid}</div>
    <p class="lbl">${X('Project finished', 'Progetto finito')}</p>
    <p class="t-body-l"><b>${esc(det().title || 'In Minor Keys')}</b> ${X('is online: the QR codes work and visitors can open the map.', 'è online: i QR code funzionano e il pubblico può aprire la mappa.')}</p>
    <p class="t-body m">${X('Do you want to save it in your account?', 'Vuoi salvarlo nel tuo account?')}</p>
    <div class="ask-act"><button class="btn" data-m-close>${X('Not now', 'Non ora')}</button><a class="btn primary" href="account.html">${X('Save the project', 'Salva il progetto')}</a></div></div>`;
  MODAL = { ask: true }; bg.classList.add('show'); bg.querySelector('a.btn').focus(); }
function VAL() {
  S.val = S.val || { kwOff: {}, kwName: {} }; S.val.kwOff = S.val.kwOff || {}; S.val.kwName = S.val.kwName || {}; S.val.edited = S.val.edited || {};
  const live = S.wo.works.filter(w => !w.removed), links = (S.links || []).filter(l => l.status !== 'rejected'), g = S.wo.works.length ? kwGroups() : [];
  return { works: live.length, links: links.length, kw: g.length, n: live.length + links.length + g.length, at: S.val.at || 0, after: Object.keys(S.val.edited).length, ok: !!S.val.at && !Object.keys(S.val.edited).length };
}
// any change after “validate everything” is marked, and asks to validate again
const touched = key => { VAL(); if (S.val.at) S.val.edited[key] = 1; };
const whyDraft = w => { const c = (w.cores || []).map(coreName); const d = Lw(w, 'desc');
  return (c.length ? X(`In this room for “${c.join('” and “')}”. `, `In questa sala per «${c.join('» e «')}». `) : '') + d; };

/* ---------- 07 · style of the map ---------- */
/* The signs are the same as in 05 Map and the same for every exhibition: a star for each work, an arm for each connection, a thread
   that is plain for an affinity, with bars at the ends for a contrast, with two marks pointing at each other for a proximity. The curator does not choose the signs:
   she chooses which information the map shows and what carries it (filters, colour, size, weight), after Bertin, and the skin. */
const DV_ACC = { light: [['#2B3CFF', 'Ultramarine', 'Oltremare'], ['#E0361B', 'Vermilion', 'Vermiglione'], ['#0E7C4A', 'Green', 'Verde']],
  dark: [['#E6FF00', 'Fluo yellow', 'Giallo fluo'], ['#3DFF8B', 'Fluo green', 'Verde fluo'], ['#8FA8FF', 'Light blue', 'Azzurro']] };
const DV_CAT = { light: { tema: '#2B3CFF', materia: '#D9480F', gesto: '#0E7C4A', contesto: '#8A3FD1' }, dark: { tema: '#8FA8FF', materia: '#FF8A5C', gesto: '#4FD69C', contesto: '#C79BFF' } };
const DV_TYPEC = { light: { affinity: '#2B3CFF', contrast: '#D9480F', proximity: '#0E7C4A' }, dark: { affinity: '#8FA8FF', contrast: '#FF8A5C', proximity: '#4FD69C' } };
const DV_WPAL = { light: ['#2B3CFF', '#D9480F', '#0E7C4A', '#8A3FD1', '#B8860B', '#C2185B', '#00838F', '#5D4037', '#6D8F00', '#E85D75', '#1B4F72'], dark: ['#8FA8FF', '#FF8A5C', '#4FD69C', '#C79BFF', '#F2C94C', '#FF7EB3', '#4DD0E1', '#BCAAA4', '#B5D94C', '#FF9AAE', '#7FB3E0'] };
// the colour of a work when each work has its own: the one the curator chose, otherwise one of the palette by its number
const dvKL = () => { const st = STY(); return DV_W[st.lw || st.stroke] || 1; };
const dvMapTypes = () => { const c = typeof S.mapType === 'string' ? S.mapType : '-'; return c === '' ? ['affinity', 'contrast'] : c === '-' ? [] : c.split(',').filter(y => y !== 'proximity'); };
// a relation not ticked in the map is drawn as a plain line: its sign does not appear
const dvSigns = () => { const st = STY(); return dvMapTypes().filter(y => !st.ftype.length || st.ftype.includes(y)); };
const dvTL = l => dvSigns().includes(l.type) ? l : Object.assign({}, l, { type: '' });
const dvCCol = c => { const st = STY(); return (st.ccol && st.ccol[c]) || DV_CAT[st.bg === 'dark' ? 'dark' : 'light'][c]; };
const dvTCol = y => { const st = STY(); return (st.tcol && st.tcol[y]) || DV_TYPEC[st.bg === 'dark' ? 'dark' : 'light'][y] || ''; };
const dvWCol = n => { const st = STY(), w = S.wo.works.find(x => x.artist === n && !x.removed), pal = DV_WPAL[st.bg === 'dark' ? 'dark' : 'light']; return (st.wcol && st.wcol[n]) || pal[((w && w.pos ? w.pos : 1) - 1) % pal.length]; };
const DV_CORE = { light: ['#2B3CFF', '#D9480F', '#0E7C4A', '#8A3FD1', '#B8860B', '#C2185B', '#00838F', '#5D4037'], dark: ['#8FA8FF', '#FF8A5C', '#4FD69C', '#C79BFF', '#F2C94C', '#FF7EB3', '#4DD0E1', '#BCAAA4'] };
const dvCores = () => { const used = []; S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos).forEach(w => { const c = (w.cores || [])[0]; if (c && !used.includes(c)) used.push(c); }); return used; };
// the alternative typefaces: Sentinel (a slab serif) and ABC Diatype Semi-Mono, loaded from assets/fonts
// the template row scrolls with its arrows; an arrow shows only where there is more
document.addEventListener('click', e => { const b = e.target.closest('[data-tplscroll]'); if (!b) return; const r = b.parentElement.querySelector('.sty-tpl-r'); if (r) r.scrollBy({ left: +b.dataset.tplscroll * r.clientWidth * .7, behavior: 'smooth' }); });
// the row keeps where it was scrolled when the page is drawn again (changing a font, a colour…), so it never jumps or flickers
let TPLX = 0;
const tplArrows = () => document.querySelectorAll('.sty-tpl-w').forEach(w => { const r = w.querySelector('.sty-tpl-r'); if (!r) return; const upd = () => { w.classList.toggle('at-start', r.scrollLeft < 4); w.classList.toggle('at-end', r.scrollLeft + r.clientWidth > r.scrollWidth - 4); };
  if (!r.__t) { r.__t = 1; r.style.scrollBehavior = 'auto'; r.scrollLeft = TPLX; r.addEventListener('scroll', () => { TPLX = r.scrollLeft; upd(); }, { passive: true }); } upd(); });
// a choice turns black the moment you press it, not after the map is redrawn
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-sty],[data-stytpl]'); if (!b || e.button !== 0) return;
  if (b.dataset.stytpl) { document.querySelectorAll('[data-stytpl]').forEach(x => x.classList.toggle('on', x === b)); return; }
  const k = b.dataset.sty.split('|')[0]; document.querySelectorAll(`[data-sty^="${k}|"]`).forEach(x => x.classList.toggle('on', x === b)); });
const DV_FONT = { grotesk: ['Grotesk', 'Grotesk', "'Akzidenz-Grotesk Next','Akzidenz-Grotesk Pro','Akzidenz-Grotesk','Helvetica Neue',Helvetica,Arial,sans-serif"], serif: ['Sentinel', 'Sentinel', "'Sentinel',Georgia,serif"], mono: ['Diatype Mono', 'Diatype Mono', "'ABC Diatype Semi-Mono',ui-monospace,Menlo,monospace"] };
// the signs, in three independent choices: the star, the thread of a connection, the mark of a contrast.
// Every option keeps what the sign means: the arms stay one per connection and countable, the contrast stays different from the connection.
// the star, after the asterisk of a few families of typefaces. Only the shape of the arms changes: there is always one ray for each connection.
const DV_STAR = { ast: ['Asterism', 'Asterism', 'thin lines of different length', 'linee sottili di lunghezza diversa'],
  grot: ['Grotesque', 'Grottesco', 'like Helvetica: rays that widen into a round drop', 'come Helvetica: raggi che si allargano in una goccia tonda'],
  serif: ['Serif', 'Serif', 'like Times: wedges, thin at the centre, cut at the tip', 'come Times: cunei, sottili al centro, tagliati in punta'],
  didone: ['Didone', 'Didone', 'like Bodoni: hairlines that end in a ball', 'come Bodoni: filetti che finiscono in una pallina'],
  geo: ['Geometric', 'Geometrico', 'like Futura: even strokes, round ends, open at the centre', 'come Futura: tratti uguali, estremità tonde, aperto al centro'],
  mono: ['Mono', 'Mono', 'like Courier: even, thin strokes with flat ends', 'come Courier: tratti uguali e sottili, estremità piatte'],
  slab: ['Slab', 'Slab', 'like Rockwell: thick strokes with a small bar at the end', 'come Rockwell: tratti spessi con una piccola barra in fondo'] };
const DV_LINE = { curve: ['Curved', 'Curvo', 1], straight: ['Straight', 'Dritto', .2], arc: ['Wide arc', 'Arco ampio', 1.8], hand: ['Hand drawn', 'A mano', 1] };
const DV_CON = { bars: ['Bars at the ends', 'Barre alle estremità'], zigzag: ['Zigzag', 'Zigzag'], wave: ['Wave', 'Onda'], square: ['Greek key', 'Greca'], ticks: ['Comb', 'Pettine'], break: ['Broken', 'Interrotto'], dots: ['Dots', 'Puntini'], double: ['Double', 'Doppio'] };
// options that read worse: they stay, but the curator is told why
const DV_WEAK = { star: { petal: ['Small petals become blots: the rays are hard to count.', 'I petali piccoli diventano macchie: i raggi si contano male.'], dash: ['Dashed rays are harder to count on a phone.', 'I raggi tratteggiati si contano peggio sul telefono.'], hand: ['On a thin line the trembling looks like a printing error: use it with a thick line.', 'Con il tratto sottile il tremolio sembra un errore di stampa: usalo con il tratto spesso.'] },
  con: { double: ['From afar a double line looks like a thicker connection, not a contrast.', 'Da lontano la doppia linea sembra una connessione più spessa, non un contrasto.'], dots: ['Dots can read as a weaker or uncertain connection.', 'I puntini si possono leggere come una connessione debole o incerta.'] } };
const dvFam = () => { const k = STY().star; return { star: DV_STAR[k] ? k : 'ast', bend: 1, con: 'bars', handS: false, handT: false }; };
// one star; angles from the vocabulary, so the arms still aim at the works they connect
// the same asterisk as in 05 Map: one ray for each connection of the work (at least 3), turned by the artist's name
const dvRnd = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 10000) / 10000; };
function dvAng(n) { const room = new Set(S.wo.works.filter(w => !w.removed && w.pos).map(w => w.artist)),
    d = dvLinks().filter(l => (l.a === n || l.b === n) && dvPass(l)).length + (room.has(n) ? dvOut(n, room).filter(o => dvPass(o)).length : 0), m = Math.max(3, Math.min(14, d)), r0 = dvRnd(n) * Math.PI * 2 / m - Math.PI / 2;
  return Array.from({ length: m }, (_, i) => r0 + i * Math.PI * 2 / m); }
function dvStar(x, y, r, o, F = dvFam()) {
  const V = ASTVOCAB, A = o.angles || V.arms(o.n, o.aim || [], o.seed == null ? -Math.PI / 2 : o.seed), f = n => (+n).toFixed(1), sw = o.sw, k = F.star;
  const tip = (a, t = 1) => [x + Math.cos(a) * r * t, y + Math.sin(a) * r * t], P = (d, w = sw, extra = '') => `<path class="v-star" d="${d}" stroke-width="${f(w)}"${extra}/>`;
  const seg = (a, t0, t1) => { const p = tip(a, t0), q = tip(a, t1); return `M${f(p[0])},${f(p[1])} L${f(q[0])},${f(q[1])} `; };
  const fill = d => `<path d="${d}" fill="var(--ink)"/>`, perp = a => [Math.cos(a + Math.PI / 2), Math.sin(a + Math.PI / 2)];
  if (k === 'grot') return A.map(a => { const [px, py] = perp(a), w0 = sw * .45, w1 = sw * 1.55, m = tip(a, .78), e = tip(a, 1);
    return fill(`M${f(x + px * w0)},${f(y + py * w0)} L${f(m[0] + px * w1)},${f(m[1] + py * w1)} Q${f(e[0] + px * w1)},${f(e[1] + py * w1)} ${f(e[0])},${f(e[1])} Q${f(e[0] - px * w1)},${f(e[1] - py * w1)} ${f(m[0] - px * w1)},${f(m[1] - py * w1)} L${f(x - px * w0)},${f(y - py * w0)} Z`); }).join('');
  if (k === 'serif') return A.map(a => { const [px, py] = perp(a), w = sw * 1.5, e = tip(a, 1), c = tip(a, .94);
    return fill(`M${f(x)},${f(y)} L${f(e[0] + px * w)},${f(e[1] + py * w)} Q${f(c[0])},${f(c[1])} ${f(e[0] - px * w)},${f(e[1] - py * w)} Z`); }).join('');
  if (k === 'didone') return P(A.map(a => seg(a, 0, .84)).join(''), sw * .5) + A.map(a => { const p = tip(a, .86); return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(sw * 1.35)}" fill="var(--ink)"/>`; }).join('');
  if (k === 'geo') return P(A.map(a => seg(a, .2, 1)).join(''), sw * 1.15, ' stroke-linecap="round"');
  if (k === 'mono') return P(A.map(a => seg(a, 0, 1)).join(''), sw * .75, ' stroke-linecap="butt"');
  if (k === 'slab') return P(A.map(a => { const p = tip(a, 1), [px, py] = perp(a), h = sw * 1.6; return seg(a, 0, 1) + `M${f(p[0] - px * h)},${f(p[1] - py * h)} L${f(p[0] + px * h)},${f(p[1] + py * h)} `; }).join(''), sw * 1.5, ' stroke-linecap="butt"');
  return V.star(x, y, r, { angles: A, sw });
}
// the hand-drawn options: the same paths, shaken by a filter (only the signs, never the writing)
const dvHandDefs = (id, sc, F) => !(F.handS || F.handT) ? '' : `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="-500" y="-500" width="4000" height="4000"><feTurbulence type="fractalNoise" baseFrequency="${sc > 3 ? .02 : .25}" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${sc}"/></filter></defs><style>${[F.handT ? `.${id} .v-th` : '', F.handS ? `.${id} .v-star` : ''].filter(Boolean).join(',')}{filter:url(#${id})}</style>`;
const DV_W = { s: .65, m: 1, l: 1.5 }, DV_PLAN = { show: .3, light: .13, none: 0 };
const DV_PAPER = { light: ['#F2F1EE', '#0B0B0B', '#7A5A43', '#DADAD5'], dark: ['#121212', '#F2F1EE', '#9A9994', 'rgba(255,255,255,.08)'] };
const STY = () => { if (!S.style || S.style.v !== 2) S.style = { v: 2 };
  // the contrast now ends with bars, like the landing asterisk: an old project still on the previous default moves to it once
  // black and white by default: colour is a choice (once, also for projects started before)
  if (S.style && (S.style.bwV || 0) < 2) { S.style.color = 'ink'; S.style.bwV = 2; }
  if (S.style) { S.style.qty = 'arms'; S.style.wt = 'same'; }
  if (S.style && S.style.color === 'core') S.style.color = 'ink';
  if (S.style && !S.style.barsV) { if (S.style.con === 'zigzag') S.style.con = 'bars'; S.style.barsV = 1; }
  if (S.style && !S.style.wdef) { S.style.wdef = 1; S.style.wName = true; S.style.wNum = false; S.style.wTitle = false; }
  // name and number of the work are both on by default (also for projects made before)
  // the numbers of the works stay off until they are ticked in “Next to each work” (also for projects made before)
  if (S.style && !S.style.wdef3) { S.style.wdef3 = 1; S.style.wName = true; S.style.wNum = false; }
  if (S.style && S.style.wNum == null) { const s = S.style; s.wNum = s.labels !== 'none'; s.wName = !s.labels || s.labels === 'full' || s.labels === 'name'; s.wTitle = s.title !== 'none'; }
  if (S.style && S.style.fdef !== 2) { S.style.fdef = 2; S.style.fcat = []; }
  return Object.assign(S.style, Object.assign({ title: 'linked', star: 'ast', mark: 'star', qty: 'arms', wt: 'same', fcat: [], ftype: [], out: 'room', color: 'ink', bwV: 2, view: 'constellation', accent: '', bg: 'light', stroke: 'm', plan: 'light', labels: 'full', font: 'grotesk', work: null, wNum: false, wName: true, wTitle: false, wCore: true, wcol: {} }, S.style)); };
// the filters of the style: which connections the map shows (none chosen = all)
// the photo of each work in place of its asterisk, when chosen in 06 Style
const dvPic = () => STY().mark === 'image' ? n => { const w = S.wo.works.find(x => x.artist === n && !x.removed); return w && w.img || null; } : null;
const dvMapCats = () => { const c = typeof S.mapCat === 'string' ? S.mapCat : 'tema'; return c === '' ? ['tema', 'materia', 'gesto', 'contesto'] : c === '-' ? [] : c.split(','); };
const dvPass = l => { if (!dvMapCats().includes(l.c4)) return false; const st = STY(); if (st.ftype.includes('sequence')) st.ftype = st.ftype.filter(t => t !== 'sequence'); return (!st.fcat.length || st.fcat.includes(l.c4)); };
const dvKey = l => (l.rel || 2) >= 3;
const lum = hex => { const c = hex.replace('#', '').match(/../g).map(x => parseInt(x, 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const dvAcc = () => { const st = STY(); return st.accent || DV_ACC[st.bg][0][0]; };
const dvPaper = () => { const st = STY(), P = DV_PAPER[st.bg].slice(); if (st.bgc) P[0] = st.bgc; return P; };
const dvVars = () => { const st = STY(), [pa, ink, mut, soft] = dvPaper();
  return `--paper:${pa};--ink:${ink};--muted:${mut};--soft:${soft};--sans:${(DV_FONT[st.font] || DV_FONT.grotesk)[2]};background:${pa};color:${ink}`; };
// the connections the map draws: the ones validated, without those that only repeat a curatorial core; "comes before" is read as a connection
function dvLinks() {
  const src = S.links && S.links.length ? S.links : (window.AST_LINKS || []).map((l, i) => Object.assign({ id: 'a' + i }, l));
  return src.filter(l => l.status !== 'rejected' && l.type !== 'proximity').map((l, i) => Object.assign({}, l, { id: l.id || 'd' + i, type: l.type === 'contrast' || l.type === 'proximity' ? l.type : 'affinity', c4: l.type === 'proximity' ? '' : CAT4[l.cat] || 'tema' }));
}
// the connections of a work with works of the other rooms (from the alberatura): [other artist, kind, type, reason]
// connections towards other rooms: the reviewed ones of the project (S.xlinks), without the rejected; the alberatura if the map was never opened
const xCor = n => viInRoom(n) || /Corderie/.test(window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
const xLinks = () => S.xlinks ? S.xlinks.filter(l => l.status !== 'rejected' && xCor(l.a) && xCor(l.b)).map(l => [l.a, l.b, l.cat, l.type, l.rel, ITL ? (l.content_it || l.content) : l.content]) : (window.AST_TREE_LINKS || []).filter(([a, b]) => xCor(a) && xCor(b));
function dvOut(n, inRoom) { return xLinks().filter(([a, b]) => (a === n) !== (b === n)).map(([a, b, cat, type, rel, r]) => ({ other: a === n ? b : a, c4: CAT4[cat] || 'tema', type: type === 'contrast' ? 'contrast' : 'affinity', r }))
  .filter(o => !inRoom.has(o.other)); }
// the title of the work, in italics under the name, on at most two lines
function dvTitle(w, p, z, dy, show) {
  if (!show) return ''; const t = (Lw(w, 'work') || '').trim(); if (!t) return '';
  const words = t.split(/\s+/), lines = ['']; words.forEach(x => { const l = lines[lines.length - 1]; if ((l + ' ' + x).trim().length > 24 && l) lines.push(x); else lines[lines.length - 1] = (l + ' ' + x).trim(); });
  const L = lines.slice(0, 2); if (lines.length > 2) L[1] = L[1].replace(/\W*$/, '') + '…';
  return L.map((l, i) => `<text class="dv-ti" style="font-size:${21 * z}px" x="${p[0]}" y="${p[1] + (dy + 30 + i * 26) * z}" text-anchor="middle">${esc(l)}</text>`).join('');
}
// the room drawn with the chosen skin. o.sel: the work whose threads are shown ('' = the room at rest); o.phone: turned upright for a phone
function dvMap(o = {}) {
  const st = STY(), V = window.ASTVOCAB, plan = Object.values(D.plans).find(q => q.spots); if (!V || !plan) return '';
  const F = dvFam(), PW = plan.w, PH = plan.h, rot = !!o.phone, z = rot ? 1.6 : 1.15, k = DV_W[st.stroke] || 1, dark = st.bg === 'dark', acc = dvAcc();
  const live = S.wo.works.filter(w => !w.removed && w.pos && plan.spots[w.pos]);
  const P = n => { const w = live.find(x => x.artist === n); if (!w) return null; const [x, y] = plan.spots[w.pos]; return rot ? [PH - y, x] : [x, y]; };
  const inRoom = new Set(live.map(w => w.artist)), L = dvLinks().filter(l => P(l.a) && P(l.b) && dvPass(l)), mine = n => L.filter(l => l.a === n || l.b === n);
  const sel = o.sel || '', fl = l => (o.filter ? o.filter(l) : true) && dvPass(l), TH = sel && !o.all ? mine(sel).filter(fl) : o.all ? L.filter(fl) : [], inv = new Set((sel ? mine(sel).filter(fl) : TH).flatMap(l => [l.a, l.b]));
  const tOp = l => { const t = l.a === sel || l.b === sel; return sel && !t ? .14 : o.hl && t && l.a !== o.hl && l.b !== o.hl ? .3 : 1; };
  const col = l => st.color === 'cat' ? dvCCol(l.c4) : st.color === 'accent' ? acc : st.color === 'type' ? dvTCol(l.type) : st.color === 'work' && sel ? dvWCol(sel) : '';
  const CC = dvCores(), coreCol = w => { if (st.color === 'work') return dvWCol(w.artist); const i = CC.indexOf((w.cores || [])[0]); return st.color === 'core' && i >= 0 ? DV_CORE[dark ? 'dark' : 'light'][i % 8] : ''; };
  const wt = l => o.weight ? o.weight(l) : st.wt === 'rel' ? (dvKey(l) ? 1.9 : .9) : 1;
  // a thread must not pass over another star: the first curvature that stays clear of them
  const bend = l => { const A = P(l.a), B = P(l.b), others = live.filter(w => w.artist !== l.a && w.artist !== l.b).map(w => P(w.artist)); let best = .16, bd = -1;
    for (const b of [.16, -.16, .26, -.26, .36, -.36, .08, -.08]) { const C = V.curve(A, B, b, 40, 40); let d = 1e9;
      for (let i = 0; i <= 30; i++) { const p = C.at(i / 30); others.forEach(q => { d = Math.min(d, Math.hypot(p[0] - q[0], p[1] - q[1])); }); }
      if (d > 110) return b; if (d > bd) { bd = d; best = b; } } return best; };
  let g = `<g transform="${rot ? `translate(${PH},0) rotate(90)` : ''}"><image href="${plan.line || plan.src}" width="${PW}" height="${PH}" opacity="${DV_PLAN[st.plan] * (dark ? .7 : 1)}" ${dark ? 'style="filter:invert(1)"' : ''}/></g>`;
  TH.forEach(l => { const c = col(l), op = tOp(l);
    g += (op < 1 ? `<g opacity="${op}">` : '<g>') + V.thread(P(l.a), P(l.b), dvTL(l), { k: 2 * z, w: 1.4 * dvKL() * wt(l), bend: 0, contrast: F.con, ra: 50 * z, rb: 50 * z, attr: c ? ` style="--ink:${c}"` : '' }) + '</g>'; });
  g += dvThemes(TH, Object.fromEntries(live.map(w => [w.artist, P(w.artist)])), 24 * z, 60 * z, sel);
  live.forEach(w => { const n = w.artist, p = P(n), M = mine(n), on = n === sel, off = (sel && !on && !inv.has(n)) || (!sel && o.all && TH.length && !inv.has(n));
    const aim = M.map(l => { const q = P(l.a === n ? l.b : l.a); return Math.atan2(q[1] - p[1], q[0] - p[0]); });
    const c = on && st.color === 'accent' ? ` style="--ink:${acc}"` : coreCol(w) ? ` style="--ink:${coreCol(w)}"` : '';
    // with the other rooms: one more arm for each connection outside, aimed at the free gaps; on the chosen work the arm goes on, with the name
    const O = (o.out != null ? o.out : st.out === 'out') ? dvOut(n, inRoom).filter(dvPass) : [], NT = M.length + O.length, ang = NT ? V.arms(NT, aim, w.pos * 1.7) : [];
    const R = st.qty === 'size' ? 50 * z * Math.min(1.5, .6 + .16 * NT) : 50 * z;
    let ext = '';
    if (O.length && on) ang.slice(aim.length).forEach((a, i) => { const L2 = R * 2.3, x1 = p[0] + Math.cos(a) * R, y1 = p[1] + Math.sin(a) * R, x2 = p[0] + Math.cos(a) * L2, y2 = p[1] + Math.sin(a) * L2, fl = Math.cos(a) < 0;
      ext += `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)}" stroke="var(--ink)" stroke-width="${(1.6 * k * z).toFixed(1)}" stroke-dasharray="${(3 * z).toFixed(1)} ${(5 * z).toFixed(1)}" fill="none"/>`
        + `<text class="dv-ex" style="font-size:${20 * z}px" transform="translate(${(x2 + Math.cos(a) * 8 * z).toFixed(1)},${(y2 + Math.sin(a) * 8 * z).toFixed(1)}) rotate(${(a * 180 / Math.PI + (fl ? 180 : 0)).toFixed(1)})" text-anchor="${fl ? 'end' : 'start'}" dy="${(7 * z).toFixed(1)}">${esc(O[i].other)}</text>`; });
    else if (O.length && !off) ext = `<text class="dv-ex" style="font-size:${22 * z}px" x="${(p[0] + R + 10 * z).toFixed(1)}" y="${(p[1] + 30 * z).toFixed(1)}">+${O.length}</text>`;
    // the work: its asterisk, or its image (a square on the same spot; the threads still reach it)
    const im = st.mark === 'image' && w.img, S2 = R * 1.25;
    const mark = im ? ext + `<rect x="${(p[0] - S2 / 2).toFixed(1)}" y="${(p[1] - S2 / 2).toFixed(1)}" width="${S2.toFixed(1)}" height="${S2.toFixed(1)}" fill="var(--paper)" stroke="var(--ink)" stroke-width="${(1.2 * k * z).toFixed(1)}"/><image href="${esc(w.img)}" x="${(p[0] - S2 / 2).toFixed(1)}" y="${(p[1] - S2 / 2).toFixed(1)}" width="${S2.toFixed(1)}" height="${S2.toFixed(1)}" preserveAspectRatio="xMidYMid slice"/>`
      : NT ? ext + dvStar(p[0], p[1], R, { angles: ang, sw: 2.6 * k * z }, F) : `<circle cx="${p[0]}" cy="${p[1]}" r="${(6 * k + 3) * z}" fill="var(--ink)"/>`;
    const nm = st.wName ? n.toUpperCase() : '', below = im ? S2 / 2 + 30 * z : 84 * z;
    const ring = `<circle class="dv-hit" cx="${p[0]}" cy="${p[1]}" r="${(R * 1.4).toFixed(1)}" fill="transparent"/>` + (n === sel && !o.phone ? `<circle cx="${p[0]}" cy="${p[1]}" r="${(R * .85).toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="${(1.8 * z).toFixed(1)}"/>` : '') + (o.hl === n ? `<circle cx="${p[0]}" cy="${p[1]}" r="${(R * 1.55).toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="${(1.4 * z).toFixed(1)}" stroke-dasharray="${(5 * z).toFixed(1)} ${(5 * z).toFixed(1)}"/>` : '');
    g += `<g class="dv-st${off ? ' off' : ''}" data-vn="${esc(n)}"${c}>${ring}${mark}${!st.wNum ? '' : `<text class="dv-num" style="font-size:${30 * z}px" x="${p[0] + (im ? S2 / 2 + 8 * z : 36 * z)}" y="${p[1] - (im ? S2 / 2 : 36 * z)}">${w.pos}</text>`}${nm ? `<text class="dv-nm" style="font-size:${24 * z}px" x="${p[0]}" y="${p[1] + below}" text-anchor="middle">${esc(nm)}</text>` : ''}${dvTitle(w, p, z, (nm ? below / z : im ? S2 / 2 / z : 58), st.wTitle && (on || (sel && inv.has(n))))}</g>`; });
  const VWb = rot ? PH : PW, VHb = rot ? PW : PH;
  return `<svg class="dvH" viewBox="${rot ? `-16 -16 ${VWb + 32} ${VHb + 32}` : `-60 -70 ${VWb + 120} ${VHb + 150}`}" role="img" aria-label="${X('Map of the room', 'Mappa della sala')}"><style>${V.CSS}
.dv-num{font-family:var(--sans);font-weight:500;font-size:30px;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round}
.dv-nm{font-family:var(--sans);font-size:24px;letter-spacing:.04em;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round}
.dv-ex{font-family:var(--sans);fill:var(--muted);paint-order:stroke;stroke:var(--paper);stroke-width:7px;stroke-linejoin:round}
.dv-ti{font-family:var(--sans);font-style:italic;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-width:8px;stroke-linejoin:round}
.dv-st.off{opacity:.2}</style>${dvHandDefs('dvH', rot ? 10 : 8, F)}${g}</svg>`;
}
// the legend follows the skin: it is drawn with the same signs as the map
function dvLegend() {
  const st = STY(), V = window.ASTVOCAB, k = DV_W[st.stroke] || 1, dark = st.bg === 'dark', acc = dvAcc();
  const lc = '';
  const F = dvFam(), svg = (w, h, inner) => `<svg class="dvHs" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><style>${V.CSS}</style>${dvHandDefs('dvHs', 1.4, F)}${inner}</svg>`;
  const ln = type => { const lc = st.color === 'type' ? dvTCol(type) : ''; return svg(46, 18, `<g${lc ? ` style="--ink:${lc}"` : ''}>${V.thread([2, 9], [44, 9], { type }, { bend: 0, ra: .01, rb: .01, w: 1.5 * dvKL(), contrast: F.con })}</g>`); };
  const items = [[svg(34, 34, dvStar(17, 17, 14, { n: 4, sw: 1.6 * k }, F)), X('A work: one ray for each connection', 'Un’opera: un raggio per ogni connessione')],
    ...dvSigns().map(t => [ln(t), X(...{ affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], proximity: ['Proximity', 'Vicinanza'], sequence: ['Sequence', 'Sequenza'] }[t])])];
  if (st.wt === 'rel') items.push([svg(46, 18, V.thread([2, 9], [44, 9], { type: '' }, { bend: 0, ra: .01, rb: .01, w: 1.5 * k * 1.9 })), X('Key connection', 'Connessione chiave')]);
  if (st.color === 'core') dvCores().forEach((c, i) => items.push([`<i class="dv-sw" style="background:${DV_CORE[dark ? 'dark' : 'light'][i % 8]};border-radius:50%"></i>`, coreName(c)]));
  // what they share: always the pattern of the line; with the colour too when the colour carries the category
  Object.entries(DV_CAT[dark ? 'dark' : 'light']).filter(([c]) => dvMapCats().includes(c)).filter(([c]) => !st.fcat.length || st.fcat.includes(c)).forEach(([c, h]) => items.push([svg(46, 18, `<g${st.color === 'cat' ? ` style="--ink:${dvCCol(c)}"` : ''}>${V.thread([2, 9], [44, 9], { type: '', c4: c }, { bend: 0, ra: .01, rb: .01, w: 1.5 * k })}</g>`), X(...CATW[c]).replace(/^./, m => m.toUpperCase())]));
  if (st.color === 'accent') items.push([`<i class="dv-sw" style="background:${acc}"></i>`, X('The chosen work and its threads', 'L’opera scelta e i suoi fili')]);
  if (st.color === 'work') dvSpaceNames(st.space || 'room').map(n => S.wo.works.find(w => w.artist === n && !w.removed)).filter(Boolean).sort((a, b) => (a.pos || 99) - (b.pos || 99)).forEach(w => items.push([`<i class="dv-sw" style="background:${dvWCol(w.artist)};border-radius:50%"></i>`, (w.pos ? w.pos + ' · ' : '') + w.artist]));
  return `<div class="dv-leg">${items.map(([s, t]) => `<span>${s}${t}</span>`).join('')}</div>`;
}
// the work with most connections: the preview opens on it, so the threads are visible at once
// in 06 Style the preview opens on the first work of the room (the one with number 1)
const dvFirst = () => (S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos)[0] || {}).artist || '';
const dvMost = () => { const L = dvLinks(), c = n => L.filter(l => l.a === n || l.b === n).length;
  return S.wo.works.filter(w => !w.removed && w.pos).map(w => w.artist).sort((a, b) => c(b) - c(a))[0] || ''; };
/* Bertin, Sémiologie graphique (1967): every datum is carried by one visual variable, and each variable has properties
   (selective: it lets you see a group at a glance; associative: it lets you see all signs together, ignoring it; ordered; quantitative).
   A variable that carries no datum must stay the same on every sign. The style page names, for every choice, the variable it touches. */
function dvBertin() {
  const st = STY(), x = (en, it) => X(en, it), b = t => `<b>${t}</b>`;
  return {
    filter: `${b(x('Selection', 'Selezione'))} · ${x('not a variable: it decides which data are on the map at all. What is left out does not exist for the reader.', 'non è una variabile: decide quali dati stanno sulla mappa. Quello che resta fuori per chi legge non esiste.')}`,
    star: `${b(x('Size', 'Grandezza'))} · ${x('the only quantitative variable for Bertin', 'l’unica variabile quantitativa per Bertin')}: ${st.qty === 'size' ? x('the star carries the number of connections', 'la stella porta il numero di connessioni') : x('not used on the star', 'non usata sulla stella')}; ${st.wt === 'rel' ? x('the thread carries how much a connection matters', 'il filo porta quanto conta una connessione') : x('not used on the thread', 'non usata sul filo')}`,
    color: st.color === 'ink' ? `${b(x('Hue', 'Tinta'))} · ${x('not used. The chosen work stands out by', 'non usata. L’opera scelta risalta per')} ${b(x('value', 'valore'))}: ${x('the rest grows lighter', 'il resto si schiarisce')}`
      : st.color === 'accent' ? `${b(x('Hue', 'Tinta'))} · ${x('carries the chosen work: selective', 'porta l’opera scelta: selettiva')}`
      : st.color === 'core' ? `${b(x('Hue', 'Tinta'))} · ${x('carries the curatorial core of each work: selective and associative, not ordered, like the cores', 'porta il nucleo curatoriale di ogni opera: selettiva e associativa, non ordinata, come i nuclei')}`
      : `${b(x('Hue', 'Tinta'))} · ${x('carries what two works share: selective and associative, not ordered, right for four categories', 'porta che cosa unisce due opere: selettiva e associativa, non ordinata, adatta a quattro categorie')}`,
    stroke: `${b(x('Size of the line', 'Grandezza della linea'))} · ${x('the same for every sign: it carries no datum', 'uguale per ogni segno: non porta dati')}`,
    bg: `${b(x('Value', 'Valore'))} · ${x('separates figure and ground: the works in front, the room behind', 'separa figura e sfondo: le opere davanti, la sala dietro')}`,
    text: x('None: words are read, not seen. They repeat what the signs say, for whoever does not read the signs.', 'Nessuna: le parole si leggono, non si vedono. Ripetono quello che dicono i segni, per chi non legge i segni.')
  };
}
function dvBertinTable() {
  const st = STY(), x = (en, it) => X(en, it);
  const yes = t => `<span class="bt-p">${t}</span>`;
  const rows = [
    [x('Where the work is', 'Dove sta l’opera'), x('Position in the plane', 'Posizione nel piano'), x('Point', 'Punto'), x('Not a curatorial datum: it is the room. It says nothing about the connections.', 'Non è un dato curatoriale: è la sala. Non dice nulla dei legami.'), x('Fixed by the floor plan', 'Fissa, dalla pianta')],
    [x('A work', 'Un’opera'), x('Shape · asterisk', 'Forma · asterisco'), x('Point', 'Punto'), x('Constant, so it only says “this is a work”.', 'Costante, quindi dice solo “questa è un’opera”.'), x('Fixed', 'Fisso')],
    [x('How many connections', 'Quante connessioni'), x('Number of rays', 'Numero di raggi') + (st.qty === 'size' ? ' + ' + x('size', 'grandezza') : ''), x('Point', 'Punto'), st.qty === 'size' ? yes(x('Quantitative', 'Quantitativa')) + ' ' + x('the most connected works are seen at once; the rays let you count exactly.', 'le opere più collegate si vedono subito; i raggi permettono di contare.') : x('Read by counting, not at a glance.', 'Si legge contando, non a colpo d’occhio.'), x('Curator · 03', 'Curatore · 03')],
    [x('Type of relation', 'Tipo di rapporto'), x('Shape of the ends: plain or bars', 'Forma delle estremità: semplice o con le barre'), x('Line', 'Linea'), yes(x('Selective', 'Selettiva')) + ' ' + x('contrasts and sequences are found at a glance; the arrow also gives the direction.', 'contrasti e sequenze si trovano a colpo d’occhio; la freccia dà anche la direzione.'), x('Fixed · filter: curator · 01', 'Fisso · filtro: curatore · 01')],
    [x('How much it matters', 'Quanto conta'), st.wt === 'rel' ? x('Size of the line', 'Grandezza della linea') : '—', x('Line', 'Linea'), st.wt === 'rel' ? yes(x('Ordered', 'Ordinata')) + ' ' + x('key connections weigh more.', 'le connessioni chiave pesano di più.') : x('Not shown.', 'Non mostrato.'), x('Curator · 03', 'Curatore · 03')],
    [x('What they share', 'Che cosa le unisce'), st.color === 'cat' ? x('Hue + word', 'Tinta + parola') : x('Word', 'Parola'), x('Line', 'Linea'), st.color === 'cat' ? yes(x('Selective and associative', 'Selettiva e associativa')) + ' ' + x('not ordered, as the four kinds are not.', 'non ordinata, come non lo sono i quattro tipi.') : x('Only written: it is read, not seen. A hue would make it selective.', 'Solo scritto: si legge, non si vede. Una tinta lo renderebbe selettivo.'), x('Filter · 01, colour · 02', 'Filtro · 01, colore · 02')],
    [x('Curatorial core', 'Nucleo curatoriale'), st.color === 'core' ? x('Hue of the star', 'Tinta della stella') : '—', x('Point', 'Punto'), st.color === 'core' ? yes(x('Selective', 'Selettiva')) + ' ' + x('the works of one core are seen together.', 'le opere di un nucleo si vedono insieme.') : x('Not shown on the map.', 'Non mostrato sulla mappa.'), x('Curator · 02', 'Curatore · 02')],
    [x('The work you are looking at', 'L’opera che stai guardando'), st.color === 'accent' ? x('Hue', 'Tinta') : x('Value', 'Valore'), x('Point and line', 'Punto e linea'), yes(x('Selective', 'Selettiva')) + ' ' + (st.color === 'accent' ? x('its colour separates it from the rest.', 'il colore la separa dal resto.') : x('the rest grows lighter.', 'il resto si schiarisce.')), x('Curator · 02', 'Curatore · 02')],
    [x('Title of the work', 'Titolo dell’opera'), x('Text, in italics', 'Testo, in corsivo'), x('Point', 'Punto'), x('Not a variable: it is read. Shown only where it is needed, so it does not cover the threads.', 'Non è una variabile: si legge. Compare solo dove serve, per non coprire i fili.'), x('Curator · 06', 'Curatore · 06')],
    [x('The room', 'La sala'), x('Value', 'Valore'), x('Area', 'Superficie'), x('Lighter than the signs, so it stays behind them.', 'Più chiara dei segni, così resta dietro.'), x('Curator · 05', 'Curatore · 05')]];
  return `<section class="bt"><div class="bt-h"><h2>${x('The visual variables', 'Le variabili visive')}</h2><p class="t-body m">${x('After Jacques Bertin, <i>Sémiologie graphique</i> (1967). Every datum is carried by one visual variable; a variable that carries no datum stays the same on every sign. The table follows your choices.', 'Da Jacques Bertin, <i>Sémiologie graphique</i> (1967). Ogni dato è portato da una variabile visiva; una variabile che non porta dati resta uguale su ogni segno. La tabella segue le tue scelte.')}</p></div>
    <table class="bt-t"><thead><tr><th>${x('Datum', 'Dato')}</th><th>${x('Visual variable', 'Variabile visiva')}</th><th>${x('Implantation', 'Implantazione')}</th><th>${x('What it allows', 'Cosa permette')}</th><th>${x('Who decides', 'Chi decide')}</th></tr></thead>
    <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`;
}
function dvPreview() {
  if (window.ASTMAP && ASTMAP.render) return dvPreview0();
  const st = STY(), sel = st.work == null ? dvFirst() : st.work;
  // the phone version is shown in 08 Publish, just before going online
  const sp = st.space || 'room', vw = st.view || 'constellation';
  if (vw === '3d') { const s3 = st.work == null ? (sp === 'room' ? dvFirst() : '') : st.work === '__all' ? '' : st.work;
    return `<div class="dv-screen" style="${dvVars()}">${dv3d({ sel: s3, space: sp === 'room' ? 'room' : 'all', r3: DV_R3 })}${dvLegend()}</div>`; }
  return `<div class="dv-screen" style="${dvVars()}">${sp === 'room' && vw === 'plan' ? (sel === '__all' ? dvMap({ all: true }) : dvMap({ sel })) : dvMapSpace(sp, vw, { sel: st.work == null ? (sp === 'room' ? dvFirst() : '') : st.work === '__all' ? '' : st.work })}${dvLegend()}</div>`;
}
/* the preview of 06 Style is the map of 05 Map (same drawing, same plans, same 3D), with the curator's style on top:
   paper and ink, writing, the colour of the lines and of the works, the weight, the shape of the asterisk, how much plan is seen */
// the options of the map of 05 with the style of 06: the preview and the downloaded files use the same
function dvMapOpts(over = {}) {
  const st = STY(), sp = over.space || st.space || 'room', vw = over.view || st.view || 'constellation', dark = st.bg === 'dark' ? 'dark' : 'light';
  const sel = 'sel' in over ? over.sel : st.work == null ? (sp === 'room' ? dvFirst() : '') : st.work === '__all' ? '' : st.work;
  const j = (a, n) => a.length === n ? '' : a.length ? a.join(',') : '-';
  const acc = st.accent || DV_ACC[dark][0][0], near = n => !!sel && (n === sel || dvLinks().concat(S.xlinks || []).some(l => l.status !== 'rejected' && ((l.a === sel && l.b === n) || (l.b === sel && l.a === n))));
  const CAT = { theme: 'tema', concept: 'tema', material: 'materia', practice: 'gesto', place: 'contesto', time: 'contesto' }, cat = l => CAT[l.cat] || l.cat || 'tema';
  const line = st.color === 'accent' ? l => sel && (l.a === sel || l.b === sel) ? acc : null
    : st.color === 'cat' ? l => (st.ccol || {})[cat(l)] || DV_CAT[dark][cat(l)]
    : st.color === 'type' ? l => (st.tcol || {})[l.type] || DV_TYPEC[dark][l.type === 'contrast' ? 'contrast' : 'affinity']
    : st.color === 'work' ? l => sel && (l.a === sel || l.b === sel) ? dvWCol(sel) : null : null;
  const node = st.color === 'accent' ? n => n === sel ? acc : null : st.color === 'work' ? n => S.wo.works.some(w => w.artist === n && !w.removed) ? dvWCol(n) : null : null;
  const F = dvFam(), star = F.star === 'ast' ? null : (p, n, R, sw, a0) => dvStar(p[0], p[1], R, { n, sw, seed: a0 }, F);
  return { view: vw, scope: sp === 'room' ? 'room' : 'corderie', sel: sel || null, cat: j(dvMapCats(), 4), type: j(dvMapTypes(), 2), out: 'out' in over ? (over.out ? 1 : 0) : st.out === 'out' ? 1 : 0, rot: [over.rot0 ? 0 : DV_R3[0], 0],
    num: st.wNum !== false, style: { line, node, sw: DV_W[st.stroke] || 1, star, pic: dvPic(), bw: (st.img || 'bw') === 'bw' } };
}
function dvPreview0() { const st = STY();
  const svg = window.ASTMAP && ASTMAP.render ? ASTMAP.render(viApi(), window.__DVO = dvMapOpts()) : '';
  return `<div class="dv-screen am" style="${dvVars()};--plo:${{ show: .55, light: .3, none: 0 }[st.plan] ?? .3}">${svg}${dvLegend()}</div>`;
}
/* the style on the other spaces: the same choices (sign of the work, shape of the asterisk, colour, weight, writing, background, plan)
   on the plans of the guide. Each work sits on the marker of its room; the connections are those of the project (Room 2, towards and
   among the other rooms). */
/* spaces, generated from the data: the whole exhibition, each venue, Room 2. With many spaces the list grows, it does not get wider */
const DV_SPACES = [['corderie', 'Arsenale · Corderie', 'Arsenale · Corderie'], ['room', 'Room 2', 'Sala 2']];
const dvRoomOf = n => S.wo.works.find(x => x.artist === n && !x.removed) ? 'Arsenale · Corderie · Sala 2' : (window.AST_SIM_ROOM ? window.AST_SIM_ROOM(n) : '');
const dvInSpace = (n, sp) => { const r = dvRoomOf(n); return sp === 'all' ? /Corderie/.test(r) : sp === 'room' ? !!S.wo.works.find(x => x.artist === n && !x.removed && x.pos) : sp === 'giardini' ? /Giardini/.test(r) : sp === 'corderie' ? /Corderie/.test(r) : sp === 'artiglierie' ? /Artiglierie/.test(r) : false; };
const dvSpaceNames = sp => { const T = window.AST_TREE || { works: [] }, ns = T.works.map(w => w.a).filter(n => dvInSpace(n, sp));
  S.wo.works.filter(w => !w.removed && w.pos && (sp === 'room' || sp === 'all' || sp === 'corderie')).forEach(w => { if (!ns.includes(w.artist)) ns.push(w.artist); }); return ns; };
// Room 2 in constellation: the same small force layout as the map in 05, so the stars sit where the curator placed them
function dvForce(names, L, vw = 1100, vh = 820) {
  const N = names.map((n, i) => { const a = -Math.PI / 2 + i / names.length * Math.PI * 2; return { n, x: vw / 2 + Math.cos(a) * 260, y: vh / 2 + Math.sin(a) * 260, vx: 0, vy: 0 }; }), ix = Object.fromEntries(N.map((d, i) => [d.n, i]));
  const E = L.filter(l => l.a in ix && l.b in ix);
  for (let it = 0; it < 500; it++) { const k = 1 - it / 500;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) { const p = N[i], q = N[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy || 1, d = Math.sqrt(d2), r = 30000 / d2; p.vx -= dx / d * r; p.vy -= dy / d * r; q.vx += dx / d * r; q.vy += dy / d * r; }
    E.forEach(l => { const p = N[ix[l.a]], q = N[ix[l.b]], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, s = (d - 240) * .02; p.vx += dx / d * s; p.vy += dy / d * s; q.vx -= dx / d * s; q.vy -= dy / d * s; });
    N.forEach(d => { d.vx += (vw / 2 - d.x) * .006; d.vy += (vh / 2 - d.y) * .006; d.x += Math.max(-30, Math.min(30, d.vx)) * k; d.y += Math.max(-30, Math.min(30, d.vy)) * k; d.vx *= .6; d.vy *= .6; }); }
  const xs = N.map(d => d.x), ys = N.map(d => d.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), mx = 90, my = 70, sc = Math.min((vw - 2 * mx) / (x1 - x0 || 1), (vh - 2 * my) / (y1 - y0 || 1));
  const P = {}; N.forEach(d => { P[d.n] = [mx + (d.x - x0) * sc + ((vw - 2 * mx) - (x1 - x0) * sc) / 2, my + (d.y - y0) * sc + ((vh - 2 * my) - (y1 - y0) * sc) / 2]; }); return P;
}
/* theme is the most important category: its lines carry the theme itself, written small along them, placed where it touches no star and no other theme */
function dvThemes(L, P, fs, starR, sel = '') {
  if (STY().wCore === false) return '';
  // obstacles: each star and the name written above it
  const placed = [], stars = Object.values(P).flatMap(([x, y]) => [[x, y], [x, y - starR * 1.15], [x - starR * 1.5, y - starR * 1.15], [x + starR * 1.5, y - starR * 1.15]]); let out = '';
  [...L].sort((x, y) => (sel && (y.a === sel || y.b === sel) ? 1 : 0) - (sel && (x.a === sel || x.b === sel) ? 1 : 0)).forEach(l => { if (l.type === 'proximity' || (l.c4 || CAT4[l.cat]) !== 'tema') return;
    const th = X(l.content || l.content_it || '', l.content_it || l.content || ''); if (!th) return;
    const p = P[l.a], q = P[l.b]; if (!p || !q) return;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]); if (len < starR * 2 + fs * 5) return;
    const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), dx = Math.cos(ang), dy = Math.sin(ang), a = ang * 180 / Math.PI, flip = Math.abs(a) > 90, deg = a + (flip ? 180 : 0);
    const max = Math.max(8, Math.floor((len - starR * 2.6) / (fs * .5))), tx = th.length > max ? th.slice(0, max - 1).replace(/\s+\S*$/, '') + '…' : th;
    const hw = tx.length * fs * .26, off = (fs * .9) * (flip ? 1 : -1), nx = -dy * off, ny = dx * off;
    const sample = t => { const cx = p[0] + (q[0] - p[0]) * t + nx, cy = p[1] + (q[1] - p[1]) * t + ny, n = Math.max(3, Math.ceil(hw * 2 / (fs * .7))); return Array.from({ length: n + 1 }, (_, i) => -1 + 2 * i / n).map(u => [cx + dx * hw * u, cy + dy * hw * u]); };
    const free = pts => pts.every(([x, y]) => stars.every(s2 => Math.hypot(s2[0] - x, s2[1] - y) > starR * 1.3) && placed.every(([u, v]) => Math.hypot(u - x, v - y) > fs * 1.05));
    const t = [.5, .4, .6, .32, .68, .26, .74].filter(t => Math.min(t, 1 - t) * len > hw + starR).find(t => free(sample(t)));
    if (t === undefined) return; placed.push(...sample(t));
    const dimT = sel && l.a !== sel && l.b !== sel ? ' opacity=".2"' : '';
    out += `<text class="th-w"${dimT} style="font-size:${fs.toFixed(1)}px;stroke-width:${(fs * .3).toFixed(1)}px" transform="translate(${(p[0] + (q[0] - p[0]) * t).toFixed(1)},${(p[1] + (q[1] - p[1]) * t).toFixed(1)}) rotate(${deg.toFixed(1)})" text-anchor="middle" dy="${(-fs * .55).toFixed(1)}">${esc(tx)}</text>`; });
  return out;
}
let DV_FORCE = null;
/* one space, in constellation or on the plan, with the style of 06. o.out: Room 2 with the works of the other rooms it speaks with */
function dvMapSpace(space, view = 'plan', o = {}) {
  // on the phone the constellation keeps the same orientation as on the desktop (same map); only the floor plans turn upright
  const upr = !!o.phone && view === 'plan';
  const st = STY(), V = window.ASTVOCAB, T = window.AST_TREE || { works: [], cores: [] }; if (!V) return '';
  const F = dvFam(), k = DV_W[st.stroke] || 1, dark = st.bg === 'dark';
  const xl = (S.xlinks || []).filter(l => l.status !== 'rejected').map(l => Object.assign({}, l, { type: l.type === 'contrast' ? 'contrast' : 'affinity', c4: CAT4[l.cat] || 'tema' }));
  const inR = n => !!S.wo.works.find(x => x.artist === n && !x.removed && x.pos);
  let names = dvSpaceNames(space);
  if (o.out) xl.forEach(l => { if (inR(l.a) && !names.includes(l.b)) names.push(l.b); if (inR(l.b) && !names.includes(l.a)) names.push(l.a); });
  let W2 = 1400, H2 = 900, P = {}, bg = '', coreLabs = '';
  if (view === 'plan') {
    const keys = ['arsenale']; let y = 20;
    keys.forEach(key => { const p = D.plans[key]; if (!p) return; const sc = Math.min(W2 / p.w, 620 / p.h), x0 = (W2 - p.w * sc) / 2;
      bg += `<image href="${p.src}" x="${x0.toFixed(1)}" y="${y.toFixed(1)}" width="${(p.w * sc).toFixed(1)}" height="${(p.h * sc).toFixed(1)}" opacity="${DV_PLAN[st.plan] * (dark ? .7 : 1) * 1.6}" ${dark ? 'style="filter:invert(1)"' : ''}/>`;
      const byRoom = {}; names.forEach(n => { const r = dvRoomOf(n); if ((key === 'central-pavilion') !== /Giardini/.test(r) || !/Sala (\d+)/.test(r)) return; const m = +r.match(/Sala (\d+)/)[1]; (byRoom[m] = byRoom[m] || []).push(n); });
      Object.entries(byRoom).forEach(([r, ns]) => { const m = p.rooms && p.rooms[r]; if (!m) return; const mx = x0 + (m[0] - p.ox) * sc, my = y + (m[1] - p.oy) * sc, rr = ns.length < 2 ? 0 : 16 + ns.length * 3.5;
        ns.forEach((n, i) => { const a = -Math.PI / 2 + i / ns.length * Math.PI * 2; P[n] = [mx + Math.cos(a) * rr, my + Math.sin(a) * rr]; }); });
      y += p.h * sc + 40; });
    H2 = y;
  } else if (space === 'room' && !o.out) {
    // on the phone the same layout
    const live = S.wo.works.filter(w => !w.removed && w.pos).map(w => w.artist), Lr = (S.links && S.links.length ? S.links : (window.AST_LINKS || [])).filter(l => l.status !== 'rejected');
    const sig = (upr ? 'v' : 'h') + live.join() + '/' + Lr.map(l => l.a + l.b).join(); DV_FORCE = DV_FORCE || {};
    if (!DV_FORCE[sig]) { const P0 = S.lay && S.lay.P && live.every(n => S.lay.P[n]) ? S.lay.P : dvForce(live, Lr); DV_FORCE[sig] = upr ? Object.fromEntries(Object.entries(P0).map(([n, p]) => [n, [820 - p[1], p[0]]])) : P0; }
    P = DV_FORCE[sig]; W2 = upr ? 820 : 1100; H2 = upr ? 1100 : 820;
  } else {
    // each curatorial core is a small ring of works; the rings sit on a large ellipse, the name of the core outside
    if (upr) { W2 = 900; H2 = 1300; }
    const ex = upr ? 300 : 470, ey = upr ? 470 : 300, lx = upr ? 360 : 600, ly = upr ? 600 : 405;
    const cx = W2 / 2, cy = H2 / 2, coreOf = n => { const w = T.works.find(x => x.a === n); if (w) return w.core; const r = S.wo.works.find(x => x.artist === n); return r && (r.cores || [])[0]; };
    const cores = (T.cores || []).filter(c => names.some(n => coreOf(n) === c.id));
    cores.forEach((c, i) => { const a = -Math.PI / 2 + i / cores.length * Math.PI * 2, gx = cx + Math.cos(a) * ex, gy = cy + Math.sin(a) * ey;
      const ws = names.filter(n => coreOf(n) === c.id), r = ws.length < 2 ? 0 : 22 + ws.length * 7;
      ws.forEach((n, j) => { const b = a + Math.PI + (j / ws.length) * Math.PI * 2; P[n] = [gx + Math.cos(b) * r, gy + Math.sin(b) * r]; });
      const q = [cx + Math.cos(a) * lx, cy + Math.sin(a) * ly], left = Math.cos(a) < -.2, right = Math.cos(a) > .2;
      if (st.wCore !== false) coreLabs += `<text class="dv-core" x="${q[0].toFixed(1)}" y="${q[1].toFixed(1)}" text-anchor="${left ? 'end' : right ? 'start' : 'middle'}">${esc(c.name || c.id)}</text>`; });
  }
  let L = [...dvLinks(), ...xl].filter(l => P[l.a] && P[l.b] && dvPass(l) && (!o.out || inR(l.a) || inR(l.b)));
  const col = l => st.color === 'cat' ? dvCCol(l.c4) : st.color === 'accent' && o.sel && (l.a === o.sel || l.b === o.sel) ? dvAcc() : st.color === 'type' ? dvTCol(l.type) : st.color === 'work' && o.sel && (l.a === o.sel || l.b === o.sel) ? dvWCol(o.sel) : '';
  const CC = dvCores(), coreCol = n => { if (st.color === 'accent' && o.sel === n) return dvAcc(); if (st.color === 'work') return dvWCol(n); const w = T.works.find(x => x.a === n), i = CC.indexOf(w && w.core); return st.color === 'core' && i >= 0 ? DV_CORE[dark ? 'dark' : 'light'][i % 8] : ''; };
  const wt = l => st.wt === 'rel' ? (dvKey(l) ? 1.9 : .9) : 1, z = view === 'plan' ? .45 : .6, big = space === 'room' && !o.out && view !== 'plan', ZP = o.phone ? (big ? 1.5 : 2.2) : 1;
  const sel = o.sel && P[o.sel] ? o.sel : '', near = new Set(sel ? [sel, ...L.filter(l => l.a === sel || l.b === sel).flatMap(l => [l.a, l.b])] : []);
  if (o.only && sel) { L = L.filter(l => l.a === sel || l.b === sel); P = Object.fromEntries(Object.entries(P).filter(([n]) => near.has(n))); }
  const dim = on => sel && !on ? ` opacity="${st.color === 'work' ? .35 : .12}"` : '';
  const lDim = l => { const t = l.a === sel || l.b === sel; return !t ? dim(false) : o.hl && l.a !== o.hl && l.b !== o.hl ? ' opacity=".3"' : ''; };
  let g = bg;
  L.forEach(l => { const c = col(l); g += `<g${lDim(l)}>` + V.thread(P[l.a], P[l.b], dvTL(l), { k: 2 * z * ZP, w: 1.4 * dvKL() * wt(l) * ZP, bend: 0, contrast: F.con, ra: (big ? 22 : 14) * ZP, rb: (big ? 22 : 14) * ZP, attr: c ? ` style="--ink:${c}"` : '' }) + '</g>'; });
  g += dvThemes(L, P, (big ? 15 : 11) * ZP * (view === 'plan' ? .9 : 1), (big ? 26 : 16) * ZP, sel);
  Object.entries(P).forEach(([n, p]) => { const r2 = inR(n), R = (big ? 20 : r2 ? 13 : 10) * ZP;
    const w = S.wo.works.find(x => x.artist === n && !x.removed), img = st.mark === 'image' && w && w.img, S2 = R * 1.8, c = coreCol(n) ? ` style="--ink:${coreCol(n)}"` : '';
    const mark = img ? `<rect x="${(p[0] - S2 / 2).toFixed(1)}" y="${(p[1] - S2 / 2).toFixed(1)}" width="${S2.toFixed(1)}" height="${S2.toFixed(1)}" fill="var(--paper)" stroke="var(--ink)" stroke-width="1"/><image href="${esc(img)}" x="${(p[0] - S2 / 2).toFixed(1)}" y="${(p[1] - S2 / 2).toFixed(1)}" width="${S2.toFixed(1)}" height="${S2.toFixed(1)}" preserveAspectRatio="xMidYMid slice"/>`
      : dvStar(p[0], p[1], R, { angles: dvAng(n), sw: (r2 ? 1.6 : 1.2) * k * (big ? 1.4 : 1) * ZP }, F);
    // the number sits on its own line, above the name
    const num = r2 && w && w.pos && st.wNum ? String(w.pos) : '', fsz = (big ? 15 : r2 ? 11 : 9) * ZP, yN = p[1] - R - 5, txt = (s, y) => `<text class="dv-nm" style="font-size:${fsz}px;stroke-width:${3 * ZP}px${n === sel && !o.phone ? ';font-weight:600' : ''}" x="${p[0].toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle">${esc(s)}</text>`;
    const labs = (st.wName ? txt(n.toUpperCase(), yN) : '') + (num ? txt(num, st.wName ? yN - fsz * 1.15 : yN) : '');
    const ring = `<circle class="dv-hit" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(R * 1.4).toFixed(1)}" fill="transparent"/>` + (n === sel && !o.phone ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(R * .85).toFixed(1)}" fill="none" stroke="var(--accent)" stroke-width="${(1.8 * ZP).toFixed(1)}"/>` : '') + (o.hl === n ? `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(R * 1.7).toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="${(1 * ZP).toFixed(1)}" stroke-dasharray="${(3 * ZP).toFixed(1)} ${(3 * ZP).toFixed(1)}"/>` : '');
    g += `<g data-vn="${esc(n)}"${c}${dim(near.has(n))}>${ring}${mark}${labs}${st.wTitle && w && sel && near.has(n) && Lw(w, 'work') ? `<text class="dv-tt" style="font-size:${(big ? 13 : 9.5) * ZP}px;stroke-width:${3 * ZP}px" x="${p[0].toFixed(1)}" y="${(p[1] + R + (big ? 17 : 12) * ZP).toFixed(1)}" text-anchor="middle">${esc(Lw(w, 'work').length > 46 ? Lw(w, 'work').slice(0, 44) + '…' : Lw(w, 'work'))}</text>` : ''}</g>`; });
  const pad = o.phone ? 60 : 0;
  let vb = `${-pad} ${-pad / 2} ${W2 + 2 * pad} ${H2 + pad}`;
  // on the phone the drawing is fitted to the works it shows (with room for their names)
  if (o.fit && view !== 'plan') { const xs = Object.values(P).map(p => p[0]), ys = Object.values(P).map(p => p[1]); if (xs.length) { const m = 130, mx = 210, x0 = Math.min(...xs) - mx, y0 = Math.min(...ys) - m, w = Math.max(...xs) - Math.min(...xs) + 2 * mx, h = Math.max(...ys) - Math.min(...ys) + 2 * m; vb = `${x0.toFixed(0)} ${y0.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`; } }
  return `<svg class="dvH" viewBox="${vb}" role="img" aria-label="${X('Map of the exhibition', 'Mappa della mostra')}"><style>${V.CSS}.dv-nm{font-family:var(--sans);fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-linejoin:round;letter-spacing:.03em}.dv-tt{font-family:var(--sans);font-style:italic;fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-linejoin:round}.dv-core{font-family:var(--sans);font-size:${13 * ZP}px;fill:var(--muted)}</style>${g}${coreLabs}</svg>`;
}

/* ---------- 08 · download ---------- */
/* Everything the system has generated, to take away: the maps of the room (for screens, print, the catalogue) and the QR codes
   that bring a visitor from a work to its map. The filters narrow the list; each file downloads alone, or all of them together.
   Every file is drawn with the style chosen in 07, and carries its title, legend and source, so it can be read away from Asterism. */
const DLF = { fmt: 'png', orient: 'h', open: { map: true, qr: true, label: true }, labels: true }; // labels: whether the wall labels with QR are wanted  // orient stays 'h': the maps for the phone are the mobile part
// provisional address: the real one is decided in 09 Publish
const DL_URL = pos => `https://${pubHost()}${pos ? '?opera=' + pos : ''}`;
// the same page, here: what a visitor sees after scanning
const DL_LOCAL = pos => `visita.html${pos ? '?opera=' + pos : ''}`;
const DL_REL = { affinity: ['Connections', 'Connessioni'], contrast: ['Contrasts', 'Contrasti'] };
const dlName = (r, c) => { const C = c ? CATW[c] : null;
  if (!r && !c) return X('All the threads', 'Tutti i fili');
  if (r && !c) return X(...DL_REL[r]);
  if (!r) return X(`${C[0][0].toUpperCase() + C[0].slice(1)} links`, `Legami di ${C[1]}`);
  return X(`${DL_REL[r][0]} of ${C[0]}`, `${DL_REL[r][1]} di ${C[1]}`); };
const dlFilter = (r, c) => l => (!r || l.type === r) && (!c || l.c4 === c);
const slug = t => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* two folders: the maps (one per space, the style of 06) and the QR codes (the entrance of the room and one per work) */
function dlItems() {
  const live = S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos), L = dvLinks(), out = [];
  out.push({ id: 'm-sala2', kind: 'map', group: 'map', title: X('Room 2 · all the connections', 'Sala 2 · tutte le connessioni'), sub: X(`${L.length} connections between the works of the room`, `${L.length} connessioni tra le opere della sala`), opt: { sel: '', all: true }, file: 'sala-2' });
  out.push({ id: 'm-sala2-out', kind: 'map', group: 'map', title: X('Room 2 · with the other rooms', 'Sala 2 · con le altre sale'), sub: X('The works of the room and those of the other rooms they speak with', 'Le opere della sala e quelle delle altre sale con cui dialogano'), opt: { sel: '', all: true, out: true }, file: 'sala-2-con-altre-sale' });
  DV_SPACES.filter(([sp]) => sp !== 'room' && dvSpaceNames(sp).length).forEach(([sp, en, it]) => { const t = X(en, it);
    out.push({ id: 'm-' + sp, kind: 'map', group: 'map', title: t, sub: X(`${dvSpaceNames(sp).length} works`, `${dvSpaceNames(sp).length} opere`), opt: { space: sp }, head: t, file: sp === 'all' ? 'tutta-la-mostra' : slug(it) }); });
  out.push({ id: 'q-room', kind: 'poster', group: 'qr', title: X('Entrance of Room 2', 'Ingresso della Sala 2'), sub: X('The map of the room and its QR · A3', 'La mappa della sala e il suo QR · A3'), file: 'sala-2-ingresso' });
  // the QR of each work: alone, or inside its wall label (artist, work, year, medium), as the curator chooses
  live.forEach(w => out.push({ id: `q-${w.pos}`, kind: DLF.labels ? 'label' : 'qr', group: 'qr', w, title: `${w.pos} · ${w.artist}`, file: `${DLF.labels ? 'didascalia' : 'qr'}-${String(w.pos).padStart(2, '0')}-${slug(sur(w.artist))}` }));
  return out;
}

/* the files, as standalone SVG: concrete colours and fonts, so they look the same outside the browser */
function dlRoot() { const st = STY(), [pa, ink, mut, soft] = dvPaper();
  const font = st.font === 'serif' ? "'Times New Roman',Times,Georgia,serif" : st.font === 'mono' ? "Menlo,Consolas,'Courier New',monospace" : "'Helvetica Neue',Helvetica,Arial,sans-serif";
  return { pa, ink, mut, font, css: `.dlx{--paper:${pa};--ink:${ink};--muted:${mut};--soft:${soft};--sans:${font};--accent:${dvAcc()}}${dlMapCss()}.dlx .mapsvg image{opacity:var(--plo)}.dlx .t{font-family:${font};fill:${ink}}.dlx .m{fill:${mut}}.dlx .i{font-style:italic}` }; }
const dlClip = (L, k) => L.length > k ? L.slice(0, k - 1).concat(L[k - 1].replace(/\W*$/, '') + '…') : L;
const dlWrap = (t, n) => { const lines = ['']; String(t || '').split(/\s+/).forEach(x => { const l = lines[lines.length - 1]; if ((l + ' ' + x).trim().length > n && l) lines.push(x); else lines[lines.length - 1] = (l + ' ' + x).trim(); }); return lines; };
const dlText = (x, y, t, size, cls = '', o = {}) => `<text class="t ${cls}" x="${x}" y="${y}" style="font-size:${size}px${o.ls ? ';letter-spacing:' + o.ls : ''}${o.w ? ';font-weight:' + o.w : ''}"${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(t)}</text>`;
const dlLines = (x, y, lines, size, lh, cls = '', o = {}) => lines.map((l, i) => dlText(x, y + i * lh, l, size, cls, o)).join('');
// the map, placed at x,y with width w (its height follows its own proportions)
// the rules that draw the map in the site, copied into the file, so the downloaded map has the same lines as on screen
let DL_MCSS = null;
const dlMapCss = () => { if (DL_MCSS != null) return DL_MCSS; let c = '';
  for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch (e) { continue; } for (const r of rs || []) if (r.selectorText && /\.mapsvg/.test(r.selectorText) && !/body\[|mcanvas|dv-prev|dv-screen|:hover|:focus/.test(r.selectorText)) c += r.cssText.replace(/vector-effect:\s*non-scaling-stroke;?/g, ''); }
  return (DL_MCSS = c); };
// what is drawn, measured in the page, so the file is framed on the map
const dlBox = svg => { const h = document.createElement('div'); h.style.cssText = 'position:absolute;left:-99999px;top:0;width:1200px;height:900px;visibility:hidden'; h.innerHTML = svg; document.body.appendChild(h);
  try { const b = h.querySelector('svg').getBBox(); return [b.x, b.y, b.width, b.height]; } catch (e) { return null; } finally { h.remove(); } };
function dlMapAt(opt, x, y, w) { if (window.ASTMAP && ASTMAP.render) { const vw = STY().view === 'plan' ? 'plan' : 'constellation';
    const o = dvMapOpts({ view: vw, space: opt.space ? 'corderie' : 'room', out: !!opt.out, sel: '', rot0: 1 }), svg = ASTMAP.render(viApi(), o), b = dlBox(svg) || svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), p = Math.max(b[2], b[3]) * .03;
    const vb = [b[0] - p, b[1] - p, b[2] + 2 * p, b[3] + 2 * p], h = w * vb[3] / vb[2], plo = { show: .55, light: .3, none: 0 }[STY().plan] ?? .3;
    return { h, svg: svg.replace(/viewBox="[^"]+"/, `viewBox="${vb.map(n => n.toFixed(1)).join(' ')}"`).replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" style="--plo:${plo}" `) }; }
 const vw = STY().view || 'constellation', svg = opt.space ? dvMapSpace(opt.space, vw) : vw === 'constellation' ? dvMapSpace('room', 'constellation', { out: opt.out }) : dvMap(opt), vb = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number), h = w * vb[3] / vb[2];
  return { h, svg: svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `) }; }
// the legend, with the same signs as the map
function dlLegend(x, y, s) { const st = STY(), F = dvFam(), V = ASTVOCAB, k = DV_W[st.stroke] || 1, dark = st.bg === 'dark', acc = dvAcc(), lc = st.color === 'accent' ? acc : '';
  let g = '', cx = x; const item = (sign, wSign, t) => { g += `<g transform="translate(${cx},${y})">${sign}</g>` + dlText(cx + wSign + 16 * s, y + 13 * s, t, 34 * s); cx += wSign + 16 * s + t.length * 18 * s + 60 * s; };
  item(dvStar(24 * s, 0, 22 * s, { n: 4, sw: 2.4 * k * s }, F), 48 * s, X('A work: one ray for each connection', 'Un’opera: un raggio per ogni connessione'));
  const ln = type => `<g${lc ? ` style="--ink:${lc}"` : ''}>${V.thread([0, 0], [90 * s, 0], { type }, { bend: 0, ra: .01, rb: .01, w: 2.2 * dvKL() * s, k: 1.6 * s, contrast: F.con })}</g>`;
  dvSigns().forEach(y => item(ln(y), 90 * s, X(...{ affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], proximity: ['Proximity', 'Vicinanza'] }[y])));
  if (st.color === 'cat') Object.entries(DV_CAT[dark ? 'dark' : 'light']).filter(([c]) => dvMapCats().includes(c)).filter(([c]) => !st.fcat.length || st.fcat.includes(c)).forEach(([c, h]) => item(`<circle cx="${12 * s}" cy="0" r="${12 * s}" fill="${dvCCol(c)}"/>`, 24 * s, X(...CATW[c]).replace(/^./, m => m.toUpperCase())));
  return g; }
const dlHead = h => { const d = det() || {}; return `${(d.title || 'In Minor Keys')} · ${h || X('Room 2', 'Sala 2') + ' · Arsenale, Corderie'}`.toUpperCase(); };
const dlSource = () => X('Source: connections read in the curatorial texts and validated by the curators · Drawn with Asterism', 'Fonte: connessioni lette nei testi curatoriali e convalidate dalla curatela · Disegnato con Asterism');
function dlQrPath(url, x, y, size) { const q = qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), c = size / (n + 8); let d = '';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) d += `M${k},${r}h1v1h-1z`;
  // QR codes are always dark on light, whatever the style: phones read them badly the other way round
  return `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#FFFFFF"/><path d="${d}" fill="#0B0B0B" transform="translate(${x + 4 * c},${y + 4 * c}) scale(${c})"/>`; }
function dlSvg(it) {
  const R = dlRoot(), V = ASTVOCAB, open = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" class="dlx" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>${R.css}${V.CSS}</style><rect width="${w}" height="${h}" fill="${R.pa}"/>`;
  if (it.kind === 'map') { const vert = DLF.orient === 'v', W = vert ? 1600 : 3000, M = vert ? 90 : 120;
    // clean: only the map and a small legend (what it is is already in the file name)
    const top = M, m = dlMapAt(Object.assign({ phone: vert }, it.opt), M, top, W - 2 * M), ly = top + m.h + 60, H = ly + (vert ? 110 : 100);
    return { w: W, h: H, svg: open(W, H) + m.svg + `<g transform="translate(${M},${ly}) scale(${vert ? .65 : .75})">${dlLegend(0, 0, 1)}</g>` + '</svg>' }; }
  if (it.kind === 'qr') { const W = 1000, H = 1000, url = DL_URL(it.w.pos);
    return { w: W, h: H, svg: open(W, H) + dlQrPath(url, 60, 60, 880) + '</svg>' }; }
  if (it.kind === 'label') { const W = 1000, M = 60, Q = W - 2 * M, w = it.w, url = DL_URL(w.pos), fs = 40, lh = 50;
    // only the QR and, under it, what identifies the work: the real wall label belongs to the graphic design of the exhibition
    const T = (y, t, o = {}) => `<text x="${M}" y="${y}" style="font-size:${fs}px;font-family:${R.font};fill:${o.m ? R.mut : R.ink}">${esc(t)}</text>`;
    const work = dlClip(dlWrap(Lw(w, 'work'), 40), 2);
    let y = M + Q + 70, g = dlQrPath(url, M, M, Q) + T(y, `${String(w.pos).padStart(2, '0')}  ${w.artist}`); y += lh;
    g += work.map((l, i) => T(y + i * lh, l, { m: 1 })).join(''); y += work.length * lh;
    const H = y + M - 20;
    return { w: W, h: H, svg: open(W, H) + g + '</svg>' }; }
  if (it.kind === 'poster') { const W = 1000, M = 60, Q = W - 2 * M, url = DL_URL('');
    if (!DLF.labels) return { w: W, h: W, svg: open(W, W) + dlQrPath(url, M, M, Q) + '</svg>' };
    // with the wall label: under the QR, the room and the exhibition, like the label of each work
    const fs = 40, lh = 50, T = (y, t, o = {}) => `<text x="${M}" y="${y}" style="font-size:${fs}px;font-family:${R.font};fill:${o.m ? R.mut : R.ink}">${esc(t)}</text>`;
    const y = M + Q + 70, g = dlQrPath(url, M, M, Q) + T(y, X('Room 2 · Arsenale, Corderie', 'Sala 2 · Arsenale, Corderie')) + T(y + lh, X('Scan to open the map of the room', 'Inquadra per aprire la mappa della sala'), { m: 1 });
    const H = y + lh + M - 20; return { w: W, h: H, svg: open(W, H) + g + '</svg>' }; }
}

/* from SVG to the other formats, in the browser */
const DL_DATA = {};
const dlData = src => DL_DATA[src] || (DL_DATA[src] = (async () => { const b = await (await fetch(src)).blob(); return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); })());
// every local file the drawing uses (floor plans, images of the works) goes inside it, so it looks the same outside the browser
async function dlStandalone(it) { const o = dlSvg(it), srcs = [...new Set([...o.svg.matchAll(/href="(assets\/[^"]+)"/g)].map(m => m[1]))];
  for (const src of srcs) { try { const d = await dlData(src); o.svg = o.svg.split(`href="${src}"`).join(`href="${d}"`); } catch (e) {} }
  return o; }
const dlPng = (o, type = 'image/png') => new Promise((res, rej) => { const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = o.w; c.height = o.h; const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, o.w, o.h); x.drawImage(img, 0, 0, o.w, o.h); c.toBlob(res, type, .92); };
  img.onerror = rej; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.svg); });
const blobUrl = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });
// page sizes in millimetres: maps on A3, labels at their size, the entrance poster on A3
const dlPage = (it, o) => it.kind === 'label' ? [80, Math.round(80 * o.h / o.w)] : it.kind === 'qr' || it.kind === 'poster' ? [80, 80] : [420, 297].sort((a, b) => o.w >= o.h ? b - a : a - b);
async function dlPdf(items) { const { jsPDF } = window.jspdf; let pdf = null;
  for (const it of items) { const o = await dlStandalone(it), png = await blobUrl(await dlPng(o)), [pw, ph] = dlPage(it, o), ori = pw > ph ? 'landscape' : 'portrait';
    if (!pdf) pdf = new jsPDF({ orientation: ori, unit: 'mm', format: [pw, ph], compress: true }); else pdf.addPage([pw, ph], ori);
    const sc = Math.min(pw / o.w, ph / o.h), w = o.w * sc, h = o.h * sc; pdf.addImage(png, 'PNG', (pw - w) / 2, (ph - h) / 2, w, h, undefined, 'FAST'); }
  return pdf.output('blob'); }
const dlSave = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
async function dlFile(it) { if (DLF.fmt === 'jpg') return [await dlPng(await dlStandalone(it), 'image/jpeg'), it.file + '.jpg'];
  if (DLF.fmt === 'png') return [await dlPng(await dlStandalone(it)), it.file + '.png'];
  return [await dlPdf([it]), it.file + '.pdf']; }
const DL_DIR = { map: ['maps', 'mappe'], qr: ['qr-codes', 'qr-code'], label: ['wall-labels', 'didascalie'] };
// one folder or both: a ZIP with a folder for each group; a single file is downloaded as it is
async function dlGo(items, name) { if (!items.length) return;
  toast(X(`Preparing ${items.length} ${items.length === 1 ? 'file' : 'files'}…`, `Preparo ${items.length} file…`));
  try {
    if (items.length === 1) { const [b, n] = await dlFile(items[0]); dlSave(b, n); }
    else { const z = new JSZip(); for (const it of items) { const [b, n] = await dlFile(it); z.folder(X(...DL_DIR[it.group])).file(n, b); } dlSave(await z.generateAsync({ type: 'blob' }), `${name || 'asterism'}-${DLF.fmt}.zip`); }
    S.dl = { at: Date.now(), n: (S.dl && S.dl.n || 0) + items.length, slug: PUB().slug }; save(); render(); toast(X('Downloaded', 'Scaricato'));
  } catch (e) { console.error(e); toast(X('The download did not work: try another format.', 'Il download non è riuscito: prova un altro formato.')); } }

/* ---------- account ---------- */
/* Log in and account are simulated: no password is ever stored or sent, the account lives in this browser only. */
const AKEY = 'asterism-account';
let ACC = null; try { ACC = JSON.parse(localStorage.getItem(AKEY)); } catch (e) {}
const saveAcc = () => { try { if (ACC) localStorage.setItem(AKEY, JSON.stringify(ACC)); else localStorage.removeItem(AKEY); } catch (e) {} };
const NEXT_NEW = new URLSearchParams(location.search).get('next') === 'new';
const AF = { tab: 'in', invite: '', newConfirm: false, delConfirm: false, edit: false };
const ROLES = { curator: ['Curator', 'Curatore/curatrice'], team: ['Curatorial team', 'Team curatoriale'], artist: ['Artist', 'Artista'], institution: ['Institution', 'Istituzione'], production: ['Production', 'Produzione'] };
const TEAM_ROLES = { edit: ['Can edit', 'Può modificare', 'Fills in works and connections, but cannot publish.', 'Compila opere e connessioni, ma non può pubblicare.'],
  validate: ['Can validate', 'Può convalidare', 'Everything, including validating and publishing.', 'Tutto, compreso convalidare e pubblicare.'],
  read: ['Can view', 'Solo lettura', 'Reads the exhibition and its insights, changes nothing.', 'Legge la mostra e le analisi, non cambia nulla.'] };
// where the project stands: the first step not completed
// the chooser of the asterism: every one drawn whole on its grid
const AF_SHAPE = { k: null };
const shapePick = cur => `<div class="ac-shapes" role="radiogroup">${Object.keys(AST_SHAPES).map((k, i) => `<button type="button" role="radio" class="ac-shape ${cur === k ? 'on' : ''}" aria-checked="${cur === k}" aria-label="${X('Asterism', 'Asterisco')} ${i + 1}" data-acshape="${k}">${astIcon(k, 8, { grid: true })}</button>`).join('')}</div>`;
const nextStep = () => { const keys = ['exhibition', 'spaces', 'works', 'check', 'map', 'style', 'download', 'publish'];
  const i = keys.findIndex(k => !done[k]().every(Boolean)); return i < 0 ? 8 : i; };
const miniGrid = () => { const n = doneCount(), shown = n >= doneTotal() ? ORD().length : Math.round(n / doneTotal() * ORD().length);
  return `<div class="pmap ac-grid" role="img" aria-label="${n}/${doneTotal()}">${ORD().slice(0, shown).map(([x, y]) => `<i style="left:${x * 16}px;top:${y * 16}px"></i>`).join('')}</div>`; };

/* ---------- 09 · publish ---------- */
/* The moment the exhibition goes out. Its address is fixed first, because the printed QR codes carry it:
   once published it cannot change. Then who sees it, in which languages, and for how long. */
// languages a curator can offer: max 3, the first two suggested, any other from the list
const PUB_LANGS = { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português', nl: 'Nederlands', ca: 'Català', el: 'Ελληνικά', pl: 'Polski', cs: 'Čeština', hu: 'Magyar', ro: 'Română', sv: 'Svenska', da: 'Dansk', no: 'Norsk', fi: 'Suomi', uk: 'Українська', ru: 'Русский', tr: 'Türkçe', ar: 'العربية', he: 'עברית', fa: 'فارسی', hi: 'हिन्दी', bn: 'বাংলা', ur: 'اردو', zh: '中文', ja: '日本語', ko: '한국어', th: 'ไทย', vi: 'Tiếng Việt', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu', tl: 'Filipino', sw: 'Kiswahili', am: 'አማርኛ', yo: 'Yorùbá', zu: 'isiZulu' };
const PUB_MAX = 3;
let PUB_OTHER = false;
const PUB = () => { const d = (S.ex.details.dates || '').match(/(\d{2})\.(\d{2})\.(\d{4}).*?(\d{2})\.(\d{2})\.(\d{4})/);
  return (S.pubCfg = Object.assign({ slug: slug(det().title || 'mostra'), vis: 'all', langs: ['it', 'en'], from: d ? `${d[3]}-${d[2]}-${d[1]}` : '', to: d ? `${d[6]}-${d[5]}-${d[4]}` : '', after: 'archive' }, S.pubCfg || {})); };
const pubHost = () => `asterism.app/${PUB().slug || '…'}/sala-2`;
const pubChanged = () => S.pub && S.pub.at && JSON.stringify(S.pub.cfg) !== JSON.stringify(PUB());
/* ---------- 10 · insights ---------- */
/* What visitors did with the map, returned to the curators. The exhibition has not opened with Asterism yet,
   so the numbers are SIMULATED from the real works and connections: the page shows what the curators would read, not what happened. */
const INS = { period: 'all' };
function insData() {
  const live = S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos), L = dvLinks();
  let seed = 20260509; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const days = { week: 7, month: 30, all: 197 }[INS.period];
  const deg = n => L.filter(l => l.a === n || l.b === n).length;
  // scans: visitors enter from the west end of the room (works 1–4) and thin out; connected works are scanned more
  const scans = live.map(w => ({ w, n: Math.round(days * (6 + deg(w.artist) * 2.2 + Math.max(0, 9 - w.pos) * 1.1) * (.75 + rnd() * .5)) }));
  const tot = scans.reduce((s, x) => s + x.n, 0), by = Object.fromEntries(scans.map(x => [x.w.artist, x.n]));
  // follows of a thread: from both ends, more for affinities than for contrasts, a few nearly never opened
  const follows = L.map((l, i) => ({ l, n: Math.round((by[l.a] + by[l.b]) * (l.type === 'contrast' ? .09 : .22) * (.4 + rnd() * 1.1) * (i % 7 === 3 ? .08 : 1)) })).sort((a, b) => b.n - a.n);
  const hours = Array.from({ length: 9 }, (_, i) => { const h = 10 + i, peak = Math.exp(-Math.pow((h - 15) / 2.2, 2)) + (h === 11 ? .35 : 0); return { h, n: Math.round(tot * (.04 + peak * .2) / 1.4) }; });
  const ht = hours.reduce((s, x) => s + x.n, 0); hours.forEach(x => { x.n = Math.round(x.n * tot / ht); });
  const visitors = Math.round(tot / 2.6), fol = follows.reduce((s, x) => s + x.n, 0);
  return { live, L, scans, tot, follows, hours, visitors, perVisit: fol / visitors, other: Math.round(31 + rnd() * 8), langs: { it: .46, en: .41, other: .13 }, days };
}

/* ---------- the visitor's app: what opens when a QR in the exhibition is scanned ---------- */
/* One page. The QR at the entrance opens the whole exhibition, the QR next to a work opens that work and its connections.
   The map fills the screen (drag to move, pinch or + − to zoom), the sheet below says who the work speaks with and why;
   Filters widen the view to the room or the whole exhibition and choose what the lines show; the view can be changed. */
// also #opera-4 or #sala-2 in the address (where a query string cannot pass, as in the preview link)
const QS = new URLSearchParams(window.AST_PREVIEW_Q || location.search || (/^#(opera|sala)-(\w+)/.test(location.hash) ? location.hash.replace(/^#(opera|sala)-(\w+).*/, '?$1=$2') : ''));
const VI_FRAMED = window.self !== window.top;
const VS = { n: +(QS.get('opera') || 0), sala: QS.get('sala') || '', space: '', view: '', cats: null, types: null, sel: '', home: '', hl: '', sheet: 0, guide: 0, filt: false, intro: 0, r3: [-.5, -.18], t3: 0 };
const viLive = () => S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos);
const viByPos = n => viLive().find(w => w.pos === n);
const viInRoom = n => !!viLive().find(w => w.artist === n);
// where the visitor comes in decides what they see first
function viEnter() { const w = (VS.n && viByPos(VS.n)) || viByPos(4) || viLive()[0];
  VS.sel = w ? w.artist : ''; VS.home = VS.sel; VS.hl = ''; VS.space = w || VS.sala ? 'room' : 'all'; VS.sheet = 0; PZ.x = PZ.y = 0; PZ.s = 1;
  if (VS.cats == null) VS.cats = dvMapCats().slice(); if (VS.types == null) VS.types = dvMapTypes().slice(); }
const viURL = () => { const w = viLive().find(x => x.artist === VS.sel); return w ? '?opera=' + w.pos : VS.space === 'room' ? '?sala=2' : location.pathname; };
// in the private preview the address cannot change: the page keeps its own state
const viHist = () => { if (window.AST_PREVIEW) return; try { history.replaceState(null, '', viURL()); } catch (x) {} };
const viView = () => VS.view && VS.view !== '3d' ? VS.view : (STY().view === 'plan' ? 'plan' : 'constellation');
// the visitor's filters drive the same renderers as the curator's map
function viApply() { const j = a => a.length ? a.join(',') : '-'; S.mapCat = VS.cats.length === 4 ? '' : j(VS.cats); S.mapType = j(VS.types); const st = STY(); st.fcat = []; st.ftype = []; }

/* the map */
// the constellation in depth (06 Style and the visitor): depth is the curatorial core of each work
function dv3d(o = {}) { const V = ASTVOCAB, F = dvFam(), st = STY(), T = window.AST_TREE || { works: [], cores: [] }, N = {}, room = o.space !== 'all';
  const coreOf = n => { const w = T.works.find(x => x.a === n); if (w) return w.core; const r = S.wo.works.find(x => x.artist === n); return r && (r.cores || [])[0]; };
  if (room) { const live = viLive().map(w => w.artist), Lr = (S.links && S.links.length ? S.links : (window.AST_LINKS || [])).filter(l => l.status !== 'rejected');
    const P0 = S.lay && S.lay.P && live.every(n => S.lay.P[n]) ? S.lay.P : dvForce(live, Lr), cs = [...new Set(live.map(coreOf).filter(Boolean))], nc = cs.length;
    live.forEach(n => { const p = P0[n]; if (!p) return; const i = cs.indexOf(coreOf(n)); N[n] = [(p[0] - 550) * .8, (p[1] - 410) * .8, nc > 1 ? (i / (nc - 1) - .5) * 1100 * .34 : 0]; }); }
  else { const cores = (T.cores || []).filter(c => T.works.some(w => w.core === c.id));
    cores.forEach((c, i) => { const a = i / cores.length * Math.PI * 2, gx = Math.cos(a) * 470, gz = Math.sin(a) * 470, gy = (i % 2 ? 1 : -1) * 120, ws = T.works.filter(w => w.core === c.id), r = ws.length < 2 ? 0 : 40 + ws.length * 12;
      ws.forEach((w, j) => { const b = -Math.PI / 2 + j / ws.length * Math.PI * 2; N[w.a] = [(gx + Math.cos(b) * r * Math.cos(a + Math.PI / 2)) * .8, (gy + Math.sin(b) * r * 1.2) * .8, (gz + Math.cos(b) * r * Math.sin(a + Math.PI / 2)) * .8]; }); }); }
  const xl = room ? [] : (S.xlinks || []).filter(l => l.status !== 'rejected').map(l => Object.assign({}, l, { type: l.type === 'contrast' ? 'contrast' : 'affinity', c4: CAT4[l.cat] || 'tema' }));
  let L = [...dvLinks(), ...xl].filter(l => N[l.a] && N[l.b] && dvPass(l)); const sel = N[o.sel] ? o.sel : '';
  const near = new Set(sel ? [sel, ...L.filter(l => l.a === sel || l.b === sel).flatMap(l => [l.a, l.b])] : []);
  if (o.space === 'work' && sel) { L = L.filter(l => l.a === sel || l.b === sel); Object.keys(N).forEach(n => { if (!near.has(n)) delete N[n]; }); }
  const [ry, rx] = o.r3, c = Math.cos(ry), s = Math.sin(ry), cX = Math.cos(rx), sX = Math.sin(rx), D = 1700, Q = {};
  Object.entries(N).forEach(([n, [x, y, z]]) => { const x2 = x * c + z * s, z2 = -x * s + z * c, y3 = y * cX - z2 * sX, z3 = y * sX + z2 * cX, k = D / (D - z3); Q[n] = { x: x2 * k, y: y3 * k, z: z3, k }; });
  const zs = Object.values(Q).map(q => q.z), z0 = Math.min(...zs), z1 = Math.max(...zs), fade = z => z1 > z0 ? .32 + .68 * (z - z0) / (z1 - z0) : 1, big = room ? 1.45 : .8, items = [];
  L.forEach(l => { const p = Q[l.a], q = Q[l.b], t = l.a === sel || l.b === sel, op = fade((p.z + q.z) / 2) * (sel && !t ? .14 : o.hl && t && l.a !== o.hl && l.b !== o.hl ? .3 : 1), kk = (p.k + q.k) / 2 * big;
    items.push([(p.z + q.z) / 2, `<g opacity="${op.toFixed(2)}">${V.thread([p.x, p.y], [q.x, q.y], dvTL(l), { k: 1.2 * kk, w: 1.3 * dvKL() * kk, bend: 0, contrast: F.con, ra: 16 * kk, rb: 16 * kk })}</g>`]); });
  Object.entries(Q).forEach(([n, q]) => { const k = q.k * big, op = n === sel ? 1 : fade(q.z) * (sel && !near.has(n) ? .15 : 1), w = viLive().find(x => x.artist === n);
    // the chosen work: a thin circle and its name in bold, as in the other views
    const ring = (n === sel ? `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(13 * k).toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="${(1.8 * k).toFixed(1)}"/>` : '') + (o.hl === n ? `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${(26 * k).toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="4 4"/>` : '');
    items.push([q.z + .01, `<g data-vn="${esc(n)}" opacity="${op.toFixed(2)}">${ring}${dvStar(q.x, q.y, 15 * k, { angles: dvAng(n), sw: 1.5 * k }, F)}${st.wName !== false ? `<text class="dv-nm" style="font-size:${(11 * k).toFixed(1)}px;stroke-width:${(3 * k).toFixed(1)}px${n === sel ? ';font-weight:600' : ''}" x="${q.x.toFixed(1)}" y="${(q.y - 20 * k).toFixed(1)}" text-anchor="middle">${esc(w && st.wNum ? w.pos + ' · ' : '')}${esc(n.toUpperCase())}</text>` : ''}</g>`]); });
  items.sort((a, b) => a[0] - b[0]);
  const R = Math.max(200, ...Object.values(N).map(([x, y, z]) => Math.hypot(x, y, z))) * (room ? .92 : .95);
  return `<svg class="dvH v3d" viewBox="${(-R).toFixed(0)} ${(-R * 1.1).toFixed(0)} ${(2 * R).toFixed(0)} ${(2.2 * R).toFixed(0)}" role="img" aria-label="${X('The constellation in 3D: drag to turn it', 'La costellazione in 3D: trascina per ruotarla')}"><style>${V.CSS}.dv-nm{font-family:var(--sans);fill:var(--ink);paint-order:stroke;stroke:var(--paper);stroke-linejoin:round;letter-spacing:.03em}</style>${items.map(i => i[1]).join('')}</svg>`; }
const vi3d = () => dv3d({ sel: VS.sel, space: VS.space, r3: VS.r3, hl: VS.hl });
const viApi = () => ({ S, D, X, esc, coreName, Lw, save, openWork: () => {}, dd, fl, toast, ITL, PLUS });
// the suggested route of the curator (05 Map): the order of visit, separate from the numbers of the works
const viRoute = () => VS.route && VS.rlist ? VS.rlist.slice() : window.ASTMAP && ASTMAP.route ? ASTMAP.route(viApi()) : viLive().map(w => w.artist);
const viNext = n => { const R = viRoute(), i = R.indexOf(n); return i < 0 ? null : { i, n: R.length, next: R[i + 1] || null }; };
// the title of a work is written under its asterisk: the one you look at, its connections, or (during a route) where you are and the next stop
function viTitles() { const T = {}, add = n => { const w = n && vbW(n); if (w) { const t = (Lw(w, 'work') || '').trim(); if (t) T[n] = t; } };
  if (VS.ract) { add(VS.ract.list[VS.ract.i]); add(VS.ract.list[VS.ract.i + 1]); return T; }
  if (VS.route && VS.rlist) return T;
  const sel = VS.sel; if (!sel) return T; add(sel); return T; }
function viMapSvg() { viApply(); const v = viView(), sel = VS.sel, j = a => a.length === 4 ? '' : a.length ? a.join(',') : '-';
  // the curator's own drawing (05 Map), so the phone shows the same map: same asterisks, same lines, same layout
  if (window.ASTMAP && ASTMAP.render) { const api = viApi();
    const all = VS.space === 'all' || (sel && !viInRoom(sel)), L = [...(S.links || []), ...(S.xlinks || [])], hl = VS.hl && L.find(l => l.status !== 'rejected' && ((l.a === sel && l.b === VS.hl) || (l.b === sel && l.a === VS.hl)));
    return ASTMAP.render(api, { view: PAGE === 'visit' && v === 'constellation' ? '3d' : v, scope: all ? 'corderie' : 'room', sel, link: hl && hl.id, cat: j(VS.cats), type: VS.types.length === 3 ? '' : VS.types.length ? VS.types.join(',') : '-', out: 1, rot: VS.r3, route: VS.route && !all, rlist: VS.route && VS.rlist ? VS.rlist : null, ri: VS.ract && VS.route ? VS.ract.i : null, titles: viTitles(), num: STY().wNum !== false && !VS.route, rover: !VS.route && v === 'plan' && (VS.tab === 'map' || VS.tab === 'work') && VS.rover ? VS.rover : null, style: dvPic() ? { pic: dvPic(), bw: (STY().img || 'bw') === 'bw' } : null }); }
  if (v === '3d') return vi3d();
  if (v === 'plan') return VS.space === 'all' ? dvMapSpace('all', 'plan', { sel, phone: true }) : dvMap({ sel, phone: true });
  return dvMapSpace(VS.space === 'all' ? 'all' : 'room', 'constellation', { sel, phone: true }); }

/* move and zoom the map: one finger moves (or turns the 3D), two fingers zoom */
// the orange pill of the bottom bar slides from the tab you left to the one you open, as on Instagram
let VBIND = null;
function vbInd() { const bar = document.querySelector('.vb > .vb-bar.v2'); if (!bar) return; const on = bar.querySelector(':scope > button.on'); let i = bar.querySelector('.vb-ind');
  if (!i) { i = document.createElement('i'); i.className = 'vb-ind'; i.setAttribute('aria-hidden', 'true'); bar.prepend(i); }
  if (!on) { i.style.opacity = '0'; return; } i.style.opacity = '1';
  const x = on.offsetLeft + on.offsetWidth / 2 - i.offsetWidth / 2;
  if (VBIND != null && VBIND !== x) { i.style.transition = 'none'; i.style.transform = `translateX(${VBIND}px)`; void i.offsetWidth; i.style.transition = ''; }
  requestAnimationFrame(() => { i.style.transform = `translateX(${x}px)`; }); if (VBIND == null) { i.style.transition = 'none'; i.style.transform = `translateX(${x}px)`; void i.offsetWidth; i.style.transition = ''; } VBIND = x; }
window.addEventListener('resize', () => { VBIND = null; if (PAGE === 'visit') vbInd(); });
const PZ = { x: 0, y: 0, s: 1 }, PT = new Map(); let PDRAG = null, PMOVED = 0;
const pzApply = () => { const e = [...document.querySelectorAll('.va-pz')].find(x => !x.closest('.vb-pl')); /* the small plans (diary, end of route) never take the map's pan */ if (e) e.style.transform = `translate(${PZ.x.toFixed(1)}px,${PZ.y.toFixed(1)}px) scale(${PZ.s.toFixed(3)})`; vbMiniR();
  // after a zoom by hand a small Fit brings the map back to how it opened
  if (PAGE === 'visit' && e) { const st = e.closest('.va-stage'); let f = st && st.querySelector(':scope > .vb-fit'); const z = Math.abs(PZ.s - 1) > .01;
    if (st && !f) { f = document.createElement('button'); f.type = 'button'; f.className = 'vb-fit'; f.setAttribute('data-vfit', ''); f.textContent = X('Fit', 'Adatta'); st.appendChild(f); }
    if (f) { f.classList.toggle('on', z); // at the bottom of the visible map, centred, just above the card of the work
      const cd = document.querySelector('.vb > .vb-wsh, .vb-wpanel'), sr = st.getBoundingClientRect(), lim = cd ? cd.getBoundingClientRect().top : sr.bottom; f.style.top = Math.max(60, lim - sr.top - 40) + 'px'; } } };
const pzZoom = (f, cx, cy) => { const st = document.querySelector('.va-stage'); if (!st) return; const r = st.getBoundingClientRect(); if (cx == null) { cx = r.width / 2; cy = r.height / 2; }
  const s2 = Math.max(.6, Math.min(6, PZ.s * f)); PZ.x = cx - (cx - PZ.x) * s2 / PZ.s; PZ.y = cy - (cy - PZ.y) * s2 / PZ.s; PZ.s = s2; pzApply(); };
// the drawing is framed on what it shows, so on a phone it is as large as the screen allows (the 3D keeps the frame it opened with, or it would jump while turning)
let VB3 = '';
// during a route the plan follows you: it frames the work you are at and the next one, and glides there at every stop
let VI_CAM = null;
function viCam(s, b) { const R = VS.ract, q = n => n && s.querySelector(`[data-node="${CSS.escape(n)}"]`), els = [q(R.list[R.i]), q(R.list[R.i + 1]) || q(R.list[R.i - 1])].filter(Boolean); if (!els.length) return false;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; try { els.forEach(e => { const r = e.getBBox(); x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.width); y1 = Math.max(y1, r.y + r.height); }); } catch (x) { return false; }
  const st = s.closest('.va-stage'), ar = st ? st.clientWidth / Math.max(1, st.clientHeight) : 1, pad = Math.max(x1 - x0, y1 - y0) * .35 + b.width * .04;
  let w = Math.max(x1 - x0 + 2 * pad, b.width * .3), h = Math.max(y1 - y0 + 2 * pad, w / ar); w = Math.max(w, h * ar);
  if (h > b.height) { h = b.height; w = h * ar; if (w < x1 - x0 + b.width * .08) { w = x1 - x0 + b.width * .08; h = w / ar; } } // fill the frame with the plan rather than show it whole with empty bands
  const cl = (c, lo, span, d) => d >= span ? lo + span / 2 : Math.max(lo + d / 2, Math.min(lo + span - d / 2, c)); // the frame stays on the drawing: no empty band past the plan's edge
  const cx = cl((x0 + x1) / 2, b.x, b.width, w), cy = cl((y0 + y1) / 2, b.y, b.height, h), T = [cx - w / 2, cy - h / 2, w, h], F = VI_CAM || [b.x, b.y, b.width, b.height * Math.max(1, b.width / ar / b.height)];
  const set = v => s.setAttribute('viewBox', v.map(x => x.toFixed(1)).join(' ')), t0 = performance.now(), D = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700;
  const step = now => { const e = D ? Math.min(1, (now - t0) / D) : 1, k = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; set(F.map((v, i) => v + (T[i] - v) * k)); if (e < 1 && s.isConnected) requestAnimationFrame(step); };
  set(F); requestAnimationFrame(step); VI_CAM = T; return true; }
// the whole room, small, to keep your bearings while the plan is zoomed: seen, here, next, to see
function vbMini(R) { const p = D.plans['sala-2']; if (!p || !p.spots) return ''; const pt = n => { const w = vbW(n); return w && p.spots[w.pos]; };
  const P = R.list.map(pt), ok = P.filter(Boolean), path = ok.map((q, i) => (i ? 'L' : 'M') + q[0] + ',' + q[1]).join(' ');
  return `<svg class="vb-mini" viewBox="0 0 ${p.w} ${p.h}" aria-hidden="true"><image href="${p.line || p.src}" x="0" y="0" width="${p.w}" height="${p.h}" opacity=".5"/><path d="${path}" class="mi-l"/>
    ${P.map((q, i) => q ? `<circle cx="${q[0]}" cy="${q[1]}" r="${i === R.i ? 58 : 40}" class="mi-d ${i < R.i ? 'done' : i === R.i ? 'cur' : i === R.i + 1 ? 'nx' : ''}"/>` : '').join('')}</svg>`; }
function viFit(keep3) { const s = document.querySelector('.va-pz svg'); if (!s || !s.getBBox) return; if (viView() === '3d' && keep3 && VB3) { s.setAttribute('viewBox', VB3); return; }
  let b; try { b = s.getBBox(); } catch (x) { return; } if (!b || !b.width) return;
  if (VS.ract && VS.route && viView() === 'plan' && viCam(s, b)) return; if (vbZoom(s, b, keep3)) return; const m = Math.max(b.width, b.height) * .06, vb = `${(b.x - m).toFixed(0)} ${(b.y - m).toFixed(0)} ${(b.width + 2 * m).toFixed(0)} ${(b.height + 2 * m).toFixed(0)}`;
  // on the phone the plan is a long room in a tall screen: fill the height and centre on the works in view (the rest is one swipe away)
  const st = s.closest('.va-stage'), ar = st ? st.clientWidth / Math.max(1, st.clientHeight) : 1;
  if (viView() === 'plan' && !VS.route && ar < 1 && b.width / b.height > ar * 1.3) { const H = b.height + 2 * m, W = H * ar, on = [...s.querySelectorAll('[data-node]:not(.dim)')];
    let cx = b.x + b.width / 2, span = 0; try { if (on.length) { const xs = on.map(n => { const r = n.getBBox(); return r.x + r.width / 2; }); cx = (Math.min(...xs) + Math.max(...xs)) / 2; span = Math.max(...xs) - Math.min(...xs); } } catch (x) {}
    // wide enough to keep every work in view (with their labels), never wider than the room
    const Wv = Math.min(b.width + 2 * m, Math.max(W, span * 1.25 + H * .25)), x0 = Math.max(b.x - m, Math.min(b.x + b.width + m - Wv, cx - Wv / 2));
    s.setAttribute('viewBox', `${x0.toFixed(0)} ${(b.y - m).toFixed(0)} ${Wv.toFixed(0)} ${H.toFixed(0)}`); return; }
  s.setAttribute('viewBox', vb); if (viView() === '3d') VB3 = vb; }
// the map page on the phone: the plan zoomed on where you are, and in the corner the whole Corderie in small with a frame on the part in view (tap it to move there)
let VBFULL = null, VBCX = null, VBCK = '';
// the work's window opens out of the card that was tapped: it starts clipped to the card's outline and unfolds upward to its own
function vbGrowFrom(r) {
  const p = document.querySelector('.vb-wpanel.grow'); if (!p) return;
  if (!r || matchMedia('(prefers-reduced-motion: reduce)').matches) { p.classList.add('soft'); return; }
  const P = p.getBoundingClientRect(), gt = Math.max(0, r.top - P.top), gb = Math.max(0, P.bottom - r.bottom), gl = Math.max(0, r.left - P.left), gR = Math.max(0, P.right - r.right);
  p.style.setProperty('--gt', gt + 'px'); p.style.setProperty('--gb', gb + 'px'); p.style.setProperty('--gl', gl + 'px'); p.style.setProperty('--gr', gR + 'px');
  p.classList.add('clip');
}
let VBC = null, VBLAST = null, VBHOLD = false, VBGROW = false; // VBGROW: the work's window opens by growing out of the card // VBLAST: the plan's frame; VBHOLD: keep it as it is on the next draw (a work closing)
function vbZoom(s, b, keep3) { const bar = document.querySelector('.vb > .vb-bar'); if (bar) bar.parentElement.style.setProperty('--vb-barh', bar.offsetHeight + 'px'); const st = s.closest('.vb-stage.v2'); if (!st || viView() !== 'plan') { if (st && VBC && ((keep3 && Date.now() - VS.t3 < 800) || VS.tab === 'work' || VBHOLD)) { s.setAttribute('viewBox', VBC); if (VS.tab !== 'work' && VBHOLD) { VBHOLD = false; st.querySelectorAll('.vb-ov').forEach(e => e.remove()); } return true; } // while it turns, the frame stays still
    document.querySelectorAll('.vb-ov,.vb-pall,.vb-drag').forEach(e => e.remove()); if (!st) return false; 
    // the constellation fills the free part of the map: below the thumbnail, above the works sheet, centred there
    const sh = document.querySelector('.vb > .vb-wpanel, .vb > .vb-wsh, .vb > .vb-hint'), sr = st.getBoundingClientRect(), th = st.querySelector('.vb-ov');
    const shr = sh && sh.getBoundingClientRect(), shUp = shr && shr.top < sr.top + sr.height / 2, vsl = document.querySelector('.vb-vsl');
    const top = shUp ? shr.bottom - sr.top + 10 : vsl ? vsl.getBoundingClientRect().bottom - sr.top + 10 : th ? th.getBoundingClientRect().bottom - sr.top + 8 : 12, bot = shr && !shUp ? Math.max(0, sr.bottom - shr.top) + 10 : 12, W = st.clientWidth, Hs = st.clientHeight, Hv = Math.max(80, Hs - top - bot);
    { const KEY = [VS.space, W, Hs, Math.round(top), Math.round(bot), (VS.cats || []).join(), (VS.types || []).join()].join('|'); if (KEY === VBCK && VBC) { s.setAttribute('viewBox', VBC); return true; } VBCK = KEY; } // picking a work never moves the constellation: the frame stays until the space or the filters change
    const m = Math.max(b.width, b.height) * .05, bw = b.width + 2 * m, bh = b.height + 2 * m, k = Math.min(W / bw, Hv / bh) * (VS.space === 'all' ? 1.6 : 1); // the whole exhibition is wide: closer, centred on where you are, the thumb pans the rest
    let hx = null; if (VS.space === 'all') { const n = VS.home || VS.sel; const g = n && s.querySelector(`[data-node="${CSS.escape(n)}"]`); try { if (g) { const r = g.getBBox(); hx = r.x + r.width / 2; } } catch (x) {} }
    const vw = W / k, vx = hx == null ? b.x - m - (vw - bw) / 2 : Math.max(b.x - m, Math.min(b.x - m + bw - vw, hx - vw / 2)), vy = b.y - m - (Hv / k - bh) / 2 - top / k;
    VBC = `${vx.toFixed(1)} ${vy.toFixed(1)} ${(W / k).toFixed(1)} ${(Hs / k).toFixed(1)}`; s.setAttribute('viewBox', VBC); return true; }
  const m = Math.max(b.width, b.height) * .03, ar = st.clientWidth / Math.max(1, st.clientHeight); VBFULL = [b.x - m, b.y - m, b.width + 2 * m, b.height + 2 * m];
  const H = VBFULL[3], W = VS.pfull ? VBFULL[2] : VS.space === 'all' ? (viView() === 'plan' ? VBFULL[2] * .3 : Math.min(VBFULL[2], Math.max(H * ar * 1.45, VBFULL[2] * .3) * .62)) : Math.min(VBFULL[2], H * ar * (viView() === 'plan' ? 1.8 : 1.45)), Hh = W / ar; // VS.pfull: the whole Corderie and the whole route at once // zoomed on where you are, but not so close that lines and numbers swell
  let cx = VBCX; if (cx == null) { const n = VS.sel || VS.home || (VS.rover && VS.rover[0]); const g = n && s.querySelector(`[data-node="${CSS.escape(n)}"]`); try { if (g) { const r = g.getBBox(); cx = r.x + r.width / 2; } } catch (x) {} }
  if (cx == null) cx = b.x + b.width / 2;
  const sh = document.querySelector('.vb > .vb-wpanel, .vb > .vb-wsh, .vb > .vb-hint'), SR = st.getBoundingClientRect(), shR = sh && sh.getBoundingClientRect(), shTop = shR && shR.top < SR.top + SR.height / 2, vsl = document.querySelector('.vb-vsl'),
    botO = shR && !shTop ? Math.max(0, SR.bottom - shR.top) : 0, topO = shTop ? Math.max(0, shR.bottom - SR.top + 6) : 0,
    shv = botO - topO; /* centre the drawing in the free part of the map: under the card at the top, above the slider at the bottom */ // centre the plan in the part of the map not under the works sheet
  const x0 = Math.max(VBFULL[0], Math.min(VBFULL[0] + VBFULL[2] - W, cx - W / 2)), y0 = VBFULL[1] + (VBFULL[3] - Hh) / 2 + (shv / 2) * (Hh / Math.max(1, st.clientHeight));
  VBLAST = (VS.tab === 'work' || VBHOLD) && VBLAST ? VBLAST : `${x0.toFixed(0)} ${y0.toFixed(0)} ${W.toFixed(0)} ${Hh.toFixed(0)}`; VBHOLD = false; s.setAttribute('viewBox', VBLAST); st.querySelectorAll('.vb-ov,.vb-pall,.vb-drag').forEach(e => e.remove()); if (VS.tab !== 'work') ;

  if (!VS.dragged && !VS.pfull && W < VBFULL[2] * .98) { const h = document.createElement('p'); h.className = 'vb-drag'; h.innerHTML = `<svg viewBox="0 0 40 12" width="34" height="10" aria-hidden="true"><path d="M1 6h38M6 1L1 6l5 5M34 1l5 5-5 5" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>`; h.setAttribute('aria-label', X('Drag to see the rest of the Corderie', 'Trascina per vedere il resto delle Corderie')); h.style.bottom = (shv + 14) + 'px'; st.appendChild(h); }
  return true; }
// on the constellation, the plan in small in the corner: tap it to see the plan
const VB_VIEWICO = { plan: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 6h17v12h-17z"/><path d="M9 6v5M9 14v4M15 6v3M15 12v6M9 11h3"/></svg>',
  constellation: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M5 17L11 6L19 13L5 17" stroke-width=".9"/><circle cx="5" cy="17" r="1.6" fill="currentColor"/><circle cx="11" cy="6" r="1.6" fill="currentColor"/><circle cx="19" cy="13" r="1.6" fill="currentColor"/></svg>' };
function vbPlanThumb(st, to = 'plan') { document.querySelectorAll('.vb-vsw').forEach(e => e.remove()); const keep = VS.view; VS.view = to; let h = ''; try { h = viMapSvg(); } finally { VS.view = keep; }
  const mm = document.createElement('button'); mm.type = 'button'; mm.className = 'vb-ov thumb ' + to; mm.dataset.vview = to; mm.setAttribute('aria-label', to === 'plan' ? X('See the plan', 'Vedi la pianta') : X('See the constellation', 'Vedi la costellazione')); mm.innerHTML = `<span class="vb-ov-i">${h}</span>`; st.appendChild(mm);
  const c = mm.querySelector('svg'); if (!c) { mm.remove(); return; } c.setAttribute('aria-hidden', 'true'); c.removeAttribute('id');
  try { const b = c.getBBox(), m = b.height * .04; c.setAttribute('viewBox', `${(b.x - m).toFixed(0)} ${(b.y - m).toFixed(0)} ${(b.width + 2 * m).toFixed(0)} ${(b.height + 2 * m).toFixed(0)}`); mm.querySelector('.vb-ov-i').style.aspectRatio = `${b.width + 2 * m} / ${b.height + 2 * m}`; } catch (x) {} }
function vbOverview(s, st) { let mm = st.querySelector('.vb-ov'); if (mm) mm.remove(); if (!VBFULL || VBFULL[2] / VBFULL[3] < 1.6) return;
  const c = s.cloneNode(true); c.removeAttribute('id'); c.setAttribute('viewBox', VBFULL.map(v => v.toFixed(0)).join(' ')); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('.vi-here').forEach(e => e.remove());
  mm = document.createElement('button'); mm.type = 'button'; mm.className = 'vb-ov'; mm.setAttribute('aria-label', X('The whole plan · tap to move', 'La pianta intera · tocca per spostarti')); mm.style.aspectRatio = `${VBFULL[2]} / ${VBFULL[3]}`;
  mm.appendChild(c); const r = document.createElement('i'); r.className = 'vb-ov-r'; mm.appendChild(r); st.appendChild(mm); vbMiniR(); }
function vbMiniR() { const mm = document.querySelector('.vb-ov:not(.thumb)'), s = document.querySelector('.vb-stage.v2 .va-pz svg'); if (!mm || !s || !VBFULL) return; const r = mm.querySelector('.vb-ov-r'), st = s.closest('.va-stage'); if (!r || !st) return;
  const v = (s.getAttribute('viewBox') || '').split(/\s+/).map(Number); if (v.length < 4) return; const k = st.clientWidth / v[2];
  const x1 = v[0] + (-PZ.x / PZ.s) / k, x2 = v[0] + ((st.clientWidth - PZ.x) / PZ.s) / k, y1 = v[1] + (-PZ.y / PZ.s) / k, y2 = v[1] + ((st.clientHeight - PZ.y) / PZ.s) / k;
  const f = (a, o, l) => Math.max(0, Math.min(100, (a - o) / l * 100));
  const L = f(x1, VBFULL[0], VBFULL[2]), R = f(x2, VBFULL[0], VBFULL[2]), T = f(y1, VBFULL[1], VBFULL[3]), B = f(y2, VBFULL[1], VBFULL[3]);
  Object.assign(r.style, { left: L + '%', width: Math.max(3, R - L) + '%', top: T + '%', height: Math.max(8, B - T) + '%' }); }
document.addEventListener('click', e => { const f = PAGE === 'visit' && e.target.closest && e.target.closest('[data-vfit]'); if (!f) return; e.stopPropagation(); e.preventDefault(); PZ.x = PZ.y = 0; PZ.s = 1; pzApply(); viFit(true); }, true);
document.addEventListener('click', e => { const b = PAGE === 'visit' && e.target.closest && e.target.closest('[data-vpall]'); if (!b) return; e.stopPropagation(); e.preventDefault(); VS.pfull = !VS.pfull; VBCX = null; PZ.x = PZ.y = 0; PZ.s = 1; pzApply(); viFit(true); }, true);
document.addEventListener('click', e => { const mm = PAGE === 'visit' && e.target.closest && e.target.closest('.vb-ov:not(.thumb)'); if (!mm || !VBFULL) return; e.stopPropagation(); e.preventDefault();
  const b = mm.getBoundingClientRect(); VBCX = VBFULL[0] + (e.clientX - b.left) / b.width * VBFULL[2]; PZ.x = PZ.y = 0; PZ.s = 1; pzApply(); viFit(true); }, true);
// the zoomed plan on the phone: a drag moves the window over the whole plan (the viewBox), so the rest of the Corderie comes into view instead of blank paper
const vbNow = () => { const s = VBFULL && viView() === 'plan' && document.querySelector('.vb-stage.v2 .va-pz svg'); if (!s) return null; const v = (s.getAttribute('viewBox') || '').split(/\s+/).map(Number); return v.length === 4 && v.every(isFinite) ? v : null; };
function vbPan(vb, dx, dy) { if (!VS.dragged && Math.hypot(dx, dy) > 12) { VS.dragged = true; document.querySelectorAll('.vb-drag').forEach(e => e.remove()); } const s = document.querySelector('.vb-stage.v2 .va-pz svg'); if (!s || !VBFULL) return; const st = s.closest('.va-stage'); if (!st) return;
  const k = Math.min(st.clientWidth / vb[2], st.clientHeight / vb[3]) * PZ.s || 1, cl = (v, lo, span, w, v0) => span <= w ? v0 : Math.max(lo, Math.min(lo + span - w, v)); // an axis that already fits stays where it is (no jump)
  const x = cl(vb[0] - dx / k, VBFULL[0], VBFULL[2], vb[2], vb[0]), y = cl(vb[1] - dy / k, VBFULL[1], VBFULL[3], vb[3], vb[1]);
  VBLAST = `${x.toFixed(1)} ${y.toFixed(1)} ${vb[2].toFixed(1)} ${vb[3].toFixed(1)}`; s.setAttribute('viewBox', VBLAST); VBCX = x + vb[2] / 2; vbMiniR(); }
let R3F = 0;
function viStage() { const e = [...document.querySelectorAll('.va-pz')].find(x => !x.closest('.vb-pl')); if (e) { e.innerHTML = viMapSvg(); viFit(true); viHere(); } }
document.addEventListener('pointerdown', e => { if (PAGE !== 'visit') return; const st = e.target.closest('.va-stage'); if (!st) return;
  PT.set(e.pointerId, [e.clientX, e.clientY]); PMOVED = 0; const r = st.getBoundingClientRect();
  PDRAG = PT.size === 1 ? { x: e.clientX, y: e.clientY, px: PZ.x, py: PZ.y, r3: VS.r3.slice(), vb: vbNow() } : (() => { const [a, b] = [...PT.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: PZ.s, mx: (a[0] + b[0]) / 2 - r.left, my: (a[1] + b[1]) / 2 - r.top, px: PZ.x, py: PZ.y }; })(); });
document.addEventListener('pointermove', e => { if (!PT.has(e.pointerId) || !PDRAG) return; PT.set(e.pointerId, [e.clientX, e.clientY]);
  if (PT.size === 1 && PDRAG.x != null) { const dx = e.clientX - PDRAG.x, dy = e.clientY - PDRAG.y; if (Math.hypot(dx, dy) > 6) PMOVED = 1; if (!PMOVED) return;
    if (PAGE === 'visit' && PZ.s > 1.01) { PZ.x = PDRAG.px + dx; PZ.y = PDRAG.py + dy; pzApply(); } // zoomed in: one finger moves the map
    else if (viView() === '3d' || (PAGE === 'visit' && viView() === 'constellation' && !PDRAG.vb)) { VS.r3 = [PDRAG.r3[0] + dx * .006, Math.max(-1.2, Math.min(1.2, PDRAG.r3[1] - dy * .006))]; VS.t3 = Date.now(); if (!R3F) R3F = requestAnimationFrame(() => { R3F = 0; viStage(); }); } // one redraw per screen frame, never two
    else if (PDRAG.vb) vbPan(PDRAG.vb, dx, viView() === 'plan' ? 0 : dy); // the plan slides sideways only
    else { PZ.x = PDRAG.px + dx; PZ.y = PDRAG.py + dy; pzApply(); } }
  else if (PT.size === 2 && PDRAG.d) { PMOVED = 1; const [a, b] = [...PT.values()], s2 = Math.max(.6, Math.min(6, PDRAG.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / PDRAG.d));
    PZ.x = PDRAG.mx - (PDRAG.mx - PDRAG.px) * s2 / PDRAG.s; PZ.y = PDRAG.my - (PDRAG.my - PDRAG.py) * s2 / PDRAG.s; PZ.s = s2; pzApply(); } });
const pUp = e => { if (!PT.has(e.pointerId)) return; PT.delete(e.pointerId); if (PT.size === 1) { const [p] = [...PT.values()]; PDRAG = { x: p[0], y: p[1], px: PZ.x, py: PZ.y, r3: VS.r3.slice(), vb: vbNow() }; } else if (!PT.size) PDRAG = null; };
document.addEventListener('pointerup', pUp); document.addEventListener('pointercancel', pUp);
// a drag is not a tap
document.addEventListener('click', e => { if (PAGE === 'visit' && PMOVED && e.target.closest('.va-stage')) { e.stopPropagation(); e.preventDefault(); PMOVED = 0; } }, true);
let LASTTAP = 0; document.addEventListener('pointerup', e => { if (PAGE !== 'visit' || !e.target.closest('.va-stage') || PMOVED || e.target.closest('button')) return; const now = Date.now(); if (now - LASTTAP < 300) { PZ.x = PZ.y = 0; PZ.s = 1; pzApply(); } LASTTAP = now; });
document.addEventListener('wheel', e => { if (PAGE !== 'visit' || !e.target.closest('.va-stage')) return; e.preventDefault(); if (viView() === 'plan') return; const r = e.target.closest('.va-stage').getBoundingClientRect(); pzZoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
// the 3D turns only with the finger
let V3RAF = 0; const v3Loop = () => { V3RAF = 0; };

/* the first time: three short animations, each with one sentence. They say what Asterism is, how to read it and how to use it */
const VI_STEPS = () => { const M = window.ASTMAP && ASTMAP.part, f = n => n.toFixed(1);
  // the map's grammar: a work is the point where its arms meet; an arm that reaches another work becomes the line between them; short arms lead to the other rooms
  const ln = (p, q, c4 = 'tema', cls = 'ia-l', d = 0) => `<g class="${cls}" style="animation-delay:${d}s">${M ? M(p, q, { c4 }).replace(/<path /g, '<path pathLength="1" ') : ''}</g>`;
  const arms = (p, angs, cls = 'ia-s', d = 0) => `<g class="${cls}" style="animation-delay:${d}s">${angs.map(([a, l]) => `<path class="ln" stroke-width="1.3" d="M${f(p[0])},${f(p[1])} L${f(p[0] + Math.cos(a) * l)},${f(p[1] + Math.sin(a) * l)}"/>`).join('')}</g>`;
  const svg = body => `<svg class="mapsvg ia" viewBox="-14 -14 313 168" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${body}</svg>`;
  /* the welcome uses the map's own asterisk: a nucleus with one more arm for every connection it makes.
     The story runs on one 6 s clock (SVG animation), so the arms grow exactly when the lines arrive */
  const ST = window.ASTMAP && ASTMAP.star, RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, CY = 6, END = 5.5, kt = s => (s / CY).toFixed(3);
  const show = (a, b) => RM ? '' : `<animate attributeName="opacity" dur="${CY}s" repeatCount="indefinite" calcMode="discrete" values="${a > 0 ? '0;1;0' : '1;0'}" keyTimes="${a > 0 ? `0;${kt(a)};${kt(b)}` : `0;${kt(b)}`}"/>`;
  // a work: its asterisk grows one arm each time one of its connections is drawn (base three arms: a work alone)
  const nucleus = (p, seed, times, R = 11, sw = 1.9) => { const T0 = [...times].sort((x, y) => x - y);
    if (RM || !ST) return ST ? ST(p, 3 + T0.length - 1, R, sw, seed) : '';
    return T0.map((s, i) => `<g opacity="0">${ST(p, 3 + i, R, sw, seed)}${show(s, i < T0.length - 1 ? T0[i + 1] : END)}</g>`).join(''); };
  // a connection: from each work an arm reaches out, the two meet in the middle and become the line
  const join = (p, q, s) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    return [p, q].map(e => `<path class="ln main c-tema" stroke-width="1.6" ${RM ? '' : 'pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"'} d="M${f(e[0])},${f(e[1])} L${f(m[0])},${f(m[1])}">${RM ? '' : `<animate attributeName="stroke-dashoffset" dur="${CY}s" repeatCount="indefinite" values="1;1;0;0" keyTimes="0;${kt(s)};${kt(s + .45)};1"/><animate attributeName="opacity" dur="${CY}s" repeatCount="indefinite" calcMode="discrete" values="1;0" keyTimes="0;${kt(END)}"/>`}</path>`).join(''); };
  const deg = (E, S, i, t0) => [t0, ...E.map((e, k) => e.includes(i) ? S[k] + .45 : null).filter(x => x != null)];
  // 1 · works that speak to each other: single asterisks, then they join one after another, gaining an arm each time
  const P1 = [[38, 72], [108, 26], [174, 84], [248, 38], [124, 126]], E1 = [[0, 1], [1, 2], [2, 3], [1, 4], [2, 4], [0, 4], [1, 3]], S1 = E1.map((_, k) => 1 + k * .55);
  const a1 = svg(`${E1.map(([i, j], k) => join(P1[i], P1[j], S1[k])).join('')}${P1.map((p, i) => nucleus(p, 'w' + i, deg(E1, S1, i, .05 + i * .12))).join('')}`);
  // 2 · every asterisk is a work: the one in the middle reaches four works, one arm more for each; then a finger taps one of them
  const C = [142, 70], O2 = [[36, 26], [252, 36], [220, 126], [50, 124]], E2 = O2.map((_, i) => [0, i + 1]), S2 = O2.map((_, i) => .8 + i * .65), P2 = [C, ...O2];
  const tap = RM ? '' : `<circle class="ia-tap2" cx="${O2[1][0]}" cy="${O2[1][1]}" r="16" opacity="0"><animate attributeName="opacity" dur="${CY}s" repeatCount="indefinite" values="0;0;.9;0;0" keyTimes="0;${kt(4)};${kt(4.15)};${kt(4.9)};1"/><animate attributeName="r" dur="${CY}s" repeatCount="indefinite" values="8;8;16;28;28" keyTimes="0;${kt(4)};${kt(4.15)};${kt(4.9)};1"/></circle>`;
  const a2 = svg(`${E2.map(([i, j], k) => join(P2[i], P2[j], S2[k])).join('')}${P2.map((p, i) => nucleus(p, 'c' + i, deg(E2, S2, i, 0), i ? 11 : 14, i ? 1.9 : 2.2)).join('')}${tap}`);
  // 3 · the stroke says what they share: one line, the four strokes of the map in turn, the word under it
  const cats = ['tema', 'materia', 'gesto', 'contesto'], pa = [46, 62], pb = [240, 62];
  const a3 = svg(`${ST ? ST(pa, 5, 12, 1.9, 'pa') + ST(pb, 5, 12, 1.9, 'pb') : ''}${cats.map((c, i) => `<g class="ia-c" style="animation-delay:${i * 2}s">${M ? M(pa, pb, { c4: c }) : ''}<text x="143" y="114" text-anchor="middle">${X(...CATW[c])}</text></g>`).join('')}`);
  // the same five works in steps 2 and 3: in 2 their arms grow (one arm for every connection), in 3 the connections arrive between them
  const P0 = [[30, 40], [148, 18], [266, 46], [84, 120], [208, 126]], N0 = [5, 7, 4, 6, 3];
  const grow = (p, n, i) => { let o = ''; for (let k = 3; k <= n; k++) { const a = .4 + i * .15 + (k - 3) * .55, b = k < n ? a + .55 : END; o += `<g>${show(a, b)}${ST(p, k, 11, 1.9, 'o' + i)}</g>`; } return o; };
  const a0 = svg(ST ? P0.map((p, i) => grow(p, N0[i], i)).join('') : '');
  const V = ASTVOCAB, F = dvFam();
  const E3 = [[0, 1, 'affinity', 'tema'], [1, 2, 'contrast', 'tema'], [0, 3, 'contrast', 'tema'], [3, 4, 'affinity', 'tema'], [1, 4, 'affinity', 'tema']];
  const rel = { affinity: X('affinity', 'affinità'), contrast: X('contrast', 'contrasto'), proximity: X('proximity', 'vicinanza') };
  const aR = svg(`<style>${V.CSS}</style>${E3.map(([i, j, y, c], k) => { const t = .5 + k * .8, q = P0[i], r = P0[j], m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2 - 7];
      return `<g>${show(t, END)}${V.thread(q, r, { type: y, c4: c }, { bend: 0, ra: .09, rb: .09, w: 1.5, contrast: F.con })}</g><g>${show(t, t + .8)}<text class="ia-t" x="${m[0].toFixed(0)}" y="${m[1].toFixed(0)}" text-anchor="middle">${rel[y]}</text></g>`; }).join('')}
    ${ST ? P0.map((p, i) => ST(p, N0[i], 11, 1.9, 'o' + i)).join('') : ''}`);
  // 4 · the grammar, drawn one stroke at a time, then the filters
  const leg = `<svg class="mapsvg ia" viewBox="0 0 300 150" width="100%" height="100%" aria-hidden="true"><style>${V.CSS}</style>${cats.map((c, k) => { const y = 16 + k * 30, t = .3 + k * .7;
      return `<g>${show(t, END)}<text class="ia-t" x="0" y="${y + 4}">${X(...CATW[c]).toUpperCase()}</text>${V.thread([112, y], [298, y], { type: 'line', c4: c }, { bend: 0, ra: .01, rb: .01, w: 1.5, contrast: F.con })}</g>`; }).join('')}
    <g>${show(3.4, END)}<rect x="0" y="128" width="64" height="20" rx="10" fill="var(--ink)"/><text class="ia-t" x="32" y="142" text-anchor="middle" fill="var(--paper)" style="fill:var(--paper)">${X('FILTERS', 'FILTRI')}</text></g></svg>`;
  return [
    [X('Welcome to Asterism', 'Benvenuto in Asterism'), X('Explore the connections between the works, find out why each one is here and choose your route through the exhibition space.', 'Esplora le connessioni tra le opere, scopri perché ognuna è qui e scegli il tuo percorso nello spazio della mostra.'), null],
    [X('Every asterisk is a work', 'Ogni asterisco è un’opera'), X('The more rays it has, the more works it is connected to. Tap one to explore it.', 'Più raggi ha, più opere sono collegate a lei. Cliccane una per approfondirla.'), a0],
    [X('The works speak to each other', 'Le opere si parlano'), X('Two works can be in affinity or in contrast. The line changes with the relation.', 'Due opere possono essere in affinità o in contrasto. La linea cambia con il rapporto.'), aR],
    [X('The stroke tells what they share', 'Il tratto dice cosa le unisce'), X('Theme, material, gesture or context. With Filters you choose which ones to see. You find these instructions again in the logo at the top.', 'Tema, materia, gesto o contesto. Con Filtri scegli quali vedere. Queste istruzioni le ritrovi nel logo in alto.'), leg]]; };
/* ---------- welcome: three slides that scroll sideways, each one drawing a step of the map's grammar ---------- */
/* 1 the asterisk of the landing page, turning · 2 the works of a room, their arms growing · 3 the connections drawing themselves
   from one work to another: first the four kinds of stroke (what connects them), then the two signs (affinity, contrast). No words in the drawings:
   the legend lives in "about" and in the filters. The animations run on each slide's own clock and start when the slide comes into view */
const VI_PTS = [[34, 36], [104, 18], [178, 40], [250, 20], [296, 70], [60, 104], [140, 92], [218, 118], [20, 156], [116, 160], [270, 150]];
const VI_ARMS = [5, 7, 4, 6, 3, 6, 8, 5, 3, 4, 5];
// the first slide's asterisk: the same loop as the desktop landing (main.js), regular asterisk -> three variations -> back, on its own clock
let VI_A1 = 0;
function viAst1() { if (VI_A1) return; const W = 316, H = 176, A0 = [0, 30, 90, 150, 180, 210, 270, 330], rad = d => d * Math.PI / 180, rn = (a, b) => a + Math.random() * (b - a), ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const reach = (cx, cy, deg) => { const m = 8, dx = Math.cos(rad(deg)), dy = Math.sin(rad(deg)); const tx = dx > 1e-3 ? (W - m - cx) / dx : dx < -1e-3 ? (cx - m) / -dx : 1e9, ty = dy > 1e-3 ? (H - m - cy) / dy : dy < -1e-3 ? (cy - m) / -dy : 1e9; return Math.max(0, Math.min(tx, ty)); };
  const regular = () => ({ dx: 0, dy: 0, r: A0.map(a => ({ a, f: 1, b: 0 })) });
  const poster = () => { for (let t = 0; t < 2000; t++) { const r = A0.map(a => ({ a: a + rn(-22, 22), f: rn(.78, 1), b: Math.random() < .45 ? rn(.25, .85) : 0 }));
      const sd = r.flatMap(q => q.b > 0 ? [q.a, q.a + 180] : [q.a]).map(x => (x % 360 + 360) % 360).sort((x, y) => x - y); if (sd.some((x, i) => ((sd[(i + 1) % sd.length] - x + 360) % 360) < 12)) continue;
      return { dx: rn(-.12, .12), dy: rn(-.1, .1), r }; } return regular(); };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, T = { dur: 1900, hold: 450, from: regular(), to: poster(), t0: performance.now(), step: 1 };
  const frame = now => { const g = document.querySelector('.vi-a1'); if (!g) { VI_A1 = 0; return; } const L = g.children;
    let e = Math.min(1, Math.max(0, (now - T.t0) / T.dur)); if (!reduce && now - T.t0 > T.dur + T.hold) { T.step = (T.step + 1) % 4; T.from = T.to; T.to = T.step === 0 ? regular() : poster(); T.t0 = now; e = 0; }
    const k = reduce ? 0 : ease(e), mix = (x, y) => x + (y - x) * k, cx = W / 2 + mix(T.from.dx, T.to.dx) * W, cy = H / 2 + mix(T.from.dy, T.to.dy) * H;
    T.from.r.forEach((q, i) => { const z = T.to.r[i], a = mix(q.a, z.a), f = mix(q.f, z.f), b = mix(q.b, z.b), dx = Math.cos(rad(a)), dy = Math.sin(rad(a)), F = reach(cx, cy, a) * f, B = reach(cx, cy, a + 180) * b, l = L[i]; if (!l) return;
      l.setAttribute('x1', (cx - dx * B).toFixed(1)); l.setAttribute('y1', (cy - dy * B).toFixed(1)); l.setAttribute('x2', (cx + dx * F).toFixed(1)); l.setAttribute('y2', (cy + dy * F).toFixed(1)); });
    VI_A1 = requestAnimationFrame(frame); };
  VI_A1 = requestAnimationFrame(frame); }
function viSlides() { const V = ASTVOCAB, F = dvFam(), f = n => n.toFixed(1);
  const W = 316, H = 176, sv = (b, cls = '') => `<svg class="mapsvg vi-art ${cls}" viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><style>${V.CSS}</style>${b}</svg>`;
  const ease = 'calcMode="spline" keyTimes="0;1" keySplines=".45 0 .2 1"';
  // an arm that grows from the centre
  const arm = (p, a, r, t) => { const x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r;
    return `<line class="ln" stroke-width="1.6" stroke-linecap="round" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(p[0])}" y2="${f(p[1])}"><animate attributeName="x2" from="${f(p[0])}" to="${f(x)}" begin="${t}s" dur=".7s" fill="freeze" ${ease}/><animate attributeName="y2" from="${f(p[1])}" to="${f(y)}" begin="${t}s" dur=".7s" fill="freeze" ${ease}/></line>`; };
  const star = (p, n, i, t0, grow = true) => Array.from({ length: n }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / n + i * .37; const r = 9;
    return grow ? arm(p, a, r, t0 + k * .18) : `<line class="ln" stroke-width="1.6" stroke-linecap="round" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(p[0] + Math.cos(a) * r)}" y2="${f(p[1] + Math.sin(a) * r)}"/>`; }).join('');
  // 1 · the landing's asterisk: lines through one centre, each turning at its own pace
  // 1 · the landing's asterisk, moving the same way: rays to the edges, then variations where the centre shifts and some rays cross through it
  const s1 = sv(`<g class="vi-a1">${Array.from({ length: 8 }, () => `<line stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round"/>`).join('')}</g>`);
  setTimeout(viAst1, 0);
  // 2 · the works of a room: asterisks spread on the white, arms growing one by one
  const s2 = sv(VI_PTS.map((p, i) => star(p, VI_ARMS[i], i, .2 + i * .22)).join(''));
  // lines that draw themselves from one work to another (a mask grows along the line), one after the other
  const draw = (E, t0 = .4, gap = .6, r = 12) => sv(`<defs>${E.map(([i, j], k) => { const p = VI_PTS[i], q = VI_PTS[j], len = Math.hypot(q[0] - p[0], q[1] - p[1]), ang = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI;
      return `<clipPath id="vic${E.id}${k}"><rect x="${f(p[0])}" y="${f(p[1] - 14)}" width="0" height="28" transform="rotate(${f(ang)} ${f(p[0])} ${f(p[1])})"><animate attributeName="width" from="0" to="${f(len)}" begin="${(t0 + k * gap).toFixed(2)}s" dur="1.2s" fill="freeze" ${ease}/></rect></clipPath>`; }).join('')}</defs>
    ${E.map(([i, j, y, c4], k) => `<g clip-path="url(#vic${E.id}${k})">${V.thread(VI_PTS[i], VI_PTS[j], { type: y, c4 }, { bend: 0, ra: r, rb: r, w: 1.5, contrast: F.con })}</g>`).join('')}
    ${VI_PTS.map((p, i) => star(p, VI_ARMS[i], i, 0, false)).join('')}`);
  // 3 · what connects them: the four strokes, each one more than once
  const E3 = [[1, 6, 'line', 'tema'], [0, 5, 'line', 'materia'], [2, 3, 'line', 'gesto'], [6, 7, 'line', 'contesto'], [3, 4, 'line', 'tema'], [5, 9, 'line', 'gesto'], [7, 10, 'line', 'materia'], [8, 9, 'line', 'contesto']]; E3.id = 'a';
  const s3 = draw(E3);
  // 4 · how: the lines of step 3 are already there; on each one its sign appears, affinity (a circle) or contrast (two bars), one after the other
  const REL = ['affinity', 'contrast', 'affinity', 'contrast', 'contrast', 'affinity', 'affinity', 'contrast'];
  const s4 = sv(`${E3.map(([i, j, , c4]) => V.thread(VI_PTS[i], VI_PTS[j], { type: 'line', c4 }, { bend: 0, ra: 12, rb: 12, w: 1.5, contrast: F.con })).join('')}
    ${E3.map(([i, j, , c4], k) => { const sign = V.thread(VI_PTS[i], VI_PTS[j], { type: REL[k], c4: 'tema' }, { bend: 0, ra: 12, rb: 12, w: 1.5, contrast: F.con }).replace(/<path class="v-th" d="[^"]*" stroke-width="[^"]*"\/>/, '');
      return `<g opacity="0">${sign}<animate attributeName="opacity" from="0" to="1" begin="${(.5 + k * .45).toFixed(2)}s" dur=".5s" fill="freeze"/></g>`; }).join('')}
    ${VI_PTS.map((p, i) => star(p, VI_ARMS[i], i, 0, false)).join('')}`);
  const s2h = s2.replace('</svg>', `<g class="ia-here" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="2.6s" dur=".5s" fill="freeze"/><circle class="vi-here" cx="${f(VI_PTS[6][0])}" cy="${f(VI_PTS[6][1])}" r="15"/><circle class="vi-here p s" cx="${f(VI_PTS[6][0])}" cy="${f(VI_PTS[6][1])}" r="15"/></g></svg>`);
  // 5 · the route: an orange line that draws itself from one asterisk to the next, the first one ringed (you are here)
  const RO = [0, 1, 6, 5, 9, 8, 7, 10].filter(i => VI_PTS[i]), rp = RO.map(i => VI_PTS[i]), rl = rp.slice(1).reduce((a, q, k) => a + Math.hypot(q[0] - rp[k][0], q[1] - rp[k][1]), 0);
  const s5 = sv(`${VI_PTS.map((p, i) => star(p, VI_ARMS[i], i, 0, false)).join('')}<g class="ia-here"><circle class="vi-here" cx="${f(rp[0][0])}" cy="${f(rp[0][1])}" r="14"/><circle class="vi-here p s" cx="${f(rp[0][0])}" cy="${f(rp[0][1])}" r="14"/></g>
    <polyline points="${rp.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${f(rl)}" stroke-dashoffset="${f(rl)}"><animate attributeName="stroke-dashoffset" from="${f(rl)}" to="0" begin=".5s" dur="6.5s" fill="freeze" ${ease}/></polyline>`);
  return [
    // what the app does in the room first; how to read the map after
    [s1, X('Your guide inside the exhibition', 'La tua guida dentro la mostra'), X('Inside the exhibition, Asterism tells you where you are, which work to see next and why the works are together.', 'Dentro la mostra, Asterism ti dice dove sei, quale opera vedere dopo e perché le opere stanno insieme.')],
    [s2h, X('Every asterisk is a work', 'Ogni asterisco è un’opera'), X('Frame the QR next to the work in front of you and the map opens on it. That is your «you are here».', 'Inquadra il QR accanto all’opera che hai davanti e la mappa si apre su di lei. È il tuo «sei qui».')],
    [s5, X('A route, ready to follow', 'Un percorso già pronto'), X('The orange line links the works in the order the curators chose, starting from the one in front of you. Each work tells you which one to see next. If you would rather follow another order, choose it in Route.', 'La linea arancione unisce le opere nell’ordine scelto dalla curatela, a partire da quella che hai davanti. Ogni opera ti dice quale vedere dopo. Se preferisci un altro ordine, lo scegli in Percorso.')],
    [s3, X('The lines are connections', 'Le linee sono connessioni'), X('Four kinds of line tell what connects two works, a theme, a material, a gesture or a context.', 'Quattro tipi di linea dicono cosa unisce due opere, un tema, una materia, un gesto o un contesto.')],
    [s4, X('Affinity or contrast', 'Affinità o contrasto'), X('A sign on the line tells how two works speak to each other. Use the filters to decide what to see.', 'Un segno sulla linea dice come due opere dialogano tra loro. Usa i filtri per decidere cosa vedere.')]]; }
function viIntro() { if (!VS.intro) return ''; const S1 = viSlides(), n = S1.length;
  return `<div class="vi-intro" role="dialog" aria-modal="true" aria-label="${X('How to read the map', 'Come leggere la mappa')}"><div class="vi-card vi-car">
    <button class="vi-x" data-vintro="0">${X('Skip', 'Salta')}</button>
    <div class="vi-track" data-vtrack>${S1.map(([art, h, t], k) => `<section class="vi-slide" data-k="${k}"><div class="vi-pic">${art}</div><h2>${h}</h2><p class="vi-itx">${t}</p></section>`).join('')}</div>
    <div class="vi-dots">${S1.map((_, k) => `<i class="${k === 0 ? 'on' : ''}" data-vigo="${k}" role="button" aria-label="${k + 1}"></i>`).join('')}</div>
    <div class="vi-iact"><button class="vi-ghost vi-filt" data-vintrofilt hidden>${X('Open the filters', 'Apri i filtri')}</button><button class="vi-room" data-vinext data-n="${n}">${X('Next', 'Avanti')}</button></div></div></div>`; }
// the slides: which one is in view, its drawing restarted, the buttons of the last one
function viSlideAt(k) { const tr = document.querySelector('[data-vtrack]'); if (!tr) return; const n = tr.children.length;
  document.querySelectorAll('.vi-dots i').forEach((d, i) => d.classList.toggle('on', i === k));
  [...tr.querySelectorAll('svg.vi-art')].forEach((s, i) => { try { if (i === k) { s.setCurrentTime(0); s.unpauseAnimations(); } else s.pauseAnimations(); } catch (x) {} });
  const nx = document.querySelector('[data-vinext]'), fl = document.querySelector('.vi-filt'); if (nx) nx.textContent = k === n - 1 ? X('Start', 'Inizia') : X('Next', 'Avanti'); if (fl) fl.hidden = k !== n - 1; const bk = document.querySelector('[data-viback]'); if (bk) bk.hidden = k === 0; VI_K = k; }
let VI_K = 0;
/* back a slide, or straight to one from its dot; a mouse can also drag the slides (a finger already swipes them) */
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-viback],[data-vigo]'); if (!t) return; const tr = document.querySelector('[data-vtrack]'); if (!tr) return;
  const k = t.dataset.vigo != null ? +t.dataset.vigo : Math.max(0, VI_K - 1); tr.scrollTo({ left: k * tr.clientWidth, behavior: 'smooth' }); });
let VI_DR = null;
document.addEventListener('pointerdown', e => { const tr = e.target.closest && e.target.closest('[data-vtrack]'); if (!tr || e.pointerType !== 'mouse') return; VI_DR = { tr, x: e.clientX, s: tr.scrollLeft, m: 0 }; tr.style.scrollSnapType = 'none'; });
document.addEventListener('pointermove', e => { if (!VI_DR) return; const d = e.clientX - VI_DR.x; VI_DR.m = Math.max(VI_DR.m, Math.abs(d)); VI_DR.tr.scrollLeft = VI_DR.s - d; });
document.addEventListener('pointerup', e => { if (!VI_DR) return; const { tr, x } = VI_DR, d = e.clientX - x, w = tr.clientWidth; let k = Math.round(VI_DR.s / w); if (d < -40) k++; else if (d > 40) k--; k = Math.max(0, Math.min(tr.children.length - 1, k));
  tr.style.scrollSnapType = ''; tr.scrollTo({ left: k * w, behavior: 'smooth' }); VI_DR = null; });
document.addEventListener('scroll', e => { const tr = e.target; if (!tr.matches || !tr.matches('[data-vtrack]')) return; const k = Math.round(tr.scrollLeft / tr.clientWidth); if (k !== VI_K) viSlideAt(k); }, true);
document.addEventListener('click', e => { const b = e.target.closest('[data-vinext]'); if (!b || PAGE !== 'visit') return; const tr = document.querySelector('[data-vtrack]'); if (!tr) return;
  if (VI_K >= tr.children.length - 1) { VS.intro = 0; try { sessionStorage.setItem('asterism-vi-intro', '1'); } catch (x) {} render(); return; }
  tr.scrollTo({ left: (VI_K + 1) * tr.clientWidth, behavior: 'smooth' }); });
try { if (PAGE === 'visit') { const k = +sessionStorage.getItem('asterism-vi-step'); sessionStorage.removeItem('asterism-vi-step'); if (k) VS.intro = k; else if (!QS.has('anteprima') && (window.AST_PREVIEW || !sessionStorage.getItem('asterism-vi-intro'))) VS.intro = 1; } } catch (x) { if (PAGE === 'visit' && !QS.has('anteprima')) VS.intro = 1; }
// the platform's mark at rest (same drawing as the desktop header)
const VI_MARK = (() => { const R = 26.5, ry = 11, cx = 30, cy = 15, f = n => n.toFixed(2);
  const ring = 'M' + [...Array(72)].map((_, i) => { const t = i / 72 * 2 * Math.PI; return f(cx + R * Math.cos(t)) + ' ' + f(cy + ry * Math.sin(t)); }).join('L') + 'Z';
  const arms = [[-30, 0, 30, 0], [0, -14.5, 0, 14.5], [-20.4, -11.75, 20.4, 11.75], [-20.4, 11.75, 20.4, -11.75]].map(l => `M${f(cx + l[0])} ${f(cy + l[1])}L${f(cx + l[2])} ${f(cy + l[3])}`).join('');
  return `<svg class="vi-mark" viewBox="0 0 60 30" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true"><path d="${ring}" vector-effect="non-scaling-stroke"/><path d="${arms}" vector-effect="non-scaling-stroke"/></svg>`; })();
// loading: the header logo (the orbit and the asterisk) turns in 3D in the middle of the screen, then the page shows
let VI_LOADED = false;
function viLoad() { if (VI_LOADED) return; VI_LOADED = true;
  try { if (sessionStorage.getItem('asterism-vi-noload')) { sessionStorage.removeItem('asterism-vi-noload'); return; } } catch (x) {}
  const el = document.createElement('div'); el.className = 'vi-load'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<svg viewBox="0 0 60 30" fill="none" stroke="currentColor" stroke-linejoin="round"><path class="ring" vector-effect="non-scaling-stroke"/><path class="arms" vector-effect="non-scaling-stroke"/></svg><span class="vi-lname">Asterism</span>';
  document.body.appendChild(el);
  const ring = el.querySelector('.ring'), arms = el.querySelector('.arms');
  // same geometry as the header mark (js/main.js)
  const R = 26.5, ry = 11, tz = Math.sqrt(R * R - ry * ry), cx = 30, cy = 15;
  const ringPts = [...Array(72)].map((_, i) => { const t = i / 72 * 2 * Math.PI; return [R * Math.cos(t), ry * Math.sin(t), tz * Math.sin(t)]; });
  const lines = [[[-30, 0, 0], [30, 0, 0]], [[0, -14.5, 0], [0, 14.5, 0]], [[-20.4, -11.75, 0], [20.4, 11.75, 0]], [[-20.4, 11.75, 0], [20.4, -11.75, 0]]];
  const pr = (p, a) => (cx + p[0] * Math.cos(a) + p[2] * Math.sin(a)).toFixed(2) + ' ' + (cy + p[1]).toFixed(2);
  const draw = a => { ring.setAttribute('d', 'M' + ringPts.map(p => pr(p, a)).join('L') + 'Z'); arms.setAttribute('d', lines.map(l => 'M' + pr(l[0], a) + 'L' + pr(l[1], a)).join('')); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(0); el.classList.add('named'); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 800); return; }
  // one slow turn, easing out so it stops facing you, centred
  const TURN = 3000, FADE = 3300, END = 3700, ease = t => 1 - Math.pow(1 - t, 2);
  const t0 = performance.now(), loop = t => { const now = t - t0; draw(ease(Math.min(1, now / TURN)) * 2 * Math.PI); if (now > TURN * .7) el.classList.add('named'); if (now > FADE) el.classList.add('out'); if (now < END) requestAnimationFrame(loop); else el.remove(); };
  draw(0); requestAnimationFrame(loop); }
// the work in front of you is marked on the map
function viHere() { if (VS.route) return; const g = VS.home && document.querySelector(`.va-pz [data-node="${CSS.escape(VS.home)}"]`), h = g && g.querySelector('.hub'); if (!h) return;
  const r = +h.getAttribute('r') || 14, NS = 'http://www.w3.org/2000/svg';
  [1, 2].forEach(k => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'vi-here' + (k === 2 ? ' p' : '')); c.setAttribute('cx', h.getAttribute('cx')); c.setAttribute('cy', h.getAttribute('cy')); c.setAttribute('r', (r * 1.35).toFixed(1)); g.insertBefore(c, g.firstChild); }); }

/* while the filters are open only their sheet changes: the map behind is redrawn once, on Done, so nothing flickers */
function vbFRender() { const fp = document.querySelector('.va-fp'); if (!VS.filt || !fp) return render(); const c = fp.querySelector('.va-fcard'), y = c ? c.scrollTop : 0, t = document.createElement('div'); t.innerHTML = viFilters(); const n = t.firstElementChild; n.classList.add('still'); fp.replaceWith(n); const c2 = n.querySelector('.va-fcard'); if (c2) c2.scrollTop = y; vbCapFix(); }
/* the filters: how much to see, what the lines show, and which signs */
function viFilters() { const V = ASTVOCAB, F = dvFam(), w = VS.sel && viInRoom(VS.sel), all = ['tema', 'materia', 'gesto', 'contesto'], L = dvLinks();
  const ln = (type, c4) => `<svg viewBox="0 0 40 14" width="40" height="14" aria-hidden="true"><style>${V.CSS}</style>${V.thread([1, 7], [39, 7], { type, c4 }, { bend: 0, ra: .01, rb: .01, w: 1.5, contrast: F.con })}</svg>`;
  const box = (on, attr, icon, lab, n) => `<button class="va-row${on ? ' on' : ''}" ${attr} aria-pressed="${on}"><span class="va-box"></span>${icon}<span>${lab.charAt(0).toUpperCase() + lab.slice(1)}</span>${n != null ? `<em>${n}</em>` : ''}</button>`;
  const spaces = [w ? ['work', X('Only its connections', 'Solo le sue connessioni')] : null, ['room', X('The whole room', 'Tutta la sala')], ['all', X('The whole exhibition', 'Tutta la mostra')]].filter(Boolean);
  return `<div class="va-fp"><button class="va-fbg" data-vfilt aria-label="${X('Close', 'Chiudi')}"></button><div class="va-fcard" role="dialog" aria-label="${X('Filters', 'Filtri')}">
    <div class="va-fh"><span>${X('Filters', 'Filtri')}</span><button data-vfilt>${X('Done', 'Fatto')}</button></div>
    <p class="va-fl">${X('What connects them', 'Che cosa le unisce')}</p>${all.map(c => box(VS.cats.includes(c), `data-vcat="${c}"`, ln('line', c), X(...CATW[c]), L.filter(l => l.c4 === c).length)).join('')}
    <p class="va-fl">${X('Relation', 'Rapporto')}</p>${['affinity', 'contrast'].map(y => box(VS.types.includes(y), `data-vtype="${y}"`, ln(y, 'tema'), X(...{ affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], proximity: ['Proximity', 'Vicinanza'] }[y]))).join('')}
    <p class="va-fl">${X('Rooms · Arsenale, Corderie', 'Sale · Arsenale, Corderie')}</p>${[1, 2, 3, 4, 5, 6, 7].map(k => k === 2 ? box((VS.space || 'room') === 'room', 'data-vspace="room"', '', X('Room 2', 'Sala 2')) : `<button class="va-row off" disabled><span class="va-box"></span><span>${X('Room', 'Sala')} ${k}</span></button>`).join('')}${box(VS.space === 'all', 'data-vspace="all"', '', X('The whole exhibition', 'Tutta la mostra'))}
</div></div>`; }

/* where you are: a small card on the map (the work, its artist), opened to a full page with its connections */
function viCard() { const live = viLive(), sel = VS.sel, w = live.find(x => x.artist === sel), d = det() || {};
  const chip = !sel ? (VS.space === 'all' ? X('The exhibition', 'La mostra') : X('The room', 'La sala')) : w ? (sel === VS.home ? X('You are here', 'Sei qui') + ' · ' : '') + X('Room 2', 'Sala 2') + ' · ' + X('Work', 'Opera') + ' ' + w.pos : (dvRoomOf(sel) || X('Another room', 'Un’altra sala'));
  const name = !sel ? (VS.space === 'all' ? (d.title || 'In Minor Keys') : X('Room 2', 'Sala 2')) : sel, sub = !sel ? X(live.length + ' works', live.length + ' opere') : w ? Lw(w, 'work') : '';
  const back = VS.home && sel !== VS.home ? `<button class="va-here" data-vsel="${esc(VS.home)}">${X('Where you are', 'Dove sei')}</button>` : '';
  const r = VS.route && w && viNext(sel), nx = r && r.next ? live.find(x => x.artist === r.next) : null;
  const nextB = nx ? `<button class="va-here va-nx" data-vsel="${esc(nx.artist)}">${X('Next stop', 'Prossima tappa')} · ${esc(nx.artist)} →</button>` : '';
  return `<div class="va-pills">${back}${nextB}</div><button class="va-card" data-vsheet="1" aria-label="${X('Open the details', 'Apri i dettagli')}"><span class="vi-chip">${esc(chip)}</span><b>${esc(name)}</b>${sub ? `<i>${esc(sub)}</i>` : ''}<span class="va-up" aria-hidden="true">↑</span></button>`; }
/* the sheet: the chosen work and who it speaks with, or the list of works */
function viFull() { const V = ASTVOCAB, F = dvFam(), live = viLive(), sel = VS.sel, inRoom = new Set(live.map(w => w.artist)), T = window.AST_TREE || { works: [] };
  const ln = type => `<svg viewBox="0 0 40 14" width="40" height="14" aria-hidden="true"><style>${V.CSS}</style>${V.thread([1, 7], [39, 7], { type }, { bend: 0, ra: .01, rb: .01, w: 1.5, contrast: F.con })}</svg>`;
  const kind = (type, c4) => { const c = CATW[c4] || CATW.tema; if (type === 'proximity') return X('Close in the room', 'Vicine nello spazio'); return type === 'contrast' ? X('Contrast of ' + c[0], 'Contrasto di ' + c[1]) : X(c[0].charAt(0).toUpperCase() + c[0].slice(1) + ' in common', c[1].charAt(0).toUpperCase() + c[1].slice(1) + ' in comune'); };
  const ok = c4 => VS.cats.includes(c4 || 'tema');
  const row = (other, type, c4, txt, sub) => `<li class="${VS.hl === other ? 'on' : ''}"><button class="va-c" data-vhl="${esc(other)}">${ln(type)}<span><b>${esc(sub)}</b><em>${kind(type, c4)}</em>${txt ? `<i>${esc(txt)}</i>` : ''}</span></button><button class="va-go" data-vsel="${esc(other)}" aria-label="${X('Open', 'Apri')} ${esc(other)}">→</button></li>`;
  const grab = `<button class="va-close" data-vsheet="0">${X('Map', 'Mappa')}</button>`;
  const back = VS.home && sel !== VS.home ? `<button class="va-back" data-vsel="${esc(VS.home)}">${X('Where you are', 'Dove sei')}</button>` : '';
  if (!sel) { const d = det() || {};
    return `${grab}<div class="va-sc"><span class="vi-chip">${VS.space === 'all' ? X('The exhibition', 'La mostra') : X('The room', 'La sala')}</span><h1>${VS.space === 'all' ? esc(d.title || 'In Minor Keys') : X('Room 2', 'Sala 2')}</h1>
      <p class="vi-wk">${VS.space === 'all' ? X('Asterism is active in Room 2, Arsenale', 'Asterism è attivo nella Sala 2, Arsenale') : 'Arsenale, Corderie'}</p>
      <p class="vi-lab">${X('Tap a star or choose a work', 'Tocca una stella o scegli un’opera')} · ${live.length}</p>
      <ul class="vi-list">${live.map(x => `<li><button data-vsel="${esc(x.artist)}"><span class="vi-n">${x.pos}</span><span><b>${esc(x.artist)}</b><i>${esc(Lw(x, 'work'))}</i></span><span class="vi-go">→</span></button></li>`).join('')}</ul></div>`; }
  const w = live.find(x => x.artist === sel);
  if (!w) { // a work of another room: what it is, and what it says to the works of Room 2
    const tw = T.works.find(x => x.a === sel), O = xLinks().filter(([a, b]) => (a === sel && inRoom.has(b)) || (b === sel && inRoom.has(a))).map(([a, b, cat, type, rel, r]) => ({ o: a === sel ? b : a, c4: CAT4[cat] || 'tema', type: type === 'contrast' ? 'contrast' : 'affinity', r })).filter(o => ok(o.c4));
    return `${grab}<div class="va-sc">${back}<span class="vi-chip">${esc(dvRoomOf(sel) || X('Another room', 'Un’altra sala'))}</span><h1>${esc(sel)}</h1>${tw && tw.d ? `<p class="vi-wk">${esc(tw.d)}</p>` : ''}
      <p class="vi-lab">${X('It speaks with Room 2', 'Dialoga con la Sala 2')} · ${O.length}</p><ul class="vi-list va-cl">${O.map(o => { const x = live.find(y => y.artist === o.o); return row(o.o, o.type, o.c4, o.r, `${x ? x.pos + ' · ' : ''}${o.o}`); }).join('')}</ul>
      <p class="vi-note">${X('Asterism is not active in this room yet.', 'Asterism non è ancora attivo in questa sala.')}</p></div>`; }
  const KIND = { site: X('Artist’s website', 'Sito dell’artista'), gallery: X('Gallery page', 'Pagina della galleria'), biennale: X('Biennale page', 'Pagina della Biennale'), archive: X('Archive', 'Archivio') };
  // the work: its photo, then the works connected to it, gathered in the routes Asterism suggests from here
  const M = dvLinks().filter(l => l.a === sel || l.b === sel), O = dvOut(sel, inRoom);
  const G = {}, add = (key, lab, c4, n) => { const g = G[key] || (G[key] = { lab, c4, names: [] }); if (!g.names.includes(n)) g.names.push(n); };
  M.forEach(l => { const o = l.a === sel ? l.b : l.a; if (l.type === 'proximity') return; if (l.c4 === 'tema' && l.core) add('t:' + l.core, coreName(l.core), 'tema', o); else add('c:' + l.c4, X('Shared ' + (CATW[l.c4] || CATW.tema)[0], (CATW[l.c4] || CATW.tema)[1].charAt(0).toUpperCase() + (CATW[l.c4] || CATW.tema)[1].slice(1) + ' in comune'), l.c4, o); });
  O.forEach(o => add('c:' + o.c4, X('Shared ' + (CATW[o.c4] || CATW.tema)[0], (CATW[o.c4] || CATW.tema)[1].charAt(0).toUpperCase() + (CATW[o.c4] || CATW.tema)[1].slice(1) + ' in comune'), o.c4, o.other));
  const sign = c4 => window.ASTMAP && ASTMAP.part ? `<svg class="vp-s mapsvg" viewBox="0 -8 60 16" width="44" height="12" aria-hidden="true">${ASTMAP.part([2, 0], [58, 0], { c4 }, .5)}</svg>` : '';
  // layout after the references: photo, title rows between thin rules, then each route as a lettered section with photos to scroll
  const card = (n, k) => { const x = live.find(y => y.artist === n); return `<button class="vr-c" data-vsel="${esc(n)}"><span class="vr-f">${x && x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}</span><b>${esc(n)}</b><em>${X('Stop', 'Tappa')} ${k}</em></button>`; };
  const order = names => { const inr = names.filter(n => inRoom.has(n)); return window.ASTMAP && ASTMAP.order ? ASTMAP.order(viApi(), [sel, ...inr], sel).slice(1) : inr; };
  const L = 'ABCDEFGH';
  const cur = viNext(sel), curR = !VS.rlist && cur, R = viRoute(), ci = R.indexOf(sel), curList = ci >= 0 ? R.slice(ci + 1) : [];
  const secs = [{ k: '', lab: X('The curators’ route', 'Il percorso della curatela'), list: curList, base: ci + 2 }];
  Object.entries(G).sort((a, b) => b[1].names.length - a[1].names.length).forEach(([k, g]) => { const ns = order(g.names); if (ns.length) secs.push({ k, lab: g.lab, list: ns, base: 1 }); });
  VI_GROUPS = Object.fromEntries(Object.entries(G).map(([k, g]) => [k, { lab: g.lab, list: [sel, ...order(g.names)] }]));
  const sections = secs.slice(0, 4).map((q, i) => `<section class="vr-s"><p class="vr-l">(${L[i]})</p><h2 class="vr-h">${esc(q.lab)}</h2><button class="vr-go" data-vroutepick="${esc(q.k)}">${X('Follow this route', 'Segui questo percorso')}</button>
      <div class="vr-row">${q.list.map((n, j) => card(n, q.base + j)).join('')}</div></section>`).join('');
  return `${grab}<div class="va-sc vr">${back}${w.img ? `<img class="vr-img" src="${esc(w.img)}" alt="${esc(Lw(w, 'work'))}">` : ''}
    <div class="vr-t"><p>${esc(w.artist)}</p><p>${esc(Lw(w, 'work'))}</p><p class="vr-m"><span>${X('Room 2', 'Sala 2')}</span><span>${X('Work', 'Opera')} ${w.pos}</span><span>${M.length + O.length} ${X('links', 'legami')}</span></p></div>
    <p class="vr-q">${X('Next stop', 'Prossima tappa')}</p>
    ${sections}
    ${w.link && w.link.url ? `<a class="vr-link" href="${esc(w.link.url)}" target="_blank" rel="noopener">${KIND[w.link.kind] || X('Website', 'Sito')}</a>` : ''}</div>`; }
let VI_GROUPS = {};

// bottom bar icons, drawn with the map's own signs
const VI_ICO = (() => { const st = (x, y, r) => [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; return `M${x} ${y}L${(x + Math.cos(a) * r).toFixed(2)} ${(y + Math.sin(a) * r).toFixed(2)}`; }).join('');
  const sv = b => `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">${b}</svg>`;
  return {
    // the whole exhibition: three works joined, like the constellation
    all: sv(`<path d="M5 20L14 7L23 18Z" stroke-width="1"/><path d="${st(5, 20, 4.2)}${st(14, 7, 4.2)}${st(23, 18, 4.2)}" stroke-width="1.5"/>`),
    // the route: the dashed line of the plan, from one numbered stop to the next
    route: sv(`<path d="M8 21C11 13 17 15 20 7" stroke-dasharray="2.2 2.6"/><circle cx="6.5" cy="22" r="3"/><circle cx="21.5" cy="6" r="3"/>`) }; })();
// bottom bar: the whole exhibition, home (the work you scanned, in its room), the suggested route
function viNav() { const all = VS.space === 'all' && !VS.route, home = !VS.route && !all, rt = !!VS.route;
  return `<nav class="va-nav" aria-label="${X('Sections', 'Sezioni')}">
    <button class="va-ico${all ? ' on' : ''}" data-vnav="all" aria-pressed="${all}" aria-label="${X('The whole exhibition', 'Tutta la mostra')}">${VI_ICO.all}</button>
    <button class="va-home${home ? ' on' : ''}" data-vnav="home" aria-pressed="${home}" aria-label="${X('Where you are', 'Dove sei')}">${VI_MARK}</button>
    <button class="va-ico${rt ? ' on' : ''}" data-vnav="route" aria-pressed="${rt}" aria-label="${X('Suggested route', 'Percorso consigliato')}">${VI_ICO.route}</button></nav>`; }
function VISIT_GRIGLIA() {
  if (!VS.space) viEnter();
  const d = det() || {}, live = viLive();
  const views = [['constellation', X('Constellation', 'Costellazione')], ['plan', X('Plan', 'Pianta')]]; // on the phone the 3D is not a view of its own: it is the constellation in depth
  const sheet = VS.sheet === 1 ? gaWork() : VS.sheet === 2 ? gaRoutes() : VS.sheet === 3 ? gaRoute() : '';
  return `<div class="va ga" style="${dvVars()}">
    <header class="ga-top"><span>Asterism</span><span class="ga-tr"><button class="vi-help" data-vintro="1" aria-label="${X('How to read the map', 'Come leggere la mappa')}">?</button><button class="vi-lang" data-vlang>${ITL ? 'EN' : 'IT'}</button></span></header>
    <div class="ga-r ga-line"><span>${esc(d.title || 'In Minor Keys')}</span><span>${VS.space === 'all' ? X('Exhibition', 'Mostra') : X('Room 2', 'Sala 2')}</span></div>
    <div class="ga-tabs ga-line" role="group" aria-label="${X('View', 'Vista')}">${views.map(([v, l]) => `<button class="${viView() === v ? 'on' : ''}" data-vview="${v}" aria-pressed="${viView() === v}">${l}</button>`).join('')}<button data-vfilt>${X('Filters', 'Filtri')}</button></div>
    <div class="va-stage${viView() === '3d' ? ' turn' : ''}${VS.space === 'work' ? ' only' : ''}"><div class="va-pz">${viMapSvg()}</div></div>
    <div class="ga-foot">${gaFoot()}</div>
    ${gaBar([[X('Routes', 'Percorsi'), 'data-vsheet="2"'], [X('Map', 'Mappa'), 'data-vnav="home"'], [X('Work', 'Opera') + ' ↑', 'data-vsheet="1"']])}
    ${sheet ? `<section class="va-full ga-sheet" role="dialog">${sheet}</section>` : ''}
    ${VS.filt ? viFilters() : ''}</div>${viIntro()}`;
}
// layout "Griglia": rows between thin rules, a bar of three boxes at the bottom
const gaBar = cells => `<nav class="ga-bar">${cells.map(([t, a]) => a ? `<button ${a}>${t}</button>` : '<span></span>').join('')}</nav>`;
function gaFoot() { const live = viLive(), sel = VS.sel, w = live.find(x => x.artist === sel);
  if (!sel) return `<div class="ga-r ga-line"><span>${X('Room 2', 'Sala 2')}</span><span>${live.length} ${X('works', 'opere')}</span></div><div class="ga-big ga-line">${X('Tap an asterisk', 'Tocca un asterisco')}</div>`;
  const R = VS.route ? viRoute() : [], i = R.indexOf(sel);
  const left = i >= 0 ? `${X('Route', 'Percorso')} · ${esc(VS.rname || X('curators', 'curatela'))}` : sel === VS.home ? X('You are here', 'Sei qui') : w ? X('Room 2', 'Sala 2') : esc(dvRoomOf(sel) || '');
  const right = i >= 0 ? `${X('Stop', 'Tappa')} ${i + 1}/${R.length}` : w ? `${X('Work', 'Opera')} ${w.pos}` : '';
  return `<div class="ga-r ga-line"><span>${left}</span><span>${right}</span></div><button class="ga-big ga-line" data-vsheet="1">${esc(sel)}</button>`; }
// the routes from a work: the curators' one, then one for each thread (theme, material, gesture, context) with works in this room
function viGroups(sel) { const live = viLive(), inRoom = new Set(live.map(w => w.artist)), G = {}, add = (key, lab, n) => { if (!inRoom.has(n)) return; const g = G[key] || (G[key] = { lab, names: [] }); if (!g.names.includes(n)) g.names.push(n); };
  const cw = c4 => (CATW[c4] || CATW.tema), lab = c4 => X('Shared ' + cw(c4)[0], cw(c4)[1].charAt(0).toUpperCase() + cw(c4)[1].slice(1) + ' in comune');
  dvLinks().filter(l => l.a === sel || l.b === sel).forEach(l => { if (l.type === 'proximity') return; const o = l.a === sel ? l.b : l.a; if (l.c4 === 'tema' && l.core) add('t:' + l.core, coreName(l.core), o); else add('c:' + l.c4, lab(l.c4), o); });
  const order = ns => window.ASTMAP && ASTMAP.order ? ASTMAP.order(viApi(), [sel, ...ns], sel) : [sel, ...ns];
  const R = (window.ASTMAP && ASTMAP.route ? ASTMAP.route(viApi()) : live.map(w => w.artist)), ci = R.indexOf(sel);
  const out = [{ k: '', lab: X('The curators’ route', 'Il percorso della curatela'), list: ci >= 0 ? [...R.slice(ci), ...R.slice(0, ci)] : R, cur: ci >= 0 ? { i: 1, n: R.length } : null }];
  Object.entries(G).sort((a, b) => b[1].names.length - a[1].names.length).forEach(([k, g]) => out.push({ k, lab: g.lab, list: order(g.names) }));
  VI_GROUPS = Object.fromEntries(out.map(g => [g.k, { lab: g.lab, list: g.list }])); return out; }
const gaRow = g => `<button class="ga-li ga-line" data-vrk="${esc(g.k)}"><span>${esc(g.lab)}</span><em>${g.cur ? `${X('stop', 'tappa')} ${g.cur.i}/${g.cur.n}` : `${g.list.length - 1} ${g.list.length === 2 ? X('work', 'opera') : X('works', 'opere')}`} →</em></button>`;
function gaWork() { const live = viLive(), sel = VS.sel || VS.home, w = live.find(x => x.artist === sel);
  if (!w) { VS.sheet = 0; return ''; }
  const gs = viGroups(sel), core = (dvLinks().find(l => (l.a === sel || l.b === sel) && l.core) || {}).core, nL = dvLinks().filter(l => l.a === sel || l.b === sel).length + dvOut(sel, new Set(live.map(x => x.artist))).length;
  const R = viRoute(), i = R.indexOf(sel), pv = i > 0 ? R[i - 1] : null, nx = i >= 0 && i < R.length - 1 ? R[i + 1] : null;
  return `<div class="ga-r ga-head"><span>${sel === VS.home ? X('You are here', 'Sei qui') + ' · ' : ''}${X('Work', 'Opera')} ${w.pos}</span><span>${X('Room 2', 'Sala 2')}</span></div>
    ${w.img ? `<div class="ga-ph"><img src="${esc(w.img)}" alt="${esc(Lw(w, 'work'))}"></div>` : ''}
    <div class="ga-big ga-line">${esc(w.artist)}</div>
    <div class="ga-r ga-line ga-sub">${esc(Lw(w, 'work'))}</div>
    <div class="ga-g3 ga-line"><span>${X('Theme', 'Tema')}</span><span>${core ? esc(coreName(core)) : '—'}</span><span>${nL} ${X('links', 'legami')}</span></div>
    <div class="ga-r ga-line ga-gap"><span>${X('Routes from here', 'Percorsi da qui')}</span></div>
    ${gs.filter(g => g.list.length > 1).map(gaRow).join('')}
    <div class="ga-end ga-line"></div>
    ${w.link && w.link.url ? `<a class="ga-link" href="${esc(w.link.url)}" target="_blank" rel="noopener">${({ site: X('Artist’s website', 'Sito dell’artista'), gallery: X('Gallery page', 'Pagina della galleria'), biennale: X('Biennale page', 'Pagina della Biennale'), archive: X('Archive', 'Archivio') })[w.link.kind] || X('Website', 'Sito')}</a>` : ''}
    ${gaBar([[`← ${X('Previous', 'Precedente')}`, pv ? `data-vopen="${esc(pv)}"` : ''], [X('Map', 'Mappa'), 'data-vsheet="0"'], [`${X('Next', 'Successiva')}`, nx ? `data-vopen="${esc(nx)}"` : '']])}`; }
function gaRoutes() { const sel = VS.sel && viInRoom(VS.sel) ? VS.sel : VS.home, gs = viGroups(sel);
  return `<div class="ga-r ga-head"><span>${X('Routes', 'Percorsi')}</span><span>${X('From', 'Da')} ${esc(sel || '')}</span></div>
    <div class="ga-big ga-line ga-xl">${X('Next stop', 'Prossima tappa')}</div>
    ${gs.filter(g => g.list.length > 1).map(gaRow).join('')}<div class="ga-end ga-line"></div>
    ${gaBar([[`← ${X('Back', 'Indietro')}`, 'data-vsheet="0"'], [X('Map', 'Mappa'), 'data-vnav="home"'], ['', '']])}`; }
function gaRoute() { const g = VI_GROUPS[VS.rk || ''] || { lab: '', list: [] }, live = viLive(), from = g.list[0], stops = g.list.slice(1);
  const tile = (n, k) => { const x = live.find(y => y.artist === n); return `<button class="ga-t" data-vopen="${esc(n)}"><span class="ga-f">${x && x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}</span><b>${k} ${esc(n)}</b></button>`; };
  return `<div class="ga-r ga-head"><span>${X('Route', 'Percorso')}</span><span>${X('Room 2', 'Sala 2')}</span></div>
    <div class="ga-big ga-line ga-xl">${esc(g.lab)}</div>
    <div class="ga-r ga-line"><span>${stops.length} ${stops.length === 1 ? X('work', 'opera') : X('works', 'opere')}</span><span>${X('from', 'da')} ${esc(from || '')}</span></div>
    <div class="ga-grid">${stops.map((n, i) => tile(n, i + 1)).join('')}</div>
    ${gaBar([[`← ${X('Back', 'Indietro')}`, `data-vsheet="${VS.sheetFrom || 1}"`], [X('On the plan', 'Sulla pianta'), `data-vroutepick="${esc(VS.rk || '')}"`], [`${X('Start', 'Inizia')}`, `data-vroutestart="${esc(VS.rk || '')}"`]])}`; }
/* ---------- the visitor's app, v3 (designed in Figma with the curator): scan · map · route · diary ---------- */
/* One scan brings you in; then you move inside the app. The logo at the top opens "about" and the instructions.
   A route is walked stop by stop; the diary keeps only what you chose in the app (route stops and works you scanned and added). */
const VBD_KEY = 'asterism-vi-diary';
const vbDLoad = () => { try { return JSON.parse(localStorage.getItem(VBD_KEY) || '[]'); } catch (x) { return []; } };
const vbDiaryAdd = (n, how) => { const d = vbDLoad(); if (!n || d.some(x => x.n === n)) return; d.push({ n, how }); try { localStorage.setItem(VBD_KEY, JSON.stringify(d)); } catch (x) {} };
const VB_ICO = (() => { const sv = (b, w = 24) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" aria-hidden="true">${b}</svg>`;
  const st = (x, y, r) => [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; return `M${x} ${y}L${(x + Math.cos(a) * r).toFixed(2)} ${(y + Math.sin(a) * r).toFixed(2)}`; }).join('');
  return { scan: sv('<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><path d="M12 8.5v7M9 10.25l6 3.5M9 13.75l6-3.5"/>'),
    map: sv(`<path d="M4.5 18L12 5.5L19.5 15.5Z" stroke-width="1"/><path d="${st(4.5, 18, 3.4)}${st(12, 5.5, 3.4)}${st(19.5, 15.5, 3.4)}"/>`),
    route: sv('<path d="M4 19C9 19 8 10 13 11S17 6 20 5" stroke-dasharray="2 2.6"/><circle cx="4" cy="19" r="1.8"/><path d="M20 2.5V7.5M17.8 3.8L22.2 6.2M17.8 6.2L22.2 3.8"/>'),
    diary: sv('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 8.5V15.5M9 10.25L15 13.75M9 13.75L15 10.25"/>'),
    // to save is to add the work to your own asterism: a thin asterisk, which turns white in a black disc once saved
    // the same asterisk as the desktop's section badges: orange outline before, filled orange once saved
    saved: `<svg class="vb-sva" viewBox="0 0 20 20" width="24" height="24" aria-hidden="true"><path d="M9 1 11 1 11 8.27 17.29 4.63 18.29 6.37 12 10 18.29 13.63 17.29 15.37 11 11.73 11 19 9 19 9 11.73 2.71 15.37 1.71 13.63 8 10 1.71 6.37 2.71 4.63 9 8.27z"/></svg>`,
    savedOn: `<svg class="vb-sva on" viewBox="0 0 20 20" width="24" height="24" aria-hidden="true"><path d="M9 1 11 1 11 8.27 17.29 4.63 18.29 6.37 12 10 18.29 13.63 17.29 15.37 11 11.73 11 19 9 19 9 11.73 2.71 15.37 1.71 13.63 8 10 1.71 6.37 2.71 4.63 9 8.27z"/></svg>`,
    expo: sv('<path d="M3.5 5.5c3-1 5.8-.8 8.5 1 2.7-1.8 5.5-2 8.5-1v13c-3-1-5.8-.8-8.5 1-2.7-1.8-5.5-2-8.5-1z"/><path d="M12 6.5v13"/>'),
    set: sv('<circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c.9-3.9 3.9-6 7.5-6s6.6 2.1 7.5 6"/>') }; })();
const vbTabs = () => [['expo', X('The exhibition', 'La mostra')], ['route', X('Route', 'Percorso')], ['map', X('Map', 'Mappa')], ['diary', X('Your visit', 'La tua visita')], ['set', X('Profile', 'Profilo')]];
// the bar of an app: no header above; in the middle the logo, which is the map
const vbBar = () => `<nav class="vb-bar v2" aria-label="${X('Sections', 'Sezioni')}">${vbTabs().map(([k, l]) => { const on = VS.tab === k || (k === 'map' && (VS.tab === 'work' || VS.tab === 'out'));
  return k === 'map' ? `<button data-vtab="map" class="vb-home${on ? ' on' : ''}" aria-pressed="${on}" aria-label="${l}"><span class="ic">${VI_MARK}</span></button>` : `<button data-vtab="${k}" class="${on ? 'on' : ''}" aria-pressed="${on}" aria-label="${l}" title="${l}"><span class="ic">${VB_ICO[k]}</span></button>`; }).join('')}</nav>`;
// no header: only the QR in the top left corner (on the scan page, a cross to go back)
const vbHead = (t, dark) => VS.tab === 'scan' ? `<button class="vb-qr dark" data-vtab="map" aria-label="${X('Close', 'Chiudi')}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.4"/></svg></button>` : `<button class="vb-qr${dark ? ' dark' : ''}" data-vtab="scan" aria-label="${X('Scan the QR of a work', 'Scansiona il QR di un’opera')}">${VB_ICO.scan}</button>`;
const vbPlace = () => { const w = viLive()[0], r = w && w.rooms && w.rooms[0]; return r ? `${r[0]} · ${X('Room', 'Sala')} ${r[1]}` : X('Room 2', 'Sala 2'); };
const vbW = n => viLive().find(w => w.artist === n);
const vbLink = (a, b) => dvLinks().find(l => (l.a === a && l.b === b) || (l.a === b && l.b === a));
const VB_REL = { affinity: ['affinity', 'affinità'], contrast: ['contrast', 'contrasto'], proximity: ['proximity', 'vicinanza'] };
/* what ties a stop to the next one, in words: the theme written on the line, else its curatorial core */
const vbTie = (a, b) => { const l = vbLink(a, b); if (!l) { const A = (vbW(a) || {}).cores || [], B = (vbW(b) || {}).cores || [], c = A.find(x => B.includes(x)); return c ? coreName(c) : ''; } const c = linkCore(l); return (ITL && l.t_it) || l.t || (c ? coreName(c) : ''); };
const vbWhy = l => { if (!l) return ''; const c = linkCore(l); return `${vbCap(X(...CATW[l.c4] || CATW.tema))} · ${X(...VB_REL[l.type] || VB_REL.affinity)}${c ? ` · ${X('core', 'nucleo')} ${coreName(c)}` : ''}`; };
const vbCap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
// the stage: the curator's own map, moved and zoomed with the fingers
const vbStage = cls => `<div class="va-stage vb-stage ${cls || ''}${VS.space === 'work' ? ' only' : ''}"><div class="va-pz">${viMapSvg()}</div></div>`;

// the routes from a work: the curators' one, then the threads with more than one work (a route of one work is not a route)
// the keywords of the room's works, most shared first: suggestions for the visitor's own route
function vbKeys() { const km = kwMap(), n = {}; viLive().forEach(w => { [...wKw(w, km), ...(w.cores || []).map(coreName)].forEach(k => { n[k] = (n[k] || 0) + 1; }); }); return Object.keys(n).filter(k => n[k] > 1).sort((a, b) => n[b] - n[a]); }
// the visitor's own route: the works of the room whose keywords, cores or texts speak of the word, walked from where she is
function vbQuery(from, q) { const t = q.trim().toLowerCase(); if (!t) return null; const km = kwMap();
  const hit = w => [...wKw(w, km), ...(w.cores || []).map(coreName), Lw(w, 'work'), Lw(w, 'medium'), w.why || ''].join(' ').toLowerCase().includes(t);
  const m = viLive().filter(w => w.artist !== from && hit(w)).map(w => w.artist);
  const list = m.length && window.ASTMAP && ASTMAP.order ? ASTMAP.order(viApi(), [from, ...m], from) : [from, ...m];
  return { k: 'q:' + t, lab: vbCap(q.trim()), list, kind: X('Your search', 'La tua ricerca'), desc: m.length ? `${m.length} ${m.length === 1 ? X('work in this room speaks of it', 'opera di questa sala ne parla') : X('works in this room speak of it, walked from where you are', 'opere di questa sala ne parlano, in ordine da dove sei')}.` : X('No work in this room speaks of it. Try another word.', 'Nessuna opera di questa sala ne parla. Prova un’altra parola.') }; }
// a route needs a name that says what it is about: for a category, the keyword its works share most (with the work you start from)
function vbRName(sel, list) { const mine = wKw(vbW(sel) || {}).map(k => k.toLowerCase()), cnt = {};
  list.filter(n => n !== sel).forEach(n => wKw(vbW(n) || {}).forEach(k => { const kk = k.toLowerCase(); if (mine.includes(kk)) cnt[kk] = (cnt[kk] || 0) + 1; }));
  const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; return best ? vbCap(best[0]) : ''; }
function vbGroups(sel) { const gs = viGroups(sel), used = new Set(gs.filter(g => g.k.startsWith('t:')).map(g => g.lab.toLowerCase())); const mine = VS.q ? vbQuery(sel, VS.q) : null; return gs.filter(g => g.list.length > 1).map(g => {
  if (g.k.startsWith('c:')) { // the name is what the works share: the subject the connection names, or the keyword they have in common
    const c4 = g.k.slice(2), subj = {}; dvLinks().filter(l => (l.a === sel || l.b === sel) && l.c4 === c4 && g.list.includes(l.a === sel ? l.b : l.a)).forEach(l => { const t = ITL ? (l.content_it || l.content) : l.content; if (t) subj[t] = (subj[t] || 0) + 1; });
    const top = Object.entries(subj).sort((a, b) => b[1] - a[1])[0], kw = vbRName(sel, g.list);
    const nm = [top && top[0], kw].find(x => x && !used.has(x.toLowerCase())); if (nm) { used.add(nm.toLowerCase()); g = Object.assign({}, g, { lab: vbCap(nm) }); } }
  const kind = g.k === '' ? X('Curators', 'Curatela') : g.k.startsWith('t:') ? X('Theme', 'Tema') : vbCap(X(...CATW[g.k.slice(2)] || CATW.tema));
  const desc = g.k === '' ? X('The order designed by those who curated the exhibition.', 'L’ordine pensato da chi ha curato la mostra.') : g.k.startsWith('t:') ? X('Works that share this theme, one after the other.', 'Opere che condividono questo tema, una dopo l’altra.')
    : ({ tema: X('Works that touch the same subject.', 'Opere che toccano lo stesso argomento.'), materia: X('Works made of related materials.', 'Opere fatte di materiali affini.'), gesto: X('Works born from a similar gesture.', 'Opere che nascono da un gesto simile.'), contesto: X('Works born in a close context.', 'Opere nate in un contesto vicino.') })[g.k.slice(2)] || '';
  return Object.assign({}, g, { k: g.k === '' ? 'cur' : g.k, kind, desc }); }).concat(mine && mine.list.length > 1 ? [mine] : []); }

function vbWork() { const live = viLive(), sel = VS.sel || VS.home, w = vbW(sel); if (!w) return vbMap();
  const hid = w.hide || {}, L = dvLinks().filter(l => l.a === sel || l.b === sel), nOut = dvOut(sel, new Set(live.map(x => x.artist))).length;
  const kw = wKw(w).slice(0, 6);
  const cat = Lw(w, 'catalogue'), desc = Lw(w, 'desc'), body = !hid.catalogue && cat ? cat : !hid.desc ? desc : '';
  const paras = t => t.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join(''), first = body.split(/\n\n+/)[0];
  const cnt = c => L.filter(l => l.c4 === c).length;
  const ln = c => `<svg viewBox="0 0 40 14" width="40" height="14" aria-hidden="true"><style>${ASTVOCAB.CSS}</style>${ASTVOCAB.thread([1, 7], [39, 7], { type: 'line', c4: c }, { bend: 0, ra: .01, rb: .01, w: 1.4, contrast: dvFam().con })}</svg>`;
  const link = w.link && w.link.url ? `<a href="${esc(w.link.url)}" target="_blank" rel="noopener">${({ site: X('Artist’s website', 'Sito dell’artista'), gallery: X('Gallery page', 'Pagina della galleria'), biennale: X('Biennale page', 'Pagina della Biennale'), archive: X('Archive', 'Archivio') })[w.link.kind] || X('Website', 'Sito')}</a>` : '';
  // the work opens as a window over the map (the map stays in view above it), closed with the ×
  return `${vbMap()}<div class="vb-wpanel${VBGROW ? ' grow' : ''}" role="dialog" aria-label="${esc(w.artist)}"><div class="vb-wp-h">${(() => { const on = vbSv().includes(sel); return `<button class="vb-svp ico${on ? ' on' : ''}" data-vsvw="${esc(sel)}" aria-pressed="${on}" aria-label="${on ? X('Saved', 'Salvata') : X('Save', 'Salva')}">${on ? VB_ICO.savedOn : VB_ICO.saved}</button>`; })()}<button class="vb-wx" data-vworkx aria-label="${X('Close', 'Chiudi')}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="1.4"/></svg></button></div><div class="vb-main vb-page">
    ${w.img ? `<div class="vb-ph"><img src="${esc(w.img)}" alt="${esc(Lw(w, 'work'))}"></div>` : ''}
    <p class="vb-place">${esc(vbPlace())}${sel === VS.home ? ' · ' + X('you are here', 'sei qui') : ''}</p>
    <h1 class="vb-h1">${esc(w.artist)}</h1><p class="vb-sub">${esc(Lw(w, 'work'))}${w.year ? ' · ' + esc(w.year) : ''}</p>
    ${kw.length && !hid.kw ? `<div class="vb-kw">${kw.map(k => `<span>${esc(k)}</span>`).join('')}</div>` : ''}
    ${!hid.why && w.why ? `<section class="vb-why"><p class="vb-lab">${X('Why it is here', 'Perché è qui')}</p><div class="vb-quote">${paras(w.why)}</div><p class="vb-by">${X('The curators', 'La curatela')}</p></section>` : ''}
    ${!hid.thought && w.thought ? `<section class="vb-blk"><p class="vb-lab">${X('In the artist’s words', 'Con le parole dell’artista')}</p><p class="vb-th">“${esc(w.thought)}”</p></section>` : ''}
    ${body ? `<section class="vb-blk"><p class="vb-lab">${X('The work', 'L’opera')}</p><div class="vb-txt">${VS.more ? paras(body) : `<p>${esc(first)}</p>`}</div>
      ${body !== first ? `<button class="vb-more" data-vmore>${VS.more ? X('Read less', 'Leggi meno') : X('Read more', 'Leggi tutto')}</button>` : ''}${link ? `<div class="vb-ext">${link}</div>` : ''}</section>` : link ? `<div class="vb-blk vb-ext">${link}</div>` : ''}
    <section class="vb-blk"><p class="vb-lab">${X('Connections', 'Connessioni')}</p><div class="vb-tot"><b>${L.length + nOut}</b><span>${X('works speak with this one', 'opere dialogano con questa')}${nOut ? `<br>${nOut} ${X('in other rooms', 'in altre sale')}` : ''}</span></div>
      ${L.length ? `<div class="vb-cns">${L.slice().sort((a, b) => ((vbW(a.a === sel ? a.b : a.a) || {}).pos || 99) - ((vbW(b.a === sel ? b.b : b.a) || {}).pos || 99)).map(l => { const o = l.a === sel ? l.b : l.a, ow = vbW(o); if (!ow) return ''; // each connection: its thread (kind and sign), the other work, what joins them; tap to open that work
        return `<button class="vb-cn" data-vwork="${esc(o)}"><svg viewBox="0 0 40 14" width="40" height="14" aria-hidden="true"><style>${ASTVOCAB.CSS}</style>${ASTVOCAB.thread([1, 7], [39, 7], { type: l.type, c4: l.c4 }, { bend: 0, ra: .01, rb: .01, w: 1.4, contrast: dvFam().con })}</svg><span><b>${X('Work', 'Opera')} ${ow.pos} · ${esc(ow.artist)}</b>${l.t ? `<em>${esc(ITL && l.t_it ? l.t_it : l.t)}</em>` : ''}</span></button>`; }).join('')}</div>` : ''}</section>
    <section class="vb-note2"><p class="q">${X('What struck you?', 'Cosa ti ha colpito?')}</p><textarea data-vnote="${esc(sel)}" rows="2" placeholder="${X('A thought, a question, a memory…', 'Un pensiero, una domanda, un ricordo…')}">${esc(vbNotes()[sel] || '')}</textarea><p class="hint">${X('You find it again in Your visit · Commented', 'Lo ritrovi in La tua visita · Commentate')}</p></section>
    <div class="vb-cta">${VS.ract ? `<button class="vb-btn" data-vtab="route">${X('Back to the route', 'Torna al percorso')}</button>` : !VS.rover ? `<button class="vb-btn" data-vtab="route" data-vfrom="${esc(sel)}">${X('Start a route from here', 'Inizia un percorso da qui')}</button>` : (() => { const R = VS.rover || [], i = R.indexOf(sel), nx = R[i < 0 ? 0 : i + 1]; // the next work on the route opens here, and the map moves to it
      return nx ? `<button class="vb-btn" data-vnextw="${esc(nx)}">${X('Next stop', 'Prossima tappa')} · ${esc(vbW(nx) ? vbW(nx).artist : nx)}</button>` : `<button class="vb-btn ghost" data-vendr>${X('End of the route', 'Fine del percorso')}</button>`; })()}</div></div></div>`; }

function vbMap() { const views = [['plan', X('Plan', 'Pianta')], ['constellation', X('Constellation', 'Costellazione')]], sel = VS.sel, R = VS.rover;
  const rov = ''; /* no route bar on the map: the route is named in the sheet of its works; other routes are in the Route tab */
  const fOn = !!(VS.cats && VS.types && (VS.cats.length !== 4 || VS.types.length !== 3));
  const pv = VS.view === 'plan';
  const vsl = `<button class="vb-vsl${pv ? ' pl' : ''}" data-vview="${pv ? 'constellation' : 'plan'}" role="switch" aria-checked="${pv}" aria-label="${pv ? X('See the constellation', 'Vedi la costellazione') : X('See the plan', 'Vedi la pianta')}"><span class="k"></span><span class="i c">${VB_VIEWICO.constellation}</span><span class="i p">${VB_VIEWICO.plan}</span></button>`;
  return `${vbHead()}<div class="vb-mtop"><button class="vb-fb${fOn ? ' on' : ''}" data-vfilt aria-label="${X('Filters', 'Filtri')}" aria-pressed="${!!VS.filt}"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.4" fill="none"/><circle cx="7" cy="5" r="2" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/><circle cx="13" cy="10" r="2" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="15" r="2" fill="var(--paper)" stroke="currentColor" stroke-width="1.4"/></svg></button></div>
    ${rov}${vbStage('v2')}${vsl}
    ${sel && !VS.wsx ? vbSheetW() : `<p class="vb-hint">${X('Tap an asterisk to open its work', 'Tocca un asterisco per aprire la sua opera')}</p>`}
    ${vbBar()}${VS.filt ? viFilters() : ''}`; }

// the work over the map: a card for every stop of the route, swiped sideways; the map shows the one in view. A cross closes it and leaves the map
function vbSheetW() { const L0 = window.ASTMAP && ASTMAP.route ? ASTMAP.route(viApi()) : viLive().map(w => w.artist), h0 = L0.indexOf(VS.home);
  // the curators' route starts from the work in front of you, as on the map and in Route: that work is stop 1
  const R = VS.rover && VS.rover.includes(VS.sel) ? VS.rover : h0 > 0 ? [...L0.slice(h0), ...L0.slice(0, h0)] : L0, i = Math.max(0, R.indexOf(VS.sel)), sv = vbSv();
  return `<section class="vb-wsh" aria-label="${X('Works of the route', 'Opere del percorso')}"><div class="vb-wsh-h">${VS.rover ? `<span class="vb-wrl"><i class="vb-rdot"></i>${esc(VS.rovl || X('Route', 'Percorso'))}</span>` : `<span class="vb-wrl"><i class="vb-rdot"></i>${X('The curators’ route', 'Il percorso della curatela')}</span>`}<span class="vb-wsr"><span data-vwcount>${i + 1} / ${R.length}</span>${VS.rover ? `<button class="vb-wex" data-vrexit>${X('Exit', 'Esci')}</button>` : ''}</span></div>
    <div class="vb-wtrack" data-vwtrack>${R.map((n, k) => { const w = vbW(n); if (!w) return ''; const on = sv.includes(n);
      return `<article class="vb-wc" data-vwi="${k}" data-vwn="${esc(n)}" data-vwork="${esc(n)}" role="button" tabindex="0" aria-label="${esc(X('Open the work', 'Apri l’opera') + ' · ' + n)}">${w.img ? `<img src="${esc(w.img)}" alt="">` : '<span class="ph"></span>'}<div class="tx"><p class="no">${X('Work', 'Opera')} ${w.pos}${n === VS.home ? `<span class="here">${X('You are here', 'Sei qui')}</span>` : ''}</p><h3>${esc(n)}</h3><p class="wt">${esc(Lw(w, 'work') || '')}</p>${(w.cores || [])[0] ? `<p class="kw">${esc(coreName(w.cores[0]))}</p>` : ''}${VS.rover && k < R.length - 1 && vbTie(n, R[k + 1]) ? `<p class="tie">→ ${esc(R[k + 1])} · ${esc(vbTie(n, R[k + 1]))}</p>` : ''}
        <div class="ac">${!VS.rover ? `<button class="vb-btn sm" data-vtab="route" data-vfrom="${esc(n)}">${X('Start', 'Inizia')}</button>` : k < R.length - 1 ? `<button class="vb-btn sm" data-vcnext="${k + 1}">${X('Next stop', 'Prossima tappa')}</button>` : `<button class="vb-btn sm ghost" data-vwork="${esc(n)}">${X('Last stop', 'Ultima tappa')}</button>`}<button class="vb-sv${on ? ' on' : ''}" data-vsvw="${esc(n)}" aria-pressed="${on}" aria-label="${on ? X('Saved', 'Salvata') : X('Save', 'Salva')}">${on ? VB_ICO.savedOn : VB_ICO.saved}</button></div></div></article>`; }).join('')}</div><div class="vb-wdots" aria-hidden="true">${R.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></section>`; }
// the card in view becomes the work lit on the map
let VB_WT = 0;
document.addEventListener('scroll', e => { if (PAGE !== 'visit' || !(e.target.matches && e.target.matches('[data-vwtrack]'))) return; const tr = e.target; clearTimeout(VB_WT); { const k0 = Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); document.querySelectorAll('.vb-wdots i').forEach((d, j) => d.classList.toggle('on', j === k0)); }
  VB_WT = setTimeout(() => { const k = Math.round(tr.scrollLeft / tr.clientWidth), c = tr.children[k]; if (!c) return; const n = c.dataset.vwn; if (n === VS.sel) return; { const em = document.querySelector('.vb-rov em'), R = VS.rover || []; if (em && VS.rgo && R.includes(n)) em.textContent = `${X('Stop', 'Tappa')} ${R.indexOf(n) + 1} ${X('of', 'di')} ${R.length}`; } // the route card follows the carousel
    VS.sel = n; const ct = document.querySelector('[data-vwcount]'); if (ct) ct.textContent = `${k + 1} / ${tr.children.length}`; viStage(); viHist(); }, 140); }, true);
// after drawing, the track opens on the work chosen
const vbTrackTo = () => { const tr = document.querySelector('[data-vwtrack]'); if (!tr) return; const c = [...tr.children].find(x => x.dataset.vwn === VS.sel); if (c) tr.scrollLeft = c.offsetLeft - tr.offsetLeft; };

// saved works: kept in the account; without one, saving asks to create it
const VBS_KEY = 'asterism-vi-saved';
const vbSvPending = () => { const n = VS.psave; if (!n) return; VS.psave = ''; const L = vbSv(); if (!L.includes(n)) try { localStorage.setItem(VBS_KEY, JSON.stringify([...L, n])); } catch (x) {} VS.tab = 'map'; };
const vbSv = () => { try { return JSON.parse(localStorage.getItem(VBS_KEY) || '[]'); } catch (x) { return []; } };
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vsvw],[data-vwsx]'); if (!t) return; e.stopPropagation();
  if (t.dataset.vwsx !== undefined) { VS.wsx = true; render(); return; }
  const n = t.dataset.vsvw, L = vbSv();
  if (!vbAcct()) { VS.psave = n; VS.tab = 'diary'; VS.save = true; render(); return; }
  const on = L.includes(n), L2 = on ? L.filter(x => x !== n) : [...L, n]; try { localStorage.setItem(VBS_KEY, JSON.stringify(L2)); } catch (x) {}
  toast(on ? X('Taken out of your asterism', 'Tolta dal tuo asterismo') : X('Added to your asterism · in Your visit', 'Aggiunta al tuo asterismo · in La tua visita')); const k = document.querySelector('[data-vwtrack]'), sl = k && k.scrollLeft; render(); const k2 = document.querySelector('[data-vwtrack]'); if (k2 && sl != null) k2.scrollLeft = sl; }, true);
function vbSaved() { const L = vbSv().filter(n => vbW(n)), A = vbAcct();
  return `${vbHead()}<div class="vb-main vb-page"><h1 class="vb-h1 xl">${X('Saved', 'Salvate')}</h1>
    ${!A ? `<p class="vb-tx">${X('Save the works you want to find again, after the exhibition too. To save them you need an account.', 'Salva le opere che vuoi ritrovare, anche dopo la mostra. Per salvarle serve un account.')}</p><button class="vb-btn" data-vsave>${X('Log in or create an account', 'Accedi o crea un account')}</button>`
      : L.length ? `<div class="vb-dl">${L.map(n => { const w = vbW(n); return `<button data-vwork="${esc(n)}"><b>${w.pos}</b><span class="t"><span>${esc(n)}</span><em>${esc(Lw(w, 'work') || '')}</em></span></button>`; }).join('')}</div>`
      : `<p class="vb-empty">${X('Nothing yet. On a work, tap the bookmark to save it here.', 'Ancora niente. Su un’opera, tocca il segnalibro per salvarla qui.')}</p>`}</div>${vbBar()}`; }
// the exhibition: what it is, who made it, this room among the others of the venue
// other exhibitions shared on Asterism, as on the website, laid out for the phone: a place to type, then one card per exhibition, the most recent first
function vbOthers() { const E = window.AST_EXH; if (!E) return `${vbHead()}<div class="vb-main vb-page"></div>${vbBar()}`;
  const q = (VS.othq || '').trim().toLowerCase(), L = E.EX.filter(e => !q || [e.c[0], e.c[1], ...e.v, e.t].some(x => x.toLowerCase().includes(q)));
  const card = e => `<article class="vx-c${e.real ? ' here' : ''}"${e.real ? ' data-voth="0"' : ''}><div class="vx-fig">${E.draw(e)}</div><div class="vx-tx"><p class="vx-st"><span>${esc(X(...e.c))}</span><span>${E.fd(e.a)} – ${E.fd(e.z)}</span></p><h2>${esc(e.t)}</h2><p class="vx-pl">${esc(X(...e.v))}</p><p class="vx-by">${X('Curated by', 'A cura di')} ${esc(e.by)}</p><p class="vx-n">${e.real ? X('You are visiting it', 'La stai visitando') : `${e.w.toLocaleString(ITL ? 'it-IT' : 'en-GB')} ${X('works', 'opere')} · ${e.l.toLocaleString(ITL ? 'it-IT' : 'en-GB')} ${X('links', 'legami')}`}</p></div></article>`;
  return `${vbHead()}<div class="vb-main vb-page vx"><button class="vb-back" data-voth="0">${X('The exhibition', 'La mostra')}</button><h1 class="vb-h1 xl">${X('Exhibitions', 'Mostre')}</h1>
    <p class="vb-sub vx-sub">${X('Discover the exhibitions shared on Asterism, from the most recent.', 'Scopri le mostre condivise su Asterism, dalla più recente.')}</p>
    <label class="vx-fd"><span>${X('Place', 'Luogo')}</span><input type="search" data-vothq value="${esc(VS.othq || '')}" placeholder="${X('A city or a venue', 'Una città o un luogo')}" autocomplete="off"></label>
    <div class="vx-g">${L.length ? L.map(card).join('') : `<p class="vd-empty">${X('No exhibition here.', 'Nessuna mostra qui.')}</p>`}</div></div>${vbBar()}`; }
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-voth]'); if (!t) return; VS.oth = t.dataset.voth !== '0'; VS.tab = 'expo'; render(); const m = document.querySelector('.vb-main'); if (m) m.scrollTop = 0; });
document.addEventListener('input', e => { if (PAGE !== 'visit' || !e.target.matches('[data-vothq]')) return; VS.othq = e.target.value; const pos = e.target.selectionStart; render(); const f = document.querySelector('[data-vothq]'); if (f) { f.focus(); f.setSelectionRange(pos, pos); } });
function vbExpo() { const DE = (D && D.exhibition) || {}, d0 = det() || {}, d = d0.title ? d0 : (DE.details || {}), ex = (S.ex && S.ex.concept) ? S.ex : DE, live = viLive();
  const txt = (ITL && ex.concept_it) || ex.concept || '', theme = (ITL && ex.theme_it) || ex.theme || '';
  const quote = (txt.match(/^[^.]+\.[^.]+\./) || [txt.slice(0, 200)])[0];
  const kw = (ex.cores && ex.cores.length ? ex.cores : (DE.cores || [])).map(c => coreName(c) || c);
  const G = (window.AST_GUIDE || []).filter(([r]) => /Corderie · Sala \d/.test(r)).map(([r, a]) => [+r.match(/Sala (\d+)/)[1], a.split(', ').length]);
  const rooms = [1, 2, 3, 4, 5, 6, 7].map(k => { const g = G.find(x => x[0] === k); return [k, k === 2 ? live.length : g ? g[1] : 0]; });
  const team = ['Gabe Beckhurst Feijoo', 'Marie Hélène Pereira', 'Rasha Salti', 'Siddhartha Mitter', 'Rory Tsapayi'];
  const more = (k, t0) => { const t = t0.replace(/\s*\n\s*\n\s*/g, '\u0001').replace(/\s*\n\s*/g, ' ').replace(/\u0001/g, '\n'); return `<div class="vy-txt">${VS['x' + k] ? t.split(/\n+/).map(p => `<p class="vy-p">${esc(p)}</p>`).join('') : `<p class="vy-p">${esc(t.length > 300 ? t.slice(0, 300).replace(/\s+\S*$/, '') + '…' : t)}</p>`}</div>${t.length > 300 ? `<button class="vy-more" data-vxmore="${k}">${VS['x' + k] ? X('Read less', 'Leggi meno') : X('Read more', 'Leggi tutto')}</button>` : ''}`; };
  const row = (k, v) => `<div class="vy-r"><span>${k}</span><span>${v}</span></div>`;
  const tl = (d.title || 'In Minor Keys').split(/\s+/), t1 = tl.slice(0, Math.ceil(tl.length / 2)).join(' '), t2 = tl.slice(Math.ceil(tl.length / 2)).join(' ');
  return `${vbHead()}<div class="vb-main vb-page vy">
    ${(() => { const q = [X('Every exhibition is held together by links no one sees', 'Ogni mostra si regge su legami che nessuno vede'), X('Why are these two works side by side?', 'Perché queste due opere stanno vicine?'), X('What ties them together?', 'Che cosa le lega?'), X('Which work do I start from?', 'Da quale opera comincio?'), X('Where does this one lead me?', 'Dove mi porta questa?'), X('What did the curators have in mind?', 'Che cosa ha pensato chi ha curato la sala?')], seq = `<span class="vy-sq">${q.map(t => `<span>${esc(t)}</span><span class="vy-as"><svg viewBox="0 0 20 20" width="11" height="11" aria-hidden="true"><path d="M9 1 11 1 11 8.27 17.29 4.63 18.29 6.37 12 10 18.29 13.63 17.29 15.37 11 11.73 11 19 9 19 9 11.73 2.71 15.37 1.71 13.63 8 10 1.71 6.37 2.71 4.63 9 8.27z"/></svg></span>`).join('')}</span>`; return `<div class="vy-tk" aria-hidden="true"><div class="vy-tr">${seq}${seq}</div></div>`; })()}
    <h1 class="vy-hl"><span>${esc(t1)}</span><span class="r">${esc(t2)}</span></h1>
    <p class="vy-tag">${X('61st International Art Exhibition', '61. Esposizione Internazionale d’Arte')}<br>${X('by Koyo Kouoh', 'di Koyo Kouoh')}</p>
    <div class="vy-info">${row(X('Dates', 'Date'), esc(d.dates || X('9 May – 22 November 2026', '9 maggio – 22 novembre 2026')))}${row(X('Venues', 'Sedi'), esc(d.venues || X('Giardini, Arsenale and various locations in Venice', 'Giardini, Arsenale e vari luoghi di Venezia')))}${row(X('Curator', 'A cura di'), 'Koyo Kouoh')}${row(X('Team', 'Team'), team.map(esc).join('<br>'))}</div>
    ${(theme || txt) ? `<div class="vy-txt vy-pres">${(theme || txt).replace(/\s*\n\s*\n\s*/g, '\u0001').replace(/\s*\n\s*/g, ' ').split('\u0001').map(p => `<p class="vy-p">${esc(p)}</p>`).join('')}</div>` : ''}
    <div class="vy-links"><a href="https://www.labiennale.org/it/arte/2026/61-esposizione" target="_blank" rel="noopener">labiennale.org</a><a href="https://www.labiennale.org/en/art/2026/curatorial-text-koyo-kouoh" target="_blank" rel="noopener">${X('Curatorial text in full', 'Testo curatoriale completo')}</a><a href="https://www.rawmaterialcompany.org" target="_blank" rel="noopener">RAW Material Company</a></div>
    <div class="vb-cta"><button class="vb-btn vy-oth" data-voth>${X('Discover other exhibitions', 'Scopri altre mostre')}</button></div>
  </div>${vbBar()}`; }
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vxmore]'); if (!t) return; const k = 'x' + t.dataset.vxmore; VS[k] = !VS[k]; const m = document.querySelector('.vb-main'), y = m && m.scrollTop; render(); const n = document.querySelector('.vb-main'); if (n) n.scrollTop = y; });
// settings: the profile, the language, what Asterism is
function vbSettings() { const A = vbAcct(), P = (A && A.prof) || {}, tab = VS.ptab === 'set' ? 'set' : 'me';
  const mail = A && A.who.includes('@'), name = !A ? X('Guest', 'Ospite') : P.name ? [P.name, P.surname].filter(Boolean).join(' ') : mail ? A.who : X(`${A.who} account`, `Account ${A.who}`);
  const ini = A && (P.name || mail) ? esc((P.name || A.who)[0].toUpperCase()) : VB_ICO.set;
  const sw = (attr, on, l, sub) => `<button class="vb-sw vp-sw${on ? ' on' : ''}" ${attr} aria-pressed="${!!on}"><span><b>${l}</b>${sub ? `<em>${sub}</em>` : ''}</span><i></i></button>`;
  // two pages, as in the diary: who you are and what you share / how the app works
  const seg = `<div class="vd-seg two" role="tablist">${[['me', X('Profile', 'Profilo')], ['set', X('Settings', 'Impostazioni')]].map(([k, l]) => `<button role="tab" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}" data-vptab="${k}">${l}</button>`).join('')}</div>`;
  const me = !A ? `<p class="vp-tx">${X('With an account you keep your visit after the exhibition, and you can tell the curators who you are, without your name.', 'Con un account tieni la visita anche dopo la mostra, e puoi raccontare alla curatela chi sei, senza il tuo nome.')}</p><button class="vb-btn" data-vsave>${X('Log in or create an account', 'Accedi o crea un account')}</button>`
    : `<div class="vo vp-form">${vbProfFields(P)}</div>`;
  const set = `${A ? `<p class="vp-lab">${X('Share with the curators, without your name', 'Condividi con la curatela, senza il tuo nome')}</p>
      <div class="vp-grp">${sw('data-vshare', A.share, X('Your routes', 'I tuoi percorsi'), X('The order in which you saw the works', 'L’ordine in cui hai visto le opere'))}${sw('data-vshn', A.shareNotes, X('Your comments', 'I tuoi commenti'), X('What you wrote on the works', 'Quello che hai scritto sulle opere'))}${sw('data-vshp', A.shareProf, X('Your visitor profile', 'Il tuo profilo di visitatore'), X('Age, where you come from, why you came', 'Età, provenienza, perché sei venuto'))}</div>` : ''}
    <p class="vp-lab">${X('App', 'App')}</p>
    <div class="vp-grp"><div class="vp-row st"><span>${X('Language', 'Lingua')}</span><span class="vb-seg sm"><button class="${ITL ? 'on' : ''}" ${ITL ? 'aria-current="true"' : 'data-vlang'}>IT</button><button class="${ITL ? '' : 'on'}" ${ITL ? 'data-vlang' : 'aria-current="true"'}>EN</button></span></div>
      ${sw('data-vnotif', VS.notif, X('Notify me near a stop', 'Avvisami vicino a una tappa'), X('With Bluetooth: small beacons next to the works tell the phone where you are', 'Con il Bluetooth: piccoli segnali accanto alle opere dicono al telefono dove sei'))}
      </div><button class="vp-go" data-vabout><span>${X('How to read the map', 'Come leggere la mappa')}</span><i aria-hidden="true">${VB_ARR}</i></button><p class="vp-note">${X('To create and publish an exhibition, open Asterism on a computer.', 'Per creare e pubblicare una mostra, apri Asterism da computer.')}</p>
    ${A ? `<div class="vb-cta"><button class="vb-ul" data-vlogout>${X('Log out', 'Esci')}</button></div>` : ''}`;
  return `${vbHead()}<div class="vb-main vb-page vp vd">
    <section class="vp-me"><span class="vp-av">${ini}</span><span class="vp-id"><b>${esc(name)}</b><em>${A ? (mail ? esc(A.who) : X(`Signed in with ${A.who}`, `Accesso con ${A.who}`)) : X('Your visit stays on this phone', 'La visita resta su questo telefono')}</em></span></section>
    ${seg}${tab === 'set' ? set : me}</div>${vbBar()}`; }
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vptab]'); if (!t) return; VS.ptab = t.dataset.vptab; render(); });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vshn],[data-vshp]'); if (!t) return; const A = vbAcct(); if (!A) return; const k = t.dataset.vshn !== undefined ? 'shareNotes' : 'shareProf'; A[k] = !A[k]; try { localStorage.setItem(VBA_KEY, JSON.stringify(A)); } catch (x) {} render(); });
document.addEventListener('click', e => { if (PAGE === 'visit' && e.target.closest('[data-vonbedit]')) { VS.onb = true; VS.onbi = 0; VS.prof = null; render(); { const m = document.querySelector('.vb-main'); if (m) m.scrollTop = 0; } } });
document.addEventListener('click', e => { if (PAGE !== 'visit' || !e.target.closest('[data-vnotif]')) return; VS.notif = !VS.notif; render(); });
document.addEventListener('click', e => { if (PAGE !== 'visit' || !e.target.closest('[data-vlogout]')) return; try { localStorage.removeItem(VBA_KEY); } catch (x) {} toast(X('Logged out', 'Sei uscito')); render(); });

// while the visitor types, the keywords of the exhibition that match appear under the field (nothing is listed before they type)
document.addEventListener('input', e => { if (PAGE !== 'visit' || !e.target.matches('[data-vqform] input')) return; const box = document.querySelector('.vb-sug'); if (!box) return;
  const q = e.target.value.trim().toLowerCase(); if (q.length < 2) { box.hidden = true; box.innerHTML = ''; return; }
  const hits = vbKeys().filter(k => k.toLowerCase().includes(q)).slice(0, 6);
  box.innerHTML = hits.map(k => `<button type="button" data-vqk="${esc(k)}">${esc(k)}</button>`).join(''); box.hidden = !hits.length; });
function vbRoutes() { const from = VS.from || (VS.sel && viInRoom(VS.sel) ? VS.sel : VS.home); if (!from) return `${vbHead(X('Route', 'Percorso'))}<div class="vb-main vb-page"><h1 class="vb-h1 xl">${X('Next stop', 'Prossima tappa')}</h1><p class="vb-sub">${X('Scan the QR next to a work, or tap one on the map: the routes start from there.', 'Scansiona il QR accanto a un’opera, o toccane una sulla mappa: i percorsi partono da lì.')}</p></div>${vbBar()}`;
  const gs = vbGroups(from), mine = VS.q ? vbQuery(from, VS.q) : null;
  return `${vbHead(X('Route', 'Percorso'))}<div class="vb-main vb-page"><p class="vb-place">${X('From', 'Da')} ${esc(from)}</p><h1 class="vb-h1 xl">${X('Next stop', 'Prossima tappa')}</h1>
    <form class="vb-q" data-vqform role="search"><input type="search" name="q" value="${esc(VS.q || '')}" placeholder="${X('Search by keyword', 'Cerca per parole chiave')}" aria-label="${X('Build your route from a word', 'Costruisci il tuo percorso da una parola')}" autocomplete="off"><button type="submit" aria-label="${X('Search', 'Cerca')}">${VB_ARR}</button></form>
    <div class="vb-sug" hidden></div>
    ${VS.q ? `<div class="vb-qon"><span>${X('Routes on', 'Percorsi su')} «${esc(VS.q)}»</span><button class="vb-ul" data-vqclear>${X('Show all routes', 'Mostra tutti i percorsi')}</button></div>` : ''}
    ${mine && mine.list.length < 2 ? `<p class="vb-empty">${esc(mine.desc)}</p>` : ''}
    <div class="vb-list">${(VS.q ? gs.filter(g => g.k.startsWith('q:')) : gs).map(g => { const n = g.list.length - 1; return `<button class="vb-card${g.k === '' || g.k === 'cur' ? ' rec' : ''}" data-vrk2="${esc(g.k)}"><span class="vb-row"><em>${esc(g.kind)}${g.k === '' || g.k === 'cur' ? ` · <span class="vb-rec">${X('Recommended', 'Consigliato')}</span>` : ''}</em><em>${g.cur ? `${X('stop', 'tappa')} ${g.cur.i} ${X('of', 'di')} ${g.cur.n}` : `${n} ${n === 1 ? X('work', 'opera') : X('works', 'opere')} · ${X('in this room', 'in questa sala')}`}</em></span><span class="vb-row"><b>${esc(g.lab)}</b><i aria-hidden="true">${VB_ARR}</i></span></button>`; }).join('')}</div></div>${vbBar()}`; }

function vbRouteDetail() { const from = VS.from || VS.sel || VS.home, g = vbGroups(from).find(x => x.k === VS.rk2); if (!g) { VS.rk2 = null; return vbRoutes(); }
  const stops = g.list.slice(1), plan = false;
  return `${vbHead(X('Route', 'Percorso'))}<div class="vb-main vb-page${plan ? ' vb-flex' : ''}"><button class="vb-back" data-vrk2="">${X('All routes', 'Tutti i percorsi')}</button>
    ${g.k === 'cur' ? '' : `<p class="vb-lab">${esc(g.kind)}</p>`}<h1 class="vb-h1 xl">${esc(g.lab)}</h1>
    <div class="vb-row vb-info"><span>${stops.length} ${stops.length === 1 ? X('work', 'opera') : X('works', 'opere')} · ${X('from', 'da')} ${esc(g.list[0])}</span></div>
    ${vbPlanOf(g.list)}<div class="vb-stops">${stops.map((n, i) => { const w = vbW(n), why = vbWhy(vbLink(i ? stops[i - 1] : g.list[0], n)); return `<button class="vb-stop" data-vwork="${esc(n)}"><span class="k">${i + 2}</span><span class="t">${w && w.img ? `<img src="${esc(w.img)}" alt="" loading="lazy">` : ''}</span><span class="x">${why ? `<em>${esc(why)}</em>` : ''}<b>${esc(n)}</b><i>${esc(w ? Lw(w, 'work') : '')}</i><i class="pl">${esc(vbTag(n))}</i></span></button>`; }).join('')}</div>
    <div class="vb-cta"><button class="vb-btn" data-vrstart="${esc(g.k)}">${X('Start the route', 'Inizia il percorso')}</button></div></div>${vbBar()}`; }

// the work in front of you as a card you can open: picture, name, title, and an explicit "open"
const vbNameCard = n => { const w = vbW(n); return `<button class="vb-name vb-ncard" data-vwork="${esc(n)}">${w && w.img ? `<img src="${esc(w.img)}" alt="" loading="lazy">` : '<span class="ph"></span>'}<span class="t"><span class="nm">${esc(n)}</span><em>${esc(w ? Lw(w, 'work') : '')}</em></span></button>`; };
// a list of works drawn on the room plan with the map's own renderer, joined in order (diary, end of a route)
function vbPlanOf(list) { const keep = [VS.route, VS.rlist, VS.view, VS.space, VS.sel]; VS.route = true; VS.rlist = list; VS.view = 'plan'; VS.space = 'room'; VS.sel = null;
  try { return vbStage('vb-in vb-pl'); } finally { [VS.route, VS.rlist, VS.view, VS.space, VS.sel] = keep; } }
// a work in another room of the same venue: where it is on the plan of Arsenale · Corderie, from the room you are in.
// The room comes from the exhibition guide; the spot inside the room is simulated
function vbOut() { const O = VS.out || {}, p = D.plans.arsenale, ST = window.ASTMAP && ASTMAP.star; if (!p) return vbMap();
  const room = +((((window.AST_SIM_ROOM && AST_SIM_ROOM(O.n)) || '').match(/Sala (\d+)/) || [])[1] || 0), here = 2, R = p.rooms || {};
  const at = r => R[r] ? [R[r][0] - p.ox, R[r][1] - p.oy] : null, h = [...(O.n || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const a = at(here), b0 = at(room), b = b0 ? [b0[0] + ((h % 9) - 4) * 1.6, b0[1] + ((h % 5) - 2) * 1.4] : null;
  const nums = Object.keys(R).map(r => { const q = at(+r); return `<text class="vo-n${+r === room ? ' on' : ''}" x="${q[0].toFixed(1)}" y="${(q[1] + 15).toFixed(1)}" text-anchor="middle">${r}</text>`; }).join('');
  // framed on the stretch of the Corderie between you and the work, so the long building does not shrink to a thread
  const xs = [a, b].filter(Boolean).map(q => q[0]), ys = [a, b].filter(Boolean).map(q => q[1]), fx0 = Math.max(-4, Math.min(...xs) - 34), fx1 = Math.min(p.w + 4, Math.max(...xs) + 34), fy0 = Math.min(...ys) - 48, fy1 = Math.max(...ys) + 26;
  const svg = `<svg class="mapsvg vo-map" viewBox="${fx0.toFixed(0)} ${fy0.toFixed(0)} ${(fx1 - fx0).toFixed(0)} ${(fy1 - fy0).toFixed(0)}" width="100%" aria-hidden="true"><image href="${p.src.replace('.svg', '-line.svg')}" x="0" y="0" width="${p.w}" height="${p.h}" opacity=".55"/>${nums}
    ${a && b ? `<path class="vo-l" d="M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${((a[0] + b[0]) / 2).toFixed(1)},${(Math.min(a[1], b[1]) - 40).toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}"/>` : ''}
    ${a ? `<circle class="vo-here" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="4"/><text class="vo-t" x="${a[0].toFixed(1)}" y="${(a[1] - 9).toFixed(1)}" text-anchor="middle">${X('YOU ARE HERE', 'SEI QUI')}</text>` : ''}
    ${b ? `<circle class="vo-halo" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="11"/>${ST ? `<g class="vo-st">${ST(b, 6, 6, 1.1, O.n)}</g>` : ''}` : ''}</svg>`;
  return `${vbHead(X('Map', 'Mappa'))}<div class="vb-main vb-page"><button class="vb-back" data-voutback>${X('Back', 'Indietro')}</button>
    <p class="vb-place">Arsenale · Corderie${room ? ` · ${X('Room', 'Sala')} ${room}` : ''}</p><h1 class="vb-h1">${esc(O.n || '')}</h1>
    ${O.r || O.from ? `<p class="vb-sub">${O.r ? esc(O.r) + ' · ' : ''}${X('connected with', 'collegata a')} ${esc(O.from || '')}</p>` : ''}
    <div class="vo-box">${svg}</div>
    <p class="vb-tx">${room ? X(`Room ${room}, ${room > here ? 'further along' : 'back towards the entrance'}: follow the Corderie ${room > here ? 'towards the exit' : 'back'}. When you get there, scan its QR.`, `Sala ${room}, ${room > here ? 'più avanti' : 'verso l’ingresso'}: segui le Corderie ${room > here ? 'verso l’uscita' : 'all’indietro'}. Quando arrivi, scansiona il suo QR.`) : ''}</p>
  </div>${vbBar()}`; }
// arriving at a stop: what ties it to the one before, drawn with the map's own sign (the pattern of the shared category, the ring of an affinity or the bars of a contrast)
function vbVia(prev, cur) { if (!prev) return ''; const l = vbLink(prev, cur), c4 = (l && l.c4) || 'tema', ty = l && l.type === 'contrast' ? 'contrast' : 'affinity', tie = vbTie(prev, cur);
  // the line as on the map: theme plain, material double, gesture waved, context dashed; a ring for an affinity, two bars for a contrast
  const wave = Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${(2 + i * 1.4).toFixed(1)},${(Math.sin(i / 40 * Math.PI * 6) * 2.2 * Math.min(1, i / 5, (40 - i) / 5)).toFixed(2)}`).join('');
  const body = c4 === 'materia' ? '<path d="M2,-1.6H58M2,1.6H58"/>' : c4 === 'gesto' ? `<path d="${wave}"/>` : `<path d="M2,0H58"${c4 === 'contesto' ? ' stroke-dasharray="4 2.5"' : ''}/>`;
  const mark = ty === 'contrast' ? '<path d="M28,-5V5M32,-5V5"/>' : '<circle cx="30" cy="0" r="3.6"/>';
  const sign = `<svg class="vb-vias" viewBox="0 -8 60 16" width="56" height="16" aria-hidden="true" fill="none" stroke-width="1.4" stroke-linecap="round">${body}${mark}</svg>`;
  const cw = (CATW[c4] || CATW.tema), tw = ty === 'contrast' ? X('Contrast', 'Contrasto') : X('Affinity', 'Affinità');
  return `<div class="vb-via" key="${esc(prev + cur)}"><p class="vb-lab">${X('From', 'Da')} ${esc(prev)}</p><div class="vb-viar">${sign}<span><b>${tw} · ${X(cw[0], cw[1])}</b>${tie ? `<em>${esc(tie)}</em>` : ''}</span></div></div>`; }
function vbActive() { if (!VS.ract.i) VI_CAM = null; const R = VS.ract, n = R.list.length, cur = R.list[R.i], nxt = R.list[R.i + 1];
  VS.route = true; VS.rlist = R.list; VS.view = 'plan'; VS.space = 'room'; VS.sel = cur;
  return `${vbHead(X('Route', 'Percorso'))}<div class="vb-strip"><span>${esc(R.lab)}</span><button data-vrexit>${X('Exit', 'Esci')}</button></div>
    <div class="vb-ahead"><div class="vb-prog">${R.list.map((_, k) => `<i class="${k < R.i ? 'done' : k === R.i ? 'cur' : ''}"></i>`).join('')}</div><p class="vb-place">${X('Stop', 'Tappa')} ${R.i + 1} ${X('of', 'di')} ${n}</p></div>
    ${vbStage('vb-cam')}
    <div class="vb-foot">${vbVia(R.list[R.i - 1], cur)}<p class="vb-lab">${X('You are here', 'Sei qui')}</p>${vbNameCard(cur)}
      ${nxt ? (() => { const w = vbW(nxt); return `<button class="vb-go" data-vrnext>${w && w.img ? `<img class="th" src="${esc(w.img)}" alt="">` : '<span class="th"></span>'}<span class="l">${X('Next stop', 'Prossima tappa')} ${R.i + 2}/${n}</span><span class="nm"><b>${esc(nxt)}</b></span>${vbTie(cur, nxt) ? `<span class="tie"><i class="vb-rdot"></i>${esc(vbTie(cur, nxt))}</span>` : ''}<span class="ar" aria-hidden="true">${VB_ARR}</span></button>`; })() : `<button class="vb-btn" data-vrnext>${X('End of the route', 'Fine del percorso')}</button>`}</div>${vbBar()}${VS.pop ? vbPop() : ''}`; }

function vbEnd() { const E = VS.rend || { lab: '', list: [] }, inRoom = new Set(viLive().map(w => w.artist)), seen = new Set(), out = [], A = vbAcct();
  const per = E.list.map(n => dvOut(n, inRoom).map(o => Object.assign({ from: n }, o)));
  for (let r = 0; out.length < 4 && per.some(q => q[r]); r++) per.forEach(q => { const o = q[r]; if (o && !seen.has(o.other) && out.length < 4) { seen.add(o.other); out.push(o); } });
  const themes = [...new Set(E.list.map(n => { const w = vbW(n), c = w && (w.cores || [])[0]; return c ? coreName(c) : ''; }).filter(Boolean))];
  return `${vbHead(X('Route', 'Percorso'))}<div class="vb-main vb-page"><p class="vb-lab">${esc(E.lab)}</p>
    <h1 class="vb-h1 xl">${X('You finished the route', 'Hai finito il percorso')}</h1>
    <div class="vb-sum"><div><b>${E.list.length}</b><span>${X('works', 'opere')}</span></div><div><b>${themes.length}</b><span>${themes.length === 1 ? X('theme', 'tema') : X('themes', 'temi')}</span></div></div>
    <section class="vb-next"><span class="vb-btn" role="presentation">${X('Continue the route in Room 3', 'Continua il percorso nella sala 3')}</span></section>
    ${vbPlanOf(E.list)}
    <div class="vb-dl">${E.list.map((n, i) => `<button data-vwork="${esc(n)}"><b>${i + 1}</b><span class="t"><span>${esc(n)}</span><em>${esc(vbTag(n))}</em></span></button>`).join('')}</div>
    ${out.length ? `<section class="vb-blk"><p class="vb-lab">${X('Connected works in other rooms', 'Opere collegate in altre sale')}</p><div class="vb-outl">${out.map(o => `<button class="vb-out" data-vout="${esc(o.other)}" data-vfrom2="${esc(o.from)}" data-vr="${esc(o.r || '')}"><b>${esc(o.other)}</b><em>${esc(((window.AST_SIM_ROOM && AST_SIM_ROOM(o.other)) || '').replace('Arsenale · Corderie · ', ''))}${o.r ? ' · ' + esc(o.r) : ''}</em></button>`).join('')}</div></section>` : ''}
    ${VS.fbDone === E.lab ? `<p class="vb-fbok">${X('Thank you. The curators read it, without your name.', 'Grazie. La curatela lo legge, senza il tuo nome.')}</p>` : `<section class="vb-fb2"><p class="vb-lab">${X('How was the route? Optional', 'Com’è stato il percorso? Facoltativo')}</p>
      <div class="vb-fbr">${[['1', X('It moved me', 'Mi ha colpito')], ['2', X('It was fine', 'Così così')], ['3', X('Not for me', 'Non fa per me')]].map(([v, l]) => `<button class="${VS.fbv === v ? 'on' : ''}" data-vfbv="${v}" aria-pressed="${VS.fbv === v}">${l}</button>`).join('')}</div>
      <textarea data-vfbt rows="3" placeholder="${X('Anything you want to tell the curators', 'Qualcosa che vuoi dire alla curatela')}">${esc(VS.fbt || '')}</textarea>
      <button class="vb-btn ghost" data-vfbsend${VS.fbv || VS.fbt ? '' : ' disabled'}>${X('Send', 'Invia')}</button></section>`}
    <section class="vb-close"><p class="vb-lab">${X('Or end the visit here', 'Oppure chiudi qui la visita')}</p><div class="vb-dact"><button class="vb-btn ghost" data-vendsave>${A ? X('Saved in your diary', 'Salvato nel diario') : X('Save it in your diary', 'Salvalo nel diario')}</button></div></section>
    ${vbAsked() ? '' : `<section class="vb-ask"><h2 class="vb-h2">${X('Share your route with the curators?', 'Condividi il tuo percorso con la curatela?')}</h2><p class="vb-acn">${X('They see it without your name, among the visits of the exhibition. You can change it in your profile.', 'Lo vede senza il tuo nome, tra le visite della mostra. Puoi cambiarlo nel profilo.')}</p><div class="vb-dact"><button class="vb-btn" data-vask="1">${X('Yes, share it', 'Sì, condividilo')}</button><button class="vb-btn ghost" data-vask="0">${X('No, thanks', 'No, grazie')}</button></div></section>`}
    <div class="vb-cta"><button class="vb-ul" data-vrk2="" data-vtab="route">${X('Choose another route', 'Scegli un altro percorso')}</button></div></div>${vbBar()}`; }

// the visitor's own constellation: one asterisk for each work, joined in the order they were crossed (added works hang dashed from where they came)
function vbConst(d) { const ST = window.ASTMAP && ASTMAP.star, n = d.length; if (!n || !ST) return '';
  const W = 330, H = 170, P = d.map((x, i) => { const h = [...x.n].reduce((s, c) => s + c.charCodeAt(0), 0); return [24 + (n > 1 ? i * (W - 48) / (n - 1) : (W - 48) / 2), 30 + (h % 7) / 6 * (H - 60)]; });
  const lines = P.slice(1).map((p, i) => `<path class="ln" d="M${P[i][0].toFixed(1)},${P[i][1].toFixed(1)}L${p[0].toFixed(1)},${p[1].toFixed(1)}" stroke-width="1.4" ${d[i + 1].how === 'added' ? 'stroke-dasharray="3 4"' : ''}/>`).join('');
  return `<div class="vb-const"><svg class="mapsvg" viewBox="0 0 ${W} ${H}" width="100%" aria-label="${X('Your constellation', 'La tua costellazione')}">${lines}${P.map((p, i) => ST(p, 3 + Math.min(4, i % 5), 10, 1.8, d[i].n)).join('')}</svg></div>`; }

// the route as a small constellation: its works in walking order, each joined to the next by the line of what connects them
function vbRouteArt(list) { const V = ASTVOCAB, F = dvFam(), ST = window.ASTMAP && ASTMAP.star, n = list.length; if (n < 2) return '';
  const W = 340, H = 96, P = list.map((_, i) => [18 + i * (W - 36) / (n - 1), i % 2 ? 66 : 30]);
  const lines = P.slice(1).map((q, i) => { const l = vbLink(list[i], list[i + 1]) || { type: 'affinity', c4: 'tema' }; return V.thread(P[i], q, { type: l.type, c4: l.c4 || 'tema' }, { bend: 0, ra: 13, rb: 13, w: 1.4, contrast: F.con }); }).join('');
  return `<div class="vb-rart"><svg class="mapsvg" viewBox="0 0 ${W} ${H}" width="100%" aria-hidden="true"><style>${V.CSS}</style>${lines}${ST ? P.map((p, i) => ST(p, i ? 5 : 7, 9, 1.7, 'r' + i)).join('') : ''}${P.map((p, i) => `<text class="vb-rn" x="${p[0]}" y="${i % 2 ? p[1] + 24 : p[1] - 16}" text-anchor="middle">${i + 1}</text>`).join('')}</svg></div>`; }
// where a work stands and what it is about: its core (or first keyword) and its place in the room
function vbTag(n) { const w = vbW(n); if (!w) return ''; const c = (w.cores || [])[0], k = c ? coreName(c) : (wKw(w)[0] || ''), r = w.rooms && w.rooms[0];
  return [k, r ? `${X('Room', 'Sala')} ${r[1]}${w.pos ? ' · ' + w.pos : ''}` : ''].filter(Boolean).join(' · '); }
const VBA_KEY = 'asterism-vi-acct';
/* the visitor's own notes, one per work, kept on this phone */
const vbNotes = () => { try { return JSON.parse(localStorage.getItem('asterism-vi-notes') || '{}'); } catch (x) { return {}; } };
document.addEventListener('input', e => { if (PAGE !== 'visit') return; const t = e.target;
  if (t.matches('[data-vnote]')) { const N = vbNotes(), v = t.value.trim(); if (v) N[t.dataset.vnote] = v; else delete N[t.dataset.vnote]; try { localStorage.setItem('asterism-vi-notes', JSON.stringify(N)); } catch (x) {} }
  if (t.matches('[data-vfbt]')) { VS.fbt = t.value; const b = document.querySelector('[data-vfbsend]'); if (b) b.disabled = !(VS.fbv || VS.fbt.trim()); } });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vfbv],[data-vfbsend]'); if (!t) return;
  if (t.dataset.vfbv) { VS.fbv = VS.fbv === t.dataset.vfbv ? null : t.dataset.vfbv; const y = document.querySelector('.vb-main') && document.querySelector('.vb-main').scrollTop; render(); const m = document.querySelector('.vb-main'); if (m) m.scrollTop = y; return; }
  VS.fbDone = (VS.rend || {}).lab; VS.fbv = null; VS.fbt = ''; const y = document.querySelector('.vb-main').scrollTop; render(); const m = document.querySelector('.vb-main'); if (m) m.scrollTop = y; });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vdtab]'); if (!t) return; VS.dtab = t.dataset.vdtab; render(); });
// the diary's folders: one per exhibition visited, plus the collections across all of them
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vdex]'); if (!t) return; VS.dex = t.dataset.vdex || null; if (t.dataset.vdt) VS.dtab = t.dataset.vdt; render(); const m = document.querySelector('.vb-main'); if (m) m.scrollTop = 0; });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vrbegin],[data-vcnext],[data-vnextw]'); if (!t) return;
  const was = VS.rgo; VS.rgo = true; if (t.dataset.vrbegin !== undefined) { e.stopPropagation(); render(); } else if (!was) { const b = document.querySelector('.vb-rov .vb-rch2.go'); if (b) b.outerHTML = `<button class="vb-rch2" data-vtab="route"><span>${X('Change', 'Cambia')}</span></button>`; vbCapFix(); } }, true);
/* sharing is asked once, at the end of the visitor's first route; after that it lives in the profile */
function vbAsked(set) { try { if (set) localStorage.setItem('asterism-vi-asked', '1'); return !!localStorage.getItem('asterism-vi-asked'); } catch (x) { return !!set; } }
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vask]'); if (!t) return; vbAsked(1);
  if (t.dataset.vask === '1') { const A = vbAcct(); if (!A) { VS.tab = 'diary'; VS.save = true; VS.pshare = true; render(); return; }
    A.share = true; try { localStorage.setItem(VBA_KEY, JSON.stringify(A)); } catch (x) {} toast(X('Shared with the curators', 'Condiviso con la curatela')); }
  render(); });
const vbAcct = () => { try { return JSON.parse(localStorage.getItem(VBA_KEY) || 'null'); } catch (x) { return null; } };
function vbDiary() { const d = vbDLoad().filter(x => vbW(x.n)), RS = vbRSaved(), rN = RS.length + (VS.ract ? 1 : 0), A = vbAcct(), sv = vbSv().filter(n => vbW(n)), NT = vbNotes(), cm = Object.keys(NT).filter(n => vbW(n) && (NT[n] || '').trim()), tab = ['saved', 'notes'].includes(VS.dtab) ? VS.dtab : 'seen';
  // three views of the same visit: what you saw, what you kept, what you wrote
  const tabs = `<div class="vd-seg" role="tablist">${[['seen', X('Seen', 'Viste'), d.length], ['saved', X('Saved', 'Salvate'), sv.length], ['notes', X('Commented', 'Commentate'), cm.length]].map(([k, l, n]) => `<button role="tab" class="${tab === k ? 'on' : ''}" aria-selected="${tab === k}" data-vdtab="${k}">${l}<em>${n}</em></button>`).join('')}</div>`;
  const th = w => w && w.img ? `<img src="${esc(w.img)}" alt="" loading="lazy">` : '<span class="ph"></span>';
  const card = (n, sub, note) => { const w = vbW(n); return `<button class="vd-c" data-vwork="${esc(n)}">${th(w)}<span class="tx"><b>${esc(n)}</b><em>${esc(sub)}</em>${note ? `<i>${esc(note)}</i>` : ''}</span></button>`; };
  const EX = { t: 'In Minor Keys', s: X('Biennale Arte 2026 · Arsenale', 'Biennale Arte 2026 · Arsenale') }, cnt = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  // the diary opens on its folders, so this visit is one among those to come
  if (!VS.dex) { const imgs = [...new Set([...d.map(x => x.n), ...sv])].map(vbW).filter(w => w && w.img).slice(0, 4);
    const cover = `<span class="vd-cov n${Math.max(1, imgs.length)}">${imgs.length ? imgs.map(w => `<img src="${esc(w.img)}" alt="" loading="lazy">`).join('') : '<span class="ph"></span>'}</span>`;
    const mini = (k, l, n, ic) => `<button class="vd-mf" data-vdex="all" data-vdt="${k}"><span class="ic">${ic}</span><b>${l}</b><em>${n}</em></button>`;
    return `${vbHead(X('Diary', 'Diario'))}<div class="vb-main vb-page vd vd-home"><h1 class="vb-h1 xl">${X('Your diary', 'Il tuo diario')}</h1>${!A ? `<div class="vd-gate"><p><b>${X('Your diary is kept only with an account.', 'Il diario si conserva solo con un account.')}</b> ${X('Without one, what you see, save and write stays on this phone and is lost when you close the app.', 'Senza, quello che vedi, salvi e scrivi resta su questo telefono e si perde quando chiudi l’app.')}</p><button class="vb-btn sm" data-vsave>${X('Log in or sign up', 'Accedi o registrati')}</button></div>` : ''}
      <p class="vb-lab">${X('Exhibitions', 'Mostre')}</p>
      <div class="vd-fold"><button class="vd-f" data-vdex="mk26" data-vdt="seen">${cover}<span class="tx"><b>${EX.t}</b><em>${EX.s}</em><i>${[cnt(d.length, X('work seen', 'opera vista'), X('works seen', 'opere viste')), sv.length ? cnt(sv.length, X('saved', 'salvata'), X('saved', 'salvate')) : '', cm.length ? cnt(cm.length, X('comment', 'commento'), X('comments', 'commenti')) : ''].filter(Boolean).join(' · ')}</i><small>${X('Today', 'Oggi')}</small></span></button>
</div>
</div>${vbBar()}`; }
  const head = `${vbHead(X('Diary', 'Diario'))}<div class="vb-main vb-page vd"><button class="vb-back vd-bk" data-vdex=""><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg><span>${X('Diary', 'Diario')}</span></button><h1 class="vb-h1 xl">${VS.dex === 'all' ? X('All exhibitions', 'Tutte le mostre') : EX.t}</h1>${VS.dex === 'all' ? '' : `<p class="vd-sub">${EX.s} · ${X('today', 'oggi')}</p>`}${!A ? `<div class="vd-gate"><p><b>${X('Your diary is kept only with an account.', 'Il diario si conserva solo con un account.')}</b> ${X('Without one, what you see, save and write stays on this phone and is lost when you close the app.', 'Senza, quello che vedi, salvi e scrivi resta su questo telefono e si perde quando chiudi l’app.')}</p><button class="vb-btn sm" data-vsave>${X('Log in or sign up', 'Accedi o registrati')}</button></div>` : ''}${tabs}`;
  const keep = '';
  if (tab === 'saved') return `${head}${sv.length ? `<div class="vd-grid">${sv.map(n => { const w = vbW(n); return `<button class="vd-g" data-vwork="${esc(n)}">${th(w)}<b>${esc(n)}</b><em>${esc(Lw(w, 'work') || '')}</em></button>`; }).join('')}</div>` : `<p class="vd-empty">${X('Nothing yet. On a work, tap the asterisk to keep it here.', 'Ancora niente. Su un’opera, tocca l’asterisco per tenerla qui.')}</p>`}${keep}</div>${vbBar()}`;
  if (tab === 'notes') return `${head}${cm.length ? `<div class="vd-list">${cm.map(n => { const w = vbW(n); return card(n, Lw(w, 'work') || '', NT[n]); }).join('')}</div>` : `<p class="vd-empty">${X('No comments yet. On a work, write what struck you under Your comment.', 'Ancora nessun commento. Su un’opera, scrivi cosa ti ha colpito sotto Il tuo commento.')}</p>`}${keep}</div>${vbBar()}`;
  return `${head}${d.length ? `${vbPlanOf(d.map(x => x.n))}<p class="vd-sum">${d.length} ${d.length === 1 ? X('work', 'opera') : X('works', 'opere')}${rN ? ` · ${rN} ${rN === 1 ? X('route', 'percorso') : X('routes', 'percorsi')}` : ''} · ${X('today', 'oggi')}</p>
      ${RS.length ? `<p class="vb-lab vd-rl">${X('Your routes', 'I tuoi percorsi')}</p><div class="vd-rs">${RS.map(r => `<div class="vd-r"><b>${esc(r.lab)}</b><em>${r.list.length < r.total ? X(`${r.list.length} of ${r.total} stops · left halfway`, `${r.list.length} tappe su ${r.total} · interrotto`) : X(`${r.total} stops · complete`, `${r.total} tappe · completo`)}</em><span class="vd-rp">${Array.from({ length: r.total }, (_, k) => `<i class="${k < r.list.length ? 'on' : ''}"></i>`).join('')}</span><i class="vd-rn">${r.list.map(esc).join(' · ')}</i></div>`).join('')}</div><p class="vb-lab vd-rl">${X('Works seen', 'Opere viste')}</p>` : ''}
      <div class="vd-list">${d.map((x, i) => card(x.n, `${i + 1} · ${vbTag(x.n)}${x.how === 'added' ? ` · ${X('added by you', 'aggiunta da te')}` : ''}`, '')).join('')}</div>
      ${A ? `<section class="vb-acc vd-share"><button class="vb-btn ghost vd-sh" data-vlink><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M10 2.5v10M6.5 6 10 2.5 13.5 6M5.5 9H4v8.5h12V9h-1.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg><span>${X('Share', 'Condividi')}</span></button></section>` : `<section class="vb-acc vb-dact"><button class="vb-btn" data-vsave>${X('Save the diary', 'Salva il diario')}</button></section>`}`
    : `<p class="vd-empty">${X('It fills as you go: the stops of the routes you choose, and the works you scan and add.', 'Si riempie mentre visiti: le tappe dei percorsi che scegli e le opere che scansioni e aggiungi.')}</p>`}</div>${vbBar()}`; }
/* after the account: a few questions on who is visiting (all optional). The curators see the answers only together, never one person's */
const VB_ONB = () => [ // the same questions for any exhibition, in any place
  ['age', X('Age', 'Età'), ['< 18', '18–25', '26–35', '36–50', '51–65', '65 +']],
  ['from', X('Where you come from', 'Da dove vieni'), [X('I live in this city', 'Abito in questa città'), X('From elsewhere in the country', 'Da un’altra città del paese'), X('From abroad', 'Dall’estero')]],
  ['often', X('How often you visit exhibitions', 'Quanto spesso visiti mostre'), [X('This is the first time', 'È la prima volta'), X('Rarely', 'Raramente'), X('A few times a year', 'Qualche volta l’anno'), X('Every month', 'Ogni mese')]],
  ['kind', X('What brings you to art', 'Il tuo rapporto con l’arte'), [X('Just curious', 'Semplice curiosità'), X('Passionate about it', 'Appassionato'), X('I study art or design', 'Studio arte o design'), X('I work in the arts', 'Lavoro nell’arte')]],
  ['with', X('Who you are with', 'Con chi sei'), [X('Alone', 'Da solo'), X('As a couple', 'In coppia'), X('With friends', 'Con amici'), X('With family', 'Con la famiglia'), X('With a school or group', 'Con una scuola o un gruppo')]],
  ['why', X('Why you came', 'Perché sei venuto'), [X('For an artist', 'Per un artista'), X('For the theme', 'Per il tema'), X('For the place', 'Per il luogo'), X('For study or work', 'Per studio o lavoro'), X('Out of curiosity', 'Per curiosità')]]];
// asked for: name, surname, email and password (marked *); the rest is optional
const VB_REQ = () => [['name', X('Name', 'Nome'), 'text', X('Your name', 'Il tuo nome'), 'given-name'], ['surname', X('Surname', 'Cognome'), 'text', X('Your surname', 'Il tuo cognome'), 'family-name'], ['email', 'Email', 'email', X('name@email.com', 'nome@email.it'), 'email'], ['pw', 'Password', 'password', X('At least 8 characters', 'Almeno 8 caratteri'), 'new-password']];
const vbReqOk = (k, v) => k === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : k === 'pw' ? v.length >= 8 : !!v;
function vbProfFields(P) { const A = vbAcct() || {}; if (!P.email && /@/.test(A.who || '')) P.email = A.who;
  return VB_REQ().map(([k, l, ty, ph, ac]) => `<label class="vo-f"><span>${l} *</span><input data-voreq="${k}" type="${ty}" required value="${k === 'pw' ? '' : esc(P[k] || '')}" placeholder="${k === 'pw' && P.pwset ? '••••••••' : esc(ph)}" autocomplete="${ac}"></label>`).join('')
    + `${VB_ONB().map(([k, l, o]) => `<label class="vo-f"><span>${l}</span><select data-vosel="${k}" class="${P[k] ? 'on' : ''}"><option value="">${X('Add', 'Aggiungi')}</option>${o.map(v => `<option${P[k] === v ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>`).join('')}`; }
function vbOnb() { const A = vbAcct() || {}, P = Object.assign({}, A.prof || {}), ini = P.name ? esc(P.name[0].toUpperCase()) : VB_ICO.set;
  // a usual "edit profile" page: back, the avatar, the fields one under the other with their label above, save
  return `<button class="vo-back" data-vonbskip aria-label="${X('Back to the profile', 'Torna al profilo')}"><svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><div class="vb-main vb-page vo">
    <h1 class="vb-h1 xl">${X('Your profile', 'Il tuo profilo')}</h1>
    <div class="vo-av"><span class="vp-av">${ini}</span></div>
    ${vbProfFields(P)}
    <div class="vo-go"><button class="vb-btn" data-vonbok>${X('Save', 'Salva')}</button></div></div>`; }
document.addEventListener('change', e => { if (PAGE === 'visit' && e.target.matches('[data-vosel]')) e.target.classList.toggle('on', !!e.target.value); });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vonbok],[data-vonbskip]'); if (!t) return;
  if (t.dataset.vonbok !== undefined) { const A = vbAcct(), P0 = (A && A.prof) || {}; let bad = null;
    document.querySelectorAll('[data-voreq]').forEach(f => { const k = f.dataset.voreq, v = f.value.trim(), ok = vbReqOk(k, v) || (k === 'pw' && !v && P0.pwset); f.classList.toggle('err', !ok); if (!ok && !bad) bad = f; });
    if (bad) { bad.focus(); toast(X('Fill in name, surname, email and password', 'Compila nome, cognome, email e password')); return; }
    if (A) { const P = Object.assign({}, P0); document.querySelectorAll('[data-voreq]').forEach(f => { const k = f.dataset.voreq, v = f.value.trim(); if (k === 'pw') { if (v) P.pwset = 1; } else P[k] = v; });
      document.querySelectorAll('[data-vosel]').forEach(s => { if (s.value) P[s.dataset.vosel] = s.value; else delete P[s.dataset.vosel]; }); A.prof = P; try { localStorage.setItem(VBA_KEY, JSON.stringify(A)); } catch (x) {} } toast(X('Saved', 'Salvato')); }
  VS.onb = false; render(); });
// the profile saves itself as you answer: no Save button
document.addEventListener('change', e => { if (PAGE !== 'visit') return; const f = e.target.closest('.vp-form [data-vosel], .vp-form [data-voreq]'); if (!f) return; const A = vbAcct(); if (!A) return;
  const P = Object.assign({}, A.prof || {}); if (f.dataset.vosel) { if (f.value) P[f.dataset.vosel] = f.value; else delete P[f.dataset.vosel]; f.classList.toggle('on', !!f.value); }
  else { const k = f.dataset.voreq, v = f.value.trim(), ok = vbReqOk(k, v); f.classList.toggle('err', !ok); if (!ok) { if (k === 'pw' && !v && P.pwset) f.classList.remove('err'); else toast(k === 'email' ? X('Write a valid email', 'Scrivi un’email valida') : k === 'pw' ? X('The password needs at least 8 characters', 'La password deve avere almeno 8 caratteri') : X('This field is required', 'Questo campo è obbligatorio')); return; } if (k === 'pw') { P.pwset = 1; f.value = ''; f.placeholder = '••••••••'; } else P[k] = v; }
  A.prof = P; try { localStorage.setItem(VBA_KEY, JSON.stringify(A)); } catch (x) {} toast(X('Saved', 'Salvato')); const h = document.querySelector('.vp-id b'); if (h && P.name) h.textContent = [P.name, P.surname].filter(Boolean).join(' '); });
// routes kept in the Diary, finished or left halfway
function vbRSaved() { try { return JSON.parse(localStorage.getItem('asterism-vi-routes') || '[]'); } catch (x) { return []; } }
function vbExitAsk() { const L = VS.rover || (VS.ract && VS.ract.list) || [], at = Math.max(VS.ract ? VS.ract.i : 0, L.indexOf(VS.sel)) + 1;
  return `<div class="vb-xq" role="dialog" aria-modal="true"><div class="vb-xqc"><h2>${X('Leave the route?', 'Esci dal percorso?')}</h2><p>${X(`You have seen ${at} of ${L.length} stops. You can keep what you have done in your Diary.`, `Hai visto ${at} tappe su ${L.length}. Puoi tenere quello che hai fatto nel Diario.`)}</p>
    <button class="vb-btn" data-vrexs="1">${X('Save and exit', 'Salva ed esci')}</button><button class="vb-btn ghost" data-vrexs="0">${X('Exit without saving', 'Esci senza salvare')}</button><button class="vb-askx" data-vrexs="c">${X('Keep going', 'Continua il percorso')}</button></div></div>`; }
function vbSave() { return `${vbHead(X('Diary', 'Diario'))}<div class="vb-main vb-page"><button class="vb-back" data-vtab="diary">${X('Diary', 'Diario')}</button><h1 class="vb-h1 xl">${VS.psave ? X('Save the works', 'Salva le opere') : VS.pshare ? X('Share it with the curators', 'Condividilo con la curatela') : X('Save the diary', 'Salva il diario')}</h1>
  <p class="vb-sub">${VS.psave ? X('Create an account to keep the works you like and find them after the exhibition.', 'Crea un account per tenere le opere che ti colpiscono e ritrovarle dopo la mostra.') : (VS.pshare ? X('With an account the curators see your route, without your name, among the visits of the exhibition.', 'Con un account la curatela vede il tuo percorso, senza il tuo nome, tra le visite della mostra.') : X('With an account you find it after the exhibition.', 'Con un account lo ritrovi dopo la mostra.'))}</p>
  <form class="vb-form" data-vacct><input type="email" name="em" placeholder="Email" aria-label="Email" required><button class="vb-btn" type="submit">${X('Continue', 'Continua')}</button></form>
  <div class="vb-or"><span>${X('or', 'oppure')}</span></div>
  <div class="vb-form"><button class="vb-btn ghost" data-vsaved="Apple">${X('Continue with Apple', 'Continua con Apple')}</button><button class="vb-btn ghost" data-vsaved="Google">${X('Continue with Google', 'Continua con Google')}</button></div>
  <div class="vb-cta"><button class="vb-ul" data-vtab="${VS.psave ? 'map' : 'diary'}">${VS.psave ? X('Not now', 'Non ora') : X('Not now, the diary stays only on this phone', 'Non ora, il diario resta solo su questo telefono')}</button></div></div>${vbBar()}`; }
document.addEventListener('submit', e => { if (PAGE !== 'visit' || !e.target.matches('[data-vacct]')) return; e.preventDefault(); const em = (e.target.em.value || '').trim(); if (!em) return;
  try { localStorage.setItem(VBA_KEY, JSON.stringify({ who: em, share: !!VS.pshare })); } catch (x) {} vbSvPending(); VS.pshare = false; VS.save = false; VS.tab = 'set'; VS.ptab = 'me'; render(); });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vshare],[data-vlink]'); if (!t) return;
  if (t.dataset.vshare !== undefined) { const A = vbAcct(); vbAsked(1); if (!A) { VS.tab = 'diary'; VS.save = true; VS.pshare = true; render(); return; } A.share = !A.share; try { localStorage.setItem(VBA_KEY, JSON.stringify(A)); } catch (x) {} render(); return; }
  if (t.dataset.vlink !== undefined) { const d = { title: X('My route · In Minor Keys', 'Il mio percorso · In Minor Keys'), text: X('The route I followed in Room 2 of the Corderie, with Asterism.', 'Il percorso che ho fatto nella Sala 2 delle Corderie, con Asterism.'), url: location.href }; // the phone's own share sheet (messages, mail, social); where there is none, the link is copied
    if (navigator.share) navigator.share(d).catch(() => {}); else { try { navigator.clipboard.writeText(d.url); } catch (x) {} toast(X('Link copied', 'Link copiato')); } } });

function vbScan() { const live = viLive(), R = VS.rover || [], n = VS.home || R[0] || (live[0] && live[0].artist), w = vbW(n);
  // the prototype frames one QR: the work you are in front of. The frame scans, then that work alone appears under it
  return `${vbHead(X('Scan', 'Scansiona'), 1)}<div class="vb-main vb-scan"><p class="vb-sh">${X('Frame the QR next to the work', 'Inquadra il QR accanto all’opera')}</p><div class="vb-frame"><i class="vb-scanl" aria-hidden="true"></i></div>
    ${w ? `<button class="vb-found" data-vscan="${esc(w.artist)}">${w.img ? `<img src="${esc(w.img)}" alt="">` : ''}<span><em>${X('Work', 'Opera')} ${w.pos}</em><b>${esc(w.artist)}</b><small>${esc(Lw(w, 'work'))}</small></span><i class="vb-found-go">${X('Open', 'Apri')}</i></button>` : ''}</div>${vbBar()}`; }

function vbPop() { const n = VS.pop;
  return `<div class="vi-intro"><div class="vi-card vb-pop"><p class="vb-lab">${X('You scanned', 'Hai scansionato')}</p><h2>${esc(n)}</h2><p class="vi-itx">${X('It is not in your route. Do you want to add it?', 'Non è nel tuo percorso. Vuoi aggiungerla?')}</p>
    <button class="vb-btn" data-vpop="add">${X('Add it and continue from here', 'Aggiungila e prosegui da qui')}</button><button class="vb-btn ghost" data-vpop="keep">${X('Continue the route', 'Continua il percorso')}</button></div></div>`; }

/* ---------- about: what you can do and why it matters, then the grammar. The logo stays in the header, in orange ---------- */
function vbAbout() { const V = ASTVOCAB, F = dvFam(), ST = window.ASTMAP && ASTMAP.star;
  const ln = (type, c4) => `<svg viewBox="0 0 64 14" width="64" height="14" aria-hidden="true"><style>${V.CSS}</style>${V.thread([1, 7], [63, 7], { type, c4 }, { bend: 0, ra: .01, rb: .01, w: 1.5, contrast: F.con })}</svg>`;
  const ast = n => ST ? `<svg viewBox="-13 -13 26 26" width="26" height="26" class="vb-ast" aria-hidden="true">${ST([0, 0], n, 10, 1.7, 'ab' + n)}</svg>` : '';
  const sym = (s, name) => `<div class="ab-y"><span class="ab-s">${s}</span><span>${name}</span></div>`;
  return `<div class="vb-about" role="dialog" aria-label="About">${vbHead('About', false, true)}<div class="vb-main vb-page ab">
    <h1 class="ab-word">Asterism</h1>
    <p class="ab-lead">${X('In an exhibition every work is there for a reason, and stands next to others on purpose. That web of choices usually stays in the curators’ heads.', 'In una mostra ogni opera è lì per una ragione, e sta accanto alle altre per scelta. Quella rete di scelte di solito resta nella testa di chi cura.')}</p>
    <p class="ab-lead">${X('Asterism makes it visible. Every work becomes a star, every connection a ray, and the exhibition a sky you can read, follow and rewrite with your own route.', 'Asterism la rende visibile. Ogni opera diventa una stella, ogni connessione un raggio, e la mostra un cielo che puoi leggere, seguire e riscrivere con il tuo percorso.')}</p>
    <p class="ab-lead">${X('Your route, in turn, goes back to the curators: they see how people really move through the exhibition.', 'Il tuo percorso, a sua volta, torna a chi cura: vede come le persone attraversano davvero la mostra.')}</p>
    <p class="vb-lab ab-l0">${X('What you can do', 'Cosa puoi fare')}</p>
    <ol class="ab-rows">
      <li><b>01</b><span>${X('See who the work in front of you speaks with', 'Vedi con chi dialoga l’opera che hai davanti')}</span></li>
      <li><b>02</b><span>${X('Read why the curators placed it here', 'Leggi perché chi cura l’ha messa qui')}</span></li>
      <li><b>03</b><span>${X('Follow a route, or build one from a theme', 'Segui un percorso, o costruiscilo da un tema')}</span></li>
      <li><b>04</b><span>${X('Keep the diary of your visit, and share it', 'Tieni il diario della visita, e condividilo')}</span></li></ol>
    <section class="ab-leg"><p class="vb-lab">${X('How to read the map', 'Come leggere la mappa')}</p>
      <div class="ab-list">${sym(ast(5), X('A work', 'Un’opera'))}${sym(ast(8), X('More rays, more connections', 'Più raggi, più connessioni'))}</div>
      <p class="vb-lab">${X('What connects them', 'Cosa le unisce')}</p>
      <div class="ab-list">${['tema', 'materia', 'gesto', 'contesto'].map(c => sym(ln('line', c), vbCap(X(...CATW[c])))).join('')}</div>
      <p class="vb-lab">${X('How', 'Come')}</p>
      <div class="ab-list">${sym(ln('affinity', 'tema'), X('Affinity', 'Affinità'))}${sym(ln('contrast', 'tema'), X('Contrast', 'Contrasto'))}</div></section>
    <div class="vb-cta"><button class="vb-btn" data-vabout>${X('Back to the map', 'Torna alla mappa')}</button><button class="vb-ul" data-vintro="1">${X('See the introduction again', 'Rivedi l’introduzione')}</button></div>
  </div></div>`; }

function VISIT() {
  if (!VS.space) viEnter();
  // landing: the map first, as a plan, with the curators' route in orange; the work you scanned opens over it
  if (!VS.tab) { VS.tab = 'map'; VS.rgo = true; VS.space = 'room'; VS.view = 'constellation'; VS.rover = null; /* home: the work you scanned and its connections; routes start from the Route tab */ VS.rovl = X('The curators’ route', 'Il percorso della curatela'); if (VS.home) { vbDiaryAdd(VS.home, 'start'); VS.sel = VS.home; VS.wsx = false; } }
  if (VS.sheet === 1) { VS.tab = 'work'; VS.sheet = 0; }
  if (VS.tab !== 'route' || (!VS.ract && VS.rv !== 'plan')) { if (!VS.ract) { VS.route = false; VS.rlist = null; } }
  if (VS.tab === 'saved') { VS.tab = 'diary'; VS.dtab = 'saved'; }
  const body = VS.onb ? vbOnb() : VS.tab === 'work' ? vbWork() : VS.tab === 'route' ? (VS.rk2 != null ? vbRouteDetail() : vbRoutes()) : VS.tab === 'map' && VS.ract ? vbActive() : VS.tab === 'map' && VS.rend ? vbEnd() : VS.tab === 'diary' ? (VS.save ? vbSave() : vbDiary()) : VS.tab === 'scan' ? vbScan() : VS.tab === 'out' ? vbOut() : VS.tab === 'saved' ? vbSaved() : VS.tab === 'set' ? vbSettings() : VS.tab === 'expo' ? (VS.oth ? vbOthers() : vbExpo()) : vbMap();
  return `<div class="va vb tab-${VS.tab}" style="${dvVars()}">${body}${VS.about ? vbAbout() : ''}</div>${viIntro()}`; }

// the visitor's own route: typed word or tapped keyword
document.addEventListener('submit', e => { if (PAGE !== 'visit' || !e.target.matches('[data-vqform]')) return; e.preventDefault(); VS.q = (e.target.q.value || '').trim(); VS.rk2 = null; render(); });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; if (e.target.closest('[data-vqclear]')) { VS.q = ''; VS.rk2 = null; render(); return; } const b = e.target.closest('[data-vqk]'); if (!b) return; const k = b.dataset.vqk; VS.q = VS.q && VS.q.toLowerCase() === k.toLowerCase() ? '' : k; VS.rk2 = null; render(); });
document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t0 = e.target.closest('.vb-bar [data-vtab]'); if (t0) VS.oth = false; const t = e.target.closest('[data-vcnext],[data-vnextw],[data-vworkx],[data-vrgo],[data-vtab],[data-vabout],[data-vwork],[data-vrk2],[data-vrv],[data-vrstart],[data-vrnext],[data-vrexit],[data-vrexs],[data-vscan],[data-vpop],[data-vmore],[data-vscope],[data-vsave],[data-vsaved],[data-vintrofilt],[data-vspace],[data-vout],[data-voutback],[data-vendsave],[data-vendshare],[data-vendr]'); if (!t) return; const ds = t.dataset;
  const top = () => { const m = document.querySelector('.vb-main'); if (m) m.scrollTop = 0; };
  if (ds.vendsave !== undefined || ds.vendshare !== undefined) { const A = vbAcct(), share = ds.vendshare !== undefined;
    if (!A) { VS.pshare = share; VS.tab = 'diary'; VS.save = true; render(); top(); return; }
    if (share && !A.share) { A.share = true; try { localStorage.setItem(VBA_KEY, JSON.stringify(A)); } catch (x) {} }
    toast(share ? X('Prototype · shared with the curators', 'Prototipo · condiviso con la curatela') : X('Prototype · saved in your diary', 'Prototipo · salvato nel diario')); render(); return; }
  if (ds.vendr !== undefined) { VS.rend = { lab: VS.rovl || '', list: (VS.rover || []).slice() }; VS.rover = null; VS.tab = 'map'; render(); top(); return; }
  if (ds.vout !== undefined) { VS.out = { n: ds.vout, from: ds.vfrom2 || '', r: ds.vr || '', back: VS.tab }; VS.tab = 'out'; render(); top(); return; }
  if (ds.voutback !== undefined) { VS.tab = (VS.out && VS.out.back) || 'map'; render(); top(); return; }
  if (ds.vspace !== undefined) { VS.scope = false; if (!VS.filt) render(); return; }
  if (ds.vabout !== undefined) { VS.about = !VS.about; render(); return; }
  if (ds.vscope !== undefined) { VS.scope = !VS.scope; render(); return; }
  if (ds.vintrofilt !== undefined) { VS.intro = 0; try { sessionStorage.setItem('asterism-vi-intro', '1'); } catch (x) {} VS.tab = 'map'; VS.filt = true; render(); return; }
  if (ds.vmore !== undefined) { VS.more = !VS.more; render(); return; }
  if (ds.vcnext !== undefined) { const tr = document.querySelector('[data-vwtrack]'), c = tr && tr.children[+ds.vcnext]; if (c) tr.scrollTo({ left: c.offsetLeft - tr.offsetLeft - (tr.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' }); return; }
  if (ds.vnextw !== undefined) { VS.sel = ds.vnextw; VS.more = false; VS.about = false; VBLAST = null; VBCX = null; VBHOLD = false; PZ.x = PZ.y = 0; PZ.s = 1; viHist(); render(); const pb = document.querySelector('.vb-wpanel .vb-main'); if (pb) pb.scrollTop = 0; return; }
  if (ds.vworkx !== undefined) { VBHOLD = true; VS.tab = VS.back && VS.back !== 'work' ? VS.back : 'map'; VS.back = null; /* back where you were (the route, the diary…), not the map */ VS.more = false; render(); return; }
  if (ds.vwork !== undefined && e.target.closest('[data-vsvw]')) return; // the save button on a card saves, it does not open
  if (ds.vwork !== undefined) { if (VS.tab !== 'work') VS.back = VS.tab; VBGROW = VS.tab !== 'work'; const gc = VBGROW && t.closest('.vb-wc, .vb-wsh'), gr = gc && (t.closest('.vb-wsh') || gc).getBoundingClientRect(); setTimeout(() => { VBGROW = false; }, 0); VS.sel = ds.vwork; VS.tab = 'work'; VS.more = false; VS.about = false; viHist(); render(); top(); vbGrowFrom(gr); return; }
  if (ds.vrk2 !== undefined) { VS.rk2 = ds.vrk2 === '' && !ds.vtab ? null : ds.vrk2; if (ds.vtab) { VS.rk2 = null; VS.rend = null; } VS.rv = 'plan'; VS.tab = 'route'; render(); top(); return; }
  if (ds.vtab !== undefined) { VS.tab = ds.vtab; VS.rend = null; VS.about = false; VS.filt = false; VS.scope = false; VS.save = false; if (!VS.ract) { VS.route = false; VS.rlist = null; if (!VS.sel) VS.sel = VS.home; }
    if (ds.vfrom) { VS.from = ds.vfrom; VS.rk2 = null; VS.rend = null; }
    if (VS.tab === 'map' && !VS.ract) { VS.view = VS.view || 'constellation'; PZ.x = PZ.y = 0; PZ.s = 1; }
    render(); top(); return; }
  if (ds.vrv !== undefined) { VS.rv = ds.vrv; PZ.x = PZ.y = 0; PZ.s = 1; render(); return; }
  // the route on the map: start it straight away, from the work you are at if it is on the route (changing it comes later, from the route itself or from Route in the bar)
  if (ds.vrgo !== undefined) { const L = (VS.rover || []).slice(); if (!L.length) return; const i = Math.max(0, L.indexOf(VS.home)); VS.ract = { lab: VS.rovl || X('Route', 'Percorso'), list: L, i }; VS.tab = 'route'; VS.rk2 = null; VS.rv = 'list'; vbDiaryAdd(L[i], 'tappa'); PZ.x = PZ.y = 0; PZ.s = 1; render(); return; }
  if (ds.vrstart !== undefined) { const from = VS.from || VS.sel || VS.home, g = vbGroups(from).find(x => x.k === ds.vrstart); if (!g) return;
    VS.rover = g.list.slice(); VS.rovl = g.lab;
    VS.ract = { lab: g.lab, list: g.list.slice(), i: 0 }; VS.rk2 = null; VS.rv = 'list'; VS.tab = 'map'; VS.rend = null; /* the Route tab only chooses: the route itself is walked on the map */ vbDiaryAdd(g.list[0], 'tappa'); PZ.x = PZ.y = 0; PZ.s = 1; render(); return; }
  if (ds.vrnext !== undefined) { const R = VS.ract; if (!R) return;
    if (R.i < R.list.length - 1) { R.i++; vbDiaryAdd(R.list[R.i], 'tappa'); }
    else { VS.rend = { lab: R.lab, list: R.list }; VS.ract = null; VS.rover = null; VS.rdone = (VS.rdone || 0) + 1; VS.route = false; VS.rlist = null; VS.view = 'constellation'; }
    render(); return; }
  if (ds.vrexit !== undefined) { VS.rxq = true; render(); return; }
  if (ds.vrexs !== undefined) { const how = ds.vrexs; VS.rxq = false; if (how === 'c') { render(); return; }
    if (how === '1') { const L = VS.rover || (VS.ract && VS.ract.list) || [], at = Math.max(VS.ract ? VS.ract.i : 0, L.indexOf(VS.sel)), seen = L.slice(0, at + 1);
      const RS = vbRSaved(); RS.unshift({ lab: VS.rovl || (VS.ract && VS.ract.lab) || X('Route', 'Percorso'), list: seen, total: L.length, at: Date.now() }); try { localStorage.setItem('asterism-vi-routes', JSON.stringify(RS.slice(0, 30))); } catch (x) {}
      toast(X('Route saved in your Diary', 'Percorso salvato nel Diario')); }
    VS.rover = null; VS.ract = null; VS.route = false; VS.rlist = null; VS.view = 'constellation'; VS.tab = 'map'; render(); return; }
  if (ds.vscan !== undefined) { const n = ds.vscan, R = VS.ract;
    if (R) { const k = R.list.indexOf(n); if (k >= 0) { R.i = k; vbDiaryAdd(n, 'tappa'); VS.tab = 'route'; } else { VS.pop = n; VS.tab = 'route'; } render(); return; }
    VS.home = n; VS.sel = n; VS.from = n; VS.rk2 = null; VS.rend = null; vbDiaryAdd(n, 'scan'); VS.tab = 'work'; VS.wsx = false; VS.more = false; VBLAST = null; VBCX = null; viHist(); render(); return; } // the scanned work opens in its window, the map centred on it
  if (ds.vpop !== undefined) { const R = VS.ract, n = VS.pop; VS.pop = '';
    if (ds.vpop === 'add' && R) { vbDiaryAdd(n, 'added'); const rest = R.list.slice(R.i + 1).filter(x => x !== n); const ord = window.ASTMAP && ASTMAP.order ? ASTMAP.order(viApi(), [n, ...rest], n) : [n, ...rest];
      R.list = [...R.list.slice(0, R.i + 1), ...ord]; R.i++; VS.home = n; }
    render(); return; }
  if (ds.vsave !== undefined) { VS.tab = 'diary'; VS.save = true; VS.pshare = ds.vpshare !== undefined; render(); top(); return; }
  if (ds.vsaved !== undefined) { try { localStorage.setItem(VBA_KEY, JSON.stringify({ who: ds.vsaved || 'Account', share: !!VS.pshare })); } catch (x) {} vbSvPending(); VS.pshare = false; VS.save = false; VS.tab = 'set'; VS.ptab = 'me'; render(); return; }
});

// on a computer: the label of a work with its QR, to be framed with a real phone (the visitor's side is tried on a phone)
let VSH = -1;
function viShell() { const live = viLive(); if (VSH < 0) { const c = n => dvLinks().filter(l => l.a === n || l.b === n).length; VSH = live.reduce((b, w, i) => c(w.artist) > c(live[b].artist) ? i : b, 0); } const w = live[VSH] || live[0]; if (!w) return '';
  const url = location.origin + location.pathname + '?opera=' + w.pos;
  return `<div class="vsh-scr" style="${dvVars()}"><div class="vsh-l"><p class="vi-chip">${X('Visitor side', 'Lato visitatore')}</p><h1>${X('Frame the QR with your phone', 'Inquadra il QR col telefono')}</h1>
    <a class="vsh-re" href="?opera=${w.pos}">${X('Or try it here on the computer', 'Oppure provalo qui sul computer')}</a></div>
    <div class="vsh-r"><div class="vsh-lab"><span class="vs-n">${w.pos}</span><b>${esc(w.artist.toUpperCase())}</b><i>${esc(Lw(w, 'work'))}</i><svg viewBox="0 0 100 100" width="210" height="210" aria-label="QR">${dlQrPath(url, 0, 0, 100)}</svg></div>
      <div class="vs-pick vsh-pick"><button data-vshw="-1" aria-label="${X('Previous work', 'Opera precedente')}">‹</button><span>${X('Work', 'Opera')} ${w.pos} / ${live.length}</span><button data-vshw="1" aria-label="${X('Next work', 'Opera successiva')}">›</button></div></div></div>`; }
// the label is shown when the page is opened on a computer without a work: with a work (the link above) the app opens, in a phone-wide column
const VI_SHELL = () => PAGE === 'visit' && !VI_FRAMED && window.innerWidth > 760 && !VS.n && !VS.sala && !window.AST_PREVIEW;
document.addEventListener('click', e => { const t = PAGE === 'visit' && e.target.closest('[data-vshw]'); if (!t) return; const n = viLive().length; VSH = (VSH + +t.dataset.vshw + n) % n; document.querySelector('main.content').innerHTML = viShell(); });

document.addEventListener('click', e => { if (PAGE !== 'visit') return; const t = e.target.closest('[data-vnav],[data-vroutepick],[data-vrk],[data-vopen],[data-vroutestart],[data-vlang],[data-vintro],[data-vview],[data-vfilt],[data-vspace],[data-vcat],[data-vtype],[data-vreset],[data-vsel],[data-vhl],[data-vn],[data-node],[data-onode],[data-link],[data-vsheet],[data-vroute]'); if (!t) return; const ds = t.dataset;
  if (ds.vlang !== undefined) { try { localStorage.setItem('asterism-lang', ITL ? 'en' : 'it'); sessionStorage.setItem('asterism-vi-noload', 1); if (VS.intro) sessionStorage.setItem('asterism-vi-step', VS.intro); } catch (x) {} location.reload(); return; }
  if (ds.vintro !== undefined) { VS.intro = +ds.vintro; if (!VS.intro) { try { sessionStorage.setItem('asterism-vi-intro', '1'); } catch (x) {} } render(); return; }
  if (ds.vsheet !== undefined) { VS.sheet = +ds.vsheet; render(); const f = document.querySelector('.va-full'); if (f) f.scrollTop = 0; return; }
  if (ds.vview !== undefined) { VS.view = ds.vview; VBCX = null; PZ.x = PZ.y = 0; PZ.s = 1; render(); return; }
  if (ds.vfilt !== undefined) { VS.filt = !VS.filt; render(); return; }
  if (ds.vspace !== undefined) { VS.space = ds.vspace; PZ.x = PZ.y = 0; PZ.s = 1; viHist(); vbFRender(); return; }
  if (ds.vnav) { const v = ds.vnav; VS.sheet = 0; VS.filt = false; PZ.x = PZ.y = 0; PZ.s = 1;
    if (v === 'all') { VS.route = false; VS.rlist = null; VS.space = 'all'; }
    if (v === 'home') { VS.route = false; VS.rlist = null; VS.space = 'room'; if (VS.home) VS.sel = VS.home; VS.view = 'constellation'; }
    if (v === 'route') { VS.route = true; VS.rlist = null; VS.rname = ''; VS.space = 'room'; VS.view = 'plan'; }
    viHist(); render(); return; }
  if (ds.vrk !== undefined) { VS.sheetFrom = VS.sheet || 1; VS.rk = ds.vrk; VS.sheet = 3; render(); const f = document.querySelector('.va-full'); if (f) f.scrollTop = 0; return; }
  if (ds.vopen !== undefined) { VS.sel = ds.vopen; VS.hl = ''; if (viInRoom(ds.vopen)) { VS.sheet = 1; } else { VS.sheet = 0; VS.space = 'all'; } viHist(); render(); const f = document.querySelector('.va-full'); if (f) f.scrollTop = 0; return; }
  if (ds.vroutestart !== undefined) { const g = VI_GROUPS[ds.vroutestart]; VS.route = true; VS.rlist = ds.vroutestart && g ? g.list : null; VS.rname = ds.vroutestart && g ? g.lab : ''; VS.space = 'room'; VS.view = 'plan'; VS.sheet = 0; if (g && g.list[1]) VS.sel = g.list[1]; PZ.x = PZ.y = 0; PZ.s = 1; viHist(); render(); return; }
  if (ds.vroutepick !== undefined) { const g = ds.vroutepick && VI_GROUPS[ds.vroutepick]; VS.route = true; VS.rlist = g ? g.list : null; VS.rname = g ? g.lab : ''; VS.space = 'room'; VS.view = 'plan'; VS.sheet = 0; PZ.x = PZ.y = 0; PZ.s = 1; viHist(); render(); return; }
  if (ds.vroute !== undefined) { VS.route = !VS.route; if (VS.route) { VS.view = 'plan'; PZ.x = PZ.y = 0; PZ.s = 1; } vbFRender(); return; }
  if (ds.vcat !== undefined) { const c = ds.vcat; VS.cats = VS.cats.includes(c) ? VS.cats.filter(x => x !== c) : [...VS.cats, c]; vbFRender(); return; }
  if (ds.vtype !== undefined) { const c = ds.vtype; VS.types = VS.types.includes(c) ? VS.types.filter(x => x !== c) : [...VS.types, c]; vbFRender(); return; }
  if (ds.vreset !== undefined) { VS.cats = null; VS.types = null; S.mapCat = (window.AST_PUB || {}).mapCat; S.mapType = (window.AST_PUB || {}).mapType; VS.cats = dvMapCats().slice(); VS.types = dvMapTypes().slice(); render(); return; }
  if (ds.vhl !== undefined) { VS.hl = ds.vhl; VS.sheet = 0; if (!viInRoom(VS.hl) && VS.space !== 'all') VS.space = 'all'; render(); return; }
  if (ds.link !== undefined) { const l = [...(S.links || []), ...(S.xlinks || [])].find(x => x.id === ds.link); if (l && (l.a === VS.sel || l.b === VS.sel)) { VS.hl = l.a === VS.sel ? l.b : l.a; render(); } return; }
  // a star, or the arrow of a row: that work becomes the chosen one (from another room, the whole exhibition opens)
  const n = ds.vsel !== undefined ? ds.vsel : ds.vn !== undefined ? ds.vn : ds.node !== undefined ? ds.node : ds.onode; if (n === undefined) return;
  if (n === VS.sel && ds.vsel === undefined) { VS.sheet = 1; render(); return; }
  VS.sel = n; VS.hl = ''; VS.sheet = 0; VS.wsx = false; if (!viInRoom(n)) VS.space = 'all';
  viHist(); render(); });
document.addEventListener('keydown', e => { if (PAGE === 'visit' && e.key === 'Escape' && (VS.filt || VS.sheet)) { VS.filt = false; VS.sheet = 0; render(); } });

/* ---------- pages ---------- */
const PAGES = {
  login() {
    if (ACC && ACC.on && !NEXT_NEW) { location.replace('account.html'); return ''; }
    head(X('Log in', 'Accedi'), '');
    const t = AF.tab, f = (k, lb, type = 'text', ac = '', ph = '') => `<label class="ac-f"><span class="lab">${lb}</span><input data-af="${k}" type="${type}" ${ac ? `autocomplete="${ac}"` : ''} placeholder="${esc(ph)}" ${type === 'password' ? '' : ''}></label>`;
    const form = t === 'in' ? `${f('email', 'Email', 'email', 'username')}${f('pw', 'Password', 'password', 'current-password')}
        <button class="btn primary ac-go" data-acin>${X('Log in', 'Accedi')}</button><button class="txt-btn ac-forgot" data-acforgot>${X('Forgot your password?', 'Password dimenticata?')}</button>`
      : `${f('name', X('Name and surname', 'Nome e cognome'), 'text', 'name')}${f('email', 'Email', 'email', 'email')}${f('inst', X('Institution', 'Istituzione'), 'text', 'organization', X('e.g. La Biennale di Venezia', 'es. La Biennale di Venezia'))}
        <label class="ac-f"><span class="lab">${X('Role', 'Ruolo')}</span><select data-af="role">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}">${X(...r)}</option>`).join('')}</select></label>
        <div class="ac-f"><span class="lab">${X('Your asterism', 'Il tuo asterisco')}</span>${shapePick(AF_SHAPE.k || 'eight')}</div>
        ${f('pw', 'Password', 'password', 'new-password', X('At least 8 characters', 'Almeno 8 caratteri'))}
        <label class="ac-ck"><input type="checkbox" data-af="ok"><span>${X('I accept the terms and the privacy notice', 'Accetto i termini e l’informativa sulla privacy')}</span></label>
        <button class="btn primary ac-go" data-acup>${X('Create the account', 'Crea l’account')}</button>`;
    return `<div class="ac-login"><div class="ac-card">
      <div class="ac-tabs" role="tablist">${[['in', X('Log in', 'Accedi')], ['up', X('Create an account', 'Crea un account')]].map(([k, l]) => `<button role="tab" class="${t === k ? 'on' : ''}" aria-selected="${t === k}" data-actab="${k}">${l}</button>`).join('')}</div>
      <div class="ac-form">${form}</div>
</div>
</div>`;
  },
  account() {
    if (!ACC || !ACC.on) { location.replace('login.html'); return ''; }
    head(X('Account', 'Account'), X('Your exhibitions and the people you build them with.', 'Le tue mostre e le persone con cui le costruisci.'));
    const d = det() || {}, started = S.ex.files.length || S.wo.works.length, ns = nextStep(), pub = S.pub && S.pub.at;
    const STEP_IT = ['Mostra', 'Spazi', 'Opere', 'Verifica', 'Mappa', 'Convalida', 'Stile', 'Download', 'Pubblica', 'Analisi'];
    const sec = (no, t, body, note = '') => `<section class="ac-sec"><div class="ac-sh"><span class="no">${no}/</span><h2>${t}</h2></div><div class="ac-body">${body}</div></section>`;
    const proj = started ? `<article class="ac-proj">${miniGrid()}<div class="ac-pt"><p class="lab">${pub ? X('Online', 'Online') : X('In progress', 'In lavorazione')}</p><h3>${esc(d.title || X('New exhibition', 'Nuova mostra'))}</h3>
        <p class="t-body m">${esc((d.institution || '').split('·').map(x => x.trim()).filter(Boolean).slice(-1)[0] || '')}${d.dates ? ' · ' + esc(d.dates) : ''}</p>
        <p class="t-body">${X(`${doneCount()} of ${doneTotal()} done`, `${doneCount()} su ${doneTotal()} completati`)} · ${doneCount() >= doneTotal() ? X('all steps completed', 'tutte le fasi completate') : X('next: ', 'prossima: ') + String(ns + 1).padStart(2, '0') + ' ' + (ITL ? STEP_IT[ns] : STEPS[ns])}</p>
        ${S.savedAt ? `<p class="t-body m ac-saved">${(() => { const t = new Date(S.savedAt); return X('Last change ', 'Ultima modifica ') + t.toLocaleDateString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + X(', ', ', alle ') + t.toLocaleTimeString(ITL ? 'it-IT' : 'en-GB', { hour: '2-digit', minute: '2-digit' }); })()}</p>` : ''}
        <div class="ac-act">${doneCount() >= doneTotal() ? `<a class="btn" href="publish.html">${X('Open', 'Apri')} →</a>` : `<a class="btn" href="${LINKS[ns + 1]}">${X('Continue', 'Riprendi')} →</a>`}${pub ? `<a class="btn primary" href="insights.html">${X('See the insights of this exhibition', 'Vedi le analisi di questa mostra')}</a><a class="txt-btn" href="visita.html" target="_blank" rel="noopener">${X('Public map', 'Mappa pubblica')} ↗</a>` : ''}</div>
        ${pub ? '' : `<p class="t-body m ac-later">${X('The insights arrive after publishing, from the first day the exhibition is open.', 'Le analisi arrivano dopo la pubblicazione, dal primo giorno di apertura della mostra.')}</p>`}</div></article>` : '';
    const pro = ACC.plan === 'pro', full = started && !pro;
    const newCard = `<article class="ac-proj ac-new ${full ? 'ac-lock' : ''}">${(AF.newConfirm === 'pro' || (AF.newConfirm && full)) ? `<p class="lab">Pro</p><p class="t-body">${X('The first exhibition is free. To work on more than one, switch to Pro: unlimited exhibitions, and the ones already closed stay in your archive with their insights.', 'La prima mostra è gratuita. Per lavorare a più mostre passa a Pro: mostre illimitate, e quelle già chiuse restano nel tuo archivio con le loro analisi.')}</p><div class="ac-act"><button class="btn primary" data-acpro="1">${X('Switch to Pro', 'Passa a Pro')}</button><button class="txt-btn" data-acnew="0">${X('Not now', 'Non ora')}</button></div>`
      : AF.newConfirm ? `<p class="t-body">${X('In the prototype you work on one exhibition at a time: a new one replaces the current one.', 'Nel prototipo si lavora a una mostra alla volta: una nuova sostituisce quella attuale.')}</p><div class="ac-act"><a class="btn primary" href="exhibition.html?new">${X('Yes, start a new one', 'Sì, inizia una nuova')}</a><button class="txt-btn" data-acnew="0">${X('Cancel', 'Annulla')}</button></div>`
      : `<button class="ac-plus" data-acnew="1">${PLUS}<span>${X('New exhibition', 'Nuova mostra')}</span></button><p class="t-body m ac-plan">${pro ? X('Pro: unlimited exhibitions.', 'Pro: mostre illimitate.') : full ? X('Your free exhibition is in use. For another one, switch to Pro.', 'La mostra gratuita è già in uso. Per un’altra, passa a Pro.') : X('The first exhibition is free.', 'La prima mostra è gratuita.')}</p>`}</article>`;
    const planNote = pro ? `${X('Plan: Pro, unlimited exhibitions.', 'Piano: Pro, mostre illimitate.')} <button class="txt-btn" data-acpro="0">${X('Back to the free plan', 'Torna al piano gratuito')}</button>` : `${X('Plan: free, the first exhibition is included.', 'Piano: gratuito, la prima mostra è inclusa.')} <button class="txt-btn" data-acnew="pro">${X('Switch to Pro', 'Passa a Pro')}</button>`;
    ACC.team = ACC.team || [];
    const team = `<ul class="ac-team"><li><span class="ac-av ast">${astIcon(myShape(), 2.4)}</span><span><b>${esc(ACC.name)}</b><span class="m">${esc(ACC.email)}</span></span><span class="m">${X('Owner', 'Proprietario/a')}</span><span></span></li>
      ${ACC.team.map((m, i) => `<li><span class="ac-av o">${esc(m.email[0].toUpperCase())}</span><span><b>${esc(m.email)}</b><span class="m">${X('Invitation sent', 'Invito inviato')}${m.at ? ' · ' + new Date(m.at).toLocaleDateString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short' }) : ''}</span></span>
        <select data-acrole="${i}" aria-label="${X('Role', 'Ruolo')}">${Object.entries(TEAM_ROLES).map(([k, r]) => `<option value="${k}" ${m.role === k ? 'selected' : ''}>${X(r[0], r[1])}</option>`).join('')}</select><button class="txt-btn" data-acrm="${i}">${X('Remove', 'Rimuovi')}</button></li>`).join('')}</ul>
      <div class="ac-inv"><input data-acinv type="email" placeholder="${X('Email of a colleague', 'Email di un collega')}" value="${esc(AF.invite)}"><select data-acinvrole>${Object.entries(TEAM_ROLES).map(([k, r]) => `<option value="${k}">${X(r[0], r[1])}</option>`).join('')}</select><button class="btn" data-acinvgo>${X('Invite', 'Invita')}</button></div>
      <p class="ac-rh" data-acrh>${X(TEAM_ROLES.edit[2], TEAM_ROLES.edit[3])}</p>`;
    const ED = !!S.acEdit, pf = (k, lb, v, type = 'text') => ED ? `<label class="ac-f"><span class="lab">${lb}</span><input data-acp="${k}" type="${type}" value="${esc(v || '')}"></label>` : `<div class="ac-f ac-ro"><span class="lab">${lb}</span><span class="v">${esc(v || '—')}</span></div>`;
    const profile = `<div class="ac-prof">${pf('name', X('Name and surname', 'Nome e cognome'), ACC.name)}${pf('email', 'Email', ACC.email, 'email')}${pf('inst', X('Institution', 'Istituzione'), ACC.inst)}
      ${ED ? `<label class="ac-f"><span class="lab">${X('Role', 'Ruolo')}</span><select data-acp="role">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${ACC.role === k ? 'selected' : ''}>${X(...r)}</option>`).join('')}</select></label>` : `<div class="ac-f ac-ro"><span class="lab">${X('Role', 'Ruolo')}</span><span class="v">${ROLES[ACC.role] ? X(...ROLES[ACC.role]) : '—'}</span></div>`}</div>
      <div class="ac-edit">${ED ? `<button type="button" class="btn" data-acedit="0">${X('Done', 'Fatto')}</button>` : `<button type="button" class="btn ghost" data-acedit="1">${X('Edit', 'Modifica')}</button>`}</div>
      <div class="ac-f ac-prof-sh"><span class="lab">${X('Your asterism', 'Il tuo asterisco')}</span>${shapePick(myShape())}</div>`;
    const P = ACC.prefs = Object.assign({ report: 'weekly' }, ACC.prefs || {});
    const chip = (k, v, lb) => `<button type="button" class="chip ${P[k] === v ? 'on' : ''}" data-acpref="${k}|${v}" aria-pressed="${P[k] === v}">${lb}</button>`;
    const prefs = `<p class="lab">${X('Language of the interface', 'Lingua dell’interfaccia')}</p><div class="dl-chips"><button type="button" class="chip ${ITL ? '' : 'on'}" data-aclang="en">English</button><button type="button" class="chip ${ITL ? 'on' : ''}" data-aclang="it">Italiano</button></div>
      <p class="lab ac-pl">${X('Insights by email', 'Analisi via email')}</p><div class="dl-chips">${chip('report', 'never', X('Never', 'Mai'))}${chip('report', 'weekly', X('Every week', 'Ogni settimana'))}${chip('report', 'end', X('At the closing', 'Alla chiusura'))}</div>`;
    const out = `<div class="ac-out"><button class="btn" data-acout>${X('Log out', 'Esci')}</button><button class="txt-btn ac-del" data-acdel="1">${X('Delete the account', 'Elimina l’account')}</button></div>`;
    return `<div class="ac">${sec('01', X('Your exhibitions', 'Le tue mostre'), `<div class="ac-projs">${proj}${newCard}</div>`, planNote)}
      ${sec('02', X('Team', 'Team'), team, X('The people who build the exhibition with you. Only who can validate can publish: the curatorial responsibility stays with them.', 'Le persone che costruiscono la mostra con te. Solo chi può convalidare può pubblicare: la responsabilità curatoriale resta a loro.'))}
      ${sec('03', X('Profile', 'Profilo'), profile)}${sec('04', X('Preferences', 'Preferenze'), prefs)}${out}</div>`;
  },
  publish() {
    head(X('Publish', 'Pubblica'), X('Choose address and languages: Asterism puts the map online, reachable from the QR codes.', 'Scegli indirizzo e lingue: Asterism mette online la mappa, raggiungibile dai QR code.'));
    const c = PUB(), v = VAL(), live = S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos), pub = S.pub && S.pub.at, locked = !!pub;
    if (!live.length) return `<p class="t-body-l" style="padding:24px 0">${X('Add the works in 3 Works first.', 'Prima aggiungi le opere in 3 Opere.')} <a class="link" href="works.html">${X('Go to works', 'Vai alle opere')}</a></p>`;
    const qrOld = S.dl && S.dl.at && S.dl.slug && S.dl.slug !== c.slug;
    const ready = mapOk();
    const grp = (no, t, body, note = '') => `<div class="dl-g"><p class="sty-h"><span class="no">${no}/</span>${t}</p>${body}</div>`;
    const chip = (k, val, lb, on) => `<button type="button" class="chip ${on ? 'on' : ''}" data-pub="${k}|${val}" aria-pressed="${on}">${lb}</button>`;
    const state = pub ? (pubChanged() ? `<p class="t-body-l"><b>${X('Published', 'Pubblicata')}</b> ${X('on', 'il')} ${new Date(S.pub.at).toLocaleDateString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long' })}, ${X('then changed: publish the changes.', 'poi modificata: pubblica le modifiche.')}</p><button class="btn primary" data-pubgo>${X('Publish the changes', 'Pubblica le modifiche')}</button>`
        : `<p class="t-body-l"><b>${X('Online', 'Online')}</b> ${X('since', 'dal')} ${new Date(S.pub.at).toLocaleDateString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · <a class="link" href="visita.html" target="_blank" rel="noopener">${pubHost()}</a></p>`)
      + `<div class="pb-after"><p class="lab">${X('Now you can', 'Ora puoi')}</p>
        <div class="pb-acts"><a class="btn" href="map.html">${X('Edit and publish again', 'Modificarla e ripubblicarla')}</a><button class="btn" data-pubstop>${X('Take it offline', 'Toglierla dalla rete')}</button><button class="btn pb-delbtn" data-pubdel>${X('Delete the project', 'Eliminare il progetto')}</button></div>
        <p class="t-body m">${X('Changes you make in the other steps stay in draft until you publish them again from here.', 'Le modifiche che fai nelle altre fasi restano in bozza finché non le ripubblichi da qui.')}</p></div>`
      : '';
    const left = `<div class="pb-ctl">
      ${grp('01', X('Address', 'Indirizzo'), `<label class="pb-url ${locked ? 'locked' : ''}"><span>asterism.app/</span><input data-pubslug value="${esc(c.slug)}" ${locked ? 'disabled' : ''} aria-label="${X('Address of the exhibition', 'Indirizzo della mostra')}" spellcheck="false"><span>/sala-2</span></label>`,
        locked ? X('Fixed: it is in the printed QR codes.', 'Fissato: è nei QR stampati.') : X('It is in every QR code: after publishing it cannot change.', 'È in ogni QR code: dopo la pubblicazione non cambia più.'))}
      ${grp('02', X('Who sees it', 'Chi la vede'), `<div class="dl-chips">${chip('vis', 'all', X('Everyone', 'Tutti'), c.vis === 'all')}${chip('vis', 'link', X('Only with the QR or the link', 'Solo con il QR o il link'), c.vis === 'link')}${chip('vis', 'team', X('Only the curators', 'Solo la curatela'), c.vis === 'team')}</div>`,
        { all: X('Search engines can find it too.', 'La trovano anche i motori di ricerca.'), link: X('Not listed by search engines.', 'Non compare nei motori di ricerca.'), team: X('A preview for the curators only.', 'Un’anteprima solo per la curatela.') }[c.vis])}

      ${grp('03', X('Languages', 'Lingue'), (() => {
        if (c.langs.length > PUB_MAX) c.langs = c.langs.slice(0, PUB_MAX);
        const full = c.langs.length >= PUB_MAX, shown = [...new Set(['it', 'en'].concat(c.langs))];
        const one = k => { const on = c.langs.includes(k); return `<button type="button" class="chip ${on ? 'on' : ''}" data-pub="lang|${k}" aria-pressed="${on}" ${!on && full ? 'disabled' : ''}>${PUB_LANGS[k] || k}</button>`; };
        const rest = Object.keys(PUB_LANGS).filter(k => !shown.includes(k)).sort((a, b) => PUB_LANGS[a].localeCompare(PUB_LANGS[b]));
        const other = PUB_OTHER && !full
          ? `<select class="pb-lsel" data-publang aria-label="${X('Other language', 'Altra lingua')}"><option value="">${X('Choose a language', 'Scegli una lingua')}</option>${rest.map(k => `<option value="${k}">${PUB_LANGS[k]}</option>`).join('')}</select>`
          : `<button type="button" class="chip" data-publother ${full ? 'disabled' : ''}>${X('Other', 'Altra')} +</button>`;
        return `<div class="dl-chips">${shown.map(one).join('')}${other}</div>`;
      })(), X('The phone opens in the visitor’s language, if it is one of these.', 'Il telefono si apre nella lingua del visitatore, se è una di queste.'))}
      ${grp('04', X('When', 'Quando'), `<div class="pb-when"><div class="pb-dates"><label><span class="lab">${X('From', 'Dal')}</span><input type="date" data-pubdate="from" value="${esc(c.from)}"></label><label><span class="lab">${X('To', 'Al')}</span><input type="date" data-pubdate="to" value="${esc(c.to)}"></label></div></div>`, '')}
      <div class="dl-g pb-go">${state}${qrOld ? `<p class="t-body m">${X('The QR codes you downloaded point to an older address: download them again.', 'I QR code scaricati puntano a un indirizzo precedente: riscaricali.')} <a class="link" href="download.html">${X('Download', 'Scarica')}</a></p>` : ''}</div></div>`;
    // no phone preview here: at that size it said nothing (the visitor's page is tried on a real phone)
    return `<div class="pb pb-solo">${left}</div>`;
  },
  insights() {
    head(X('Insights', 'Analisi'), X('Open the data: Asterism shows where visitors start and which threads they follow.', 'Apri i dati: Asterism mostra da dove parte il pubblico e quali legami segue.'));
    const live = S.wo.works.filter(w => !w.removed && w.pos);
    if (!live.length || !(S.pub && S.pub.at)) return `<div class="in-wait"><p class="t-body-l">${X('The insights arrive after the exhibition is published, from its first day open to the public.', 'Le analisi arrivano dopo la pubblicazione della mostra, dal suo primo giorno di apertura al pubblico.')}</p><a class="btn" href="${live.length ? 'publish.html' : 'works.html'}">${live.length ? X('Go to Publish', 'Vai a Pubblica') : X('Add the works', 'Aggiungi le opere')} →</a></div>`;
    const d = insData(), fmt = n => n.toLocaleString(ITL ? 'it-IT' : 'en-GB'), pct = x => Math.round(x * 100) + '%';
    const period = `<div class="dl-chips">${[['week', X('Last 7 days', 'Ultimi 7 giorni')], ['month', X('Last 30 days', 'Ultimi 30 giorni')], ['all', X('Whole exhibition', 'Tutta la mostra')]].map(([k, t]) => `<button type="button" class="chip ${INS.period === k ? 'on' : ''}" data-ins="${k}" aria-pressed="${INS.period === k}">${t}</button>`).join('')}</div>`;
    const sim = `<div class="in-sim"><span class="in-tag">${X('Simulated data', 'Dati simulati')}</span><p class="t-body">${X('The exhibition has not opened with Asterism yet. These numbers are generated from the real works and connections of Room 2, to show what the curators would read. None of them happened.', 'La mostra non è ancora stata aperta con Asterism. Questi numeri sono generati dalle opere e dalle connessioni reali della Sala 2, per mostrare cosa leggerebbe la curatela. Nessuno di questi è accaduto.')}</p></div>`;
    const tile = (n, t, s) => `<div class="in-tile"><p class="in-n">${n}</p><p class="t-body"><b>${t}</b></p><p class="t-body m">${s}</p></div>`;
    const tiles = `<div class="in-tiles">${tile(fmt(d.tot), X('QR scans', 'Scansioni dei QR'), X(`about ${fmt(Math.round(d.tot / d.days))} a day`, `circa ${fmt(Math.round(d.tot / d.days))} al giorno`))}${tile(fmt(d.visitors), X('Visitors', 'Visitatori'), X('different phones', 'telefoni diversi'))}
      ${tile(d.perVisit.toFixed(1).replace('.', ITL ? ',' : '.'), X('Threads followed per visit', 'Fili seguiti per visita'), X('from one work to the next', 'da un’opera alla successiva'))}${tile(d.other + '%', X('Of visitors also look at the other rooms', 'Dei visitatori guarda anche le altre sale'), X('turning on “Also other rooms” in the map', 'attivando “Anche altre sale” nella mappa'))}</div>`;
    // 1 · where visits start: horizontal bars, sorted, values at the end
    // the charts are drawn on the grid of the header: 16px cells, black squares for what there is
    const S2 = d.scans.slice().sort((a, b) => b.n - a.n), mx = S2[0].n, CELLS = 30;
    const strip = (k, of, label, val, tip) => `<div class="in-row" title="${esc(tip)}"><span class="in-lb">${label}</span><span class="in-grid" style="width:${of * 16 + 1}px"><i style="width:${k * 16}px"></i></span><span class="in-v">${val}</span></div>`;
    const bars = `<div class="in-bars">${S2.map(x => strip(Math.max(1, Math.round(x.n / mx * CELLS)), CELLS, `${x.w.pos} · ${esc(x.w.artist)}`, fmt(x.n), `${x.w.artist}: ${fmt(x.n)}`)).join('')}</div>
      <p class="t-body m in-unit">${X(`Each square ≈ ${fmt(Math.round(mx / CELLS))} visits started at that work`, `Ogni quadrato ≈ ${fmt(Math.round(mx / CELLS))} visite partite da quell’opera`)}</p>`;
    // 2 · the threads followed, drawn on the room: thickness = how often (size, the quantitative variable)
    const fmx = d.follows[0].n || 1, fby = Object.fromEntries(d.follows.map(f => [f.l.id, f.n]));
    const never = d.follows.filter(f => f.n < fmx * .06), top = d.follows.slice(0, 5);
    const pair = l => `<b>${esc(l.a)}</b> ${X('and', 'e')} <b>${esc(l.b)}</b> · ${l.type === 'proximity' ? X('proximity', 'vicinanza') : (l.type === 'contrast' ? X('contrast of ', 'contrasto di ') : X('connection of ', 'connessione di ')) + X(...(CATW[l.c4] || CATW.tema))}`;
    const thr = `<div class="in-two"><div><p class="lab">${X('Most followed', 'I più seguiti')}</p><ol class="in-ol">${top.map(f => `<li><span>${pair(f.l)}</span><span class="in-v">${fmt(f.n)}</span></li>`).join('')}</ol></div>
      <div><p class="lab">${X('Almost never opened', 'Quasi mai aperti')} · ${never.length}</p><ol class="in-ol">${never.map(f => `<li><span>${pair(f.l)}</span><span class="in-v">${fmt(f.n)}</span></li>`).join('') || `<li>${X('None', 'Nessuno')}</li>`}</ol></div></div>`;
    // 3 · when: scans by hour, columns
    const hm = Math.max(...d.hours.map(h => h.n)), ROWS = 10;
    const hours = `<div class="in-hours"><div class="in-cols">${d.hours.map(h => { const k = Math.max(1, Math.round(h.n / hm * ROWS));
        return `<div class="in-col" title="${h.h}:00–${h.h + 1}:00 · ${fmt(h.n)}"><span class="in-grid v" style="height:${ROWS * 16 + 1}px"><i style="height:${k * 16}px"></i></span><span class="in-cl">${h.h}</span></div>`; }).join('')}</div>
      <p class="t-body m in-unit">${X(`Each square ≈ ${fmt(Math.round(hm / ROWS))} QR scans in that hour · busiest 15–16 with ${fmt(hm)}`, `Ogni quadrato ≈ ${fmt(Math.round(hm / ROWS))} scansioni dei QR in quell’ora · la più piena 15–16 con ${fmt(hm)}`)}</p></div>`;
    const langs = `<div class="in-bars in-langs">${[['it', 'Italiano'], ['en', 'English'], ['other', X('Other languages', 'Altre lingue')]].map(([k, t]) => strip(Math.max(1, Math.round(d.langs[k] * 20)), 20, t, pct(d.langs[k]), t)).join('')}
      <p class="t-body m in-unit">${X('Each square = 5% of visitors, by the language of their phone', 'Ogni quadrato = 5% dei visitatori, secondo la lingua del telefono')}</p></div>`;
    // what the curators can take from it, computed
    const first = S2[0], last = S2[S2.length - 1], con = d.follows.filter(f => f.l.type === 'contrast'), aff = d.follows.filter(f => f.l.type !== 'contrast');
    const avg = a => a.reduce((s, f) => s + f.n, 0) / (a.length || 1);
    // in short: the few conclusions a curator can act on, at the end of the data
    const rCon = con.length ? Math.round(avg(aff) / Math.max(1, avg(con))) : 0;
    // only what the charts above do not already say, and what can be acted on
    const sum = [rCon > 1 ? X(`Contrasts are followed ${rCon} times less than the other connections. They may need to be easier to see.`, `I contrasti sono seguiti ${rCon} volte meno delle altre connessioni. Forse vanno resi più visibili.`) : '',
      never.length ? (() => { const pairs = never.map(f => `<b>${esc(f.l.a)}</b> ${X('and', 'e')} <b>${esc(f.l.b)}</b>`), list = pairs.length > 1 ? pairs.slice(0, -1).join(', ') + ` ${X('and between', 'e tra')} ` + pairs[pairs.length - 1] : pairs[0];
        return X(`Visitors almost never follow the ${never.length === 1 ? 'connection' : 'connections'} between ${list}. Worth rethinking or removing.`, `Il pubblico non segue quasi mai ${never.length === 1 ? 'la connessione' : 'le connessioni'} tra ${list}. Da ripensare o togliere.`); })() : ''].filter(Boolean);
    const sec = (no, t, intro, body) => `<section class="in-sec"><div class="vsh"><span class="no">${no}/</span><h2>${t}</h2></div>${body}</section>`;
    return `<div class="in-top"><div><p class="lab">${X('Period', 'Periodo')}</p>${period}</div><p class="t-body m in-simnote">${X('Simulated data', 'Dati simulati')}</p></div>${tiles}
      ${sec('01', X('Where visits start', 'Da dove partono le visite'), X('QR scans for each work: the work in front of which a visitor first opened the map.', 'Scansioni del QR per ogni opera: l’opera davanti alla quale il visitatore ha aperto la mappa.'), bars)}
      ${sec('02', X('The threads followed', 'I fili seguiti'), X('The threads visitors followed most, and those almost never opened.', 'I fili che il pubblico ha seguito di più, e quelli quasi mai aperti.'), thr)}
      ${sec('03', X('When and in which language', 'Quando e in che lingua'), X('Scans by hour of the day, and the language of the phones.', 'Scansioni per ora del giorno, e lingua dei telefoni.'), `<div class="in-two in-when"><div><p class="lab">${X('By hour', 'Per ora')}</p>${hours}</div><div><p class="lab">${X('Language', 'Lingua')}</p>${langs}</div></div>`)}
      
      <div class="in-exp"><button class="btn" data-insx>${X('Download the data (CSV)', 'Scarica i dati (CSV)')}</button></div>`;
  },
  download() {
    head(X('Download', 'Download'), X('Choose the format: Asterism prepares the maps of every space and the QR codes of the works, with or without their wall label.', 'Scegli il formato: Asterism prepara le mappe di ogni spazio e i QR code delle opere, con o senza didascalia.'));
    const live = S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos);
    if (!live.length) return `<p class="t-body-l" style="padding:24px 0">${X('Add the works in 3 Works first.', 'Prima aggiungi le opere in 3 Opere.')} <a class="link" href="works.html">${X('Go to works', 'Vai alle opere')}</a></p>`;
    const items = dlItems();
    const fmt = `<div class="dl-fmt"><span class="lab">${X('Format', 'Formato')}</span><div class="segs mf">${[['jpg', 'JPEG'], ['png', 'PNG'], ['pdf', 'PDF']].map(([v, l]) => `<button type="button" class="${DLF.fmt === v ? 'on' : ''}" data-dl="fmt|${v}" aria-pressed="${DLF.fmt === v}"><span>${l}</span></button>`).join('')}</div>
      <button class="btn primary dl-allbtn" data-dlfold="all">${X('Download everything', 'Scarica tutto')} · ${items.length} ${X('files', 'file')}</button></div>`;
    const row = it => `<li class="dl-row"><div class="dl-th" data-dlprev="${it.id}" role="button" tabindex="0" title="${X('Preview', 'Anteprima')}">${dlSvg(it).svg.replace(/ width="\d+" height="\d+"><style>/, '><style>')}</div><div class="dl-tx"><p class="t-body"><b>${esc(it.title)}</b></p></div>
      <div class="dl-act"><button class="dl-file" data-dlone="${it.id}" title="${X('Download', 'Scarica')}">${it.file}.${DLF.fmt === 'jpg' ? 'jpg' : DLF.fmt}</button></div></li>`;
    const folder = (g, t) => { const its = items.filter(it => it.group === g), open = DLF.open[g];
      return `<section class="dl-fold"><div class="dl-fh"><button class="dl-ft" data-dlopen="${g}" aria-expanded="${open}"><span class="dl-ico" aria-hidden="true">${open ? '▾' : '▸'}</span><span class="dl-name">${t}</span><span class="t-body m">${its.length} ${X('files', 'file')}</span></button>
        ${g === 'qr' ? `<button type="button" class="dl-ck${DLF.labels ? ' on' : ''}" data-dllab aria-pressed="${DLF.labels}"><span class="mcat-ck" aria-hidden="true"></span>${X('With the wall label', 'Con la didascalia')}</button>` : ''}<button class="btn" data-dlfold="${g}">${X('Download the folder', 'Scarica la cartella')}</button></div>${open ? `<ul class="dl-list">${its.map(row).join('')}</ul>` : ''}</section>`; };
    const note = '';
    return `<div class="dl2">${fmt}${folder('map', X('Maps', 'Mappe'))}${folder('qr', X('QR codes', 'QR code'))}${note}</div>`;
  },
  style() {
    head(X('Style', 'Stile'), X('How the map looks to visitors.', 'Come la mappa appare a chi visita.'));
    const st = STY(), live = S.wo.works.filter(w => !w.removed && w.pos).sort((a, b) => a.pos - b.pos);
    if (!live.length) return `<p class="t-body-l" style="padding:24px 0">${X('Add the works in 3 Works to see the preview.', 'Aggiungi le opere in 3 Opere per vedere l’anteprima.')} <a class="link" href="works.html">${X('Go to works', 'Vai alle opere')}</a></p>`;
    const acc = dvAcc(), pa = dvPaper()[0], presets = DV_ACC[st.bg], custom = st.color === 'accent' && !presets.some(a => a[0].toLowerCase() === acc.toLowerCase());
    const opt = (k, v, inner, cls = '') => `<button type="button" class="sty-opt ${cls} ${st[k] === v ? 'on' : ''}" data-sty="${k}|${v}" aria-pressed="${st[k] === v}">${inner}</button>`;
    // the visual variables (Bertin) stay out of the page: the curator chooses by information, not by variable
    // like the first steps: one group open at a time, the first one open to start with
    if (S.open.style === undefined) S.open.style = 1;
    const grp = (no, t, m, body) => section(+no, t, false, `<div class="sty-g">${body}</div>`);
    const BV = dvBertin();
    const sub = t => `<p class="lab sty-sub">${t}</p>`;
    const F0 = dvFam(), V = ASTVOCAB;
    const starSmp = key => `<svg class="dvHs" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><style>${V.CSS}</style>${dvStar(24, 24, 19, { n: 6, sw: 1.8 * (DV_W[st.stroke] || 1), seed: -1.5708 }, Object.assign({}, F0, { star: key }))}</svg>`;
    const ministar = w => `<svg class="dvHs" viewBox="0 0 30 30" width="30" height="30" aria-hidden="true"><style>${V.CSS}</style>${dvStar(15, 15, 12, { n: 5, sw: 1.6 * w })}</svg>`;
    const warn = st.color === 'accent' && contrast(acc, pa) < 3 ? `<p class="t-body sty-warn">${X('This colour is too close to the background: the threads would disappear. Choose a stronger one.', 'Questo colore è troppo vicino allo sfondo: i fili sparirebbero. Scegline uno più deciso.')}</p>` : '';
const pal = cs => `<span class="sty-pal" aria-hidden="true">${cs.map(c => `<i style="background:${c}"></i>`).join('')}</span>`, PL = DV_CAT[st.bg === 'dark' ? 'dark' : 'light'], PC = DV_CORE[st.bg === 'dark' ? 'dark' : 'light'];
        const accRow = st.color !== 'accent' ? '' : `<div class="sty-row sty-acc">${presets.map(([c, en, it]) => `<button type="button" class="sty-opt ${acc.toLowerCase() === c.toLowerCase() ? 'on' : ''}" data-sty="accent|${c}"><i class="sw" style="background:${c}"></i>${X(en, it)}</button>`).join('')}
      <label class="sty-opt ${custom ? 'on' : ''}"><input type="color" value="${esc(acc)}" data-stycolor aria-label="${X('Exhibition colour', 'Colore della mostra')}"><i class="sw" style="background:${custom ? acc : 'conic-gradient(#2B3CFF,#E0361B,#E6FF00,#3DFF8B,#2B3CFF)'}"></i>${X('Other colour…', 'Altro colore…')}</label></div>${warn}`;
    // each work its own colour: pick a work, choose its colour; the others keep theirs, faded in the preview
    const curW = st.work && st.work !== '__all' ? st.work : '';
    const swRow = (key, val, col, label, on, pick) => `<div class="sty-wc${on ? ' on' : ''}"><label class="sty-wsw" style="background:${col}" title="${X('Change the colour', 'Cambia il colore')}"><input type="color" value="${col}" ${key}="${esc(val)}" aria-label="${X('Colour of', 'Colore di')} ${esc(label)}"></label>${pick ? `<button type="button" class="sty-wn" data-wpick="${esc(val)}">${label}</button>` : `<span class="sty-wn">${label}</span>`}<span class="sty-wch" aria-hidden="true">${X('Change', 'Cambia')}</span></div>`;
    const colNote = (custom, reset) => `<p class="t-body sty-cn">${X('Asterism proposes a colour for each one. Click a dot to change it.', 'Asterism propone un colore per ciascuno. Clicca un pallino per cambiarlo.')}${custom ? ` <button type="button" class="txt-btn" ${reset}>${X('Back to the proposed colours', 'Torna ai colori proposti')}</button>` : ''}</p>`;
    const workRow = st.color !== 'work' ? '' : colNote(Object.keys(st.wcol || {}).length, 'data-wreset') + `<div class="sty-wcols">${dvSpaceNames(st.space || 'room').map(n => S.wo.works.find(w => w.artist === n && !w.removed)).filter(Boolean).sort((a, b) => (a.pos || 99) - (b.pos || 99)).map(w => swRow('data-wcol', w.artist, dvWCol(w.artist), (w.pos ? w.pos + ' · ' : '') + esc(w.artist), curW === w.artist, true)).join('')}</div>`;
    const catRow = st.color !== 'cat' ? '' : colNote(Object.keys(st.ccol || {}).length, 'data-creset') + `<div class="sty-wcols">${dvMapCats().map(c => swRow('data-ccol', c, dvCCol(c), X(...CATW[c]).replace(/^./, m => m.toUpperCase()), false, false)).join('')}</div>`;
    const typeRow = st.color !== 'type' ? '' : colNote(Object.keys(st.tcol || {}).length, 'data-treset') + `<div class="sty-wcols">${['affinity', 'contrast'].map(y => swRow('data-tcol', y, dvTCol(y), X(...{ affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], proximity: ['Proximity', 'Vicinanza'] }[y]), false, false)).join('')}</div>`;
    // the filters: multi-choice chips, none on = all; each shows how many threads it keeps
    const ALL = dvLinks(), TYW = { affinity: ['Affinity', 'Affinità'], contrast: ['Contrast', 'Contrasto'], proximity: ['Proximity', 'Vicinanza'], sequence: ['Sequence', 'Sequenza'] };
    const tsmp = t => `<svg class="dvHs" viewBox="0 0 30 12" width="30" height="12" aria-hidden="true"><style>${V.CSS}</style>${V.thread([2, 6], [28, 6], { type: t }, { bend: 0, ra: .01, rb: .01, w: 1.3, contrast: 'bars' })}</svg>`;
    // the same choice as in 05 Map: every category and both relations can be switched on from here too
    const mchip = (k, v, label, n, pre = '') => { const a = (k === 'cat' ? dvMapCats() : dvMapTypes()).includes(v); return `<button type="button" class="sty-opt ${a ? 'on' : ''}" data-stym="${k}|${v}" aria-pressed="${a}">${pre}${label}<span class="c">${n}</span></button>`; };
    const fchip = (k, v, label, n, pre = '') => { const a = !st[k].length || st[k].includes(v); return `<button type="button" class="sty-opt ${a ? 'on' : ''}" data-styf="${k}|${v}" aria-pressed="${a}">${pre}${label}<span class="c">${n}</span></button>`; };
    const shown = ALL.filter(dvPass).length;
    // ready-made combinations of background, colour, asterisk, line and typeface: a start, then every choice below can still be changed
    // templates in the colours of Asterism: paper, ink and its orange, plus one by category
    const OR = '#FF5A28';
    const TPL = [['carta', X('Paper', 'Carta'), { bg: 'light', bgc: '', color: 'ink', star: 'ast', stroke: 'm', font: 'grotesk', plan: 'light' }, ['#F2F1EE', '#0B0B0B']],
      ['asterism', 'Asterism', { bg: 'light', bgc: '', color: 'accent', accent: OR, star: 'ast', stroke: 'm', font: 'grotesk', plan: 'light' }, ['#F2F1EE', '#0B0B0B', OR]],
            ['notte', X('Night', 'Notte'), { bg: 'dark', bgc: '', color: 'accent', accent: OR, star: 'mono', stroke: 'm', font: 'mono', plan: 'light' }, ['#0B0B0B', '#F2F1EE', OR]],
      ['atlante', X('Atlas', 'Atlante'), { bg: 'light', bgc: '', color: 'cat', star: 'serif', stroke: 's', font: 'serif', plan: 'show' }, ['#F2F1EE', ...Object.values(DV_CAT.light).slice(0, 3)]],
      // more starting points: each one a whole choice of paper, colour, star, line and type
      ['inchiostro', X('Ink', 'Inchiostro'), { bg: 'light', bgc: '', color: 'accent', accent: '#2B44FF', star: 'didone', stroke: 's', font: 'serif', plan: 'light' }, ['#F2F1EE', '#0B0B0B', '#2B44FF']],
      ['museo', X('Museum', 'Museo'), { bg: 'light', bgc: '#E9E4D8', color: 'accent', accent: '#8A2B1E', star: 'serif', stroke: 'm', font: 'serif', plan: 'show' }, ['#E9E4D8', '#0B0B0B', '#8A2B1E']],
      ['giardino', X('Garden', 'Giardino'), { bg: 'light', bgc: '#E4EAE1', color: 'accent', accent: '#1F6B45', star: 'slab', stroke: 'm', font: 'grotesk', plan: 'light' }, ['#E4EAE1', '#0B0B0B', '#1F6B45']],
      ['rapporti', X('Relations', 'Rapporti'), { bg: 'light', bgc: '', color: 'type', star: 'grot', stroke: 'm', font: 'grotesk', plan: 'light' }, ['#F2F1EE', '#0B0B0B', '#7A7A7A']],
      ['progetto', X('Blueprint', 'Progetto'), { bg: 'dark', bgc: '#14213D', color: 'ink', star: 'mono', stroke: 's', font: 'mono', plan: 'show' }, ['#14213D', '#F2F1EE']],
      ['contrasto', X('Contrast', 'Contrasto'), { bg: 'dark', bgc: '', color: 'accent', accent: '#FFD400', star: 'geo', stroke: 'l', font: 'grotesk', plan: 'light' }, ['#0B0B0B', '#F2F1EE', '#FFD400']]];
    // arrived from the gallery of the home ("Use this style"): that template is applied once
    { let q = null; try { q = new URLSearchParams(location.search).get('tpl'); } catch (e) {} const t = q && TPL.find(x => x[0] === q);
      if (t && !window.__TPL_USED) { window.__TPL_USED = 1; Object.assign(st, t[2]); st.ok = 0; save(); try { history.replaceState(null, '', location.pathname); } catch (e) {} setTimeout(() => toast(X(`Style “${t[1]}” applied, change anything you like`, `Stile “${t[1]}” applicato, cambia quello che vuoi`)), 300); } }
    const tplOn = t => Object.entries(t[2]).every(([k, v]) => (st[k] || '').toString().toLowerCase() === v.toString().toLowerCase());
    const tpl = `<div class="sty-tpl"><p class="lab">${X('Start from a template', 'Parti da un modello')}</p><div class="sty-tpl-w"><button type="button" class="sty-tpl-a l" data-tplscroll="-1" aria-label="${X('Previous templates', 'Modelli precedenti')}"><span style="display:block;transform:scaleX(-1);line-height:0"><svg viewBox="0 0 16 12" width="14" height="11" aria-hidden="true"><path d="M1 6h13M9 1.5 13.5 6 9 10.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></span></button><div class="sty-tpl-r">${TPL.map(t => `<button type="button" class="sty-tp ${tplOn(t) ? 'on' : ''}" data-stytpl="${t[0]}" aria-pressed="${tplOn(t)}"><span class="sw">${t[3].map(c => `<i style="background:${c}"></i>`).join('')}</span><span>${t[1]}</span></button>`).join('')}</div><button type="button" class="sty-tpl-a r" data-tplscroll="1" aria-label="${X('More templates', 'Altri modelli')}"><span style="display:block;line-height:0"><svg viewBox="0 0 16 12" width="14" height="11" aria-hidden="true"><path d="M1 6h13M9 1.5 13.5 6 9 10.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></span></button></div></div>`;
    window.__STY_TPL = TPL;
    const controls = `<div class="sty-ctl">${tpl}
      ${grp('01', X('What the map shows', 'Che cosa mostra la mappa'), X('Nothing chosen: all of them.', 'Se non scegli nulla, ci sono tutte.'),
        `${sub(X('What they share', 'Che cosa le unisce'))}<div class="sty-row">${['tema', 'materia', 'gesto', 'contesto'].map(c => mchip('cat', c, X(...CATW[c]).replace(/^./, m => m.toUpperCase()), ALL.filter(l => l.c4 === c).length)).join('')}</div>
        ${sub(X('Type of relation', 'Tipo di rapporto'))}<div class="sty-row">${['affinity', 'contrast'].map(t => mchip('type', t, X(...TYW[t]), ALL.filter(l => dvMapCats().includes(l.c4) && l.type === t).length, tsmp(t))).join('')}</div>
        ${sub(X('The other rooms', 'Le altre sale'))}<div class="sty-row">${opt('out', 'room', X('Only this room', 'Solo questa sala'))}${opt('out', 'out', X('With the links out (+n)', 'Con i rimandi (+n)'))}</div>
`, BV.filter)}
      ${grp('02', X('Colour', 'Colore'), X('When a work is chosen, it and its connections can stand out in a colour.', 'Quando scegli un’opera, lei e le sue connessioni possono risaltare in un colore.'),
        `<div class="sty-row">${opt('color', 'ink', X('No colour', 'Nessun colore'))}${opt('color', 'accent', X('Highlight in colour', 'Evidenzia a colori'))}</div>
        ${sub(X('Or colour', 'Oppure colora'))}<div class="sty-row">${opt('color', 'work', X('Each work', 'Ogni opera'))}${opt('color', 'cat', X('Each category', 'Ogni categoria'))}${opt('color', 'type', X('Each type of relation', 'Ogni tipo di rapporto'))}</div>${accRow}${workRow}${catRow}${typeRow}`, BV.color)}
      ${grp('03', X('The asterisk', 'L’asterisco'), X('The shape of the star, after the asterisk of some typefaces.', 'La forma della stella, dall’asterisco di alcuni caratteri.'),
        `${sub(X('The sign of each work', 'Il segno di ogni opera'))}<div class="sty-row">${opt('mark', 'star', X('The asterisk', 'L’asterisco'))}${opt('mark', 'image', X('The image of the work', 'L’immagine dell’opera'))}</div>
        
        ${sub(X('The shape of the asterisk', 'La forma dell’asterisco'))}<div class="sty-tiles${st.mark === 'image' ? ' off' : ''}"${st.mark === 'image' ? ' aria-disabled="true"' : ''}>${Object.entries(DV_STAR).map(([v, t]) => opt('star', v, `${starSmp(v)}<span>${X(t[0], t[1])}</span>`, 'tile')).join('')}</div>`)}
      ${grp('04', X('Line', 'Tratto'), X('Thicker reads better from afar.', 'Più spesso si legge meglio da lontano.'),
        `${sub(X('The asterisk', 'L’asterisco'))}<div class="sty-row">${[['s', 'Thin', 'Sottile'], ['m', 'Medium', 'Medio'], ['l', 'Thick', 'Spesso']].map(([v, en, it]) => opt('stroke', v, ministar(DV_W[v]) + X(en, it))).join('')}</div>
        ${sub(X('The lines', 'Le linee'))}<div class="sty-row">${[['s', 'Thin', 'Sottile'], ['m', 'Medium', 'Medio'], ['l', 'Thick', 'Spesso']].map(([v, en, it]) => `<button type="button" class="sty-opt ${(st.lw || st.stroke) === v ? 'on' : ''}" data-sty="lw|${v}" aria-pressed="${(st.lw || st.stroke) === v}"><svg class="dvHs lwi" viewBox="0 0 30 12" width="30" height="12" aria-hidden="true"><path d="M2 6H28" stroke="currentColor" stroke-width="${(1.3 * DV_W[v]).toFixed(2)}"/></svg>${X(en, it)}</button>`).join('')}</div>`, BV.stroke)}
      ${grp('05', X('Background', 'Sfondo'), X('Dark suits dim rooms.', 'Lo scuro è adatto alle sale buie.'),
        `<div class="sty-row">${st.bgc ? `<button type="button" class="sty-opt" data-sty="bg|light"><i class="sw" style="background:#F2F1EE"></i>${X('Light', 'Chiaro')}</button><button type="button" class="sty-opt" data-sty="bg|dark"><i class="sw" style="background:#121212"></i>${X('Dark', 'Scuro')}</button>` : opt('bg', 'light', `<i class="sw" style="background:#F2F1EE"></i>${X('Light', 'Chiaro')}`) + opt('bg', 'dark', `<i class="sw" style="background:#121212"></i>${X('Dark', 'Scuro')}`)}
          <label class="sty-opt ${st.bgc ? 'on' : ''}"><input type="color" value="${esc(st.bgc || '#E9E4D8')}" data-bgcolor aria-label="${X('Background colour', 'Colore dello sfondo')}"><i class="sw" style="background:${st.bgc || 'conic-gradient(#E9E4D8,#DDE5E8,#1F2A44,#3B2F2F,#E9E4D8)'}"></i>${X('Other colour…', 'Altro colore…')}</label></div>
        ${sub(X('Floor plan', 'Pianta'))}<div class="sty-row">${[['show', 'Visible', 'In evidenza'], ['light', 'Light', 'Leggera'], ['none', 'Hidden', 'Nascosta']].map(([v, en, it]) => opt('plan', v, X(en, it))).join('')}</div>`, BV.bg)}
      ${grp('06', X('Writing', 'Scritte'), '',
        `${sub(X('Next to each work', 'Accanto a ogni opera'))}<div class="sty-row">${[['wName', 'Name and surname', 'Nome e cognome'], ['wTitle', 'Title of the work', 'Titolo dell’opera'], ['wNum', 'Number of the work', 'Numero dell’opera']].map(([k2, en, it]) => `<button type="button" class="sty-opt ${st[k2] ? 'on' : ''}" data-stytog="${k2}" aria-pressed="${!!st[k2]}">${X(en, it)}</button>`).join('')}</div>
        ${sub(X('On the connections', 'Sulle connessioni'))}<div class="sty-row"><button type="button" class="sty-opt ${st.wCore !== false ? 'on' : ''}" data-stytog="wCore" aria-pressed="${st.wCore !== false}">${X('Their curatorial core', 'Il loro nucleo curatoriale')}</button></div>
        ${sub(X('Typeface', 'Carattere'))}<div class="sty-row">${Object.entries(DV_FONT).map(([v, f]) => opt('font', v, `<span class="sty-ff ff-${v}" style="font-family:${f[2]}">${X(f[0], f[1])}</span>`, 'ff')).join('')}</div>`, BV.text)}
      ${grp('07', X('Images', 'Immagini'), X('How the photos of the works appear, in the app and on the map.', 'Come appaiono le foto delle opere, nell’app e sulla mappa.'),
        `<div class="sty-row">${[['bw', 'Black and white', 'Bianco e nero'], ['color', 'Colour', 'Colore']].map(([v, en, it]) => `<button type="button" class="sty-opt ${(st.img || 'bw') === v ? 'on' : ''}" data-sty="img|${v}" aria-pressed="${(st.img || 'bw') === v}">${X(en, it)}</button>`).join('')}</div>`, BV.text)}
      </div>`;
    const cur = st.work == null ? '__most' : st.work;
    const sp = st.space || 'room', vw = st.view || 'constellation';
    const spDD = dd('sspace', { v: 'all', l: X('Arsenale · Corderie', 'Arsenale · Corderie'), n: dvSpaceNames('all').length }, sp === 'corderie' ? 'all' : sp, DV_SPACES.filter(x => x[0] === 'room').map(([v, en, it]) => ({ v, l: X(en, it), n: dvSpaceNames(v).length })));
    const prev = `<div class="sty-prev"><div class="sty-top"><div class="segs mviewseg" role="radiogroup" aria-label="${X('View', 'Vista')}">${[['constellation', X('Constellation', 'Costellazione')], ['plan', X('Plan', 'Pianta')], ['3d', '3D']].map(([v, l]) => `<button type="button" role="radio" aria-checked="${vw === v}" class="${vw === v ? 'on' : ''}" data-sty="view|${v}"><span>${l}</span></button>`).join('')}</div></div>
      <div class="sty-pvbar"><div class="mg"><span class="lab">${X('Space', 'Spazio')}</span>${spDD}</div>
      <div class="mg"><span class="lab">${X('Work', 'Opera')}</span>${(() => { const ns = dvSpaceNames(sp), pos = n => { const w = live.find(x => x.artist === n); return w ? w.pos : 999; };
        const Lall = [...dvLinks(), ...(S.xlinks || []).filter(l => l.status !== 'rejected')], deg = n => Lall.filter(l => (l.a === n || l.b === n) && ns.includes(l.a) && ns.includes(l.b)).length;
        const items = ns.slice().sort((x, y) => pos(x) - pos(y) || sur(x).localeCompare(sur(y))).map(n => ({ v: n, l: (pos(n) < 999 ? pos(n) + ' · ' : '') + n, n: deg(n) }));
        const curV = cur === '__most' ? (sp === 'room' ? dvFirst() : '__all') : ns.includes(cur) ? cur : '__all';
        return dd('swork', { v: '__all', l: X('All the connections', 'Tutte le connessioni'), n: '' }, curV, items); })()}</div>
      <div class="mg sty-q"><span class="lab">${X('Search', 'Cerca')}</span><input type="search" data-styq list="styq-l" placeholder="${X('Artist’s name', 'Nome dell’artista')}" autocomplete="off"><datalist id="styq-l">${dvSpaceNames(sp).map(n => `<option value="${esc(n)}">`).join('')}</datalist></div></div>
      <div class="dv-prev">${dvPreview()}</div><div class="mzoom szoom" role="group" aria-label="Zoom"><button type="button" data-sz="+" aria-label="Zoom in">+</button><button type="button" data-sz="-" aria-label="Zoom out">−</button><button type="button" data-sz="0">${X('Fit', 'Adatta')}</button></div></div>`;
    return `<div class="sty">${controls}${prev}</div>`;
  },
  validate() {
    head(X('Validate', 'Convalida'), X('Everything visitors will read, as they will read it. Read it through, edit what is not right, then validate everything: nothing is published before.', 'Tutto ciò che leggerà il pubblico, come lo leggerà. Rileggilo, modifica quello che non va, poi convalida tutto: prima non viene pubblicato nulla.'));
    const v = VAL(), live = S.wo.works.filter(w => !w.removed);
    if (!live.length) return `<p class="t-body-l" style="padding:24px 0">${X('There is nothing to validate yet: add the works in 3 Works.', 'Non c’è ancora nulla da convalidare: aggiungi le opere in 3 Opere.')} <a class="link" href="works.html">${X('Go to works', 'Vai alle opere')}</a></p>`;
    const when = v.at ? new Date(v.at).toLocaleString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '';
    const state = v.ok ? X(`<b>Validated</b> on ${when}. The exhibition can be published.`, `<b>Convalidato</b> il ${when}. La mostra si può pubblicare.`)
      : v.at ? X(`Validated on ${when}, then <b>${v.after} ${v.after === 1 ? 'change' : 'changes'}</b>: validate again.`, `Convalidato il ${when}, poi <b>${v.after} ${v.after === 1 ? 'modifica' : 'modifiche'}</b>: convalida di nuovo.`)
      : X(`<b>${v.works}</b> work cards, <b>${v.links}</b> connections and <b>${v.kw}</b> keywords to read.`, `<b>${v.works}</b> schede, <b>${v.links}</b> connessioni e <b>${v.kw}</b> parole chiave da rileggere.`);
    const summary = `<div class="vsum"><p class="t-body-l vcount">${state}</p>${v.ok ? `<span class="vst ok">${X('Validated', 'Convalidato')}</span>` : `<button class="btn primary vall" data-vall>${X('Validate everything', 'Convalida tutto')}</button>`}</div>`;
    const ed = key => S.val.edited[key] ? `<span class="vst ed">${X('Edited after validation', 'Modificato dopo la convalida')}</span>` : '';
    const EDIT = X('Edit', 'Modifica');
    // 01 · the work cards, as the visitor will see them
    const works = live.slice().sort((a, b) => (a.pos || 99) - (b.pos || 99)).map(w => { const i = S.wo.works.indexOf(w), why = (w.why || '').trim();
      return `<article class="vcard">
        ${w.img ? `<img src="${w.img}" alt="">` : `<span class="noimg"></span>`}
        <div class="vtxt"><p class="lab">${w.pos ? X('Work ', 'Opera ') + w.pos + ' · ' : ''}${esc(roomsText(w.rooms) || '')}</p><h3>${esc(w.artist)}</h3><p class="t-body wk">${esc(Lw(w, 'work'))}${w.year ? ' · ' + esc(w.year) : ''}</p>
          <p class="lab vwhy">${X('Why it is here', 'Perché è qui')}</p>
          ${why ? `<p class="t-body">${esc(why)}</p>` : `<p class="t-body draft"><span class="tag">${X('Draft from your texts · not published until you rewrite it', 'Bozza dai tuoi testi · non viene pubblicata finché non la riscrivi')}</span>${esc(whyDraft(w))}</p>`}
          ${w.link && w.link.url ? `<p class="t-body vlink">${X('Link', 'Link')} · <a href="${esc(w.link.url)}" target="_blank" rel="noopener">${esc(w.link.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}</a></p>` : `<p class="t-body vlink miss">${X('No link to the artist yet', 'Ancora nessun link all’artista')}</p>`}</div>
        <div class="vact">${ed('w:' + w.artist)}<button class="txt-btn" data-details-edit="${i}">${EDIT}</button>${!why ? `<button class="txt-btn" data-vdraft="${i}">${X('Start from the draft', 'Parti dalla bozza')}</button>` : ''}</div></article>`; }).join('');
    // 02 · the connections, named by their kind
    const CK = ['tema', 'materia', 'gesto', 'contesto'], SAVE = { tema: 'theme', materia: 'material', gesto: 'practice', contesto: 'place' };
    const links = !S.links ? `<p class="t-body">${X('The map has not been drawn yet.', 'La mappa non è ancora stata tracciata.')} <a class="link" href="map.html">${X('Go to the map', 'Vai alla mappa')}</a></p>`
      : S.links.filter(l => l.status !== 'rejected').map(l => { const t = l.type === 'contrast' ? 'contrast' : 'affinity', c = CAT4[l.cat] || 'tema', open = VF.edit === l.id;
        return `<div class="vlinkrow ${open ? 'open' : ''}"><span class="vline ${t}" aria-hidden="true"></span>
          <div><p class="t-body-l">${linkSentence(l)}</p><p class="t-body m">${esc(ITL ? (l.content_it || l.content) : l.content)}${l.from === 'core' ? X(' · same curatorial core', ' · stesso nucleo curatoriale') : ''}</p>
          ${open ? `<div class="vedit">
            <span class="lab">${X('Kind', 'Tipo')}</span><div class="segs">${[['affinity', X('Affinity', 'Affinità')], ['contrast', X('Contrast', 'Contrasto')]].map(([k, lb]) => `<button type="button" class="${t === k ? 'on' : ''}" data-ltype="${l.id}|${k}"><span>${lb}</span></button>`).join('')}</div>
            <span class="lab">${X('Of', 'Di')}</span><div class="segs">${CK.map(k => `<button type="button" class="${c === k ? 'on' : ''}" data-lcat="${l.id}|${SAVE[k]}"><span>${X(...CATW[k])}</span></button>`).join('')}</div>
            <span class="lab">${X('What they share', 'Che cosa condividono')}</span><input class="vin" data-lcontent="${l.id}" value="${esc(ITL ? (l.content_it || l.content) : l.content)}">
            <div class="vrow"><button class="btn" data-vclose>${X('Done', 'Fatto')}</button><button class="txt-btn" data-ldel="${l.id}">${X('Delete the connection', 'Elimina la connessione')}</button></div></div>` : ''}</div>
          <div class="vact">${ed('l:' + l.id)}${open ? '' : `<button class="txt-btn" data-vedit="${l.id}">${EDIT}</button>`}</div></div>`; }).join('');
    // 03 · the keywords Asterism grouped
    const kws = kwGroups().map(g => { const open = VF.edit === 'k:' + g.id;
      return `<div class="vkw ${open ? 'open' : ''}"><div>${open ? `<input class="vkwin" data-kwname="${g.id}" value="${esc(g.name)}" aria-label="${X('Keyword', 'Parola chiave')}">` : `<p class="t-body-l"><b>${esc(g.name)}</b></p>`}
        <p class="t-body m">${X(`In ${g.works.length} works: `, `In ${g.works.length} opere: `)}${g.works.map(sur).map(esc).join(', ')}</p>
        <div class="vvar">${g.variants.filter(x => open || !x.off).map(x => open ? `<button class="chip ${x.off ? 'off' : ''}" data-kwvar="${g.id}|${esc(x.m)}" aria-pressed="${!x.off}" title="${x.off ? X('Put it back in the group', 'Rimettila nel gruppo') : X('Take it out of the group', 'Toglila dal gruppo')}">${esc(x.m)} <span class="c">${x.ws.length}</span></button>` : `<span class="vword">${esc(x.m)}</span>`).join('')}</div>
        ${open ? `<div class="vrow"><button class="btn" data-vclose>${X('Done', 'Fatto')}</button></div>` : ''}</div>
        <div class="vact">${ed('k:' + g.id)}${open ? '' : `<button class="txt-btn" data-vedit="k:${g.id}">${EDIT}</button>`}</div></div>`; }).join('');
    const sec = (no, title, n, intro, body) => `<section class="vsec"><div class="vsh"><span class="no">${no}/</span><h2>${title}</h2><span class="n t-body">${n}</span></div><p class="t-body vintro">${intro}</p>${body}</section>`;
    return summary +
      sec('01', X('Work cards', 'Schede delle opere'), v.works, X('Each card as the visitor reads it after scanning the QR code. “Why it is here” is yours: where it is empty, Asterism shows a draft made only from your texts, which is not published until you rewrite it.', 'Ogni scheda come la legge il visitatore dopo aver scansionato il QR. Il “perché è qui” è tuo: dove manca, Asterism mostra una bozza fatta solo con i tuoi testi, che non viene pubblicata finché non la riscrivi.'), works) +
      sec('02', X('Connections', 'Connessioni'), v.links, X('Every connection of the map, with its kind, as visitors will read it.', 'Ogni connessione della mappa, con il suo tipo, come la leggerà il pubblico.'), links) +
      sec('03', X('Keywords', 'Parole chiave'), v.kw, X('The same idea written in different ways in your texts, grouped into one keyword that becomes a filter for visitors.', 'La stessa idea scritta in modi diversi nei tuoi testi, raggruppata in una parola chiave che diventa un filtro per il pubblico.'), kws) +
      `<div class="vsum end">${summary.replace('<div class="vsum">', '').replace(/<\/div>$/, '')}</div>`;
  },
  exhibition() {
    const [d1, d2, d3, d4] = done.exhibition();
    const dt = det();
    head('The exhibition', 'Upload the exhibition texts: Asterism draws the concept, themes and cores from them.');
    return section(1, 'Original files', d1, `<div class="cols"><div>${dropzone('PDF · DOCX · TXT · links')}</div><div>${files(S.ex.files,
      [['Curatorial text', 'the concept, in the curator’s words', 'Not uploaded'], ['Press release', 'title, dates, venues, institution', 'Not uploaded'], ['Exhibition guide', 'the overall theme and its sections', 'Optional'], ['Official web page', 'a link to the exhibition page', 'Optional']],
      'Drop the exhibition’s documents, or fill in the sections by hand.',
      'Asterism has read your documents.',
      '')}</div></div>`) +
      section(2, 'Details', d2, [['title', 'Title', 'Type the exhibition title'], ['curated', 'Curated by', 'Type the curator or curatorial team'], ['institution', 'Institution', 'Type the institution'], ['venues', 'Venues', 'Type the venues'], ['dates', 'Dates', 'dd.mm.yyyy — dd.mm.yyyy']]
        .map(([k, l, p]) => field('d:' + k, l, dt[k], p)).join('')) +
      section(3, 'Concept and theme', d3, field('concept', 'Concept', L(S.ex, 'concept'), 'Type or paste the curatorial concept', true) + field('theme', 'Overall theme', L(S.ex, 'theme'), 'Type or paste the overall theme', true)) +
      section(4, 'Curatorial cores', d4, `<div class="cols"><p class="t-body" style="margin:6px 24px 0 0">${S.ex.cores.length ? 'The thematic nuclei Asterism found in your documents. Remove, rename or add one.' : 'The thematic nuclei that organise the exhibition. Asterism will suggest them from your documents.'}</p>
        <div class="chips">${S.ex.cores.map((c, i) => `<span class="chip" data-core="${i}"><span data-rename="${i}" title="Click to rename">${esc(coreName(c))}</span><button class="x" data-del-core="${i}" aria-label="Remove ${esc(coreName(c))}">${CROSS}</button></span>`).join('')}<button class="chip add" data-add-core>${PLUS}<span>Add</span></button></div></div>`);
  },
  spaces() {
    const [d1, d2, d3] = done.spaces();
    head('Spaces', 'Upload the floor plans: Asterism recognises the venues and the rooms.');
    return section(1, 'Original files', d1, `<div class="cols"><div>${dropzone('PDF · DOCX · TXT · PNG · JPEG')}</div><div>${files(S.sp.files,
      [['Floor plans', 'one for each venue or building of the exhibition', 'Not uploaded'], ['List of rooms', 'if you have no floor plan: the names of the rooms', 'Optional']],
      'Drop the floor plans, or fill in the sections by hand.',
      'Asterism has read your floor plans.',
      '')}</div></div>`) +
      section(2, 'Venues', d2, S.sp.venues.map((v, i) => field('venue:' + i, 'Venue ' + (i + 1), v.name, 'Type the name of the venue', false, S.sp.venues.length > 1 ? `data-del-venue="${i}"` : '')).join('') + `<div class="addrow"><button data-add-venue><span class="plus">${PLUS}</span>Add a venue</button></div>`) +
      section(3, 'Rooms', d3, S.sp.venues.map((v, i) => { const vn = v.name || X('Venue ', 'Sede ') + (i + 1), extra = !v.rooms.length || ADD_ROOM === i;
        // one row per room, like the venues; the venue name only on the first row of its group
        return v.rooms.map((r, j) => field(`room:${i}:${j}`, j ? '' : vn, X('Room ', 'Sala ') + r, '', false, `data-del-room="${i}:${j}"`)).join('')
          + (extra ? field(`room:${i}:${v.rooms.length}`, v.rooms.length ? '' : vn, '', X('Type the room number, or upload the floor plan', 'Scrivi il numero della sala, o carica la pianta')) : '')
          + `<div class="addrow"><button data-add-room="${i}"><span class="plus">${PLUS}</span>${S.sp.venues.length > 1 ? X('Add a room to ', /^[aA]/.test(vn) ? 'Aggiungi una sala ad ' : 'Aggiungi una sala a ') + esc(vn) : X('Add a room', 'Aggiungi una sala')}</button></div>`; }).join('')) +
      section(4, 'Plans', d1, plansGallery());
  },
  map() {
    head('Map', 'Asterism has drawn the connections between the works from your cores and texts. Read every line, change what it says, reject it or add the ones that are missing.');
    return '<div class="mapapp"></div>';
  },
  works() {
    const [d1, d2, d3] = done.works();
    // match(w, skip): skip one level, to count what each option of that level would give
    const match = (w, skip) => {
      const q = F.q.trim().toLowerCase();
      if (q && ![w.artist, w.work, w.desc, w.medium, Lw(w, 'work'), Lw(w, 'desc'), Lw(w, 'medium')].join(' ').toLowerCase().includes(q)) return false;
      if (skip !== 'venue' && skip !== 'room' && F.venue && !w.rooms.some(r => r[0] === F.venue)) return false;
      if (skip !== 'venue' && skip !== 'room' && F.room && !w.rooms.some(r => r[0] + '|' + r[1] === F.room)) return false;
      if (skip !== 'core' && F.core && !(w.cores || []).includes(F.core)) return false;
      if (F.status === 'why' && (w.why || '').trim()) return false;
      if (F.status === 'cores' && (w.cores || []).length) return false;
      if (F.status === 'img' && w.img) return false;
      if (F.status === 'room' && w.rooms.length) return false;
      return true; };
    head('Works', 'Upload the list of works: Asterism places each one in its room.');
    // the works as a table on the column grid (list), or as a wall of images grouped by room (grid)
    const WV = S.wv || 'list', coreName1 = w => (w.cores || []).length ? coreName(w.cores[0]) + (w.cores.length > 1 ? ` +${w.cores.length - 1}` : '') : '—';
    const roomTxt = w => w.rooms.length ? `${short(w.rooms[0][0])} · ${X('Room', 'Sala')} ${w.rooms[0][1]}` : '—';
    const listed = S.wo.works.map((w, i) => ({ w, i })).filter(o => !o.w.removed && match(o.w)).sort((a, b) => (a.w.pos || 99) - (b.w.pos || 99));
    const vsw = `<span class="wt-view">${[['list', X('List', 'Elenco')], ['grid', X('Grid', 'Griglia')]].map(([k, l]) => `<button class="${WV === k ? 'on' : ''}" data-wv="${k}" aria-pressed="${WV === k}">${l}</button>`).join('')}</span>`;
    const rows = !listed.length ? '' : WV === 'list'
      ? `<div class="wt" role="table"><div class="wt-h" role="row"><span>N.</span><span>${X('Artist', 'Artista')}</span><span>${X('Work', 'Opera')}</span></div>
        ${(() => { const km = kwMap(); return listed.map(({ w, i }) => { const kw = wKw(w, km); return `<div class="wt-r" role="row" tabindex="0" data-details="${i}"><span>${w.pos || '—'}</span><span>${esc(w.artist || 'Untitled')}</span><span>${esc(Lw(w, 'work') || '—')}</span><button class="ib wt-del" data-del-work="${i}" aria-label="${X('Delete', 'Elimina')} ${esc(w.artist)}">${BIN}</button></div>`; }).join(''); })()}</div>`
      : (() => { const g = {}; listed.forEach(o => { const k = roomTxt(o.w); (g[k] = g[k] || []).push(o); });
          return `<div class="wg">${Object.entries(g).map(([k, os]) => `<p class="wg-l">${esc(k)}</p><div class="wg-row">${os.map(({ w, i }) => `<button class="wg-c" data-details="${i}" title="${esc(w.artist)} · ${esc(Lw(w, 'work'))}">${w.img ? `<img src="${w.img}" alt="">` : `<span class="wg-ph">${esc(w.artist)}</span>`}<span class="wg-n">${w.pos || ''}</span></button>`).join('')}</div>`).join('')}</div>`; })();
    const live = S.wo.works.filter(w => !w.removed);
    const shown = live.filter(match);
    // the work card moves through the works you are looking at, in room order
    NAV = [...shown].sort((a, b) => (a.pos || 99) - (b.pos || 99)).map(w => S.wo.works.indexOf(w));
    // filters, from the general to the specific: venue → room → curatorial core → artist or work; then what is still missing
    // options from the general to the specific, each with how many works it gives with the other filters on; an option that gives none is shown but cannot be chosen
    const cnt = (skip, f) => live.filter(w => match(w, skip) && f(w)).length;
    const allVenues = [...new Set([...S.sp.venues.map(v => v.name), ...live.flatMap(w => w.rooms.map(r => r[0]))])].filter(n => n && live.some(w => w.rooms.some(r => r[0] === n)));
    const allRooms = [...new Set(live.flatMap(w => w.rooms.filter(r => !F.venue || r[0] === F.venue).map(r => r[0] + '|' + r[1])))].sort((x, y) => x.localeCompare(y, undefined, { numeric: true }));
    const allCores = [...new Set([...S.ex.cores, ...live.flatMap(w => w.cores || [])])];
    const inVenue = v => w => w.rooms.some(r => r[0] === v), inRoom = k => w => w.rooms.some(r => r[0] + '|' + r[1] === k), inCore = c => w => (w.cores || []).includes(c);
    const venueDD = dd('venue', { v: '', l: 'All venues', n: cnt('venue', () => true) }, F.venue, allVenues.map(v => ({ v, l: v, n: cnt('venue', inVenue(v)) })));
    const roomDD = dd('room', { v: '', l: F.venue ? 'All rooms of ' + short(F.venue) : 'All rooms', n: cnt('room', F.venue ? inVenue(F.venue) : () => true) }, F.room,
      allRooms.map(k => { const [v, r] = k.split('|'); return { v: k, l: `${short(v)} · ${X('Room', 'Sala')} ${r}`, n: cnt('room', inRoom(k)) }; }));
    const coreDD = dd('core', { v: '', l: 'All cores', n: cnt('core', () => true) }, F.core, allCores.map(c => ({ v: c, l: coreName(c), n: cnt('core', inCore(c)) })));
    const chip = (v, l) => `<button class="chip fchip ${F.status === v ? 'on' : ''}" data-fstatus="${v}" aria-pressed="${F.status === v}">${l}</button>`;
    const active = F.venue || F.q || F.room || F.core || F.status;
    // filters, reduced to two questions: where (the room) and who (artist or title)
    // every room of every venue from 02 Spaces, with how many works it holds (a room with none is listed but cannot be chosen)
    const nw = n => n ? `${n} ${n === 1 ? X('work', 'opera') : X('works', 'opere')}` : X('no works', 'nessuna opera');
    const roomKeys = [...new Set([...S.sp.venues.flatMap(v => (v.rooms || []).map(r => v.name + '|' + r)), ...live.flatMap(w => w.rooms.map(r => r[0] + '|' + r[1]))])];
    const roomOnly = dd('room', { v: '', l: X('All rooms', 'Tutte le sale'), n: cnt('room', () => true), t: nw(cnt('room', () => true)) }, F.room,
      roomKeys.map(k => { const [v, r] = k.split('|'), n = cnt('room', inRoom(k)); return { v: k, l: `${short(v)} · ${X('Room', 'Sala')} ${r}`, n, t: nw(n) }; }));
    const filters = live.length ? `<div class="filters fsimple" role="search" aria-label="Filter the works">
      <div class="frow1">${roomOnly}<input type="search" data-fq value="${esc(F.q)}" placeholder="${X('Search an artist or a work', 'Cerca un artista o un’opera')}" aria-label="${X('Search an artist or a work', 'Cerca un artista o un’opera')}">
        <span class="fcount t-body">${X(`${shown.length} of ${live.length} works`, `${shown.length} di ${live.length} opere`)}${active ? ` <button class="link" data-freset>${X('Reset', 'Azzera')}</button>` : ''}</span>%%VSW%%</div></div>` : '';
    // placement: rooms with works, grouped by venue and room
    const byRoom = {};
    shown.forEach(w => w.rooms.forEach(r => { const k = r[0] + '|' + r[1]; (byRoom[k] = byRoom[k] || { v: r[0], r: r[1], ws: [] }).ws.push(w); }));
    const order = S.sp.venues.map(v => v.name);
    const rooms = Object.values(byRoom).sort((a, b) => (order.indexOf(b.v) === -1) - (order.indexOf(a.v) === -1) || planOf(b.v).localeCompare(planOf(a.v)) || order.indexOf(a.v) - order.indexOf(b.v) || a.r - b.r);
    const used = {}; rooms.forEach(x => { const k = planOf(x.v); if (k) (used[k] = used[k] || new Set()).add(x.r); });
    // a room with its own layout (Sala 2): the curator's plan, only the works that match the filters are drawn, each clickable at its place
    const roomPlan = x => { const p = Object.values(D.plans).find(q => q.spots && q.room[0] === x.v && q.room[1] === x.r); if (!p) return '';
      const inRoom = live.filter(w => w.pos && p.spots[w.pos] && w.rooms.some(r => r[0] === x.v && r[1] === x.r));
      // the curator's plan stays as it is: every number stays visible, only the works that match the filters can be clicked
      const spots = inRoom.map(w => { const [sx, sy] = p.spots[w.pos], at = `left:${(sx / p.w * 100).toFixed(2)}%;top:${(sy / p.h * 100).toFixed(2)}%`;
        if (!match(w)) return '';
        return `<button class="spot" style="left:${(sx / p.w * 100).toFixed(2)}%;top:${(sy / p.h * 100).toFixed(2)}%" data-details="${S.wo.works.indexOf(w)}" title="${esc(w.artist)}" aria-label="${w.pos} · ${esc(w.artist)}">${w.pos}</button>`; }).join('');
      return mapbox(p.w / p.h, `<div class="roomplan numbered ${anyF ? 'only' : ''}"><img src="${p.line || p.src}" alt="Layout of ${esc(short(x.v))} · Room ${x.r}, not to scale">${spots}</div>`, `${esc(short(x.v))} · Room ${x.r} · layout, click a number`); };
    // with filters on, only what matches stays: the most specific map (a room with its layout replaces the venue plan), only the rooms that hold matching works
    const anyF = !!(F.venue || F.room || F.core || F.q || F.status);
    const roomMaps = rooms.map(roomPlan).filter(Boolean);
    const venueMaps = ['central-pavilion', 'arsenale'].filter(k => used[k]).map(k => mapbox(D.plans[k].w / D.plans[k].h, `<div class="${anyF ? 'only' : ''}">${plan(k, 'placement', used[k])}</div>`, k === 'arsenale' ? 'Arsenale · Corderie and Artiglierie' : 'Giardini · Central Pavilion'));
    const maps = F.room && roomMaps.length ? roomMaps : [...venueMaps, ...roomMaps];
    const plansHtml = maps.length ? `<div class="maps">${maps.join('')}</div>` : '';
    const ord = (a, b) => (a.pos || 99) - (b.pos || 99);
    return section(1, 'Original files', d1, `<div class="cols"><div>${dropzone('XLSX · CSV · PDF · DOCX')}</div><div>${files(S.wo.files,
      [['List of works', 'artist, title, year and medium of every work', 'Not uploaded'], ['Images', 'one image for each work', 'Optional'], ['Wall texts', 'the captions and texts already written', 'Optional']],
      'Drop the list of works, or fill in the sections by hand.',
      'Asterism has read your list of works.',
      '')}</div></div>`) +
      section(2, 'Artworks', d2, filters.replace('%%VSW%%', vsw) + (live.length && !shown.length ? `<p class="t-body fempty">${X('No work matches these filters.', 'Nessuna opera corrisponde a questi filtri.')} <button class="link" data-freset>${X('Reset', 'Azzera')}</button></p>` : '') + rows + (NEWWORK ? `<div class="wrow new"><input class="a" placeholder="Artist" data-nw="artist"><input placeholder="Describe the work" data-nw="work"><span class="edit-actions"><button class="txt-btn" data-nw-cancel>Cancel</button><button class="txt-btn primary" data-nw-save>Save</button></span></div>` : '') +
        `<div class="addrow"><button data-add-work><span class="plus">${PLUS}</span>Add a work</button></div>`) +
      section(3, 'Placement', d3, live.length ? placement(live)
        : `<p class="t-body">${X('The works appear here, room by room, once you upload the list or add them in 2 Works.', 'Le opere compaiono qui, sala per sala, quando carichi la lista o le aggiungi in 2 Opere.')}</p>`);
  },
  check() {
    head('Check', 'Read through texts, spaces and works: from here Asterism draws the map.');
    const live = S.wo.works.filter(w => !w.removed);
    const usedVenues = new Set(live.flatMap(w => w.rooms.map(r => r[0])));
    const empty = S.sp.venues.filter(v => v.name && !usedVenues.has(v.name));
    const multi = live.filter(w => w.rooms.length > 1);
    const noWhy = live.filter(w => !(w.why || '').trim()), noCores = live.filter(w => !(w.cores || []).length), noImg = live.filter(w => !w.img), noRoom = live.filter(w => !w.rooms.length);
    const names = a => a.map(w => w.artist).join(', ');
    const notes = [];
    if (!done.exhibition().every(Boolean)) notes.push(['Exhibition', 'Some sections of 1 Exhibition are still empty.', 'exhibition.html', 'Go to exhibition']);
    if (!done.spaces().every(Boolean)) notes.push(['Spaces', 'Some sections of 2 Spaces are still empty.', 'spaces.html', 'Go to spaces']);
    if (!live.length) notes.push(['Works', 'There are no works yet.', 'works.html', 'Go to works']);
    if (noRoom.length) notes.push(['Placement', X(`Not placed in a room yet: ${names(noRoom)}.`, `Non ancora collocate in una sala: ${names(noRoom)}.`), 'works.html', 'Go to works']);
    if (multi.length) notes.push(['Placement', X(`Listed in more than one room: ${names(multi)}. Keep both rooms or choose one.`, `Indicate in più di una sala: ${names(multi)}. Tieni entrambe le sale o scegline una.`), 'works.html', 'Go to works']);
    if (noCores.length) notes.push(['Curatorial cores', X(`${noCores.length} of ${live.length} works have no curatorial core yet: ${names(noCores)}. The map draws its lines from the cores.`, `${noCores.length} opere su ${live.length} non hanno ancora un nucleo curatoriale: ${names(noCores)}. La mappa traccia le sue linee a partire dai nuclei.`), 'works.html', 'Go to works']);
    if (noImg.length) notes.push(['Images', X(`No image for ${names(noImg)}.`, `Nessuna immagine per ${names(noImg)}.`), 'works.html', 'Go to works']);
    const optional = [];
    if (live.length && noWhy.length) optional.push(['Why it is here', noWhy.length === live.length ? X('No work has its “why is it here” yet. It is optional, but it is what visitors read in the room.', 'Nessuna opera ha ancora il suo “perché è qui”. È facoltativo, ma è ciò che il pubblico legge in sala.') : X(`Still to write for ${names(noWhy)}.`, `Ancora da scrivere per ${names(noWhy)}.`)]);
    if (live.length && empty.length) optional.push(['Spaces', X(`No works placed in ${empty.map(v => v.name).join(', ')}.`, `Nessuna opera collocata in ${empty.map(v => v.name).join(', ')}.`)]);
    const kv = (k, v, small, right) => `<div class="kv"><span class="k">${esc(k)}</span><span class="v ${small ? 'small' : ''}">${v || '—'}</span><span class="loc">${right || ''}</span></div>`;
    const block = (no, title, right, body) => `<div class="ck-row"><span class="no">${no}</span><span class="tt">${title}</span>${right}</div><div class="ck-body">${body}</div>`;
    const ex = (t, n = 260) => esc(t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t);
    const d = det();
    const allFiles = [['Exhibition', S.ex.files, 'exhibition.html'], ['Spaces', S.sp.files, 'spaces.html'], ['Works', S.wo.files, 'works.html']];
    const nFiles = allFiles.reduce((n, f) => n + f[1].length, 0);
    const flag = (ok, yes, no) => ok ? '' : `<span class="flag">${no}</span>`;  // only what is missing is said
    return `<div class="sec-wrap">` +
      block(`<span class="ast-ico">${AST}</span>`, 'To check', (notes.length ? `<span class="ck-count t-body">${notes.length + (notes.length === 1 ? X(' note', ' nota') : X(' notes', ' note'))}</span>` : ''),
        (notes.length ? notes.map(([k, t, href, l]) => kv(k, esc(t), true, `<a class="link" href="${href}?from=check">${l}</a>`)).join('') : `<p class="t-body">Nothing to fix before the map.</p>`) +
        (optional.length ? `<p class="ck-sub t-label">Optional</p>` + optional.map(([k, t]) => kv(k, esc(t), true)).join('') : '')) +
      block('01/', 'Files', `<span class="ck-count t-body">${nFiles} ${X('files read', 'file letti')}</span>`,
        allFiles.map(([step, fl, href]) => `<p class="ck-sub t-label">${step}</p>` + (fl.length ? fl.map((f, i) => kv(f.kind, `<span class="t-body">${esc(f.name)}</span>`, true, `<span class="ck-acts"><button class="link" data-preview="${{ Exhibition: 'ex', Spaces: 'sp', Works: 'wo' }[step]}:${i}">Read</button><button class="link ck-del" data-ckdelf="${{ Exhibition: 'ex', Spaces: 'sp', Works: 'wo' }[step]}:${i}">${X('Delete', 'Elimina')}</button></span>`)).join('') : kv('—', `<span class="t-body" style="color:var(--muted)">No files: filled in by hand or still empty.</span>`, true, `<a class="link" href="${href}">Upload</a>`))).join('')) +
      block('02/', 'Exhibition', `<a class="link" href="exhibition.html?from=check">${X('Edit', 'Modifica')}</a>`,
        kv('Title', esc(d.title)) + kv('Curated by', esc(d.curated)) + kv('Institution', esc(d.institution)) + kv('Venues', esc(d.venues)) + kv('Dates', esc(d.dates)) +
        kv('Concept', L(S.ex, 'concept') ? ex(L(S.ex, 'concept')) : '', true) + kv('Overall theme', L(S.ex, 'theme') ? ex(L(S.ex, 'theme')) : '', true) +
        kv('Curatorial cores', S.ex.cores.length ? `${S.ex.cores.length}  ·  ${esc(S.ex.cores.map(coreName).join(', '))}` : '', true)) +
      block('03/', 'Spaces', `<a class="link" href="spaces.html?from=check">${X('Edit', 'Modifica')}</a>`,
        S.sp.venues.map(v => kv(v.name || 'Venue', v.name ? X(`${v.rooms.length} rooms${v.plan ? '  ·  floor plan read' : ''}`, `${v.rooms.length} sale${v.plan ? '  ·  planimetria letta' : ''}`) : '', true,
          usedVenues.has(v.name) ? `${[...new Set(live.flatMap(w => w.rooms.filter(r => r[0] === v.name).map(r => X('Room ', 'Sala ') + r[1])))].join(', ')}` : '<span style="color:var(--muted)">no works</span>')).join('')) +
      block('04/', 'Works', `<a class="link" href="works.html?from=check">${X('Edit', 'Modifica')}</a>`,
        `<p class="t-body" style="margin:0 0 10px">${X(`${live.length} works`, `${live.length} opere`)}${live.length ? X(`  ·  ${live.length - noImg.length} with image  ·  ${live.filter(w => w.catalogue).length} with catalogue text  ·  ${live.length - noCores.length} with cores  ·  ${live.length - noWhy.length} with “why it is here”`, `  ·  ${live.length - noImg.length} con immagine  ·  ${live.filter(w => w.catalogue).length} con testo del catalogo  ·  ${live.length - noCores.length} con nuclei  ·  ${live.length - noWhy.length} con “perché è qui”`) : ''}</p>` +
        live.map(w => [w, S.wo.works.indexOf(w)]).map(([w, i]) => w.removed ? '' : `<div class="kv" style="grid-template-columns:64px calc(var(--col-left) - 88px) 1fr auto;column-gap:24px;align-items:center">
          ${w.img ? `<img src="${w.img}" alt="" style="width:64px;height:64px;object-fit:cover;display:block">` : '<span style="width:64px;height:64px;background:var(--soft);display:block"></span>'}
          <span><span class="t-body-l" style="display:block">${esc(w.artist)}</span><span class="t-body">${esc(Lw(w, 'work'))}</span></span>
          <span class="t-body" style="display:flex;gap:16px;flex-wrap:wrap">${esc(roomsText(w.rooms) || X('No room', 'Nessuna sala'))}  ${flag((w.cores || []).length, X('cores', 'nuclei'), X('no cores', 'senza nuclei'))} ${flag(w.why, X('why', 'perché'), X('no why', 'senza perché'))} ${flag(w.catalogue, X('catalogue', 'catalogo'), X('no catalogue', 'senza catalogo'))}</span>
          <span class="ck-acts"><button class="link" data-details="${i}">Details</button><button class="link ck-del" data-ckdelw="${i}">${X('Delete', 'Elimina')}</button></span></div>`).join('')) +
      binBlock(block, kv) +
      `</div>`;
  }
};
/* bin: everything deleted, newest first; restore puts it back where it was, delete for good removes it */
let BIN_ASK = false;
function binItems() {
  const STEPN = { ex: X('Exhibition', 'Mostra'), sp: X('Spaces', 'Spazi'), wo: X('Works', 'Opere') };
  const works = S.wo.works.filter(w => w.removed).map(w => ({ at: typeof w.removed === 'number' ? w.removed : 0, kind: X('Work', 'Opera'), name: w.artist || X('Untitled', 'Senza titolo'), sub: Lw(w, 'work'),
    restore: () => { delete w.removed; }, kill: () => { S.wo.works.splice(S.wo.works.indexOf(w), 1); } }));
  const rest = TR().map(b => ({ at: b.at,
    kind: b.t === 'file' ? X('File', 'File') + ' · ' + STEPN[b.k] : b.t === 'venue' ? X('Venue', 'Sede') : X('Room', 'Sala'),
    name: b.t === 'file' ? b.f.name : b.t === 'venue' ? (b.v.name || X('Venue', 'Sede')) : X('Room ', 'Sala ') + b.r,
    sub: b.t === 'room' ? (b.vn || '') : b.t === 'venue' ? X(`${b.v.rooms.length} rooms`, `${b.v.rooms.length} sale`) : '',
    restore: () => binRestore(TR().indexOf(b), true), kill: () => TR().splice(TR().indexOf(b), 1) }));
  return [...works, ...rest].sort((a, b) => b.at - a.at);
}
function binRestore(n, quiet) { const b = TR()[n]; if (!b) return; TR().splice(n, 1);
  if (b.t === 'file') S[b.k].files.splice(Math.min(b.i, S[b.k].files.length), 0, b.f);
  if (b.t === 'venue') S.sp.venues.splice(Math.min(b.i, S.sp.venues.length), 0, b.v);
  if (b.t === 'room') { const v = S.sp.venues.find(x => x.name === b.vn) || S.sp.venues[b.vi]; if (v && !v.rooms.includes(b.r)) v.rooms = [...v.rooms, b.r].sort((x, y) => x - y); }
  if (!quiet) { save(); render(); } }
function binBlock(ckBlock, ckKv) {
  const its = binItems(), when = t => t ? new Date(t).toLocaleDateString(ITL ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short' }) : '';
  const head = its.length ? (BIN_ASK ? `<span class="ck-acts"><span class="t-body">${X('Delete everything for good?', 'Eliminare tutto per sempre?')}</span><button class="link ck-del" data-binempty="2">${X('Yes, empty', 'Sì, svuota')}</button><button class="link" data-binempty="0">${X('Cancel', 'Annulla')}</button></span>` : `<button class="link ck-del" data-binempty="1">${X('Empty the bin', 'Svuota il cestino')}</button>`) : '';
  // the block lives in Check, under the works
  return ckBlock('05/', X('Bin', 'Cestino'), `<span class="ck-binh"><span class="ck-count t-body">${its.length} ${its.length === 1 ? X('item', 'elemento') : X('items', 'elementi')}</span>${head}</span>`,
    its.length ? its.map((it, n) => ckKv(it.kind, `<span class="t-body">${esc(it.name)}</span>${it.sub ? `<span class="t-body m"> · ${esc(it.sub)}</span>` : ''}${it.at ? `<span class="t-body m"> · ${X('deleted on ', 'eliminato il ')}${when(it.at)}</span>` : ''}`, true,
      `<span class="ck-acts"><button class="link" data-binback="${n}">${X('Restore', 'Ripristina')}</button><button class="link ck-del" data-binkill="${n}">${X('Delete for good', 'Elimina per sempre')}</button></span>`)).join('')
      : `<p class="t-body" style="color:var(--muted)">${X('Empty.', 'Vuoto.')}</p>`);
}

/* ---------- work details (modal) ---------- */
let NEWWORK = false, MODAL = null;
const F = { venue: '', room: '', core: '', q: '', status: '' }; // works filters (kept while you stay on the page)
/* work card: image, the work, why it is here (asked to the curator), description, catalogue text, rooms, cores */
let NAV = [];
function openWork(i, edit) {
  MODAL = { i, edit };
  // previous / next: the works shown with the current filters; elsewhere (Check) all the works, in room order
  let seq = NAV.includes(i) ? NAV : S.wo.works.map((w, k) => [w, k]).filter(([w]) => !w.removed).sort((a, b) => (a[0].pos || 99) - (b[0].pos || 99)).map(([, k]) => k);
  const at = seq.indexOf(i), prev = at > 0 ? seq[at - 1] : null, next = at >= 0 && at < seq.length - 1 ? seq[at + 1] : null;
  // the arrows sit outside the rectangle, on its two sides, so they stay put while the details scroll; the count stays at the top
  const arrow = (to, d) => `<button class="mside ${d < 0 ? 'l' : 'r'}" data-dir="${d}" ${to === null ? 'disabled' : `data-m-go="${to}"`} aria-label="${d < 0 ? X('Previous work', 'Opera precedente') : X('Next work', 'Opera successiva')}${to !== null ? ': ' + esc(S.wo.works[to].artist) : ''}">${d < 0 ? ARROW_L : ARROW_R}</button>`;
  const many = !edit && seq.length > 1, navHtml = many ? `<span class="t-label mcount">${at + 1} / ${seq.length}</span>` : '', sides = many ? arrow(prev, -1) + arrow(next, 1) : '';
  const w = S.wo.works[i], bg = document.querySelector('.modal-bg');
  const rooms = roomsText(w.rooms) || '—', cores = (w.cores || []).map(coreName).join('  /  ');
  const work = Lw(w, 'work'), medium = Lw(w, 'medium'), desc = Lw(w, 'desc'), cap = Lw(w, 'cap'), cat = Lw(w, 'catalogue');
  const paras = t => (t || '').split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');
  const inp = (k, v, ph = '') => `<input data-mf="${k}" value="${esc(v || '')}" placeholder="${esc(ph)}">`;
  const area = (k, v, ph = '', h = 110) => `<textarea data-mf="${k}" placeholder="${esc(ph)}" style="min-height:${h}px">${esc(v || '')}</textarea>`;
  // every text a visitor reads can be left out by the curator: filled by default, removed with one click (the work keeps it, visitors don't see it)
  const hid = w.hide || {};
  const row = (k, view, ed, opt, key, cls = '') => { const off = key && hid[key];
    const x = key && edit ? `<button type="button" class="mf-x" data-mfhide="${key}" aria-pressed="${!!off}">${off ? X('Show it again', 'Rimetti') : X('Remove', 'Togli')}</button>` : '';
    const gone = `<span class="mf-gone t-body">${X('Visitors will not see it', 'I visitatori non lo vedranno')}</span>`;
    return `<div class="mf ${cls} ${off ? 'off' : ''}" ${key ? `data-mrow="${key}"` : ''}><span class="k">${k}${opt ? `<span class="opt">${opt}</span>` : ''}${x}</span>${edit ? ed + gone : off ? gone : view}</div>`; };
  // in editing, the image box itself opens the gallery: + to add, or click the picture to replace it
  const src = MODAL.img || w.img;
  const img = edit ? `<label class="imgpick ${src ? 'has' : ''}">${src ? `<img src="${src}" alt="">` : ''}<span class="imgpick-in">${PLUS}<span>${src ? X('Replace image', 'Sostituisci immagine') : X('Add an image', 'Aggiungi un’immagine')}</span></span><input type="file" accept="image/*" data-imgpick hidden></label>`
    : src ? `<img src="${src}" alt="${esc(cap || w.artist)}">` : `<div class="noimg t-body">No image yet</div>`;
  bg.innerHTML = `<div class="mdwrap">${sides}<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(w.artist)}">
    <div class="top-row"><span class="lbl">${w.isNew ? X('New work', 'Nuova opera') : edit ? 'Work · editing' : 'Work · details'}</span>${navHtml}<span class="edit-actions">${edit
      ? '<button class="txt-btn" data-m-cancel>Cancel</button><button class="txt-btn primary" data-m-save>Save</button>'
      : '<button class="txt-btn" data-m-edit>Edit</button><button class="txt-btn" data-m-close>Close</button>'}</span></div>
    <div class="hero"><div>${img}${cap ? `<p class="cap t-body" style="font-size:12px;line-height:1.3">${esc(cap)}</p>` : ''}</div>
      <div>${edit ? `<div class="heading-edit" style="grid-template-columns:1fr"><span class="lbl">Artist</span>${inp('artist', w.artist)}<span class="lbl">Work</span>${inp('work', work)}<span class="lbl">Year</span>${inp('year', w.year)}<span class="lbl">Medium</span>${inp('medium', medium)}<span class="lbl">${X('Artist’s website or portfolio', 'Sito o portfolio dell’artista')}</span>${inp('link', (w.link || {}).url, 'https://')}</div>`
        : `<h2>${esc(w.artist)}</h2><p class="wk t-body-l">${esc(work)}</p><p class="t-body" style="margin:0 0 6px">${esc([w.year, medium].filter(Boolean).join(' · '))}</p><p class="t-label" style="margin:14px 0 0">${esc(rooms)}</p>${linkHtml(w)}`}</div></div>
    ${(() => { const kw = wKw(w); return row(X('Keywords', 'Parole chiave'), kw.length ? `<span class="wk-chips">${kw.map(k => `<span>${esc(k)}</span>`).join('')}</span>` : `<span class="why-empty t-body">${X('None yet', 'Nessuna per ora')}</span>`, area('kw', kw.join(', '), X('e.g. Sewing, Rubber, Body', 'es. Cucito, Gomma, Corpo'), 56), '', 'kw'); })()}
    ${row('Why is it here', w.why ? paras(w.why) : `<span class="why-empty t-body">Not written yet. Tell visitors why this work is in this room, next to the others.</span>`, area('why', w.why, X('Why did you place this work here, next to the others?', 'Perché hai messo quest’opera qui, accanto alle altre?')), X('Optional, but it gives value to the connections between the works', 'Facoltativo, ma dà valore alle connessioni tra le opere') + (w.sim && w.sim.why ? simTag() : ''), 'why', 'mf-why')}
    ${row('Description', `<div class="t-body">${paras(desc)}</div>`, area('desc', desc), '', 'desc')}
    ${row(X('Artist’s thought', 'Pensiero dell’artista'), w.thought ? `<div class="t-body">${paras(w.thought)}</div>` : `<span class="why-empty t-body">${X('Not added. A statement or a quote by the artist about the work, if there is one.', 'Non aggiunto. Una dichiarazione o una citazione dell’artista sull’opera, se c’è.')}</span>`, area('thought', w.thought, X('What the artist says about this work, in their own words', 'Cosa dice l’artista di quest’opera, con le sue parole')), X('Optional · in the artist’s words', 'Facoltativo · con le parole dell’artista') + (w.sim && w.sim.thought ? simTag() : ''), 'thought')}
    ${row('Catalogue text', cat ? `<div class="t-body">${paras(cat)}</div>` : '<span class="why-empty t-body">—</span>', area('catalogue', cat, '', 220), cat ? 'From the catalogue · translated from the Italian edition' : '', 'catalogue')}
    ${row('Rooms', `<span class="t-body">${esc(rooms)}</span>`, inp('rooms', roomsText(w.rooms), X('e.g. Corderie · Room 2', 'es. Corderie · Sala 2')))}
    ${row('Curatorial cores', cores ? `<span class="t-body">${esc(cores)}</span>` : '<span class="why-empty t-body">Not assigned yet</span>', inp('cores', (w.cores || []).map(coreName).join('  /  '), 'e.g. Knowledge of the body  /  Procession'))}
    <p class="src t-body">${X('Sources', 'Fonti')}  ·  ${S.wo.files.length ? S.wo.files.map(f => esc(f.name)).join('  ·  ') + '  ·  catalogo_in_minor_keys.pdf' : X('added by hand', 'aggiunta a mano')}</p></div></div>`;
  bg.classList.add('show');
  (bg.querySelector('input,textarea,button') || bg).focus();
}
/* the link to the artist's own site, portfolio, gallery or archive: says which one it is, and opens in a new tab */
const LINKKIND = { site: ['Artist’s website', 'Sito dell’artista'], gallery: ['Gallery page', 'Pagina della galleria'], biennale: ['Biennale page', 'Pagina della Biennale'], archive: ['Archive', 'Archivio'], other: ['Website', 'Sito'] };
const simTag = () => '';  // the "simulated text" badge is no longer shown
function linkHtml(w) { const l = w.link; if (!l || !l.url) return '';
  let host = ''; try { host = new URL(l.url).hostname.replace(/^www\./, ''); } catch (e) { host = l.url; }
  const k = LINKKIND[l.kind] || LINKKIND.other;
  return `<a class="wlink" href="${esc(l.url)}" target="_blank" rel="noopener">${X(k[0], k[1])} <span aria-hidden="true">↗</span><span class="host">${esc(host)}</span></a>`; }
/* preview of an uploaded document: pages, tables, images, captions or a link */
function openPreview(key) {
  const [k, i] = key.split(':'), f = S[k].files[+i]; if (!f) return;
  const src = Object.values({ ex: D.exhibition, sp: D.spaces, wo: D.works }).flatMap(x => x.files).find(x => x.name === f.name) || {};
  const pv = f.preview || src.preview || { type: 'none' };
  const works = (S.wo.works.length ? S.wo.works : D.works.list).slice().sort((x, y) => (x.pos || 99) - (y.pos || 99));
  let body = '';
  if (pv.type === 'pages') body = (pv.note ? `<p class="t-body pv-note">${esc(pv.note)}</p>` : '') + `<div class="pv-pages ${pv.wide ? 'wide' : ''}">${pv.pages.map((p, n) => `<figure><img src="${p}" alt="${esc(f.name)}, page ${n + 1}" loading="lazy"><figcaption class="t-label">${n + 1} / ${pv.pages.length}</figcaption></figure>`).join('')}</div>`;
  if (pv.type === 'table') body = `<table class="pv-table t-body"><thead><tr><th>N.</th><th>Artist</th><th>Work</th><th>Year</th><th>Medium</th><th>Room</th></tr></thead><tbody>${works.map(w => `<tr><td>${w.pos || ''}</td><td>${esc(w.artist)}</td><td>${esc(Lw(w, 'work'))}</td><td>${esc(w.year || '')}</td><td>${esc(Lw(w, 'medium'))}</td><td>${esc(roomsText(w.rooms))}</td></tr>`).join('')}</tbody></table>`;
  if (pv.type === 'images') body = `<div class="pv-grid">${works.filter(w => w.img).map(w => `<figure><img src="${w.img}" alt="${esc(w.artist)}" loading="lazy"><figcaption class="t-body">${esc(w.img.split('/').pop())}</figcaption></figure>`).join('')}</div>`;
  if (pv.type === 'captions') body = `<div class="pv-doc">${works.map(w => `<p class="t-body"><strong>${esc(w.artist)}</strong><br>${esc(Lw(w, 'cap') || [Lw(w, 'work'), w.year, Lw(w, 'medium')].filter(Boolean).join(', '))}</p>`).join('')}</div>`;
  if (pv.type === 'link') body = `<p class="t-body-l">${esc(f.name)}</p><p class="t-body" style="color:var(--muted)">A web page is not copied into Asterism: open it in a new tab.</p><a class="btn" href="${pv.url}" target="_blank" rel="noopener">Open the page ↗</a>`;
  if (pv.type === 'none') body = `<p class="t-body" style="color:var(--muted)">This file is listed in the project but not included in the prototype, so there is nothing to preview.</p>`;
  const bg = document.querySelector('.modal-bg');
  // previous / next file, across the three steps in order (as listed in Check); same arrows as the work details
  const seq = ['ex', 'sp', 'wo'].flatMap(s2 => S[s2].files.map((_, n) => s2 + ':' + n)), at = seq.indexOf(key);
  const side = (to, d) => `<button class="mside ${d < 0 ? 'l' : 'r'}" data-dir="${d}" ${to ? `data-pv-go="${to}"` : 'disabled'} aria-label="${d < 0 ? X('Previous file', 'File precedente') : X('Next file', 'File successivo')}">${d < 0 ? ARROW_L : ARROW_R}</button>`;
  const many = seq.length > 1 && at >= 0;
  bg.innerHTML = `<div class="mdwrap wide">${many ? side(seq[at - 1], -1) + side(seq[at + 1], 1) : ''}<div class="modal preview" role="dialog" aria-modal="true" aria-label="${esc(f.name)}">
    <div class="top-row"><span><span class="lbl">${esc(f.kind)}</span><br><span class="t-body-l">${esc(f.name)}</span></span>${many ? `<span class="t-label mcount">${at + 1} / ${seq.length}</span>` : ''}<span class="edit-actions"><button class="txt-btn" data-m-close>Close</button></span></div>${body}</div></div>`;
  MODAL = { preview: true }; bg.classList.add('show'); bg.querySelector('[data-m-close]').focus();
}
// end of an edit started from Check: keep editing, or go back to Check
function editDone() { save();
  const bg = document.querySelector('.modal-bg');
  bg.innerHTML = `<div class="modal ask" role="dialog" aria-modal="true" aria-label="${X('Changes saved', 'Modifiche salvate')}"><p class="lbl">${X('Changes saved', 'Modifiche salvate')}</p>
    <p class="t-body-l">${X('Do you want to keep editing this step, or go back to Check?', 'Vuoi continuare a modificare questa fase o tornare alla Verifica?')}</p><p class="t-body m">${X('The other steps have stayed as they were.', 'Le altre fasi sono rimaste come erano.')}</p>
    <div class="ask-act"><button class="btn" data-m-close>${X('Keep editing', 'Continua a modificare')}</button><a class="btn primary" href="check.html" data-leave-edit>${X('Back to Check', 'Torna alla Verifica')} →</a></div></div>`;
  MODAL = { ask: true }; bg.classList.add('show'); bg.querySelector('[data-leave-edit]').focus(); }
function closeModal() { MODAL = null; const bg = document.querySelector('.modal-bg'); bg.classList.remove('show'); bg.innerHTML = ''; }
function parseRooms(txt) {
  const out = [];
  txt.split('/').forEach(seg => {
    const m = seg.match(/^(.*?)·\s*(?:Rooms?|Sal[ae])\s*([\d,\sande]+)$/i); if (!m) return;
    const name = m[1].trim(); const v = S.sp.venues.find(x => short(x.name).toLowerCase() === name.toLowerCase() || x.name.toLowerCase() === name.toLowerCase());
    (m[2].match(/\d+/g) || []).forEach(n => out.push([v ? v.name : name, +n]));
  });
  return out;
}
// an added work that was never saved with a name disappears when its window is closed
function dropNew() { const w = MODAL && S.wo.works[MODAL.i]; if (!w || !w.isNew) return false; S.wo.works.splice(MODAL.i, 1); closeModal(); render(); return true; }
function saveModal() {
  const w = S.wo.works[MODAL.i], bg = document.querySelector('.modal-bg'), g = k => (bg.querySelector(`[data-mf="${k}"]`) || { value: '' }).value.trim();
  // the texts are saved in the language you are reading
  const k = f => ITL ? f + '_it' : f;
  if (MODAL.img) w.img = MODAL.img;
  if (w.isNew && !g('artist') && !g('work')) { toast(X('Write at least the artist or the title', 'Scrivi almeno l’artista o il titolo')); return; }
  w.artist = g('artist') || w.artist || X('Untitled', 'Senza titolo'); w[k('work')] = g('work'); if (w.isNew) { delete w.isNew; w.short = w.short || g('work'); toast(X('Work added', 'Opera aggiunta')); } w.year = g('year'); w[k('medium')] = g('medium');
  ['why', 'thought'].forEach(k => { const v = g(k); if (w.sim && w.sim[k] && v !== w[k]) delete w.sim[k]; w[k] = v; }); { const u = g('link'); w.link = u ? { url: /^https?:\/\//.test(u) ? u : 'https://' + u, kind: (w.link && w.link.url === u) ? w.link.kind : 'other' } : null; } w[k('desc')] = g('desc'); w[k('catalogue')] = g('catalogue');
  w.hide = {}; bg.querySelectorAll('.mf.off[data-mrow]').forEach(r => { w.hide[r.dataset.mrow] = 1; });
  w.rooms = parseRooms(g('rooms')); const back = Object.fromEntries(Object.entries(D.coresIt || {}).map(([en, it]) => [it, en]));
  w.cores = g('cores').split('/').map(x => x.trim()).filter(Boolean).map(c => back[c] || c);
  { const kv = g('kw'); if (kv !== undefined && kv !== null) { const n = kv.split(',').map(x => x.trim()).filter(Boolean); const auto = wKw(Object.assign({}, w, { kw: undefined })); if (n.join('|') !== auto.join('|')) w.kw = n; } }
  if (PAGE === 'validate') touched('w:' + w.artist);
  save(); const i = MODAL.i; render(); openWork(i, false);
}

/* ---------- render + events ---------- */
/* Publish: the phone keeps its proportions and shrinks to fit the screen, so the page title with the completed asterisk stays */
function fitPhone() { const ph = document.querySelector('.pb-phone'), pb = document.querySelector('.pb'); if (!ph || !pb) return; ph.style.zoom = 1;
  if (innerWidth <= 1200) return;
  document.body.style.setProperty('--pbtop', Math.round(pb.getBoundingClientRect().top) + 'px');
  const top = ph.getBoundingClientRect().top, z = Math.max(.4, Math.min(1, (innerHeight - 56 - 24 - top) / ph.offsetHeight)); ph.style.zoom = z.toFixed(3); }
addEventListener('resize', () => fitPhone());
// 02 Spaces: drag a work's number on the room layout to move it; the new place is used by the map, the style and the visitor's page
(() => { let M = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-spmove]'); if (!b || e.button !== 0) return; e.preventDefault();
    const [k, pos] = b.dataset.spmove.split('|'); M = { b, k, pos, box: b.parentElement.getBoundingClientRect(), id: e.pointerId, moved: false }; try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('drag'); });
  document.addEventListener('pointermove', e => { if (!M || e.pointerId !== M.id) return; M.moved = true;
    const fx = Math.min(1, Math.max(0, (e.clientX - M.box.left) / M.box.width)), fy = Math.min(1, Math.max(0, (e.clientY - M.box.top) / M.box.height));
    M.fx = fx; M.fy = fy; M.b.style.left = (fx * 100).toFixed(2) + '%'; M.b.style.top = (fy * 100).toFixed(2) + '%'; });
  const end = e => { if (!M || e.pointerId !== M.id) return; const m = M; M = null; m.b.classList.remove('drag'); if (!m.moved || m.fx == null) return;
    const d = D.plans[m.k], xy = [Math.round(m.fx * d.w), Math.round(m.fy * d.h)];
    S.spotOv = S.spotOv || {}; (S.spotOv[m.k] = S.spotOv[m.k] || {})[m.pos] = xy; d.spots[m.pos] = xy; save(); render(); };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('click', e => {
    const k1 = e.target.closest('[data-spback]'); if (k1) { const [k, pos] = k1.dataset.spback.split('|'); if (S.spotOv && S.spotOv[k]) delete S.spotOv[k][pos]; applySpots(); save(); render(); return; }
    const r = e.target.closest('[data-spreset]'); if (!r) return; e.preventDefault(); if (S.spotOv) delete S.spotOv[r.dataset.spreset]; applySpots(); save(); render(); });
  // a work "to place": drag it from the list onto the layout
  let G = null;
  document.addEventListener('pointerdown', e => { const li = e.target.closest('[data-spnew]'); if (!li || e.button !== 0) return; e.preventDefault();
    const [k, i] = li.dataset.spnew.split('|'), ghost = document.createElement('span'); ghost.className = 'spot pl-ghost'; ghost.textContent = li.querySelector('.num').textContent; document.body.appendChild(ghost);
    G = { k, i: +i, ghost, id: e.pointerId }; ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px'; });
  document.addEventListener('pointermove', e => { if (!G || e.pointerId !== G.id) return; G.ghost.style.left = e.clientX + 'px'; G.ghost.style.top = e.clientY + 'px'; });
  document.addEventListener('pointerup', e => { if (!G || e.pointerId !== G.id) return; const g = G; G = null; g.ghost.remove();
    const pl = document.querySelector(`.roomplan.movable[data-plan="${g.k}"]`); if (!pl) return; const r = pl.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    const d = D.plans[g.k], w = S.wo.works[g.i]; if (!w) return;
    // a work without a number takes the next one of its room
    if (!w.pos) { const inRoom = S.wo.works.filter(x => x !== w && x.pos && (x.rooms || []).some(rr => rr[0] === d.room[0] && rr[1] === d.room[1])); w.pos = (inRoom.length ? Math.max(...inRoom.map(x => +x.pos)) : 0) + 1; }
    const xy = [Math.round((e.clientX - r.left) / r.width * d.w), Math.round((e.clientY - r.top) / r.height * d.h)];
    S.spotOv = S.spotOv || {}; (S.spotOv[g.k] = S.spotOv[g.k] || {})[w.pos] = xy; d.spots[w.pos] = xy; save(); render(); });
})();
/* a capital label sits where the font's own metrics put it, and the font that is actually used differs between computers (Akzidenz if installed, else Helvetica Neue or Arial):
   measure the letters in the font in use and move them so their middle is the middle of the pill */
window.vbCapFix = vbCapFix; if (document.fonts) document.fonts.ready.then(() => vbCapFix());
/* in the route view only the stop you are at and the next one are named */
function vbSliderPos() { const v = document.querySelector('.vb'), c = document.querySelector('.vb > .vb-wsh'); if (v) v.style.setProperty('--vb-cardh', (c ? c.offsetHeight : 0) + 'px'); }
function vbRouteMarks() { vbSliderPos(); const R = VS.ract; if (!R) return; const k = [R.list[R.i], R.list[R.i + 1]];
  document.querySelectorAll('.vb-cam svg .node').forEach(n => n.classList.toggle('rk', k.includes(n.dataset.node))); }
function vbCapFix() { const c = vbCapFix.c || (vbCapFix.c = document.createElement('canvas').getContext('2d')), FM = vbCapFix.m || (vbCapFix.m = {});
  // the font's own metrics, read once per font: ascent, descent and the height of the capitals
  const met = cs => { const f = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if (FM[f]) return FM[f]; c.font = f; const m = c.measureText('H');
    return (FM[f] = m.fontBoundingBoxAscent == null ? null : { a: m.fontBoundingBoxAscent, d: m.fontBoundingBoxDescent, h: m.actualBoundingBoxAscent }); };
  // every one-line label in a button or pill, on the site and in the app: its text sits in its own span, moved so that the middle of its capitals
  // falls exactly on the middle of the button, whatever the padding, the font or the browser
  const SEL = 'button, a.btn, a.next, a.vb-btn, .vb-btn, .vb-svp, .sty-opt, .chip, .dl-ck, .txt-btn, .ex-dt, .ac-tabs a, .pv-tab';
  document.querySelectorAll(SEL).forEach(b => { if (b.offsetHeight === 0 || b.offsetHeight > 72 || b.matches('.sty-opt.tile, .sty-opt.big, .sty-opt.fam, .sty-tp, .vb-wc, .wt-r, .sec-row, .dl-ft') || b.querySelector('img, canvas, input, select, textarea')) return;
    [...b.childNodes].forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const sp = document.createElement('span'); sp.className = 'vcf'; sp.textContent = n.textContent; b.replaceChild(sp, n); } });
    const L = [...b.children].filter(x => x.classList.contains('vcf') || (x.matches('span, em, b, small') && !x.children.length && x.textContent.trim()));
    if (!L.length) return; const br = b.getBoundingClientRect(), bs = getComputedStyle(b), mid = br.top + (parseFloat(bs.borderTopWidth) || 0) + (br.height - (parseFloat(bs.borderTopWidth) || 0) - (parseFloat(bs.borderBottomWidth) || 0)) / 2;
    L.forEach(x => { x.classList.add('vcf'); x.style.transform = ''; if (!/[\p{L}\p{N}]/u.test(x.textContent)) return; const cs = getComputedStyle(x), m = met(cs); if (!m) return; const r = x.getBoundingClientRect(); if (!r.height) return;
      const lh = parseFloat(cs.lineHeight) || (m.a + m.d); if (r.height > lh * 1.6) return; // a label on two lines stays as it is
      const base = cs.display === 'inline' ? r.top + m.a : r.top + (r.height - (m.a + m.d)) / 2 + m.a, dy = mid - (base - m.h / 2);
      if (Math.abs(dy) > .25 && Math.abs(dy) < 8) x.style.transform = `translateY(${dy.toFixed(2)}px)`; }); });
  // the ticker's words, so their capitals line up with the drawn asterisk between them
  const root = document.querySelector('.vb'); if (root) root.querySelectorAll('.vy-sq > span:not(.vy-as)').forEach(x => { const m = met(getComputedStyle(x)); x.style.display = 'inline-block'; x.style.transform = m ? `translateY(${(m.h / 2 - (m.a - m.d) / 2).toFixed(2)}px)` : ''; });
}
// the site redraws parts of its pages by itself (the map, the panels): the labels are centred again after each change
// on the site's maps the selected work pulses like the work you have scanned in the app: a ring that widens and fades
function mapPulse() { document.querySelectorAll('.mapsvg .on > .hub').forEach(h => { if (h.closest('.vb') || (h.nextElementSibling && h.nextElementSibling.classList.contains('fp'))) return; const c = h.cloneNode(false); c.setAttribute('class', 'fp'); h.after(c); }); }
(() => { let t = 0; const run = () => { t = 0; try { vbCapFix(); } catch (x) {} try { mapPulse(); } catch (x) {} };
  const mo = new MutationObserver(() => { if (!t) t = requestAnimationFrame(run); });
  const go = () => { mo.observe(document.body, { childList: true, subtree: true }); run(); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  window.addEventListener('resize', () => { if (!t) t = requestAnimationFrame(run); }); })();
function render() {
  applyCats();
  if (PAGE === 'visit') { const m = document.querySelector('main.content'); if (VI_SHELL()) { m.innerHTML = viShell(); return; } m.innerHTML = VISIT(); document.querySelectorAll('.vb-askroot').forEach(x => x.remove()); if (VS.rxq) document.body.insertAdjacentHTML('beforeend', `<div class="vb vb-askroot">${vbExitAsk()}</div>`); m.classList.toggle('vb-bw', (STY().img || 'bw') === 'bw'); vbCapFix(); vbInd(); vbRouteMarks(); vbSliderPos(); VB3 = ''; viFit(); viHere(); pzApply(); vbTrackTo(); viLoad(); return; }
  // the columns that scroll on their own keep their place when the page redraws (a click on an option must not jump to the top)
  const KEEP = ['.sty-ctl', '.pb-ctl', '.dv-prev', '.dl2'], kept = KEEP.map(sel => { const e = document.querySelector(sel); return e ? e.scrollTop : 0; }), wy = scrollY;
  document.querySelector('main.content').innerHTML = PAGES[PAGE]();
  KEEP.forEach((sel, i) => { const e = document.querySelector(sel); if (e && kept[i]) e.scrollTop = kept[i]; });
  if (PAGE === 'style') tplArrows();
  if (Math.abs(scrollY - wy) > 1) scrollTo(0, wy);
  if (PAGE === 'map' && window.ASTMAP) ASTMAP.mount({ S, D, X, esc, coreName, Lw, save, openWork, dd, fl, toast, ITL, PLUS, kw: wKw, kwMap });
  sideBars(); fitPhone();
  // the strip follows what you complete on this page
  document.querySelectorAll('.steps a, .steps span.s').forEach((el, i) => { const k = ['exhibition', 'spaces', 'works', 'check', 'map', 'style', 'download', 'publish'][i]; el.classList.toggle('done', !!(S.pub && S.pub.at) || !!k && done[k]().every(Boolean)); });
  const nav = { exhibition: [{ href: 'index.html', label: 'Back' }, { href: 'spaces.html', label: 'Continue' }],
    spaces: [{ href: 'exhibition.html', label: 'Back' }, { href: 'works.html', label: 'Continue' }],
    works: [{ href: 'spaces.html', label: 'Back' }, { href: 'check.html', label: 'Continue' }],
    check: [{ href: 'works.html', label: 'Back' }, { label: 'Generate the map' }],
    map: [{ href: 'check.html', label: 'Back' }, { label: 'Continue' }],
    style: [{ href: 'map.html', label: 'Back' }, { href: 'download.html', label: 'Continue' }],
    download: [{ href: 'style.html', label: 'Back' }, { href: 'publish.html', label: 'Continue' }],
    publish: [{ href: 'download.html', label: 'Back' }, S.pub && S.pub.at && !pubChanged() ? { href: 'account.html', label: X('Done', 'Fine'), end: true } : { label: S.pub && S.pub.at ? X('Publish the changes', 'Pubblica le modifiche') : X('Publish', 'Pubblica') }],
    insights: [{ href: 'account.html', label: X('Your account', 'Il tuo account') }, null] }[PAGE];
  if (FROMCHECK) {
    stepnav({ href: 'check.html', label: X('Back to Check', 'Torna alla Verifica') }, { label: X('Done editing', 'Fine modifica') });
    document.getElementById('next-btn').onclick = editDone; } else if (nav) stepnav(...nav); else { const sn = document.querySelector('.stepnav'); if (sn) sn.remove(); }
  const nb = document.getElementById('next-btn');
  // changes made on the map after validating are caught here: they ask to validate again
  // going on to the style is what validates the map: no extra step
  if (nb && PAGE === 'map') nb.onclick = () => { VAL(); S.val.mapSig = mapSig(); S.val.mapAt = Date.now(); save(); location.href = 'style.html'; };
  if (nb && PAGE === 'publish') nb.onclick = pubGo;
  // the style counts as confirmed when you move on: no separate button
  if (PAGE === 'style') { const nx = document.querySelector('.stepnav .next'); if (nx) nx.addEventListener('click', () => { STY().ok = 1; save(); }); }
  if (nb && PAGE === 'check') nb.onclick = () => { S.checked = true; save(); location.href = 'map.html'; };
  // the first three steps open the next one only when their files are uploaded, the data extracted and every section complete
  if (!FROMCHECK && !(S.pub && S.pub.at) && ['exhibition', 'spaces', 'works'].includes(PAGE)) { const nx = document.querySelector('.stepnav .next'), fl = { exhibition: S.ex, spaces: S.sp, works: S.wo }[PAGE].files;
    const why = !fl.length ? X('Upload the files first', 'Carica prima i file') : S.pend && S.pend[PAGE] ? X('Extract the data first', 'Estrai prima i dati') : !done[PAGE]().every(Boolean) ? X('Complete every section first', 'Completa prima tutte le sezioni') : '';
    if (nx && why) { const b = document.createElement('button'); b.type = 'button'; b.className = 'next off'; b.setAttribute('aria-disabled', 'true'); b.innerHTML = nx.innerHTML; b.onclick = e => { e.preventDefault(); toast(why); }; nx.replaceWith(b); } }

}
function toast(t, undo) { const el = document.querySelector('.toast'); el.innerHTML = `<span>${esc(t)}</span>` + (undo ? `<button type="button">${X('Undo', 'Annulla')}</button>` : '');
  if (undo) el.querySelector('button').onclick = () => { el.classList.remove('show'); undo(); };
  el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), undo ? 6000 : 3200); }

function upload() {
  const dz = document.querySelector('[data-drop]'); dz.classList.add('reading'); const m = dz.querySelector('.reading-msg'); if (m) m.textContent = X('Uploading your files…', 'Caricamento dei file…');
  setTimeout(() => {
    if (PAGE === 'exhibition') S.ex.files = clone(D.exhibition.files);
    if (PAGE === 'spaces') S.sp.files = clone(D.spaces.files);
    if (PAGE === 'works') S.wo.files = clone(D.works.files);
    S.pend = S.pend || {}; S.pend[PAGE] = 1; save(); render();
  }, 700);
}
// the extraction: Asterism reads what was uploaded and fills in the fields of the page
function extract() {
  const dz = document.querySelector('[data-drop]'), b = document.querySelector('[data-extract]'); if (dz) { dz.classList.add('reading'); const m = dz.querySelector('.reading-msg'); if (m) m.textContent = X('Asterism is extracting the data…', 'Asterism sta estraendo i dati…'); }
  if (b) { b.disabled = true; b.textContent = X('Extracting…', 'Estrazione in corso…'); }
  setTimeout(() => {
    if (PAGE === 'exhibition') { const e = D.exhibition; Object.assign(S.ex, { files: clone(e.files), details: clone(e.details), details_it: clone(e.details_it), concept: e.concept, concept_it: e.concept_it, theme: e.theme, theme_it: e.theme_it, cores: clone(e.cores) }); }
    if (PAGE === 'spaces') { S.sp = { files: clone(D.spaces.files), venues: clone(D.spaces.venues) }; }
    if (PAGE === 'works') { S.wo = { files: clone(D.works.files), works: clone(D.works.list) }; }
    if (S.pend) delete S.pend[PAGE]; save(); render(); toast(X('Data imported, check the sections below', 'Dati importati, controlla le sezioni qui sotto'));
  }, 1600);
}

/* filter dropdowns: open / choose / close; choosing a room also sets its venue, changing venue drops a room of another venue */
function closeDD(except) { document.querySelectorAll('.dd.open').forEach(d => { if (d !== except) { d.classList.remove('open'); d.querySelector('.dd-btn').setAttribute('aria-expanded', 'false'); } }); }
document.addEventListener('click', e => {
  const btn = e.target.closest('.dd-btn'), opt = e.target.closest('[data-ddv]');
  if (btn) { const d = btn.parentElement, o = !d.classList.contains('open'); closeDD(d); d.classList.toggle('open', o); btn.setAttribute('aria-expanded', o);
    if (o) (d.querySelector('[data-ddv].on') || d.querySelector('[data-ddv]')).focus(); e.stopImmediatePropagation(); return; }
  if (opt) { const key = opt.closest('.dd').dataset.dd, v = opt.dataset.ddv, secEl = opt.closest('.sec'), sec = secEl ? secEl.dataset.sec : '';
    if (key[0] === 'm') { closeDD(); ASTMAP.filter(key.slice(1), v); const b3 = document.querySelector(`.dd[data-dd="${key}"] .dd-btn`); if (b3) b3.focus(); e.stopImmediatePropagation(); return; }
    if (key === 'swork') { closeDD(); STY().work = v; save(); render(); e.stopImmediatePropagation(); return; }
    if (key === 'sspace') { closeDD(); STY().space = v; save(); render(); e.stopImmediatePropagation(); return; }
    if (key === 'venue') { F.venue = v; if (F.room && !F.room.startsWith(v + '|')) F.room = ''; }
    if (key === 'room') { F.room = v; if (v) F.venue = v.split('|')[0]; }
    if (key === 'core') F.core = v;
    if (key === 'pvenue') { FP.venue = v; if (FP.room && !FP.room.startsWith(v + '|')) FP.room = ''; }
    if (key === 'proom') { FP.room = v; if (v) FP.venue = v.split('|')[0]; }
    if (key === 'ptype') FP.type = v;
    if (key === 'plven') { PLV = v; const first = S.sp.venues.find(x => x.name === v); PLR = v && first && (first.rooms || []).length ? v + '|' + first.rooms[0] : ''; if (!v) PLR = ''; }
    if (key === 'plroom') { PLR = v; if (v && v !== '-') PLV = v.split('|')[0]; }
    render(); const b2 = document.querySelector(`.sec[data-sec="${sec}"] .dd[data-dd="${key}"] .dd-btn`); if (b2) b2.focus(); e.stopImmediatePropagation(); return; }
  if (!e.target.closest('.dd')) closeDD();
}, true);
document.addEventListener('click', e => { if (e.target.closest('[data-preset]')) { FP.venue = FP.room = FP.type = ''; render(); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('.wt-r')) { e.preventDefault(); e.target.click(); return; } const d = e.target.closest && e.target.closest('.dd.open'); if (!d) return;
  const os = [...d.querySelectorAll('[data-ddv]:not([disabled])')], i = os.indexOf(document.activeElement);
  if (e.key === 'ArrowDown') { e.preventDefault(); (os[i + 1] || os[0]).focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); (os[i - 1] || os.at(-1)).focus(); }
  if (e.key === 'Escape') { e.stopPropagation(); closeDD(); d.querySelector('.dd-btn').focus(); } }, true);
document.addEventListener('click', e => {
  const t = e.target.closest('button,[data-rename],[data-dlprev],.wt-r'); if (!t) return;
  const ds = t.dataset;
  if (ds.stym) { const [k, v] = ds.stym.split('|'), st = STY(), j = a => a.length ? a.join(',') : '-';
    if (k === 'cat') { const a = dvMapCats(), n = a.includes(v) ? a.filter(x => x !== v) : ['tema', 'materia', 'gesto', 'contesto'].filter(x => x === v || a.includes(x)); S.mapCat = n.length === 4 ? '' : j(n); }
    else { const a = dvMapTypes(), n = a.includes(v) ? a.filter(x => x !== v) : ['affinity', 'contrast'].filter(x => x === v || a.includes(x)); S.mapType = j(n); }
    st.fcat = []; st.ftype = []; st.ok = 0; save(); render(); return; }
  if (ds.styf) { const [k, v] = ds.styf.split('|'), st = STY(); if (!st[k].length) { st[k] = (k === 'fcat' ? dvMapCats() : dvMapTypes()).filter(c => c !== v); if (!st[k].length) st[k] = ['-']; st.ok = 0; save(); render(); return; } st[k] = st[k].filter(c => c !== '-'); st[k] = st[k].includes(v) ? st[k].filter(x => x !== v) : [...st[k], v]; st.ok = 0; save(); render(); return; }
  if (ds.styfreset !== undefined) { const st = STY(); st.fcat = []; st.ftype = []; st.ok = 0; save(); render(); return; }
  if (ds.stytog) { const st = STY(); st[ds.stytog] = !st[ds.stytog]; st.ok = 0; save(); render(); return; }
  if (ds.creset !== undefined) { STY().ccol = {}; save(); render(); return; }
  if (ds.wreset !== undefined) { STY().wcol = {}; save(); render(); return; }
  if (ds.treset !== undefined) { STY().tcol = {}; save(); render(); return; }
  if (ds.wpick) { const st = STY(); st.work = ds.wpick; save(); render(); return; }
  if (ds.stytpl) { const t = (window.__STY_TPL || []).find(x => x[0] === ds.stytpl); if (t) { const st = STY(); Object.assign(st, t[2]); if (st.mark === 'image') st.mark = 'star';
      // a template starts clean: the colours chosen one by one before (categories, relations, works) give way to its own
      delete st.ccol; delete st.tcol; delete st.wcol; if (!t[2].accent) delete st.accent; st.ok = 0; save();
      // redraw keeping the frame of the preview (zoom and position), so the map does not jump
      const o = document.querySelector('.dv-prev svg'), vb = o && o.getAttribute('viewBox'), vb0 = o && o.dataset.vb0, y = window.scrollY, sc = document.querySelector('.sty-ctl'), sct = sc ? sc.scrollTop : 0;
      render(); const n = document.querySelector('.dv-prev svg'); if (n && vb0) { n.dataset.vb0 = vb0; n.setAttribute('viewBox', vb); } window.scrollTo(0, y); const sc2 = document.querySelector('.sty-ctl'); if (sc2) sc2.scrollTop = sct;
      const pv = document.querySelector('.sty-prev'); if (pv) { const m = document.createElement('div'); m.className = 'sty-tplmsg'; m.setAttribute('role', 'status'); m.textContent = X('Template', 'Modello') + ' · ' + t[1]; pv.appendChild(m);
        requestAnimationFrame(() => m.classList.add('on')); setTimeout(() => { m.classList.remove('on'); setTimeout(() => m.remove(), 400); }, 1400); } } return; }
  if (ds.sty) { const [k, v] = ds.sty.split('|'), st = STY(); if (k === 'star' && st.mark === 'image') return;
    // the floor plan options show on the plan: switch the preview to it
    if (k === 'plan') st.view = 'plan';
    // a preset colour made for the other background becomes its twin on this one (fluo yellow does not read on paper)
    if (k === 'bg' && st.bg !== v) { const i = DV_ACC[st.bg].findIndex(a => a[0].toLowerCase() === dvAcc().toLowerCase()); if (i >= 0 || !st.accent) st.accent = DV_ACC[v][Math.max(i, 0)][0]; }
    if (k === 'bg') st.bgc = ''; st[k] = v; st.ok = 0; save(); render(); return; }
  if (ds.acshape) { if (PAGE === 'account' && ACC) { ACC.shape = ds.acshape; saveAcc(); chrome(); render(); toast(X('Asterism changed', 'Asterisco cambiato')); } else { AF_SHAPE.k = ds.acshape; const keep = [...document.querySelectorAll('[data-af]')].map(e => [e.dataset.af, e.type === 'checkbox' ? e.checked : e.value]); render(); keep.forEach(([k, v]) => { const e = document.querySelector(`[data-af="${k}"]`); if (e) { if (e.type === 'checkbox') e.checked = v; else e.value = v; } }); } return; }
  if (ds.actab) { AF.tab = ds.actab; render(); return; }
  if (ds.acedit !== undefined) { S.acEdit = ds.acedit === '1'; if (!S.acEdit) { saveAcc(); toast(X('Profile saved', 'Profilo salvato')); } render(); return; }
  if (ds.acdemo !== undefined) { ACC = { name: X('Demo curator', 'Curatrice di prova'), email: 'curatela@inminorkeys.demo', inst: 'La Biennale di Venezia', role: 'curator', shape: AF_SHAPE.k || 'eight', since: Date.now(), on: true, team: [] }; saveAcc(); try { if (!(S.wo && S.wo.works && S.wo.works.length)) localStorage.setItem('asterism-loaddemo', NEXT_NEW ? 'exhibition.html' : 'account.html'); } catch (x) {} location.href = (() => { try { return localStorage.getItem('asterism-loaddemo') ? 'map.html' : null; } catch (x) { return null; } })() || (NEXT_NEW ? 'exhibition.html?new' : 'account.html'); return; }
  // prototype shortcut: "Log in" with empty fields fills them with Serena's profile and enters (a demo address, never a real one)
  if (ds.acin !== undefined && !((document.querySelector('[data-af="email"]') || {}).value || '').trim()) {
    const fill = { email: 'serena.troisi@asterism.demo', pw: 'prototipo' }; Object.entries(fill).forEach(([k, val]) => { const e = document.querySelector(`[data-af="${k}"]`); if (e) e.value = val; });
    ACC = Object.assign({ team: [], shape: myShape() }, ACC && ACC.email === fill.email ? ACC : {}, { name: 'Serena Troisi', email: fill.email, inst: (ACC && ACC.email === fill.email && ACC.inst) || 'Politecnico di Milano', role: (ACC && ACC.email === fill.email && ACC.role) || 'curator', since: (ACC && ACC.since) || Date.now(), on: true });
    saveAcc(); setTimeout(() => { location.href = NEXT_NEW ? 'exhibition.html?new' : 'account.html'; }, 450); return; }
  if (ds.acin !== undefined || ds.acup !== undefined) { const v = k => ((document.querySelector(`[data-af="${k}"]`) || {}).value || '').trim(), up = ds.acup !== undefined, em = v('email');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast(X('Write a valid email', 'Scrivi un’email valida')); return; }
    if (up && v('pw').length < 8) { toast(X('The password needs at least 8 characters', 'La password deve avere almeno 8 caratteri')); return; }
    if (!up && !v('pw')) { toast(X('Write your password', 'Scrivi la password')); return; }
    if (up && !(document.querySelector('[data-af="ok"]') || {}).checked) { toast(X('Accept the terms to go on', 'Accetta i termini per continuare')); return; }
    if (up && !v('name')) { toast(X('Write your name', 'Scrivi il tuo nome')); return; }
    // the password is checked for length and then forgotten: it is never stored
    if (up || !ACC || ACC.email !== em) ACC = { name: up ? v('name') : em.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()), email: em, inst: up ? v('inst') : '', role: up ? v('role') : 'curator', shape: up ? (AF_SHAPE.k || 'eight') : 'eight', since: Date.now(), team: [] };
    ACC.on = true; saveAcc(); location.href = NEXT_NEW ? 'exhibition.html?new' : 'account.html'; return; }
  if (ds.acforgot !== undefined) { toast(X('If the email exists, a link to reset the password is on its way.', 'Se l’email esiste, sta arrivando un link per reimpostare la password.')); return; }
  if (ds.acpro !== undefined) { ACC.plan = ds.acpro === '1' ? 'pro' : 'free'; saveAcc(); AF.newConfirm = false; render(); toast(ds.acpro === '1' ? X('You are on Pro (prototype: no payment)', 'Piano Pro attivo (prototipo: nessun pagamento)') : X('Back to the free plan', 'Di nuovo sul piano gratuito')); return; }
  if (ds.acnew !== undefined) { AF.newConfirm = ds.acnew === 'pro' ? 'pro' : ds.acnew === '1'; render(); return; }
  if (ds.acinvgo !== undefined) { const em = AF.invite.trim(), role = (document.querySelector('[data-acinvrole]') || {}).value || 'edit';
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast(X('Write a valid email', 'Scrivi un’email valida')); return; }
    ACC.team.push({ email: em, role, at: Date.now() }); AF.invite = ''; saveAcc(); render(); toast(X('Invitation sent (simulated)', 'Invito inviato (simulato)')); return; }
  if (ds.acrm !== undefined) { const m = ACC.team.splice(+ds.acrm, 1)[0]; saveAcc(); render(); toast(X('Removed', 'Rimosso'), () => { ACC.team.splice(+ds.acrm, 0, m); saveAcc(); render(); }); return; }
  if (ds.acout !== undefined) { ACC.on = false; saveAcc(); location.href = 'index.html'; return; }
  if (ds.acdel !== undefined) { if (ds.acdel === '2') { ACC = null; saveAcc(); try { localStorage.removeItem(KEY); } catch (e) {} location.href = 'index.html'; return; }
    const bg = document.querySelector('.modal-bg');
    bg.innerHTML = `<div class="modal ask" role="dialog" aria-modal="true" aria-label="${X('Delete the account', 'Elimina l’account')}"><p class="lbl">${X('Delete the account', 'Elimina l’account')}</p>
      <p class="t-body-l">${X('Delete the account and its exhibitions?', 'Eliminare l’account e le sue mostre?')}</p>
      <p class="t-body m">${X('Published maps go offline and everything is erased from this browser. This cannot be undone.', 'Le mappe pubblicate vanno offline e tutto viene cancellato da questo browser. Non si può annullare.')}</p>
      <div class="ask-act"><button class="btn" data-m-close>${X('Keep it', 'Tienilo')}</button><button class="btn primary pb-delok" data-acdel="2">${X('Delete for good', 'Elimina definitivamente')}</button></div></div>`;
    MODAL = { ask: true }; bg.classList.add('show'); return; }
  if (ds.aclang) { try { localStorage.setItem('asterism-lang', ds.aclang); } catch (e) {} location.reload(); return; }
  if (ds.acpref) { const [k, v] = ds.acpref.split('|'); ACC.prefs[k] = v; saveAcc(); render(); return; }
  if (ds.publother !== undefined) { PUB_OTHER = true; render(); const s = document.querySelector('[data-publang]'); if (s) s.focus(); return; }
  if (ds.pub) { const [k, v] = ds.pub.split('|'), c = PUB(); if (k === 'lang') { c.langs = c.langs.includes(v) ? (c.langs.length > 1 ? c.langs.filter(x => x !== v) : c.langs) : (c.langs.length < PUB_MAX ? c.langs.concat(v) : c.langs); } else c[k] = v; save(); render(); return; }
  if (ds.acoff !== undefined) { const keep = S.pub; S.pub = null; save(); render(); toast(X('Taken offline', 'Tolta dal pubblico'), () => { S.pub = keep; save(); render(); }); return; }
  if (ds.pubdel !== undefined) { const bg = document.querySelector('.modal-bg'), d = det() || {};
    bg.innerHTML = `<div class="modal ask" role="dialog" aria-modal="true" aria-label="${X('Delete the project', 'Elimina il progetto')}"><p class="lbl">${X('Delete the project', 'Elimina il progetto')}</p>
      <p class="t-body-l">${X('Delete', 'Eliminare')} <b>${esc(d.title || 'In Minor Keys')}</b>${X('?', '?')}</p>
      <p class="t-body m">${X('The map goes offline, the QR codes stop working and everything you filled in is erased. This cannot be undone.', 'La mappa va offline, i QR code smettono di funzionare e tutto quello che hai compilato viene cancellato. Non si può annullare.')}</p>
      <div class="ask-act"><button class="btn" data-m-close>${X('Keep it', 'Tienilo')}</button><button class="btn primary pb-delok" data-pubdelok>${X('Delete for good', 'Elimina definitivamente')}</button></div></div>`;
    MODAL = { ask: true }; bg.classList.add('show'); return; }
  if (ds.pubdelok !== undefined) { try { localStorage.removeItem(KEY); } catch (e) {} location.href = PAGE === 'account' ? 'account.html' : 'index.html'; return; }
  if (ds.pubok !== undefined) { closeModal(); pubDone(); return; }
  if (ds.pubgo !== undefined) { const c = PUB(); if (!c.slug) { toast(X('Choose an address first', 'Prima scegli un indirizzo')); return; } S.pub = { at: (S.pub && S.pub.at) || Date.now(), cfg: JSON.parse(JSON.stringify(c)) }; save(); render(); toast(X('The exhibition is online', 'La mostra è online')); return; }
  if (ds.pubstop !== undefined) { const keep = S.pub; S.pub = null; save(); render(); toast(X('Taken offline', 'Pubblicazione ritirata'), () => { S.pub = keep; save(); render(); }); return; }
  if (ds.ins) { INS.period = ds.ins; render(); return; }
  if (ds.insx !== undefined) { const d = insData(), rows = [['# ' + X('SIMULATED DATA: not real visits', 'DATI SIMULATI: non sono visite reali')], ['tipo', 'opera_a', 'opera_b', 'relazione', 'valore']]
      .concat(d.scans.map(x => ['scansioni', x.w.artist, '', '', x.n]), d.follows.map(f => ['fili_seguiti', f.l.a, f.l.b, (f.l.type === 'contrast' ? 'contrasto di ' : 'connessione di ') + CATW[f.l.c4][1], f.n]), d.hours.map(h => ['ora_' + h.h, '', '', '', h.n]));
    dlSave(new Blob([rows.map(r => r.map(c => /[",;\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : c).join(',')).join('\n')], { type: 'text/csv' }), 'sala2-analisi-simulata.csv'); return; }
  if (ds.dl) { const [k, v] = ds.dl.split('|'); DLF[k] = v; render(); return; }
  if (ds.dlopen) { DLF.open[ds.dlopen] = !DLF.open[ds.dlopen]; render(); return; }
  if (ds.dllab !== undefined) { DLF.labels = !DLF.labels; render(); return; }
  if (ds.dlfold) { const g = ds.dlfold; dlGo(dlItems().filter(it => g === 'all' || it.group === g), g === 'all' ? 'asterism' : X(...DL_DIR[g])); return; }
  if (ds.dlone) { dlGo(dlItems().filter(it => it.id === ds.dlone)); return; }
  if (ds.dlprev) { const all = dlItems(), i = all.findIndex(x => x.id === ds.dlprev), it = all[i]; if (!it) return; const o = dlSvg(it), bg = document.querySelector('.modal-bg'), prv = all[(i - 1 + all.length) % all.length], nxt = all[(i + 1) % all.length];
    bg.innerHTML = `<div class="modal dl-pvm" role="dialog" aria-modal="true" aria-label="${X('Preview', 'Anteprima')}"><div class="dl-pvh"><p class="t-body"><b>${esc(it.title)}</b> · ${it.file}.${DLF.fmt === 'jpg' ? 'jpg' : DLF.fmt}</p><div class="dl-pva"><span class="dl-pvn">${i + 1} / ${all.length}</span><button class="btn dl-arr" data-dlprev="${prv.id}" aria-label="${X('Previous', 'Precedente')}">←</button><button class="btn dl-arr" data-dlprev="${nxt.id}" aria-label="${X('Next', 'Successivo')}">→</button><button class="btn primary" data-dlone="${it.id}">${X('Download', 'Scarica')}</button><button class="txt-btn" data-dlpx>${X('Close', 'Chiudi')}</button></div></div>
      <div class="dl-pvb">${o.svg.replace(/ width="\d+" height="\d+"><style>/, '><style>')}</div></div>`;
    MODAL = { dlprev: true }; bg.classList.add('show'); return; }
  if (ds.dlpx !== undefined) { closeModal(); return; }
  if (ds.styok !== undefined) { STY().ok = Date.now(); save(); render(); toast(X('Style confirmed', 'Stile confermato')); return; }
  if (ds.mapok !== undefined) { VAL(); S.val.mapSig = mapSig(); S.val.mapAt = Date.now(); save(); location.href = 'style.html'; return; }
  if (ds.vall !== undefined) { VAL(); S.val.at = Date.now(); S.val.edited = {}; VF.edit = ''; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); toast(X('Everything is validated', 'Tutto convalidato')); return; }
  if (ds.vedit !== undefined) { VF.edit = ds.vedit; render(); const f = document.querySelector('.vlinkrow.open input, .vkw.open input'); if (f) f.focus(); return; }
  if (ds.vclose !== undefined) { VF.edit = ''; render(); return; }
  if (ds.ltype || ds.lcat) { const [id, val] = (ds.ltype || ds.lcat).split('|'), l = S.links.find(x => x.id === id); if (ds.ltype) l.type = val; else l.cat = val; touched('l:' + id); save(); render(); return; }
  if (ds.ldel) { const l = S.links.find(x => x.id === ds.ldel), prev = l.status; l.status = 'rejected'; touched('l:' + l.id); VF.edit = ''; save(); render();
    toast(X('Connection deleted: it leaves the map', 'Connessione eliminata: esce dalla mappa'), () => { l.status = prev; save(); render(); }); return; }
  if (ds.kwvar) { VAL(); const [g, m] = ds.kwvar.split('|'), a = S.val.kwOff[g] = S.val.kwOff[g] || []; const k = a.indexOf(m); if (k >= 0) a.splice(k, 1); else a.push(m); touched('k:' + g); save(); render(); return; }
  if (ds.vdraft !== undefined) { const w = S.wo.works[+ds.vdraft]; w.why = whyDraft(w); touched('w:' + w.artist); save(); render(); openWork(+ds.vdraft, true); const ta = document.querySelector('[data-mf="why"]'); if (ta) { ta.focus(); ta.setSelectionRange(0, ta.value.length); } return; }
  if (ds.mfhide) { const r = t.closest('.mf'), off = r.classList.toggle('off'); t.setAttribute('aria-pressed', off); t.textContent = off ? X('Show it again', 'Rimetti') : X('Remove', 'Togli'); return; }
  if (ds.detailsEdit !== undefined) { openWork(+ds.detailsEdit, true); return; }
  if (ds.fstatus) { F.status = F.status === ds.fstatus ? '' : ds.fstatus; render(); return; }
  if ('freset' in ds) { Object.assign(F, { venue: '', room: '', core: '', q: '', status: '' }); render(); return; }
  if (ds.toggle) { const n = +ds.toggle; S.open[PAGE] = S.open[PAGE] === n ? 0 : n; save(); render(); return; }
  if ('choose' in ds) { upload(); return; }
  if ('extract' in ds) { extract(); return; }
  if (ds.delFile !== undefined) { const k = { exhibition: 'ex', spaces: 'sp', works: 'wo' }[PAGE], i = +ds.delFile, f = S[k].files.splice(i, 1)[0]; toBin({ t: 'file', k, i, f }); save(); render();
    toast(X(`${f.name} moved to the bin`, `${f.name} spostato nel cestino`), () => { binRestore(TR().findIndex(b => b.f === f)); }); return; }
  if (ds.edit) { startEdit(t.closest('.field')); return; }
  if (ds.delCore !== undefined) { S.ex.cores.splice(+ds.delCore, 1); save(); render(); return; }
  if (ds.rename !== undefined) { coreInput(t.closest('.chip'), +ds.rename); return; }
  if ('addCore' in ds) { coreInput(t, -1); return; }
  if (ds.addRoom !== undefined) { const i = +ds.addRoom; ADD_ROOM = i; render(); const f = document.querySelector(`[data-field="room:${i}:${S.sp.venues[i].rooms.length}"]`); if (f) startEdit(f); return; }
  if (ds.delRoom !== undefined) { const [i, j] = ds.delRoom.split(':').map(Number), R = S.sp.venues[i].rooms, r = R.splice(j, 1)[0]; toBin({ t: 'room', vi: i, vn: S.sp.venues[i].name, r }); save(); render(); toast(X('Room ', 'Sala ') + r + X(' moved to the bin', ' spostata nel cestino'), () => binRestore(0)); return; }
  if ('addVenue' in ds) { S.sp.venues.push({ name: '', rooms: [], plan: '' }); save(); render(); startEdit(document.querySelector(`[data-field="venue:${S.sp.venues.length - 1}"]`)); return; }
  if (ds.wv) { S.wv = ds.wv; save(); render(); return; }
  if (ds.delWork !== undefined) { const w = S.wo.works[+ds.delWork]; w.removed = Date.now(); save(); render();
    toast(X(`${w.artist} moved to the bin`, `${w.artist} spostata nel cestino`), () => { delete w.removed; save(); render(); }); return; }
  if (ds.delVenue !== undefined) { const i = +ds.delVenue, v = S.sp.venues.splice(i, 1)[0]; toBin({ t: 'venue', i, v }); save(); render();
    toast(X(`${v.name || 'Venue'} moved to the bin`, `${v.name || 'Sede'} spostata nel cestino`), () => binRestore(0)); return; }
  // a new work opens straight in the window with all its fields; closed without a name, it is not added
  if ('addWork' in ds) { S.wo.works.push({ artist: '', work: '', short: '', rooms: [], cores: [], desc: '', why: '', isNew: true }); openWork(S.wo.works.length - 1, true); const f = document.querySelector('[data-mf="artist"]'); if (f) f.focus(); return; }
  if ('nwCancel' in ds) { NEWWORK = false; render(); return; }
  if ('nwSave' in ds) { const a = document.querySelector('[data-nw="artist"]').value.trim(), w = document.querySelector('[data-nw="work"]').value.trim();
    if (a || w) S.wo.works.push({ artist: a || 'Untitled', work: w, short: w, rooms: [], cores: [], desc: '' }); NEWWORK = false; save(); render(); return; }
  if (ds.ckdelw !== undefined) { const w = S.wo.works[+ds.ckdelw]; w.removed = Date.now(); save(); render(); toast(X(`${w.artist} moved to the bin`, `${w.artist} spostata nel cestino`), () => { delete w.removed; save(); render(); }); return; }
  if (ds.ckdelf) { const [k, n] = ds.ckdelf.split(':'), f = S[k].files.splice(+n, 1)[0]; toBin({ t: 'file', k, i: +n, f }); save(); render(); toast(X(`${f.name} moved to the bin`, `${f.name} spostato nel cestino`), () => binRestore(TR().findIndex(b => b.f === f))); return; }
  if (ds.binback !== undefined) { const it = binItems()[+ds.binback]; if (it) { it.restore(); save(); render(); toast(X(`${it.name} restored`, `${it.name} ripristinato`)); } return; }
  if (ds.binkill !== undefined) { const it = binItems()[+ds.binkill]; if (it) { it.kill(); save(); render(); toast(X(`${it.name} deleted for good`, `${it.name} eliminato per sempre`)); } return; }
  if (ds.binempty !== undefined) { if (ds.binempty === '1') { BIN_ASK = true; render(); return; } if (ds.binempty === '2') binItems().slice().forEach(it => it.kill()); BIN_ASK = false; save(); render(); if (ds.binempty === '2') toast(X('Bin emptied', 'Cestino svuotato')); return; }
  if (ds.preview) { openPreview(ds.preview); return; }
  if (ds.pvGo) { const d = t.dataset.dir; openPreview(ds.pvGo); const b = document.querySelector(`.mdwrap .mside[data-dir="${d}"]:not([disabled])`) || document.querySelector('.mdwrap .mside:not([disabled])'); if (b) b.focus(); return; }
  if (ds.details !== undefined) { openWork(+ds.details, false); return; }
  if ('mEdit' in ds) { openWork(MODAL.i, true); return; }
  if ('mCancel' in ds) { if (dropNew()) return; openWork(MODAL.i, false); return; }
  if ('mSave' in ds) { saveModal(); return; }
  if ('mClose' in ds) { if (dropNew()) return; closeModal(); return; }
  if (ds.mGo !== undefined) { const d = t.dataset.dir; openWork(+ds.mGo); const b = document.querySelector(`.mdwrap .mside[data-dir="${d}"]:not([disabled])`) || document.querySelector('.mdwrap .mside:not([disabled])'); if (b) b.focus(); return; }
});
function coreInput(el, i) {
  const chip = document.createElement('span'); chip.className = 'chip typing';
  chip.innerHTML = `<input value="${i >= 0 ? esc(S.ex.cores[i]) : ''}" placeholder="Type a core and press Enter" aria-label="Curatorial core">`;
  el.replaceWith(chip); const inp = chip.querySelector('input'); inp.focus();
  const done_ = ok => { const v = inp.value.trim(); if (ok && v) { if (i >= 0) S.ex.cores[i] = v; else S.ex.cores.push(v); save(); } render(); };
  inp.onkeydown = e => { if (e.key === 'Enter') done_(true); if (e.key === 'Escape') done_(false); };
  inp.onblur = () => done_(true);
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && MODAL) { if (!dropNew()) closeModal(); }
  // ← → move between works when the card is open (not while typing)
  if (MODAL && !MODAL.edit && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.target.closest('input,textarea')) {
    const b = document.querySelector(`.mdwrap .mside[data-dir="${e.key === 'ArrowLeft' ? -1 : 1}"]:not([disabled])`); if (b) { e.preventDefault(); b.click(); } } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-af]')) { const b = document.querySelector('[data-acin],[data-acup]'); if (b) b.click(); } });
document.addEventListener('change', e => {
  if (e.target.matches('[data-imgpick]')) { const f = e.target.files && e.target.files[0]; if (!f || !MODAL) return;
    // kept in the window until Save; large photos are scaled down so the project still fits in the browser
    const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1200 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      MODAL.img = c.toDataURL('image/jpeg', .82); const box = document.querySelector('.imgpick'); if (box) { box.classList.add('has'); box.querySelector('img') ? box.querySelector('img').src = MODAL.img : box.insertAdjacentHTML('afterbegin', `<img src="${MODAL.img}" alt="">`); box.querySelector('.imgpick-in span').textContent = X('Replace image', 'Sostituisci immagine'); } }; im.src = r.result; }; r.readAsDataURL(f); return; }
  if (e.target.matches('[data-acinvrole]')) { const r = TEAM_ROLES[e.target.value], h = document.querySelector('[data-acrh]'); if (r && h) h.textContent = X(r[2], r[3]); return; }
  if (e.target.matches('[data-acrole]')) { ACC.team[+e.target.dataset.acrole].role = e.target.value; saveAcc(); return; }
  if (e.target.matches('select[data-acp]')) { ACC[e.target.dataset.acp] = e.target.value; saveAcc(); return; }
  if (e.target.matches('[data-publang]')) { const c = PUB(), v = e.target.value; if (v && !c.langs.includes(v) && c.langs.length < PUB_MAX) c.langs = c.langs.concat(v); PUB_OTHER = false; save(); render(); return; }
  if (e.target.matches('[data-pubdate]')) { PUB()[e.target.dataset.pubdate] = e.target.value; save(); render(); return; }
  if (e.target.matches('[data-pubprev]')) { INS.prev = +e.target.value; render(); return; }
  if (e.target.matches('[data-stycolor],[data-bgcolor],[data-wcol],[data-ccol],[data-tcol]')) { render(); return; }
  if (e.target.matches('[data-stywork]')) { STY().work = e.target.value; save(); const p = document.querySelector('.dv-prev'); if (p) p.innerHTML = dvPreview(); } });
document.addEventListener('input', e => {
  if (e.target.matches('input[data-acp]')) { ACC[e.target.dataset.acp] = e.target.value; saveAcc(); return; }
  if (e.target.matches('[data-acinv]')) { AF.invite = e.target.value; return; }
  if (e.target.matches('[data-pubslug]')) { PUB().slug = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'); save(); const b = document.querySelector('.pb-bar'); if (b) b.textContent = pubHost() + '?opera=' + (INS.prev || 8); return; }
  if (e.target.matches('[data-bgcolor]')) { const st = STY(), h = e.target.value, n = parseInt(h.slice(1), 16), lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; st.bgc = h.toUpperCase(); st.bg = lum < .45 ? 'dark' : 'light'; st.ok = 0; save(); const p = document.querySelector('.dv-prev'); if (p) p.innerHTML = dvPreview(); return; }
  if (e.target.matches('[data-ccol]')) { const st = STY(); st.ccol = st.ccol || {}; st.ccol[e.target.dataset.ccol] = e.target.value.toUpperCase(); st.ok = 0; save(); e.target.parentElement.style.background = e.target.value; const p = document.querySelector('.dv-prev'); if (p) p.innerHTML = dvPreview(); return; }
  if (e.target.matches('[data-tcol]')) { const st = STY(); st.tcol = st.tcol || {}; st.tcol[e.target.dataset.tcol] = e.target.value.toUpperCase(); st.ok = 0; save(); e.target.parentElement.style.background = e.target.value; const p = document.querySelector('.dv-prev'); if (p) p.innerHTML = dvPreview(); return; }
  if (e.target.matches('[data-wcol]')) { const st = STY(), n = e.target.dataset.wcol; st.wcol = st.wcol || {}; st.wcol[n] = e.target.value.toUpperCase(); st.work = n; st.ok = 0; save(); e.target.parentElement.style.background = e.target.value; document.querySelectorAll('.sty-wc').forEach(r => r.classList.toggle('on', r.querySelector('[data-wcol]') === e.target)); const p = document.querySelector('.dv-prev'); if (p) p.innerHTML = dvPreview(); return; }
  if (e.target.matches('[data-stycolor]')) { STY().accent = e.target.value.toUpperCase(); S.style.ok = 0; save(); const p = document.querySelector('.dv-prev'); if (p) p.innerHTML = dvPreview(); return; }
  if (e.target.matches('[data-lcontent]')) { const l = S.links.find(x => x.id === e.target.dataset.lcontent); l[ITL ? 'content_it' : 'content'] = e.target.value; touched('l:' + l.id); save(); return; }
  if (e.target.matches('[data-kwname]')) { VAL(); S.val.kwName[e.target.dataset.kwname] = e.target.value; touched('k:' + e.target.dataset.kwname); save(); return; } });
document.addEventListener('input', e => { if (!e.target.matches('[data-fq]')) return; F.q = e.target.value; const pos = e.target.selectionStart; const sec = e.target.closest('.sec').dataset.sec;
  render(); const inp = document.querySelector(`.sec[data-sec="${sec}"] [data-fq]`); if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); } });
document.querySelector('.modal-bg').addEventListener('click', e => { if (e.target.classList.contains('modal-bg')) { if (!dropNew()) closeModal(); } });
// drag and drop on the drop zone
document.addEventListener('dragover', e => { const dz = e.target.closest && e.target.closest('[data-drop]'); if (dz) { e.preventDefault(); dz.classList.add('over'); } });
document.addEventListener('dragleave', e => { const dz = e.target.closest && e.target.closest('[data-drop]'); if (dz) dz.classList.remove('over'); });
document.addEventListener('drop', e => { const dz = e.target.closest && e.target.closest('[data-drop]'); if (dz) { e.preventDefault(); dz.classList.remove('over'); upload(); } });

/* header mark: turns in 3D around the vertical axis; faster on hover (same as the landing) */
function spin() {
  const svg = document.getElementById('spin'); if (!svg) return; const ring = svg.querySelector('.ring'), arms = svg.querySelector('.arms');
  const R = 26.5, ry = 11, tz = Math.sqrt(R * R - ry * ry), Dd = 140, cx = 30, cy = 15;
  const ringPts = [...Array(72)].map((_, i) => { const t = i / 72 * 2 * Math.PI; return [R * Math.cos(t), ry * Math.sin(t), tz * Math.sin(t)]; });
  const lines = [[[-30, 0, 0], [30, 0, 0]], [[0, -14.5, 0], [0, 14.5, 0]], [[-20.4, -11.75, 0], [20.4, 11.75, 0]], [[-20.4, 11.75, 0], [20.4, -11.75, 0]]];
  const pr = (p, a) => { const x = p[0] * Math.cos(a) + p[2] * Math.sin(a), z = -p[0] * Math.sin(a) + p[2] * Math.cos(a), k = 1 /* orthographic: symmetric at rest */; return (cx + x * k).toFixed(2) + ' ' + (cy + p[1] * k).toFixed(2); };
  const draw = a => { ring.setAttribute('d', 'M' + ringPts.map(p => pr(p, a)).join('L') + 'Z'); arms.setAttribute('d', lines.map(l => 'M' + pr(l[0], a) + 'L' + pr(l[1], a)).join('')); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(0); return; }
  let a = 0, last = performance.now(), speed = 2 * Math.PI / 9000; const link = svg.closest('a');
  link.addEventListener('mouseenter', () => speed = 2 * Math.PI / 2500); link.addEventListener('mouseleave', () => speed = 2 * Math.PI / 9000);
  const loop = t => { a += (t - last) * speed; last = t; draw(a); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
}

// the turn of the 3D preview in 06 Style (around the vertical and the horizontal axis)
const DV_R3 = [0, 0]; // the 3D of 06 Style starts flat, as the constellation, and turns around the vertical axis
/* Style preview: zoom with the wheel or the buttons, drag to move (in 3D: to turn), search an artist */
(() => {
  let SZ = { z: 1, x: 0, y: 0 }, PN = null, NOCL = false;
  const svgEl = () => document.querySelector('body[data-page="style"] .dv-prev svg.dvH, body[data-page="style"] .dv-prev svg.mapsvg');
  // the starting frame: what is drawn, in the middle of the preview (clear of the legend at the bottom)
  const base = s => { if (!s.dataset.vb0) { let v = s.getAttribute('viewBox');
      try { if (s.matches('.mapsvg')) { const o = window.__DVO, b = o && o.view !== 'plan' && ASTMAP.box ? ASTMAP.box(viApi(), o) : s.getBBox(), r = s.getBoundingClientRect(); if (b.width && r.width && r.height) { const uw = .9, uh = Math.max(.5, (r.height - 110) / r.height), A = r.width / r.height, W2 = Math.max(b.width / uw, b.height / uh * A), H2 = W2 / A;
        v = [b.x + b.width / 2 - W2 / 2, b.y + b.height / 2 - H2 / 2 + 20 * H2 / r.height, W2, H2].map(n => n.toFixed(1)).join(' '); } } } catch (e) {}
      s.dataset.vb0 = v; }
    return s.dataset.vb0.split(/[\s,]+/).map(Number); };
  const apply = () => { const s = svgEl(); if (!s) return; const [bx, by, bw, bh] = base(s), w = bw / SZ.z, h = bh / SZ.z;
    SZ.x = Math.min(Math.max(SZ.x, 0), bw - w); SZ.y = Math.min(Math.max(SZ.y, 0), bh - h); // never outside the drawing
    s.setAttribute('viewBox', `${bx + SZ.x} ${by + SZ.y} ${w} ${h}`); s.style.cursor = PN && PN.moved ? 'grabbing' : 'grab'; };
  const zoom = (nz, cx, cy) => { const s = svgEl(); if (!s) return; nz = Math.min(Math.max(nz, 1), 8); const [bx, by] = base(s), m = s.getScreenCTM(); if (!m) return;
    if (cx == null) { const r = s.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    const pt = new DOMPoint(cx, cy).matrixTransform(m.inverse()), k = SZ.z / nz, vx = bx + SZ.x, vy = by + SZ.y;
    SZ.x = pt.x - (pt.x - vx) * k - bx; SZ.y = pt.y - (pt.y - vy) * k - by; SZ.z = nz; apply(); };
  // the preview is redrawn often: keep the zoom on the new drawing
  new MutationObserver(() => { const s = svgEl(); if (s && !s.dataset.vb0) apply(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('wheel', e => { if (!e.target.closest('body[data-page="style"] .dv-prev')) return; e.preventDefault(); zoom(SZ.z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), e.clientX, e.clientY); }, { passive: false });
  document.addEventListener('click', e => { if (NOCL) { NOCL = false; e.stopPropagation(); e.preventDefault(); return; }
    const b = e.target.closest('[data-sz]'); if (!b) return; e.stopPropagation(); const v = b.dataset.sz; if (v === '0') { SZ = { z: 1, x: 0, y: 0 }; apply(); } else zoom(SZ.z * (v === '+' ? 1.5 : 1 / 1.5)); }, true);
  document.addEventListener('pointerdown', e => { const s = e.target.closest('body[data-page="style"] .dv-prev svg.dvH, body[data-page="style"] .dv-prev svg.mapsvg'); if (!s || e.button !== 0) return; const m = s.getScreenCTM(); if (!m) return; PN = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: SZ.x, y: SZ.y, k: 1 / m.a, moved: false }; });
  window.addEventListener('pointermove', e => { if (!PN || e.pointerId !== PN.id) return; const dx = e.clientX - PN.sx, dy = e.clientY - PN.sy; if (!PN.moved && Math.hypot(dx, dy) < 5) return; PN.moved = true;
    if (STY().view === '3d') { if (!PN.r) PN.r = DV_R3.slice(); DV_R3[0] = PN.r[0] + dx * .006; const pv = document.querySelector('.dv-prev'), s = svgEl(), vb = s && s.dataset.vb0; if (pv) { pv.innerHTML = dvPreview(); const n = svgEl(); if (n && vb) n.dataset.vb0 = vb; apply(); } return; } // the frame is made for every angle: turning keeps it
    SZ.x = PN.x - dx * PN.k; SZ.y = PN.y - dy * PN.k; apply(); });
  const end = e => { if (!PN || e.pointerId !== PN.id) return; if (PN.moved) { NOCL = true; setTimeout(() => { NOCL = false; }, 0); } PN = null; apply(); };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  // a click on an asterisk (or its name) in the preview picks that work, as the Work menu does (a drag to move the map is not a click)
  // the map of 05 marks its works with data-node / data-onode (asterisks, names, and the numbers and the index of the Corderie plan)
  document.addEventListener('click', e => { if (NOCL) return; const g = e.target.closest('body[data-page="style"] .dv-prev [data-vn], body[data-page="style"] .dv-prev [data-node], body[data-page="style"] .dv-prev [data-onode]'); if (!g) return;
    e.preventDefault(); const st = STY(), n = g.dataset.vn || g.dataset.node || g.dataset.onode; if (!n || st.work === n) return; st.work = n; save();
    // the map stays where it is: only the chosen work changes (and the panel opens on it)
    setTimeout(() => { const o = svgEl(), vb = o && o.getAttribute('viewBox'), vb0 = o && o.dataset.vb0, y = window.scrollY; render(); const m = svgEl(); if (m && vb0) { m.dataset.vb0 = vb0; m.setAttribute('viewBox', vb); } window.scrollTo(0, y); }, 0); });
  // search: an exact or single match picks the work in the preview
  const pick = (v, final) => { const q = v.trim().toLowerCase(); if (!q) return; const st = STY(), ns = dvSpaceNames(st.space || 'room');
    const hit = ns.find(n => n.toLowerCase() === q) || (() => { const m = ns.filter(n => n.toLowerCase().includes(q)); return m.length === 1 || final ? m[0] : null; })();
    if (!hit) { if (final) toast(X('No artist with this name here', 'Nessun artista con questo nome qui')); return; }
    if (st.work === hit) return; st.work = hit; save(); setTimeout(render, 0); };
  document.addEventListener('input', e => { if (e.target.matches('[data-styq]') && e.inputType === 'insertReplacementText') pick(e.target.value, true); });
  document.addEventListener('change', e => { if (e.target.matches('[data-styq]')) pick(e.target.value, true); });
  document.addEventListener('keydown', e => { if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.querySelector('.dl-pvm')) { const b = document.querySelectorAll('.dl-pvm .dl-arr')[e.key === 'ArrowLeft' ? 0 : 1]; if (b) { e.preventDefault(); b.click(); } return; }
    if (e.key === 'Enter' && e.target.matches('[data-styq]')) { e.preventDefault(); pick(e.target.value, true); } });
})();

/* without works there is nothing to map: the steps after 03 stay closed, and a short notice says why */
(() => {
  const LOCK = ['map', 'style', 'download', 'publish'];
  const hasWorks = () => !!(S.wo && (S.wo.works || []).some(w => !w.removed));
  const notice = () => { const bg = document.querySelector('.modal-bg'); if (!bg) return;
    bg.innerHTML = `<div class="modal ask" role="dialog" aria-modal="true" aria-label="${X('The map needs the works', 'La mappa ha bisogno delle opere')}"><p class="lbl">${X('Not yet', 'Non ancora')}</p>
      <p class="t-body-l">${X('To generate the map, Asterism needs the works.', 'Per generare la mappa Asterism ha bisogno delle opere.')}</p>
      <p class="t-body m">${X('Upload the list of works in 03 Works. The connections start from there.', 'Carica l’elenco delle opere in 03 Opere. Le connessioni partono da lì.')}</p>
      <div class="ask-act">${PAGE === 'works' ? '' : `<button class="btn" data-m-close>${X('Close', 'Chiudi')}</button>`}${PAGE === 'works' ? `<button class="btn primary" data-m-close>${X('Upload the works', 'Carica le opere')}</button>` : `<a class="btn primary" href="works.html">${X('Go to 03 Works', 'Vai a 03 Opere')}</a>`}</div></div>`;
    MODAL = { ask: true }; bg.classList.add('show'); };
  // opened directly (a link, the address bar): back to the works, with the notice
  if (LOCK.includes(PAGE) && !hasWorks() && !(PAGE === 'map' && /demo/.test(location.search))) { location.replace('works.html#locked'); return; }
  if (location.hash === '#locked') { history.replaceState(null, '', location.pathname); setTimeout(notice, 60); }
  // any way forward to a closed step (the steps bar, Continue, a link) shows the notice instead
  document.addEventListener('click', e => { if (hasWorks()) return;
    const a = e.target.closest('a[href]'), nb = e.target.closest('#next-btn');
    const to = a ? (a.getAttribute('href') || '').split(/[?#]/)[0].replace('.html', '') : nb && PAGE === 'check' ? 'map' : '';
    if (!LOCK.includes(to) || (a && /demo/.test(a.getAttribute('href')))) return;
    e.preventDefault(); e.stopImmediatePropagation(); notice(); }, true);
})();
// the "saved" note inside Continue, on its left, in black on the orange hover: on hover/focus, and on click before moving on
function saveFlash(on) { const nx = document.querySelector('.stepnav .next'); if (!nx) return;
  if (!on) { if (!nx.classList.contains('going')) nx.classList.remove('sv-on'); return; }
  const t = new Date(S.savedAt || Date.now()).toLocaleTimeString(ITL ? 'it-IT' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
  let sv = nx.querySelector('.sv'); if (!sv) { sv = document.createElement('span'); sv.className = 'sv'; sv.setAttribute('role', 'status'); nx.prepend(sv); }
  sv.textContent = X('Saved at ', 'Salvato alle ') + t; nx.classList.add('sv-on'); }
document.addEventListener('click', e => { if (PAGE !== 'visit' && e.target.closest('.stepnav button.next')) { save(); saveFlash(true); } }, true);
document.addEventListener('mouseover', e => { if (PAGE !== 'visit' && e.target.closest('.stepnav .next') && !e.relatedTarget?.closest?.('.stepnav .next')) saveFlash(true); });
document.addEventListener('mouseout', e => { if (PAGE !== 'visit' && e.target.closest('.stepnav .next') && !e.relatedTarget?.closest?.('.stepnav .next')) saveFlash(false); });
document.addEventListener('focusin', e => { if (PAGE !== 'visit' && e.target.closest('.stepnav .next')) saveFlash(true); });
document.addEventListener('focusout', e => { if (PAGE !== 'visit' && e.target.closest('.stepnav .next')) saveFlash(false); });
// Continue: before moving on, say that the work is saved and when, then go to the next step
document.addEventListener('click', e => { if (PAGE === 'visit' || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest('.stepnav a.next'); if (!a) return; e.preventDefault(); save(); saveFlash(true); a.classList.add('going');
  setTimeout(() => { location.href = a.getAttribute('href'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 500 : 1100); });
if (PAGE !== 'visit') chrome();
render();
})();
