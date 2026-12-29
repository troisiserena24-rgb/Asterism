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
