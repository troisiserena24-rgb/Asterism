const track=document.getElementById('track');
// the claim, then the questions a curator asks about their own exhibition, separated by asterisks
const acts=['Every exhibition is held together by links no one sees','How do I make the links between the works visible?','Will visitors understand why I put them side by side?','How do I tell the thread I followed?','Which routes will visitors choose?'];
const seq=`<span class="seq">${acts.map(a=>`<span>${a}</span><span class="ast-sep">*</span>`).join('')}</span>`;
track.innerHTML=seq.repeat(2);
// the big asterisk: opens regular (rays out to the edges, across the title), then keeps re-drawing itself
// like the fireworks poster: lines through the centre at irregular angles, uneven lengths on each side
const NS='http://www.w3.org/2000/svg',arms=document.getElementById('arms'),stage=document.getElementById('stage');
const A0=[0,30,90,150,180,210,270,330];
const lines=A0.map(()=>{const l=document.createElementNS(NS,'line');l.setAttribute('stroke-width',1.6);arms.appendChild(l);return l;});
// a second, orange copy on top (blend: lighten). Under it the white copy (blend: difference) turns black where the page is light and white where it is dark,
// so the asterisk reads orange on the paper and white across the black text and bars
const ast2=document.getElementById('ast').cloneNode(false);ast2.id='ast2';ast2.classList.add('ast-or');const arms2=document.createElementNS(NS,'g');ast2.appendChild(arms2);document.getElementById('ast').after(ast2);
const lines2=A0.map(()=>{const l=document.createElementNS(NS,'line');l.setAttribute('stroke-width',1.6);arms2.appendChild(l);return l;});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rad=d=>d*Math.PI/180,rn=(a,b)=>a+Math.random()*(b-a),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
// distance from (cx,cy) to the stage edge along angle deg
function reach(W,H,cx,cy,deg){const m=24,bottom=H-m,dx=Math.cos(rad(deg)),dy=Math.sin(rad(deg));
  const tx=dx>1e-3?(W-m-cx)/dx:dx<-1e-3?(cx-m)/-dx:1e9,ty=dy>1e-3?(bottom-cy)/dy:dy<-1e-3?(cy-m)/-dy:1e9;return Math.max(0,Math.min(tx,ty));}
// a pose: centre offset + for each ray an angle, a forward share and a backward share (the line continues through the centre).
// Every pose is a variation of the opening asterisk: rays still run (almost) to the edges of the stage, so the vanishing-point
// depth stays; only the angles, the centre and some lines that cross through the centre change, like the fireworks poster.
const regular=()=>({dx:0,dy:0,r:A0.map(a=>({a,f:1,b:0}))});
function poster(){
  for(let t=0;t<2000;t++){
    const r=A0.map(a=>({a:a+rn(-20,20),f:rn(.82,1),b:Math.random()<.4?rn(.25,.8):0}));
    // every visible direction (the rays and the lines that continue through the centre) stays at least 12° apart
    const s=r.flatMap(q=>q.b>0?[q.a,q.a+180]:[q.a]).map(x=>(x%360+360)%360).sort((x,y)=>x-y);
    if(s.some((x,k)=>((s[(k+1)%s.length]-x+360)%360)<12))continue;
    return {dx:rn(-.06,.06),dy:rn(-.05,.04),r};}
  return regular();}
// loop: opening asterisk -> three variations -> back to the opening asterisk, and again
const R0=regular(),T={dur:2400,hold:600,from:R0,to:R0,t0:0,step:0};
function draw(now){
  const W=stage.clientWidth,H=stage.clientHeight;
  let e=Math.min(1,Math.max(0,(now-T.t0)/T.dur));
  if(!reduce&&now-T.t0>T.dur+T.hold+(T.from===T.to?900:0)){T.step=(T.step+1)%4;T.from=T.to;T.to=T.step===0?regular():poster();T.t0=now;e=0;}
  const k=ease(e),mix=(x,y)=>x+(y-x)*k;
  const cx=W/2+mix(T.from.dx,T.to.dx)*W,cy=H*0.49+mix(T.from.dy,T.to.dy)*H;
  T.from.r.forEach((q,i)=>{const z=T.to.r[i],a=mix(q.a,z.a),f=mix(q.f,z.f),b=mix(q.b,z.b);
    const dx=Math.cos(rad(a)),dy=Math.sin(rad(a)),F=reach(W,H,cx,cy,a)*f,B=reach(W,H,cx,cy,a+180)*b;
    for(const l of [lines[i],lines2[i]]){l.setAttribute('x1',cx-dx*B);l.setAttribute('y1',cy-dy*B);l.setAttribute('x2',cx+dx*F);l.setAttribute('y2',cy+dy*F);}});
}
// the asterisk moves only with the scroll: a virtual clock advances with the distance scrolled (up or down),
// so the same animation plays while you scroll and stops when you stop. At load it stays as the regular asterisk.
const PX_MS=6;let vt=0,lastY=scrollY;
T.t0=-(T.dur+T.hold+900); // the first variation starts as soon as the scroll begins
addEventListener('scroll',()=>{vt+=Math.abs(scrollY-lastY)*PX_MS;lastY=scrollY;},{passive:true});
// smoothing: the drawn time glides towards the scrolled time, so wheel steps don't make it jump
let shown=0,prevT=performance.now();
// once the scroll has started, the animation keeps going on its own at a quarter of its speed, also while you stop to read
const IDLE=0.25;
function loop(t){const dt=Math.min(64,t-prevT);prevT=t;if(vt>0)vt+=dt*IDLE;shown+=(vt-shown)*(1-Math.exp(-dt/260));draw(shown);requestAnimationFrame(loop);}
if(reduce){draw(0);addEventListener('resize',()=>draw(0));}else requestAnimationFrame(loop);

