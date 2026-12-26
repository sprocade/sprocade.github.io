// 遊玩人數：有人點「進入遊戲」才加 1，同一個瀏覽器同一款只算一次。數字存在免費計數服務 Abacus，不收集個資，也不手動加數字。
(() => {
  const API = 'https://abacus.jasoncameron.dev/', NS = '/sprocade.github.io/play-', live = location.hostname === 'sprocade.github.io' || window.PLAYS_TEST;
  if (!live) return;
  const T = { 'zh-Hant': '{n} 人玩過', 'zh-Hans': '{n} 人玩过', en: '{n} played', ja: '{n}人がプレイ', ko: '{n}명 플레이' }, t = T[document.documentElement.lang] || T['zh-Hant'];
  const box = (s, k) => { try { return JSON.parse(s.getItem(k)) || {}; } catch { return {}; } }, put = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch {} };
  const seen = box(sessionStorage, 'sp-n'), N = new Map(), queue = [], asked = new Set();
  for (const [k, v] of Object.entries(seen)) if (Date.now() - v[1] < 6e5) { N.set(k, v[0]); asked.add(k); }
  const paint = el => { const n = N.get(el.dataset.pl); el.hidden = !(n > 0); if (n > 0) el.textContent = t.replace('{n}', n.toLocaleString()); };
  const save = (k, n) => { N.set(k, n); seen[k] = [n, Date.now()]; put(sessionStorage, 'sp-n', seen); document.querySelectorAll(`[data-pl="${k}"]`).forEach(paint); };
  const call = (what, k) => fetch(API + what + NS + k, { keepalive: true, referrerPolicy: 'no-referrer' }).then(r => r.status === 404 ? { value: 0 } : r.ok ? r.json() : null).then(j => { if (j && Number.isFinite(j.value)) save(k, j.value); }).catch(() => {});
  // 服務上限是每 10 秒 30 次，所以看得到的卡片才查，而且排隊慢慢查
  setInterval(() => { const k = queue.shift(); if (k) call('get', k); }, 420);
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const k = e.target.querySelector('[data-pl]')?.dataset.pl; if (!k) return; if (!asked.has(k)) { asked.add(k); queue.push(k); } }), { rootMargin: '80px' });
  const scan = () => document.querySelectorAll('[data-pl]:not([data-pw])').forEach(el => { el.dataset.pw = 1; paint(el); if (!asked.has(el.dataset.pl)) io.observe(el.closest('.card,li,.pw') || el.parentElement); });
  scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  const go = e => { const a = e.target.closest?.('a[data-p],#enter'); if (!a || e.button > 1) return; const k = a.dataset.p || (a.dataset.v || '').replace(/^link-/, ''); if (!/^[a-z0-9]{2,40}$/.test(k)) return; const m = box(localStorage, 'sp-played'); if (m[k]) return; m[k] = 1; put(localStorage, 'sp-played', m); asked.add(k); call('hit', k); };
  addEventListener('click', go, true); addEventListener('auxclick', go, true);
})();
