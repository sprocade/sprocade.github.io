// 立體方塊：跟著滑鼠傾斜與反光
{
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
if (fine && !calm) {
  let cur = null;
  document.addEventListener('pointermove', e => {
    const k = e.target.closest?.('.k3'); if (cur && cur !== k) { cur.style.removeProperty('--rx'); cur.style.removeProperty('--ry'); cur.classList.remove('hot'); }
    cur = k; if (!k) return; const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, m = r.width > 500 ? 9 : 17;
    k.classList.add('hot'); k.style.setProperty('--ry', (x - .5) * 2 * m + 'deg'); k.style.setProperty('--rx', (.5 - y) * 2 * m + 'deg'); k.style.setProperty('--mx', x * 100 + '%'); k.style.setProperty('--my', y * 100 + '%');
  }, { passive: true });
}
}
// 機械手臂：兩節反向運動，齒輪跟著肩關節咬合轉動；電腦上會跟著滑鼠
{
const $ = i => document.getElementById(i), S = $('arm'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, X = 330, Y = 215, A = 135, B = 118;
let tx = 165, ty = 105, x = tx, y = ty, ptr = 0, seen = true, run = false;
function pose() {
  const L = Math.hypot(x - X, y - Y), m = A + B - 6; if (L > m) { x = X + (x - X) * m / L; y = Y + (y - Y) * m / L; }
  const dx = x - X, dy = y - Y, d = Math.min(Math.hypot(dx, dy), A + B - 2), b = Math.atan2(dy, dx), s = b + Math.acos((A * A + d * d - B * B) / (2 * A * d)), ex = X + A * Math.cos(s), ey = Y + A * Math.sin(s), e = Math.atan2(y - ey, x - ex), D = 180 / Math.PI, g = s * D * 2;
  $('a1').setAttribute('transform', `translate(${X} ${Y}) rotate(${s * D})`); $('a2').setAttribute('transform', `translate(${ex} ${ey}) rotate(${e * D})`); $('gr').setAttribute('transform', `translate(${x} ${y})`);
  $('g1').setAttribute('transform', `translate(${X} ${Y}) rotate(${g})`); $('g2').setAttribute('transform', `translate(406.3 242.8) rotate(${214 - 1.6 * g})`);
}
function tick(t) { if (!seen || document.hidden) { run = false; return; } if (t - ptr > 2500) { tx = 175 + 62 * Math.sin(t / 1700); ty = 100 + 34 * Math.sin(t / 1100); } x += (tx - x) * .07; y += (ty - y) * .07; pose(); requestAnimationFrame(tick); }
const go = () => { if (!run && seen && !calm) { run = true; requestAnimationFrame(tick); } };
pose();
new IntersectionObserver(e => { seen = e[0].isIntersecting; go(); }).observe(S); document.addEventListener('visibilitychange', go);
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !seen) return; const r = S.getBoundingClientRect(), k = 440 / r.width; tx = Math.max(100, Math.min(262, (e.clientX - r.left) * k + 30)); ty = Math.max(50, Math.min(150, (e.clientY - r.top) * k - 50)); ptr = performance.now(); }, { passive: true });
}