// header mark: when not selected, the orbit and the asterisk turn in 3D around the vertical axis (true perspective, redrawn each frame)
(()=>{const svg=document.getElementById('spin');if(!svg)return;const ring=svg.querySelector('.ring'),arms=svg.querySelector('.arms');
 const R=26.5,ry=11,tz=Math.sqrt(R*R-ry*ry),D=140,cx=30,cy=15;
 const ringPts=[...Array(72)].map((_,i)=>{const t=i/72*2*Math.PI;return [R*Math.cos(t),ry*Math.sin(t),tz*Math.sin(t)];});
 const lines=[[[-30,0,0],[30,0,0]],[[0,-14.5,0],[0,14.5,0]],[[-20.4,-11.75,0],[20.4,11.75,0]],[[-20.4,11.75,0],[20.4,-11.75,0]]];
 const pr=(p,a)=>{const x=p[0]*Math.cos(a)+p[2]*Math.sin(a),z=-p[0]*Math.sin(a)+p[2]*Math.cos(a),k=1 /* orthographic: the mark stays symmetric at rest */;return (cx+x*k).toFixed(2)+' '+(cy+p[1]*k).toFixed(2);};
 const draw=a=>{ring.setAttribute('d','M'+ringPts.map(p=>pr(p,a)).join('L')+'Z');arms.setAttribute('d',lines.map(l=>'M'+pr(l[0],a)+'L'+pr(l[1],a)).join(''));};
 // when the mark is the current page (landing) it stays still: it only turns where it is a link to go back
 if(svg.closest('a').classList.contains('on')||matchMedia('(prefers-reduced-motion: reduce)').matches){draw(0);return;}
 let a=0,last=performance.now(),speed=2*Math.PI/9000;const link=svg.closest('a');
 link.addEventListener('mouseenter',()=>speed=2*Math.PI/2500);link.addEventListener('mouseleave',()=>speed=2*Math.PI/9000);
 const loop=t=>{a+=(t-last)*speed;last=t;draw(a);requestAnimationFrame(loop);};requestAnimationFrame(loop);})();

// how it works: the step that crosses the middle of the screen sets the drawing
(() => { const svg = document.getElementById('howsvg') || document.createElement('i'), steps = document.querySelectorAll('.hstep'); if (!steps.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const n = e.target.dataset.hs; svg.setAttribute('class', 'hs-' + n);
    steps.forEach(s => s.classList.toggle('on', s === e.target)); }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => io.observe(s)); steps[0].classList.add('on'); })();

/* Published maps: four exhibitions shared by their curators. Each little map is drawn in the style the curator chose;
   "Use this style" opens 06 Style with that template. In Minor Keys is the real one (this prototype's case study), the others are examples */
