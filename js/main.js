const track=document.getElementById('track');
// the claim, then the questions a curator asks about their own exhibition, separated by asterisks
const acts=['Every exhibition is held together by links no one sees','How do I make the links between the works visible?','Will visitors understand why I put them side by side?','How do I tell the thread I followed?','Which routes will visitors choose?'];
const seq=`<span class="seq">${acts.map(a=>`<span>${a}</span><span class="ast-sep"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M9 1 11 1 11 8.27 17.29 4.63 18.29 6.37 12 10 18.29 13.63 17.29 15.37 11 11.73 11 19 9 19 9 11.73 2.71 15.37 1.71 13.63 8 10 1.71 6.37 2.71 4.63 9 8.27z"/></svg></span>`).join('')}</span>`;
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

// labels in buttons and pills centred by measure, as in the platform
if (!window.vbCapFix) (function () {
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
(() => { let t = 0; const run = () => { t = 0; try { vbCapFix(); } catch (x) {} };
  const mo = new MutationObserver(() => { if (!t) t = requestAnimationFrame(run); });
  const go = () => { mo.observe(document.body, { childList: true, subtree: true }); run(); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  window.addEventListener('resize', () => { if (!t) t = requestAnimationFrame(run); }); })();
window.vbCapFix = vbCapFix;
})();
