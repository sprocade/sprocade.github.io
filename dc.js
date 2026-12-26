// 遊戲頁的「Discord 社群」：開發者填邀請連結，送到站長的表單，檢查後寫進 dc.json 公開（tools/adddc.py）。
// 只存邀請碼，畫面上一律組成 https://discord.gg/邀請碼，所以不會連到別的網站。格式：{"遊戲代號":[{"c":"邀請碼","n":"群組名稱","d":"2026-12-27"}]}
(() => {
  const live = location.hostname === 'sprocade.github.io';
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd6hwBYk75_DCuLWvBzhlSXUupqpPaw4v2XDb9ZRMEhm9a1pA/formResponse?submit=Submit&entry.522521666=';
  if (window.claude?.use) return;
  const SELF = document.currentScript.src, L = {
    'zh-Hant': { h: 'Discord 社群', none: '這款遊戲還沒有 Discord 連結。', join: '加入 Discord', warn: '連結由投稿者提供，Sprocade 沒有查證。加入時不要給密碼，也不要掃描要你登入的 QR Code。', add: '我是開發者，新增 DC 連結', url: 'Discord 邀請連結，例如 https://discord.gg/abc123', name: '群組名稱（可留空）', send: '送出', wait: '送出中…', tip: '請用不會過期的邀請連結。檢查後會公開在這一頁。', bad: '這不是 Discord 邀請連結。請貼 discord.gg 開頭的連結。', dup: '這個連結已經在上面了。', ok: '已送出，檢查後就會公開。', err: '沒有送出，請檢查網路後再試一次。' },
    'zh-Hans': { h: 'Discord 社群', none: '这款游戏还没有 Discord 链接。', join: '加入 Discord', warn: '链接由投稿者提供，Sprocade 没有查证。加入时不要给密码，也不要扫描要你登录的二维码。', add: '我是开发者，添加 Discord 链接', url: 'Discord 邀请链接，例如 https://discord.gg/abc123', name: '群组名称（可留空）', send: '提交', wait: '提交中…', tip: '请用不会过期的邀请链接。检查后会公开在这一页。', bad: '这不是 Discord 邀请链接。请贴 discord.gg 开头的链接。', dup: '这个链接已经在上面了。', ok: '已提交，检查后就会公开。', err: '没有提交，请检查网络后再试一次。' },
    en: { h: 'Discord community', none: 'No Discord link for this game yet.', join: 'Join Discord', warn: 'Links are sent in by submitters and not verified by Sprocade. Never share your password or scan a login QR code to join.', add: 'I made this game: add a Discord link', url: 'Discord invite link, e.g. https://discord.gg/abc123', name: 'Server name (optional)', send: 'Submit', wait: 'Sending…', tip: 'Use an invite that does not expire. It appears on this page after a check.', bad: 'That is not a Discord invite. Paste a link starting with discord.gg.', dup: 'This link is already listed above.', ok: 'Sent. It will appear after a check.', err: 'Not sent. Check your connection and try again.' },
    ja: { h: 'Discordコミュニティ', none: 'このゲームのDiscordリンクはまだありません。', join: 'Discordに参加', warn: 'リンクは投稿者から提供されたもので、Sprocadeは確認していません。参加時にパスワードを教えたり、ログイン用QRコードを読み取ったりしないでください。', add: '開発者の方：Discordリンクを追加', url: 'Discord招待リンク（例：https://discord.gg/abc123）', name: 'サーバー名（任意）', send: '送信', wait: '送信中…', tip: '期限のない招待リンクを使ってください。確認後、このページに公開されます。', bad: 'Discordの招待リンクではありません。discord.gg で始まるリンクを貼ってください。', dup: 'このリンクはすでに掲載されています。', ok: '送信しました。確認後に公開されます。', err: '送信できませんでした。通信環境を確認してもう一度お試しください。' },
    ko: { h: 'Discord 커뮤니티', none: '이 게임의 Discord 링크가 아직 없습니다.', join: 'Discord 참여', warn: '링크는 등록자가 제공했으며 Sprocade가 확인하지 않았습니다. 참여할 때 비밀번호를 알려주거나 로그인용 QR 코드를 스캔하지 마세요.', add: '제작자입니다: Discord 링크 추가', url: 'Discord 초대 링크 (예: https://discord.gg/abc123)', name: '서버 이름 (선택)', send: '보내기', wait: '보내는 중…', tip: '만료되지 않는 초대 링크를 사용하세요. 확인 후 이 페이지에 공개됩니다.', bad: 'Discord 초대 링크가 아닙니다. discord.gg로 시작하는 링크를 붙여 넣으세요.', dup: '이미 등록된 링크입니다.', ok: '보냈습니다. 확인 후 공개됩니다.', err: '보내지 못했습니다. 네트워크를 확인하고 다시 시도하세요.' } };
  const u = L[document.documentElement.lang] || L['zh-Hant'], CODE = /^[A-Za-z0-9-]{2,64}$/;
  const parse = s => (s.trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:discord\.gg|discord(?:app)?\.com\/invite)\/([A-Za-z0-9-]{2,64})\/?(?:\?[^\s]*)?$/i) || [])[1];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const css = el('style'); css.textContent = '.dcw ul{list-style:none;margin:0 0 8px;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:10px;max-width:560px}.dcw ul li{border:0;padding:0}.dcw ul a{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px;padding:12px 16px;background:#12284f;border:1px solid #2b4677;color:#fff;font-weight:700;text-decoration:none;overflow-wrap:anywhere}.dcw ul a:hover{border-color:#7fc4ff}.dcw ul a span{color:#7fc4ff;font-size:16px}.dcw p{margin:0 0 8px;max-width:42em}.dcw details{margin-top:6px}.dcw summary{cursor:pointer;padding:10px 0;color:#7fc4ff;font-weight:700}.dcw details form{margin-top:6px}'; document.head.append(css);
  let all; const load = () => all ||= fetch(new URL('dc.json', SELF), { cache: 'no-cache' }).then(r => r.ok ? r.json() : {}).catch(() => ({}));

  function mount(rv) {
    const id = rv.dataset.rv; let host = rv.previousElementSibling; if (!host?.classList.contains('dcw')) { host = el('section', 'rvw dcw'); rv.before(host); }
    if (host.dataset.dc === id) return; host.dataset.dc = id; host.replaceChildren(); if (!/^[a-z0-9]{2,40}$/.test(id)) return;
    const ul = el('ul'), info = el('p', 'rv-so'), det = el('details'), form = el('form'), url = el('input'), nm = el('input'), sd = el('button', 'rv-sd', u.send), ms = el('p', 'rv-ms');
    let have = []; ul.hidden = true; ms.setAttribute('role', 'status'); form.noValidate = true;
    url.type = 'url'; url.inputMode = 'url'; url.maxLength = 200; url.placeholder = u.url; url.setAttribute('aria-label', u.url); url.autocomplete = 'off'; nm.maxLength = 40; nm.placeholder = u.name; nm.setAttribute('aria-label', u.name); nm.autocomplete = 'off';
    form.append(url, nm, el('span', 'rv-so', u.tip), sd); det.append(el('summary', '', u.add), form, ms); host.append(el('h2', '', u.h), ul, info, det);
    load().then(d => {
      if (host.dataset.dc !== id) return; const R = (Array.isArray(d[id]) ? d[id] : []).filter(x => CODE.test(x.c)).slice(0, 10); have = R.map(x => x.c); ul.hidden = !R.length; info.textContent = R.length ? u.warn : u.none;
      for (const x of R) { const li = el('li'), a = el('a', '', x.n || 'discord.gg/' + x.c); a.href = 'https://discord.gg/' + x.c; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow'; a.append(el('span', '', u.join)); li.append(a); ul.append(li); }
    });
    form.onsubmit = async e => {
      e.preventDefault(); const c = parse(url.value); if (!c) { ms.textContent = u.bad; return url.focus(); } if (have.includes(c)) return ms.textContent = u.dup;
      sd.disabled = true; ms.textContent = u.wait;
      try { if (live) await fetch(FORM + encodeURIComponent('DC：' + JSON.stringify({ game: id, c, n: nm.value.trim() })), { mode: 'no-cors', credentials: 'omit' }); have.push(c); form.reset(); form.hidden = true; ms.textContent = u.ok; } catch { ms.textContent = u.err; }
      sd.disabled = false;
    };
  }
  const scan = () => document.querySelectorAll('[data-rv]').forEach(mount);
  scan(); new MutationObserver(scan).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-rv'] });
})();
