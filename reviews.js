// 玩家評分與留言。星數存在免費計數服務 Abacus（每顆星一個計數，同一個瀏覽器每款只能評一次）；
// 留言送到站長的表單，除了辱罵、廣告和個人資料，都會寫進 reviews.json 公開（tools/addreviews.py）。格式：{"遊戲代號":[{"s":5,"n":"暱稱","t":"內容","d":"2026-12-26"}]}
(() => {
  const API = 'https://abacus.jasoncameron.dev/', NS = '/sprocade.github.io/rate-', live = location.hostname === 'sprocade.github.io' || window.PLAYS_TEST;
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd6hwBYk75_DCuLWvBzhlSXUupqpPaw4v2XDb9ZRMEhm9a1pA/formResponse?submit=Submit&entry.522521666=';
  if (window.claude?.use) return; // Claude 版有自己的評論
  const SELF = document.currentScript.src, L = {
    'zh-Hant': { h: '玩家評分', none: '還沒有人評分，來當第一個。', cnt: '{n} 人評分', star: '{n} 顆星', ask: '點星星評分', txt: '寫下你的看法（可留空）', name: '暱稱（可留空）', send: '送出', wait: '送出中…', tip: '星數馬上計入，送出後不能更改。留言都會公開，請不要辱罵，也不要寫個人資料。', ok: '收到你的評分，謝謝！', okt: '評分已計入。留言已送出，稍後就會公開。', okc: '留言已送出，稍後就會公開。', bad: '沒有送出，請檢查網路後再試一次。', badt: '評分已計入，但留言沒有送出，請再按一次。', mine: '你給了 {n} 顆星', anon: '玩家', no: '還沒有公開的留言。', need: '先寫下留言再送出。', rude: '這段留言有辱罵的字眼，改一下再送出。', soon: '即將公開' },
    'zh-Hans': { h: '玩家评分', none: '还没有人评分，来当第一个。', cnt: '{n} 人评分', star: '{n} 颗星', ask: '点星星评分', txt: '写下你的看法（可留空）', name: '昵称（可留空）', send: '提交', wait: '提交中…', tip: '星数马上计入，提交后不能更改。留言都会公开，请不要辱骂，也不要写个人信息。', ok: '收到你的评分，谢谢！', okt: '评分已计入。留言已提交，稍后就会公开。', okc: '留言已提交，稍后就会公开。', bad: '没有提交，请检查网络后再试一次。', badt: '评分已计入，但留言没有提交，请再按一次。', mine: '你给了 {n} 颗星', anon: '玩家', no: '还没有公开的留言。', need: '先写下留言再提交。', rude: '这段留言有辱骂的字眼，改一下再提交。', soon: '即将公开' },
    en: { h: 'Player ratings', none: 'No ratings yet. Be the first!', cnt: '{n} ratings', star: '{n} stars', ask: 'Tap a star to rate', txt: 'What did you think? (optional)', name: 'Nickname (optional)', send: 'Submit', wait: 'Sending…', tip: 'Stars count right away and cannot be changed. All comments are published. No insults or personal details, please.', ok: 'Rating received. Thank you!', okt: 'Rating counted. Your comment will appear soon.', okc: 'Comment sent. It will appear soon.', bad: 'Not sent. Check your connection and try again.', badt: 'Rating counted, but the comment was not sent. Please try again.', mine: 'You gave {n} stars', anon: 'Player', no: 'No comments yet.', need: 'Write a comment first.', rude: 'This comment contains insults. Please reword it.', soon: 'Appearing soon' },
    ja: { h: 'プレイヤー評価', none: 'まだ評価がありません。最初の評価をどうぞ。', cnt: '{n}人が評価', star: '星{n}つ', ask: '星をタップして評価', txt: '感想を書く（任意）', name: 'ニックネーム（任意）', send: '送信', wait: '送信中…', tip: '星はすぐに反映され、変更できません。コメントはすべて公開されます。暴言や個人情報は書かないでください。', ok: '評価を受け付けました。ありがとうございます！', okt: '評価を反映しました。コメントはまもなく公開されます。', okc: 'コメントを送信しました。まもなく公開されます。', bad: '送信できませんでした。通信環境を確認してもう一度お試しください。', badt: '評価は反映しましたが、コメントは送信できませんでした。もう一度お試しください。', mine: 'あなたの評価：星{n}つ', anon: 'プレイヤー', no: 'まだ公開されたコメントはありません。', need: '先にコメントを書いてください。', rude: '暴言が含まれています。書き直してください。', soon: 'まもなく公開' },
    ko: { h: '플레이어 평점', none: '아직 평점이 없습니다. 첫 평점을 남겨 주세요.', cnt: '{n}명 평가', star: '별 {n}개', ask: '별을 눌러 평가하세요', txt: '의견을 남겨 주세요 (선택)', name: '닉네임 (선택)', send: '보내기', wait: '보내는 중…', tip: '별점은 바로 반영되며 바꿀 수 없습니다. 댓글은 모두 공개됩니다. 욕설이나 개인정보는 적지 마세요.', ok: '평점을 받았습니다. 감사합니다!', okt: '평점이 반영되었습니다. 댓글은 곧 공개됩니다.', okc: '댓글을 보냈습니다. 곧 공개됩니다.', bad: '보내지 못했습니다. 네트워크를 확인하고 다시 시도하세요.', badt: '평점은 반영되었지만 댓글은 보내지 못했습니다. 다시 시도하세요.', mine: '내 평점: 별 {n}개', anon: '플레이어', no: '아직 공개된 댓글이 없습니다.', need: '댓글을 먼저 적어 주세요.', rude: '욕설이 포함되어 있습니다. 고쳐 적어 주세요.', soon: '곧 공개' } };
  const u = L[document.documentElement.lang] || L['zh-Hant'], f = (s, n) => s.replace('{n}', n);
  const box = (s, k) => { try { return JSON.parse(s.getItem(k)) || {}; } catch { return {}; } }, put = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch {} };
  const mine = box(localStorage, 'sp-rated');
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  // 只擋明顯罵人的字；其他的由檢查投稿時判斷
  const RUDE = /幹你|操你|肏|王八蛋|婊子|賤人|贱人|[雞機鸡机]掰|智障|腦殘|脑残|白[痴癡]|傻[逼屄]|煞筆|去你媽|去你妈|fuck (?:you|off)|bitch|asshole|retard|nigger|faggot|くたばれ|死ね|씨발|시발놈|병신|개새끼/i;
  const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const css = el('style'); css.textContent = '.rvw h2{margin:44px 0 10px}.rvw .rv-av{margin:0 0 6px;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}.rvw .rv-av b{font-size:30px;line-height:1.2}.rvw .rv-sr{color:#ffd34d;letter-spacing:2px}.rvw .rv-so{color:#b9c8e6;font-size:15px}.rvw .rv-pk{display:flex;margin-bottom:10px;margin-left:-8px}.rvw .rv-sd::before,.rvw .rv-sd::after{display:none!important}.rvw .rv-pk button{width:52px;height:52px;min-width:0;padding:0;margin:0;border:0;background:none!important;box-shadow:none!important;clip-path:none;transform:none!important;color:#ffd34d!important;font:34px/1 sans-serif;cursor:pointer;touch-action:manipulation}.rvw .rv-pk button::before,.rvw .rv-pk button::after{display:none}.rvw .rv-pk button:disabled{cursor:default;opacity:1}.rvw form{display:grid;gap:12px;max-width:560px;margin:0}.rvw form[hidden],.rvw [hidden]{display:none}.rvw textarea,.rvw input{width:100%;box-sizing:border-box;font-family:inherit;font-size:16px;line-height:1.6;color:#fff;background:#12284f;border:1px solid #2b4677;padding:11px 13px;border-radius:0}.rvw textarea{min-height:104px;resize:vertical}.rvw .rv-sd{justify-self:start;border:0;background:#fff!important;color:#0a1b3d!important;font-family:inherit;font-size:17px;font-weight:900;line-height:1.4;margin:0;clip-path:none!important;box-shadow:none!important;padding:12px 30px;min-height:48px;cursor:pointer}.rvw .rv-sd:disabled{opacity:.55}.rvw ol{list-style:none;margin:18px 0 0;padding:0;max-width:640px}.rvw ol li{display:block;border-top:1px solid #2b4677;padding:14px 0}.rvw ol p{margin:4px 0 0;white-space:pre-line;overflow-wrap:anywhere}.rvw .rv-ms{margin:8px 0;min-height:1.7em}'; document.head.append(css);
  const get = (w, k) => fetch(API + w + NS + k, { keepalive: true, referrerPolicy: 'no-referrer' }).then(r => r.status === 404 ? 0 : r.ok ? r.json().then(j => Number(j.value) || 0) : null).catch(() => null);
  let texts; const load = () => texts ||= fetch(new URL('reviews.json', SELF), { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));

  function mount(host) {
    const id = host.dataset.rv; if (host.dataset.rvid === id) return; host.dataset.rvid = id; host.replaceChildren(); if (!/^[a-z0-9]{2,40}$/.test(id)) return;
    host.classList.add('rvw'); const on = () => host.dataset.rvid === id;
    const av = el('p', 'rv-av'), pk = el('div', 'rv-pk'), hint = el('p', 'rv-so', u.ask), form = el('form'), tx = el('textarea'), nm = el('input'), sd = el('button', 'rv-sd', u.send), ms = el('p', 'rv-ms'), ol = el('ol');
    hint.style.margin = '6px 0 0'; pk.setAttribute('role', 'group'); pk.setAttribute('aria-label', u.ask); ms.setAttribute('role', 'status');
    tx.maxLength = 300; tx.placeholder = u.txt; tx.setAttribute('aria-label', u.txt); nm.maxLength = 16; nm.placeholder = u.name; nm.setAttribute('aria-label', u.name); nm.autocomplete = 'off';
    form.append(tx, nm, el('span', 'rv-so', u.tip), sd); form.hidden = true; host.append(el('h2', '', u.h), av, hint, pk, form, ms, ol);
    let vote = mine[id] || 0, C = null, sent = false;
    const bs = [1, 2, 3, 4, 5].map(i => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', f(u.star, i)); b.onclick = () => { if (mine[id]) return; vote = i; form.hidden = false; ms.textContent = ''; paint(); }; pk.append(b); return b; });
    const paint = () => { bs.forEach((b, i) => { b.textContent = i < vote ? '★' : '☆'; b.setAttribute('aria-pressed', i + 1 === vote); b.disabled = !!mine[id]; }); hint.textContent = mine[id] ? f(u.mine, mine[id]) : u.ask; if (mine[id] && !sent) form.hidden = false; };
    const avg = () => { av.replaceChildren(); if (!C) return; const n = C.reduce((a, b) => a + b, 0); if (!n) return av.append(el('span', 'rv-so', u.none)); const a = C.reduce((s, c, i) => s + c * (i + 1), 0) / n; av.append(el('b', '', a.toFixed(1)), el('span', 'rv-sr', stars(Math.round(a))), el('span', 'rv-so', f(u.cnt, n.toLocaleString()))); };
    const keep = () => { const s = box(sessionStorage, 'sp-r'); s[id] = [C, Date.now()]; put(sessionStorage, 'sp-r', s); };
    paint();
    const was = box(sessionStorage, 'sp-r')[id];
    if (was && Date.now() - was[1] < 3e5) { C = was[0]; avg(); }
    else if (live) Promise.all(bs.map((_, i) => get('get', `${id}-${i + 1}`))).then(r => { if (on() && !C && r.every(x => x != null)) { C = r; keep(); avg(); } });
    const row = x => { const li = el('li'), s = Math.min(5, Math.max(1, x.s | 0)), st = el('span', 'rv-sr', stars(s)); st.setAttribute('role', 'img'); st.setAttribute('aria-label', f(u.star, s)); li.append(st, ' ', el('span', 'rv-so', `${x.n || u.anon}${x.d ? ' · ' + x.d : ''}`), el('p', '', x.t)); return li; };
    load().then(d => { if (!on()) return; const R = (Array.isArray(d[id]) ? d[id] : []).slice(0, 50); const W = box(localStorage, 'sp-wait'), w = W[id]; if (w) { if (Date.now() - w.at > 1728e5 || R.some(x => x.t === w.t && (x.n || '') === w.n)) { delete W[id]; put(localStorage, 'sp-wait', W); } else R.unshift({ ...w, d: u.soon }); } if (!R.length) return ol.append(el('li', 'rv-so', u.no)); for (const x of R) ol.append(row(x)); });
    form.onsubmit = async e => {
      e.preventDefault(); const t = tx.value.trim(), first = !mine[id]; if (!vote) return; if (!first && !t) return ms.textContent = u.need; if (RUDE.test(t + ' ' + nm.value)) return ms.textContent = u.rude;
      sd.disabled = true; ms.textContent = u.wait;
      if (first) {
        const n = live ? await get('hit', `${id}-${vote}`) : 1;
        if (n == null) { sd.disabled = false; return ms.textContent = u.bad; }
        mine[id] = vote; put(localStorage, 'sp-rated', mine); if (C) { C[vote - 1] = Math.max(n, C[vote - 1] + 1); keep(); avg(); } paint();
      }
      if (t) {
        const body = '評論：' + JSON.stringify({ game: id, s: vote, n: nm.value.trim(), t });
        try { if (live) await fetch(FORM + encodeURIComponent(body), { mode: 'no-cors', credentials: 'omit' }); } catch { sd.disabled = false; return ms.textContent = first ? u.badt : u.bad; }
      }
      // 自己的留言先顯示在自己的畫面上，標明「即將公開」
      if (t) { const x = { s: vote, n: nm.value.trim(), t, at: Date.now() }, W = box(localStorage, 'sp-wait'); W[id] = x; put(localStorage, 'sp-wait', W); if (!ol.querySelector('.rv-sr')) ol.replaceChildren(); ol.prepend(row({ ...x, d: u.soon })); }
      sent = true; sd.disabled = false; form.hidden = true; ms.textContent = t ? first ? u.okt : u.okc : u.ok;
    };
  }
  const scan = () => document.querySelectorAll('[data-rv]').forEach(mount);
  scan(); new MutationObserver(scan).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-rv'] });
})();
