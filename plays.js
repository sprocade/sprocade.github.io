// 遊玩次數：有人點「進入遊戲」就加 1（同一個瀏覽器 30 秒內連點只算一次）。數字存在免費計數服務 Abacus，不收集個資，也不手動加數字。
(() => {
  const API = 'https://abacus.jasoncameron.dev/', NS = '/sprocade.github.io/play-', live = location.hostname === 'sprocade.github.io' || window.PLAYS_TEST;
  if (!live) return;
  const T = { 'zh-Hant': '{n} 次遊玩', 'zh-Hans': '{n} 次游玩', en: '{n} plays', ja: '{n}回プレイ', ko: '{n}회 플레이' }, t = T[document.documentElement.lang] || T['zh-Hant'];
  const box = (s, k) => { try { return JSON.parse(s.getItem(k)) || {}; } catch { return {}; } }, put = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch {} };
  const seen = box(sessionStorage, 'sp-n'), N = new Map(), queue = [], asked = new Set();
  for (const [k, v] of Object.entries(seen)) if (Date.now() - v[1] < 6e5) { N.set(k, v[0]); asked.add(k); }
  const paint = el => { const n = N.get(el.dataset.pl); el.hidden = n == null; if (n != null) el.textContent = t.replace('{n}', n.toLocaleString()); };
  const save = (k, n) => { N.set(k, n); seen[k] = [n, Date.now()]; put(sessionStorage, 'sp-n', seen); document.querySelectorAll(`[data-pl="${k}"]`).forEach(paint); };
  const call = (what, k) => fetch(API + what + NS + k, { keepalive: true, referrerPolicy: 'no-referrer' }).then(r => r.status === 404 ? { value: 0 } : r.ok ? r.json() : null).then(j => { if (j && Number.isFinite(j.value)) save(k, j.value); }).catch(() => {});
  // 服務上限是每 10 秒 30 次，所以看得到的卡片才查，而且排隊慢慢查
  setInterval(() => { const k = queue.shift(); if (k) call('get', k); }, 420);
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const k = e.target.querySelector('[data-pl]')?.dataset.pl; if (!k) return; if (!asked.has(k)) { asked.add(k); queue.push(k); } }), { rootMargin: '80px' });
  const scan = () => document.querySelectorAll('[data-pl]:not([data-pw])').forEach(el => { el.dataset.pw = 1; paint(el); if (!asked.has(el.dataset.pl)) io.observe(el.closest('.card,li,.pw') || el.parentElement); });
  scan(); new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  const go = e => { const a = e.target.closest?.('a[data-p],#enter'); if (!a || e.button > 1) return; const k = a.dataset.p || (a.dataset.v || '').replace(/^link-/, ''); if (!/^[a-z0-9]{2,40}$/.test(k)) return; const m = box(localStorage, 'sp-played'); if (Date.now() - (m[k] || 0) < 3e4) return; m[k] = Date.now(); put(localStorage, 'sp-played', m); asked.add(k); call('hit', k); };
  // 在線人數：每 5 分鐘一格，頁面開著看得到時，每個瀏覽器每格只報到一次；顯示這一格和上一格較多的那個
  const O = { 'zh-Hant': '目前 {n} 人在線', 'zh-Hans': '目前 {n} 人在线', en: '{n} online now', ja: '現在 {n} 人が閲覧中', ko: '지금 {n}명 접속 중' }, slot = () => Math.floor(Date.now() / 3e5);
  let mine = 0; const ask = (w, s) => fetch(`${API}${w}/sprocade.github.io/on-${s}`, { referrerPolicy: 'no-referrer' }).then(r => r.ok ? r.json() : { value: 0 }).then(j => Number(j.value) || 0).catch(() => 0);
  const beat = async () => {
    if (document.hidden) return; const s = slot(), el = document.querySelector('[data-on]'); let was = mine; try { was = Math.max(was, Number(localStorage.getItem('sp-on')) || 0); } catch {}
    const first = was < s; if (first) { mine = s; try { localStorage.setItem('sp-on', s); } catch {} } else if (!el) return;
    const [a, b] = await Promise.all([ask(first ? 'hit' : 'get', s), el ? ask('get', s - 1) : 0]), n = Math.max(a, b);
    if (el) { el.hidden = n < 1; el.textContent = (O[document.documentElement.lang] || O['zh-Hant']).replace('{n}', n.toLocaleString()); }
  };
  beat(); setInterval(beat, 6e4); document.addEventListener('visibilitychange', beat);
  addEventListener('click', go, true); addEventListener('auxclick', go, true);
})();
