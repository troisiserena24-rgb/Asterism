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

/* How it works: the step follows the scroll; the stars before it stay lit and the line to the new one draws itself */
(() => { const how = document.querySelector('.how'); if (!how) return; const steps = [...how.querySelectorAll('.how-s')], bars = how.querySelectorAll('.how-bar i'), ln = how.querySelector('.how-ln'), N = steps.length, NS = 'http://www.w3.org/2000/svg';
  const lay = () => { const c = ln.getBoundingClientRect(); ln.setAttribute('viewBox', `0 0 ${c.width} ${c.height}`); ln.innerHTML = '';
        const add = (a, b, cls, l0) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); l.setAttribute('class', cls); l.style.setProperty('--len', Math.hypot(b[0] - a[0], b[1] - a[1]).toFixed(1)); if (l0 !== undefined) l.dataset.l = l0; ln.appendChild(l); return l; };
    const S = steps.map(s => { const r = s.querySelector('.how-st').getBoundingClientRect(); return [r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top]; });
    // leader lines from each column's text down to its star, as the names in the plan
    if (!matchMedia('(max-width:760px)').matches) steps.forEach((s, i) => { const t = s.querySelector('.how-t').getBoundingClientRect(); add([S[i][0], t.bottom - c.top + 14], [S[i][0], S[i][1] - 16], 'lead', i); });
    // the faint whole shape, then the path of the steps on top
    for (let i = 0; i < N - 1; i++) add(S[i], S[i + 1], 'ghost');
    if (N > 3) { add(S[0], S[2], 'ghost'); add(S[1], S[3], 'ghost'); }
    for (let i = 0; i < N - 1; i++) add(S[i], S[i + 1], 'draw', i);
    paint(+how.dataset.step); };
  const paint = s => { steps.forEach((el, i) => { el.classList.toggle('on', i === s); el.classList.toggle('lit', i <= s); }); ln.querySelectorAll('.draw').forEach(l => l.classList.toggle('lit', +l.dataset.l < s)); ln.querySelectorAll('.lead').forEach(l => l.classList.toggle('lit', +l.dataset.l <= s)); };
  const upd = () => { const total = how.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -how.getBoundingClientRect().top / (total || 1))), s = Math.min(N - 1, Math.floor(p * N));
    if (how.dataset.step !== String(s)) { how.dataset.step = s; paint(s); } bars.forEach(b => { b.style.height = (100 / N) + '%'; b.style.top = (p * (100 - 100 / N)).toFixed(2) + '%'; }); };
  steps.forEach((el, i) => { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'button'); const go = () => { const total = how.offsetHeight - innerHeight; scrollTo({ top: how.offsetTop + (i + .5) / N * total, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    el.addEventListener('click', go); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } }); });
  how.dataset.step = 0; addEventListener('scroll', upd, { passive: true }); addEventListener('resize', lay); lay(); upd(); })();