(() => { const box = document.getElementById('gal'); if (!box) return; const IT = () => document.documentElement.lang === 'it' || (localStorage.getItem('asterism-lang') || '') === 'it', X = (en, it) => IT() ? it : en;
  const G = [
    { k: 'minor', title: 'In Minor Keys', venue: ['Biennale Arte 2026 · Arsenale', 'Biennale Arte 2026 · Arsenale'], when: '2026', tpl: 'asterism', bg: '#F2F1EE', ink: '#0B0B0B', acc: '#FF5A28', n: 11, open: 'visita.html', d: ['Room 2 of the Corderie: eleven works and the threads between them, from the curatorial texts.', 'La Sala 2 delle Corderie: undici opere e i fili tra loro, dai testi curatoriali.'] },
    { k: 'acque', title: X('Slow Waters', 'Acque lente'), venue: ['Example · Trieste', 'Esempio · Trieste'], when: '2026', tpl: 'inchiostro', bg: '#F2F1EE', ink: '#0B0B0B', acc: '#2B44FF', n: 14, d: ['Photographs and sound around the sea: the map follows the materials more than the themes.', 'Fotografia e suono intorno al mare: la mappa segue i materiali più dei temi.'] },
    { k: 'archivio', title: X('The Open Archive', 'L’archivio aperto'), venue: ['Example · Bologna', 'Esempio · Bologna'], when: '2025', tpl: 'museo', bg: '#E9E4D8', ink: '#0B0B0B', acc: '#8A2B1E', n: 18, d: ['Documents and works from a private collection, read through the gestures of the artists.', 'Documenti e opere di una collezione privata, letti attraverso i gesti degli artisti.'] },
    { k: 'notturno', title: X('Night Garden', 'Giardino notturno'), venue: ['Example · Napoli', 'Esempio · Napoli'], when: '2025', tpl: 'notte', bg: '#0B0B0B', ink: '#F2F1EE', acc: '#FF5A28', n: 9, d: ['A small show in three rooms: contrasts first, so the visit moves between opposites.', 'Una piccola mostra in tre sale: prima i contrasti, così la visita si muove tra opposti.'] }];
  const rnd = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; };
  // the little map: stars and their threads, in that exhibition's colours; the most connected work in its accent
  const draw = g => { const r = rnd(g.k), W = 400, H = 300, P = Array.from({ length: g.n }, () => [40 + r() * (W - 80), 40 + r() * (H - 80)]), L = [];
    P.forEach((p, i) => { const near = P.map((q, j) => [j, Math.hypot(q[0] - p[0], q[1] - p[1])]).filter(x => x[0] !== i).sort((a, b) => a[1] - b[1]).slice(0, 2); near.forEach(([j]) => { if (!L.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) L.push([i, j]); }); });
    const deg = P.map((_, i) => L.filter(l => l.includes(i)).length), hub = deg.indexOf(Math.max(...deg));
    const star = (p, n, c) => Array.from({ length: Math.max(3, n) }, (_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(3, n); return `<path d="M${p[0].toFixed(1)},${p[1].toFixed(1)} l${(Math.cos(a) * 9).toFixed(1)},${(Math.sin(a) * 9).toFixed(1)}" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="${g.bg}"/>${L.map(([a, b]) => { const on = a === hub || b === hub; return `<line x1="${P[a][0].toFixed(1)}" y1="${P[a][1].toFixed(1)}" x2="${P[b][0].toFixed(1)}" y2="${P[b][1].toFixed(1)}" stroke="${on ? g.acc : g.ink}" stroke-opacity="${on ? 1 : .35}" stroke-width="1.2"/>`; }).join('')}${P.map((p, i) => star(p, deg[i], i === hub ? g.acc : g.ink)).join('')}</svg>`; };
  const acts = (g, ov) => `${ov && !g.open ? '' : g.open ? `<a class="pri" href="${g.open}">${X('Open the map', 'Apri la mappa')}</a>` : `<button type="button" class="pri" data-gopen="${g.k}">${X('Open the map', 'Apri la mappa')}</button>`}<a href="style.html?tpl=${g.tpl}">${X('Use this style', 'Usa questo stile')}</a>`;
  const paint = () => { box.innerHTML = G.map(g => `<li class="gal-c"><button type="button" class="gal-th" data-gopen="${g.k}" aria-label="${X('Open', 'Apri')} ${g.title}">${draw(g)}</button><p class="gal-meta">${g.venue[IT() ? 1 : 0]} · ${g.when}</p><h3>${g.title}</h3><p class="gal-v">${g.d[IT() ? 1 : 0]}</p><div class="gal-a">${acts(g)}</div></li>`).join(''); };
  paint(); document.addEventListener('asterism-lang', paint);
  const ov = document.getElementById('gal-ov');
  const open = k => { const g = G.find(x => x.k === k); if (!g) return; if (g.open && k !== 'minor') { location.href = g.open; return; }
    ov.querySelector('.gal-big').innerHTML = draw(g); ov.querySelector('.gal-meta').textContent = `${g.venue[IT() ? 1 : 0]} · ${g.when}`; ov.querySelector('h3').textContent = g.title; ov.querySelector('.gal-d').textContent = g.d[IT() ? 1 : 0]; ov.querySelector('.gal-a').innerHTML = acts(g, 1); ov.hidden = false; ov.querySelector('.gal-x').focus(); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-gopen]'); if (b) { e.preventDefault(); open(b.dataset.gopen); return; } if (e.target === ov || e.target.closest('.gal-x')) ov.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !ov.hidden) ov.hidden = true; });
})();
