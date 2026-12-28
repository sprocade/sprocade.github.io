// Sprocade：商店、播放器、上架流程。資料放在 db，遊戲檔案壓縮後切塊存放。
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const STAR = n => '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(n);
const SIZES = { m: '快節奏', l: '長局養成' };
const MAX = 5 * 1024 * 1024, CHUNK = 240000, SAVE_MAX = 200000;

const STATIC = !window.claude?.use; if (STATIC) document.documentElement.classList.add('static');
let db = null, user = null, uid = null, canWrite = false, owner = false;
let community = [], players = {}, revs = {}, lib = { fav: {}, last: {} }, cat = 'all', sub = '', ads = [], raw = [], rawAds = [], pubs = {}, reports = {}, points = {}, only = {}, cur = null, vote = null, editing = null, pack = null, busy = false;
const covers = {};
const local = { get(k) { try { return JSON.parse(localStorage.getItem('zl-' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('zl-' + k, JSON.stringify(v)); return true; } catch { return false; } } };
lib = local.get('lib') || lib;

const all = () => [...community, ...LINKS];
const own = gid => raw.find(g => g.gid === gid && (owner || g.uid === uid && uid));
const find = gid => all().find(g => g.gid === gid) || own(gid);
// ---- 審核：站長通過時把內容存一份到 pub，公開頁只用那一份；開發者之後改網址或換圖都要重新審
const FP = ['title', 'studio', 'tag', 'desc', 'ctrl', 'cat', 'sub', 'size', 'rank', 'url', 'phone', 'multi', 'login', 'pay', 'acct', 'video', 'cp', 'cv', 'ver', 'n', 'note'];
const same = (a, b) => FP.every(k => a[k] === b[k]);
const pubOf = g => community.find(x => x.gid === g.gid && x.uid === g.uid);
function state(g) { const p = pubOf(g), no = pubs[g.uid]?.no?.[g.gid]; return p && same(p, g) ? 'ok' : no && no.at === g.at ? 'no' : 'wait'; }
const flags = g => [!g.cv && '沒有截圖，通過後會列在文字清單', !g.consent && '沒有記錄開發者的同意，請先跟對方確認', [...LINKS, ...raw].some(x => x.gid !== g.gid && x.url && x.url.replace(/\/$/, '') === g.url.replace(/\/$/, '')) && '這個網址已經收錄過'].filter(Boolean);
const STATE = { ok: () => '已公開', wait: g => pubOf(g) ? '已公開，更新待審核' : '待審核', no: g => `${pubOf(g) ? '已公開，更新' : ''}未通過：${String(pubs[g.uid].no[g.gid].why || '').slice(0, 100)}` };
const adSame = (a, b) => a && b && a.g === b.g && a.line === b.line && a.cv === b.cv;
const waiting = () => raw.filter(g => state(g) === 'wait'), adWaiting = () => rawAds.filter(x => raw.some(g => g.gid === x.g && g.uid === x.uid) && !adSame(x, pubs[x.uid]?.ad) && pubs[x.uid]?.noad !== x.at);
const sha = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');
async function coverHash(u, id) { const s = await db.doc(`files/${u}/covers/${id}`).get(); if (!s.exists) throw Error('找不到截圖，請開發者重新上傳。'); return sha(s.data().d); }
async function approve(g) { const o = Object.fromEntries(FP.map(k => [k, g[k]])); await put('pub/' + g.uid, { items: { [g.gid]: { ...o, at: g.at, ch: g.cv ? await coverHash(g.uid, g.cp) : '' } }, no: { [g.gid]: null } }); }
async function approveAd(x) { await put('pub/' + x.uid, { ad: { g: x.g, line: x.line, cv: x.cv, at: x.at, ch: x.cv ? await coverHash(x.uid, 'ad-' + x.cv) : '' }, noad: 0 }); }
// ---- 帶入暱稱：只給宣告支援的遊戲，接在網址 # 後面（#player- 加 UTF-8 十六進位，Claude artifact 遊戲也收得到）。只是顯示名稱，不是登入驗證
let carry = true;
const hexName = n => [...new TextEncoder().encode(n)].map(b => b.toString(16).padStart(2, '0')).join('');
const playURL = g => { const m = me(); return g.acct === 'y' && carry && m && !g.url.includes('#') ? `${g.url}#player-${hexName(m.n)}` : g.url; };
const carryNote = g => g.acct !== 'y' ? '' : me() ? `<label class="ck cry"><input type="checkbox" id="carry" ${carry ? 'checked' : ''}><span>進入時帶入我的暱稱「${esc(me().n)}」</span></label>` : '<p class="soft" style="margin-top:14px">這款遊戲可以自動帶入你的暱稱。<a href="#me">先建立帳號</a>就能使用。</p>';
const chips = g => [g.login === 'n' && '免註冊', g.pay === 'n' && '免費', g.pay === 'p' && '免費＋付費項目', g.pay === 'y' && '需付費', g.phone === 'y' && '手機可玩', g.acct === 'y' && '可帶入暱稱', g.size === 'm' && '快節奏'].filter(Boolean).map(t => `<i>${t}</i>`).join('');
// players 只有本人和站長讀得到；公開的只有評論（revs）和不含身分的統計（pub/stats）
const entries = (key, gid) => Object.entries(key === 'r' ? revs : players).map(([id, p]) => [id, p?.[key]?.[gid]]).filter(e => e[1] != null);
const stat = (k, gid) => Number(pubs.stats?.[k]?.[gid]) || 0;
const plays = gid => !owner ? stat('p', gid) : entries('p', gid).reduce((n, e) => n + (Number(e[1]) || 0), 0);
const people = gid => !owner ? stat('c', gid) : entries('p', gid).filter(e => Number(e[1]) > 0).length;
const DAY = 864e5, recent = t => Number(t) > Date.now() - 14 * DAY;
const recentN = gid => !owner ? stat('h', gid) : entries('t', gid).filter(e => recent(e[1])).length;
const hot = gid => recentN(gid) * 2 + entries('r', gid).filter(e => e[1].s >= 4 && recent(e[1].at)).length;
const RANK = { hot: ['熱門遊戲', '依近 14 天的遊玩人數和四星以上好評排名', hot, () => ''], played: ['最多人玩', '依在 Sprocade 進入過遊戲的人數排名', people, n => `${n} 人玩過`] };
const kind = g => `<span>${CATS[g.cat][0]}</span>${g.sub ? `<span>${CATS[g.cat][1][g.sub]}</span>` : ''}`;
const rating = gid => { const r = entries('r', gid).filter(e => e[1].s >= 1 && e[1].s <= 5); return { n: r.length, avg: r.length ? r.reduce((n, e) => n + e[1].s, 0) / r.length : 0 }; };

// ---- 資料讀寫：同一份文件一次只寫一筆
const queue = {};
function put(path, data) {
  const run = async () => {
    const ref = db.doc(path), s = await ref.get();
    if (s.exists) return ref.update(data);
    if (s.metadata?.fromCache) throw { code: 'unavailable' };
    return ref.set(data);
  };
  return queue[path] = (queue[path] || Promise.resolve()).catch(() => {}).then(run);
}
const why = e => e?.code === 'quota_exceeded' ? '平台空間滿了，請站長先下架一些舊遊戲。' : e?.code === 'invalid_argument' ? '你的權限不能儲存這筆資料。' : e?.code ? '暫時連不上，請稍後再試。' : (e?.message || '發生錯誤，請再試一次。');

// ---- 封面
function coverSrc(g) {
  if (g.shots) return g.shots[0];
  const k = g.uid + (g.cp || g.gid) + (g.ch || ''), id = g.dc || g.gid;
  if (g.cv && covers[k] === undefined && db) {
    covers[k] = null;
    db.doc(`files/${g.uid}/covers/${g.cp || g.gid}`).get().then(async s => {
      const d = s.data()?.d; if (g.ch && typeof d === 'string' && await sha(d) !== g.ch) return;
      if (typeof d === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(d)) { covers[k] = d; document.querySelectorAll(`img[data-c="${id}"]`).forEach(i => { i.src = d; i.hidden = false; }); document.querySelectorAll(`[data-n="${id}"]`).forEach(i => i.hidden = true); }
    }).catch(() => {});
  }
  return covers[k] || '';
}
const ill = g => !!g.credit?.startsWith('示意圖');
const pic = (g, cls = '') => { const src = coverSrc(g); return `<span class="noimg${cls}" data-n="${esc(g.gid)}"${src ? ' hidden' : ''}><b>${esc(g.title)}</b><i>目前沒有公開畫面</i></span><img class="cv" loading="lazy" width="1280" height="800" data-c="${esc(g.gid)}" ${src ? `src="${esc(src)}"` : 'hidden'} alt="${esc(g.title)} 的${ill(g) ? '示意圖' : '遊戲畫面'}">${ill(g) ? '<span class="ilb" aria-hidden="true">示意圖</span>' : ''}`; };
const img = g => `<span class="fr k3"><span class="f3">${pic(g)}</span></span>`;

// ---- 畫面
function card(g, no = 0, n = '') {
  const r = rating(g.gid);
  return `<a class="card" href="#game-${esc(g.gid)}">${no ? `<b class="no">${no}</b>` : ''}${img(g)}<h3>${esc(g.title)}</h3><p>${esc(g.tag)}</p><div class="meta">${r.n ? `<b>★ ${r.avg.toFixed(1)}</b>` : ''}${n ? `<b>${n}</b>` : ''}<b data-pl="${esc(g.gid.slice(5))}"${STATIC ? ' hidden' : ''}>${STATIC ? '' : `${plays(g.gid)} 次遊玩`}</b>${kind(g)}</div><div class="ch">${chips(g)}</div></a>`;
}
const rowG = (g, no, n) => `<li>${no ? `<b>${no}</b>` : ''}<a href="#game-${esc(g.gid)}"><strong>${esc(g.title)}</strong><span>${esc(g.tag)}</span><span class="meta">${n ? `<b>${n}</b>` : ''}<b data-pl="${esc(g.gid.slice(5))}"${STATIC ? ' hidden' : ''}>${STATIC ? '' : `${plays(g.gid)} 次遊玩`}</b>${kind(g)}</span><span class="ch">${chips(g)}</span></a></li>`;
const SHELVES = [
  ['新上架', '開發者上傳、站長看過的遊戲', g => g.uid],
];
function drawMenu() {
  const q = $('q').value.trim().toLowerCase(), s = $('sort').value, L0 = all(), rk = RANK[s], browsing = !q && !rk && cat === 'all' && !only.phone && !only.multi && !only.long && !only.nolog;
  const L = L0.filter(g => (cat === 'all' || g.cat === cat) && (!sub || g.sub === sub) && (!only.phone || g.phone === 'y') && (!only.multi || g.multi) && (!only.nolog || g.login === 'n') && (!only.long || g.size === 'l') && (!q || (g.title + g.studio + g.tag + CATS[g.cat][0] + (CATS[g.cat][1][g.sub] || '')).toLowerCase().includes(q)));
  const real = g => g.shots || g.cv ? 1 : 0;
  const rank = g => real(g) + (real(g) && !(ill(g) && !ADDED[g.gid.slice(5)]) ? 1 : 0); // 真實截圖與新投稿排在示意圖前面
  L.sort((a, b) => (s === 'new' ? rank(b) - rank(a) : 0) || (rk ? rk[2](b.gid) - rk[2](a.gid) || real(b) - real(a) : s === 'good' ? rating(b.gid).avg - rating(a.gid).avg || rating(b.gid).n - rating(a.gid).n : 0) || b.at - a.at);
  drawBoard();
  $('subs').innerHTML = cat === 'all' ? '' : [['', '全部'], ...Object.entries(CATS[cat][1])].map(([k, n]) => `<button class="flat" data-act="sub" data-v="${k}" aria-pressed="${k === sub}">${n}<small>${L0.filter(g => g.cat === cat && (!k || g.sub === k)).length}</small></button>`).join('');
  $('chips').innerHTML = [['nolog', '免註冊'], ['phone', '手機可玩'], ['multi', '多人'], ['long', '長篇']].map(([k, v]) => `<button data-act="only" data-v="${k}" aria-pressed="${!!only[k]}">${v}</button>`).join('') + (browsing ? '' : '<button class="txt" data-act="clear">清除條件</button>');
  $('shelves').hidden = !browsing;
  if (browsing) { const keep = [...document.querySelectorAll('.shelf')].map(e => e.scrollLeft); $('shelves').innerHTML = SHELVES.map(([t, d, f]) => [t, d, L0.filter(f)]).filter(x => x[2].length).map(([t, d, G]) => `<section class="sh"><div class="w"><h2>${t}</h2><p class="soft">${d}</p></div><div class="shelf" tabindex="0" aria-label="${t}">${G.map(g => card(g)).join('')}</div></section>`).join(''); document.querySelectorAll('.shelf').forEach((e, i) => e.scrollLeft = keep[i] || 0); }
  const ranked = rk ? L.filter(g => rk[2](g.gid) > 0).length : 0;
  $('gt').textContent = cat !== 'all' ? CATS[cat][0] + (sub ? `：${CATS[cat][1][sub]}` : '') : rk && !q ? rk[0] : browsing ? '全部遊戲' : '搜尋結果'; $('rkn').textContent = rk ? rk[1] + (ranked ? `。${L.length > ranked ? '沒有名次的遊戲還在等第一位玩家。' : ''}` : '。目前還沒有紀錄，進入遊戲後就會開始累計。') : ''; $('gn').textContent = `${L.length} 款`;
  const cell = f => (g, i) => rk && i < ranked ? f(g, i + 1, rk[3](rk[2](g.gid))) : f(g), pics = L.map(cell((...x) => real(x[0]) ? card(...x) : '')).join(''), rows = L.map(cell((...x) => real(x[0]) ? '' : rowG(...x))).join('');
  $('more').hidden = !rows; $('mlist').innerHTML = rows; $('mt').textContent = pics ? '更多遊戲' : '遊戲清單'; $('grid').hidden = !pics && !!rows;
  $('grid').innerHTML = pics || (rows ? '' : cat !== 'all' && !q && !only.phone && !only.multi && !only.long && !only.nolog ? `<div class="empty"><h3>這個分類還在等第一款遊戲</h3><p>有作品的話，上傳就會排在最前面。</p><div class="row"><a class="btn pri" href="#dev">上傳遊戲</a><button data-act="clear">看全部遊戲</button></div></div>` : `<div class="empty"><h3>沒有符合的遊戲</h3><p>換個條件試試。</p><button data-act="clear">清除條件</button></div>`);
}
// ---- 移動看板：創作者廣告優先，不足時由平台推薦補上，最後一格是空板位
const seat = Math.random();
let boardHTML = '';
const adOf = u => rawAds.find(x => x.uid === u);
const adGame = x => (x.pv ? raw : community).find(g => g.gid === x.g && g.uid === x.uid);
function tile({ g, ad }) {
  const own = ad?.cv, o = own ? { uid: ad.uid, gid: 'ad', cp: 'ad-' + ad.cv, ch: ad.ch, cv: ad.cv, dc: 'ad-' + ad.uid, title: g.title } : g, src = coverSrc(o);
  return `<a class="k3" href="#game-${esc(g.gid)}"><span class="f3"><img data-c="${esc(o.dc || o.gid)}" ${src ? `src="${esc(src)}"` : 'hidden'} alt=""><span class="cap"><span class="lab">${ad ? '廣告' : '平台推薦'}</span><strong>${esc(g.title)}</strong><span>${esc(ad?.line || g.tag)}</span><small>${esc(g.studio)}</small></span></span></a>`;
}
function drawNew() {
  const day = d => Math.floor((Date.now() + 288e5) / 864e5) - Date.parse(d) / 864e5;
  const L = Object.entries(ADDED).map(([k, d]) => ({ g: find('link-' + k), n: day(d) })).filter(x => x.g && x.n >= 0 && x.n < 7).sort((a, b) => a.n - b.n).slice(0, 4);
  $('nw').hidden = !L.length; $('nwg').innerHTML = L.map(x => card(x.g, 0, x.n ? `${x.n} 天前上架` : '今天上架')).join('');
}
// 主打遊戲依 FOCUS 名單每小時換一款，所有人同一時間看到同一款
let focusHour = 0;
function focusNow() { focusHour = Math.floor(Date.now() / 36e5); const F = FOCUS.filter(id => find(id)), k = focusHour % F.length; return [...F.slice(k), ...F.slice(0, k)]; }
setInterval(() => { if (Math.floor(Date.now() / 36e5) !== focusHour) drawBoard(); }, 2e4);
function drawBoard() {
  drawNew();
  const F = focusNow(), g0 = find(F[0]), ld = `<span class="f3"><img src="${coverSrc(g0)}" alt="${esc(g0.title)} 的遊戲畫面"><span class="cap"><span class="lab">主打遊戲</span><strong>${esc(g0.title)}</strong><span>${esc(g0.tag)}</span><span class="ch">${chips(g0)}</span></span></span>`; if ($('lead').dataset.g !== g0.gid) { $('lead').dataset.g = g0.gid; $('lead').href = '#game-' + g0.gid; $('lead').innerHTML = ld; }
  let A = ads.map(ad => ({ ad, g: adGame(ad) })).filter(x => x.g).sort((a, b) => b.ad.at - a.ad.at); const k = Math.floor(seat * A.length); A = [...A.slice(k), ...A.slice(0, k)];
  const L = [...A, ...F.slice(1).map(id => ({ g: find(id) })).filter(x => x.g).slice(0, Math.max(0, 5 - A.length))].map(tile);
  L.splice(Math.min(2, L.length), 0, canWrite ? '<a class="k3 vac" href="#dev" data-act="adslot"><span class="f3"><strong>你的廣告板位</strong><span>上傳過遊戲的創作者，每人一格，免費刊登</span><b>刊登我的遊戲</b></span></a>' : '<a class="k3 vac" href="#dev"><span class="f3"><strong>這格留給你的遊戲</strong><span>投稿免費，作者本人就能上架</span><b>上傳遊戲</b></span></a>');
  const h = L.join(''); if (h === boardHTML) return; boardHTML = h; const b = $('board0'), x = b.scrollLeft;
  b.innerHTML = `<div class="set">${h}</div><div class="set" aria-hidden="true" inert>${h}</div>`; b.scrollLeft = x;
}
let adFor = null;
function drawAd() {
  const mine = raw.filter(g => uid && g.uid === uid), a = uid && adOf(uid), sel = $('ad-g'), keep = sel.value;
  $('adform').hidden = !mine.length; $('adno').hidden = !!mine.length; $('adoff').hidden = !a; $('adgo').textContent = a ? '更新廣告' : '刊登廣告';
  const o = mine.map(g => `<option value="${esc(g.gid)}">${esc(g.title)}</option>`).join(''); if (sel.dataset.o !== o) { sel.dataset.o = o; sel.innerHTML = o; if (mine.some(g => g.gid === keep)) sel.value = keep; }
  if (a && adFor !== a.at) { adFor = a.at; sel.value = a.g; $('ad-line').value = a.line; }
  prevAd();
  const pa = pubs[uid]?.ad; $('adst').textContent = !a ? '' : adSame(a, pa) ? '目前狀態：刊登中' : pubs[uid]?.noad === a.at ? '目前狀態：未通過，請修改後再送' : '目前狀態：待審核';
  $('adall').innerHTML = owner && ads.length ? `<h3>看板管理（只有站長看得到）</h3>${ads.map(x => `<div class="mine"><b>${esc(adGame(x)?.title || '遊戲已下架')}</b><span class="soft">${esc(x.line)}</span><button class="txt" data-act="adrm" data-v="${esc(x.uid)}">撤下</button></div>`).join('')}` : '';
}
let adPic = '';
function prevAd() { const g = find($('ad-g').value), a = uid && adOf(uid); if (!g) return $('adprev').innerHTML = ''; $('adprev').innerHTML = tile({ g, ad: { uid, line: $('ad-line').value.trim(), cv: adPic ? 0 : a?.cv || 0 } }); if (adPic) { const i = $('adprev').querySelector('img'); i.src = adPic; i.hidden = false; delete i.dataset.c; } }
function drawLib() {
  const L = all().filter(g => lib.fav?.[g.gid] || lib.last?.[g.gid]).sort((a, b) => (lib.last?.[b.gid] || 0) - (lib.last?.[a.gid] || 0));
  $('libgrid').innerHTML = L.map(g => card(g)).join('') || `<div class="empty"><h3>還沒有收藏</h3><p>玩過或收藏的遊戲會留在這裡。</p><a class="btn pri" href="#menu">去玩遊戲</a></div>`;
}
async function names(ids) { try { return await user?.profiles(ids) || {}; } catch { return {}; } }
const press = b => b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
const VT = s => `${s ? `<img src="${esc(s)}" alt="">` : ''}<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>看影片</span>`;
const tkLink = g => { const c = $('tkc').value.trim().slice(0, 40); $('tkgo').href = sendFor('申請：下架', '遊戲：' + g.title, '遊戲網址：' + g.url, '管理碼：' + (c || '沒有，請用其他方式確認作者')); };
async function drawGame() {
  const g = find(cur);
  document.querySelector('#v-game .two').hidden = !g;
  if (!g) { $('ghead').innerHTML = `<div class="empty"><h3>找不到這款遊戲</h3><p>可能已經下架，或資料還在載入。</p><a class="btn pri" href="#menu">回到首頁</a></div>`; $('gdesc').textContent = ''; $('facts').innerHTML = $('gnotes').innerHTML = $('revs').innerHTML = $('board').innerHTML = ''; $('rform').hidden = true; return; }
  if (STATIC && g.pick) $('srv').dataset.rv = cur.replace(/^link-/, '');
  const r = rating(cur), p = plays(cur), fav = lib.fav?.[cur];
  const sh = g.shots || [];
  $('ghead').innerHTML = `<div><span class="fr k3 big"><span class="f3">${pic(g)}</span></span>${sh.length > 1 || g.video ? `<div class="th">${g.video ? vidHere(g.video) ? `<button class="flat vt" data-act="vid" aria-pressed="false">${VT(sh[0])}</button>` : `<a class="vt" href="${esc(g.video)}" target="_blank" rel="noopener noreferrer">${VT(sh[0])}</a>` : ''}${sh.map((u, i) => `<button class="flat" data-act="shot" data-v="${esc(u)}" aria-label="第 ${i + 1} 張畫面" aria-pressed="${!i}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''}</div><div><h1>${esc(g.title)}</h1><p class="score">${r.n ? `<b>${r.avg.toFixed(1)}</b><span class="st">${STAR(Math.round(r.avg))}</span> ${r.n} 人評分` : STATIC ? '' : '尚無評分'}</p><p class="pw"><b data-pl="${esc(cur.slice(5))}"${STATIC ? ' hidden' : ''}>${STATIC ? '' : `${p} 次遊玩`}</b></p><p>${esc(g.tag)}</p><div class="row">${g.url ? `<a class="btn pri" id="enter" href="${esc(playURL(g))}" target="_blank" rel="noopener noreferrer" data-act="visit" data-v="${esc(cur)}">進入遊戲</a>` : `<button class="pri" data-act="play" data-v="${esc(cur)}">開始遊玩</button>`}<button data-act="fav">${fav ? '取消收藏' : '加入收藏'}</button>${!g.pick && (owner || g.uid === uid) ? `<button class="txt" data-act="remove" data-v="${esc(cur)}">下架</button>` : ''}</div>${g.pick ? `<div class="row gs"><a class="btn ln" href="${esc(shareOf(g).line)}" target="_blank" rel="noopener noreferrer">傳到 LINE</a><button data-act="share">分享給朋友</button><a class="btn" href="p/${esc(cur.slice(5))}/?l=zh-Hant">${/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? '變成手機 App' : '變成桌面程式'}</a><span id="gsm" role="status" class="soft"></span></div>` : ''}${g.url ? carryNote(g) : ''}</div>`;
  if ($('carry')) $('carry').onchange = e => { carry = e.target.checked; $('enter').href = playURL(g); };
  $('facts').innerHTML = [['作者', g.studio], ['類型', CATS[g.cat][0] + (g.sub ? `，${CATS[g.cat][1][g.sub]}` : '')], ['篇幅', SIZES[g.size]], ['註冊', { y: '需要註冊', n: '不用註冊' }[g.login]], ['費用', { n: '免費', p: '免費，有付費內容', y: '需要付費' }[g.pay]], ['人數', g.multi ? '可多人' : '單人'], ['裝置', g.phone === 'y' ? '電腦與手機' : g.phone === 'n' ? '需要電腦' : '電腦（手機未確認）'], ['操作', g.ctrl], ['網站', g.url && new URL(g.url).hostname], ['遊玩', p ? `${people(cur)} 人，共 ${p} 次` : '']].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('gdesc').textContent = g.desc || g.tag;
  $('gnotes').innerHTML = g.pick ? `<p class="soft" style="margin-top:12px">${g.credit ? `${g.credit.startsWith('示意圖') ? '' : '遊戲畫面：'}${esc(g.credit)}。` : '這款遊戲目前沒有公開畫面。'}</p>` : `<p class="soft" style="margin-top:12px">${g.url ? '' : `第 ${g.ver} 版，`}${esc(new Date(g.at).toLocaleDateString('zh-TW'))}${g.note ? `：${esc(g.note)}` : ''}</p>`;
  if (g.url) $('gnotes').innerHTML += `<p class="soft" style="margin-top:8px">本平台只附加連結，不代管遊戲。產權與相關法律責任由創作者自行承擔；權利人可以隨時要求移除連結。</p>`;
  const st = g.uid && !g.pick && own(g.gid) && state(own(g.gid)); $('gstate').textContent = st && st !== 'ok' ? `${STATE[st](own(g.gid))}。${pubOf(g) ? '' : '這一頁目前只有你和站長看得到。'}` : '';
  $('tk').hidden = !g.url || !!(g.uid && uid && g.uid === uid); $('tkb').hidden = true; $('tkc').value = devc?.c || ''; tkLink(g);
  $('own').hidden = $('tk').hidden; $('edm').textContent = '';
  $('rpf').hidden = !canWrite; $('rpn').hidden = canWrite; $('rpn').querySelectorAll('a').forEach(b => { b.href = sendFor('申請：回報問題', '原因：' + b.dataset.k, '遊戲：' + g.title, '遊戲網址：' + g.url); b.onclick = e => sendHere(e, $('rpm2'), '已送給站長，謝謝你。'); }); $('rpm2').textContent = '';
  $('rform').hidden = !canWrite || out; $('rno').hidden = canWrite && !out; $('rno').textContent = out && canWrite ? '登入後就能評分。' : '你目前的帳號沒有評分權限，但所有遊戲都可以玩。';
  const rv = entries('r', cur).filter(e => [1, 2, 3, 4, 5].includes(e[1].s)).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)).slice(0, 50);
  const sc = g.rank === 'none' ? [] : entries('s', cur).filter(e => Number.isFinite(e[1])).sort((a, b) => g.rank === 'low' ? a[1] - b[1] : b[1] - a[1]).slice(0, 10);
    $('bh').hidden = $('board').hidden = g.rank === 'none';
  const nm = id => esc((typeof revs[id]?.n === 'string' && revs[id].n.slice(0, 16)) || '某位玩家') + (id === uid ? '（你）' : '');
  $('revs').innerHTML = rv.map(([id, x]) => `<div class="rv"><span class="st" role="img" aria-label="${x.s} 顆星">${STAR(x.s)}</span> <span class="soft">${nm(id)}</span>${x.t ? `<p class="pre">${esc(String(x.t).slice(0, 300))}</p>` : ''}${id === uid || owner ? `<button class="txt" data-act="delrev" data-v="${esc(id)}">刪除</button>` : ''}</div>`).join('') || '<p class="soft">還沒有評論。</p>';
  $('board').innerHTML = g.rank === 'none' ? '<p class="soft">這款遊戲沒有排行榜。</p>' : sc.length ? `<ol class="lb">${sc.map(([id, n], i) => `<li><span>${i + 1}</span><span>${nm(id)}</span><b>${n.toLocaleString()}</b></li>`).join('')}</ol>` : `<p class="soft">還沒有人上榜。${canWrite ? '玩一局，最高分會以你的帳號暱稱公開顯示。' : ''}</p>`;
}
function drawMine() {
  const L = raw.filter(g => g.uid === uid && uid);
  $('mine').innerHTML = L.map(g => `<div class="mine"><b>${esc(g.title)}</b><span class="soft">${esc(STATE[state(g)](g))}，玩過 ${plays(g.gid)} 次</span>${g.url ? `<button data-act="aiup" data-v="${esc(g.gid)}">複製更新指令</button>` : ''}<button class="txt" data-act="shotup" data-v="${esc(g.gid)}">${g.cv ? '換截圖' : '補截圖'}</button><button class="txt" data-act="edit" data-v="${esc(g.gid)}">自己改</button><button class="txt" data-act="remove" data-v="${esc(g.gid)}">下架</button></div>`).join('') || '<p class="soft">上傳後會列在這裡，可以更新或下架。</p>';
}
// ---- 站長審核
let reviewHTML = '';
const RKIND = { dead: '打不開', wrong: '內容不符', bad: '可疑連結' };
const repList = () => Object.entries(reports).flatMap(([u, r]) => Object.entries(r || {}).filter(([, x]) => x && RKIND[x.k]).map(([gid, x]) => ({ u, gid, k: x.k, t: String(x.t || '').slice(0, 300), at: Number(x.at) || 0 }))).sort((a, b) => b.at - a.at);
function drawReview() {
  $('review').hidden = !owner || out; if (!owner || out) return; const W = waiting(), A = adWaiting(), R = repList();
  const h = `<h2>站長審核</h2><p class="soft">只有你看得到。通過前請先打開連結，確認玩得到、內容相符。</p><h3>待審核的遊戲（${W.length}）</h3>${W.map(g => `<div class="rw"><span class="fr">${pic({ ...g, dc: 'rv-' + g.gid })}</span><div><strong>${esc(g.title)}</strong>${pubOf(g) ? '<span class="soft">更新</span>' : ''}<p>${esc(g.tag)}</p><p class="soft">${esc(g.studio)}，${CATS[g.cat][0]}${g.sub ? `（${CATS[g.cat][1][g.sub]}）` : ''}</p><details><summary>看完整介紹</summary><p class="pre">${esc(g.desc)}</p></details>${g.url ? `<a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">${esc(g.url)}</a>` : ''}${flags(g).map(t => `<p class="flag">${t}</p>`).join('')}<div class="row"><button class="pri" data-act="pass" data-v="${esc(g.gid)}">通過</button><input maxlength="100" placeholder="退回原因" aria-label="退回原因"><button data-act="deny" data-v="${esc(g.gid)}">退回</button></div></div></div>`).join('') || '<p class="soft">目前沒有。</p>'}
<h3>待審核的廣告（${A.length}）</h3>${A.map(x => `<div class="rw"><div class="adp" inert>${tile({ g: raw.find(g => g.gid === x.g && g.uid === x.uid), ad: x })}</div><div class="row"><button class="pri" data-act="passad" data-v="${esc(x.uid)}">通過</button><button data-act="denyad" data-v="${esc(x.uid)}">退回</button></div></div>`).join('') || '<p class="soft">目前沒有。</p>'}
<h3>玩家回報（${R.length}）</h3>${R.map(x => { const g = find(x.gid); return `<div class="mine"><b>${esc(g?.title || '遊戲已下架')}：${RKIND[x.k]}</b><span class="soft">${esc(x.t)}</span>${g ? `<a class="btn" href="#game-${esc(x.gid)}">查看</a>` : ''}${g && !g.pick ? `<button data-act="remove" data-v="${esc(x.gid)}">下架</button>` : ''}<button class="txt" data-act="repdone" data-v="${esc(x.u)}|${esc(x.gid)}">已處理</button></div>`; }).join('') || '<p class="soft">目前沒有。</p>'}<p id="rvmsg" role="status"></p>`;
  if (h !== reviewHTML) { reviewHTML = h; $('review').innerHTML = h; }
}
// 分享：手機直接開 LINE 選朋友，電腦開 LINE 的網頁分享
const shareOf = g => { const url = `https://sprocade.github.io/g/${cur.slice(5)}/`, text = `${g.title}：${g.tag}\n免下載，打開就能玩`; return { url, text, line: /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? 'https://line.me/R/share?text=' + encodeURIComponent(text + '\n' + url) : `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}` }; };
// 按「上一頁」回到清單時，回到剛才看的位置；自己點連結進去的才從最上面開始
const TITLE = document.title, spots = {}; let tapped = -1e9, here = location.hash;
history.scrollRestoration = 'manual';
addEventListener('click', e => { if (e.target.closest?.('a,button')) tapped = performance.now(); }, true);
addEventListener('scroll', () => { if (location.hash === here) spots[here] = scrollY; }, { passive: true });
// 裝成 App 後常常一直開在背景：離開超過 30 分鐘再回來就重新載入，才看得到新遊戲（正在上傳或改帳號時不動）
let left = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (STATIC && left && Date.now() - left > 18e5 && navigator.onLine && $('v-dev').hidden && $('v-me').hidden && !$('q').value) location.reload(); });
function route() {
  const h = location.hash.slice(1), v = h.startsWith('game-') ? 'game' : ['library', 'dev', 'me'].includes(h) ? h : 'menu';
  for (const x of ['menu', 'library', 'game', 'dev', 'me']) $('v-' + x).hidden = x !== v;
  document.querySelectorAll('nav .t').forEach(a => a.getAttribute('href') === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'game' && cur !== h.slice(5)) { cur = h.slice(5); loadReview(); }
  if (v !== 'game') cur = null;
  if (v === 'me') fillMe();
  const g = v === 'game' && find(cur); document.title = g ? `${g.title} - Sprocade` : TITLE;
  draw(); here = location.hash; scrollTo(0, performance.now() - tapped > 600 && spots[here] || 0); tapped = -1e9;
}
function draw() { drawTop(); if (!$('v-me').hidden) drawMe(); if (!$('v-menu').hidden) drawMenu(); if (!$('v-library').hidden) drawLib(); if (!$('v-game').hidden) drawGame(); if (!$('v-dev').hidden) { drawReview(); drawMine(); drawAd(); drawSubs(); } }
// ---- 帳號：綁定 Claude 登入身分，不另設密碼
const COLS = ['#00f0ff', '#ff2a78', '#fcee0a', '#35ffb0', '#b56bff', '#ff8a2a'];
const okDev = d => d && /^[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(d.c) && /^sprocade-[A-Z2-9]{8}$/.test(d.v) ? { c: d.c, v: d.v } : null;
let devc = okDev(local.get('dev'));
const okProf = p => p && typeof p.n === 'string' && [...p.n.trim()].length >= 2 ? { n: [...p.n.trim()].slice(0, 16).join(''), c: COLS[p.c] ? p.c : 0, r: ['p', 'd', 'b'].includes(p.r) ? p.r : 'p', at: Number(p.at) || Date.now() } : null;
let myCol = 0, mineLocal = okProf(local.get('me'));
function prof(id) { const p = players[id]?.me; return p && typeof p.n === 'string' && p.n.trim() ? { n: p.n.slice(0, 16), c: COLS[p.c] ? p.c : 0, r: ['p', 'd', 'b'].includes(p.r) ? p.r : 'p', at: Number(p.at) || 0 } : null; }
// 裝置上永遠留一份，重新整理就能立刻認得；有雲端資料時以雲端為準
let out = local.get('out') === true;
const me = () => out ? null : (uid && prof(uid)) || mineLocal;
// 這台裝置登出過的帳號，點一下就能登回來。u 是 Claude 帳號的識別碼，訪客帳號沒有
const okLib = l => { const o = x => x && typeof x === 'object' ? x : {}, id = k => /^(link-[a-z0-9]{1,30}|g[a-z0-9]{10})$/.test(k); return { fav: Object.fromEntries(Object.entries(o(l?.fav)).filter(([k, v]) => id(k) && v === true).slice(0, 500)), last: Object.fromEntries(Object.entries(o(l?.last)).filter(([k, v]) => id(k) && Number(v) > 0).slice(0, 500)) }; };
let accts = (Array.isArray(local.get('accts')) ? local.get('accts') : []).map(x => ({ me: okProf(x?.me), lib: okLib(x?.lib), dev: okDev(x?.dev), u: typeof x?.u === 'string' ? x.u : '' })).filter(x => x.me).slice(0, 5);
const forgetLocal = () => { mineLocal = null; lib = { fav: {}, last: {} }; devc = null; for (const k of ['me', 'lib', 'dev']) try { localStorage.removeItem('zl-' + k); } catch {} };
async function loadLib() { if (!canWrite || out) return; try { const s = await db.doc(`data/users/${uid}/lib`).get(); if (s.exists) { const d = s.data(); lib = { fav: { ...lib.fav, ...d.fav }, last: { ...lib.last, ...d.last } }; } } catch {} }
function keepMe() { if (out) return; const p = uid && prof(uid); if (p && JSON.stringify(p) !== JSON.stringify(mineLocal)) { mineLocal = p; local.set('me', p); } }
// 帳號碼：把暱稱、收藏、遊玩紀錄和投稿管理碼打包成一段文字，換裝置時貼回來
const packMe = () => 'SPR1.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ me: me(), fav: Object.keys(lib.fav || {}).filter(k => lib.fav[k]), last: lib.last || {}, dev: devc })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unpackMe(t) {
  t = t.replace(/\s+/g, ''); if (!t.startsWith('SPR1.')) return null;
  try { const j = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(5).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), id = k => typeof k === 'string' && /^(link-[a-z0-9]{1,30}|g[a-z0-9]{10})$/.test(k), p = okProf(j.me); if (!p) return null;
    return { me: p, fav: Object.fromEntries((Array.isArray(j.fav) ? j.fav : []).filter(id).slice(0, 500).map(k => [k, true])), last: Object.fromEntries(Object.entries(j.last || {}).filter(([k, v]) => id(k) && Number(v) > 0).slice(0, 500).map(([k, v]) => [k, Math.min(Number(v), Date.now())])), dev: okDev(j.dev) }; } catch { return null; }
}
const avatar = (n, c) => `<span class="av" style="background:${COLS[c] || COLS[0]}" aria-hidden="true">${esc([...n][0] || '?')}</span>`;
function drawBack() {
  const m = me(), id = Object.entries(lib.last || {}).sort((a, b) => b[1] - a[1]).map(e => e[0]).find(find), g = id && find(id);
  $('wb').hidden = !m && !g; $('wb').innerHTML = `${m ? `歡迎回來，${esc(m.n)}。` : ''}${g ? `上次玩：<a href="#game-${esc(g.gid)}">${esc(g.title)}</a>` : ''}`;
}
function drawTop() { drawBack();
  const nr = owner && !out ? waiting().length + adWaiting().length + repList().length : 0; $('navup').innerHTML = `上傳${nr ? `<b class="bdg" aria-label="${nr} 件待處理">${nr}</b>` : ''}`;
  const m = me(); $('acc').classList.toggle('new', !m); $('acc').innerHTML = m ? `${avatar(m.n, m.c)}<span>${esc(m.n)}</span>` : `<span>${accts.length || out ? '登入' : '建立帳號'}</span>`; $('acc').setAttribute('aria-label', m ? `我的帳號：${m.n}` : accts.length || out ? '登入' : '建立帳號');
  const on = !$('v-menu').hidden, s = $('sort').value, top = cat === 'all' && RANK[s] ? s : cat, keep = $('cbarw').scrollLeft, n = (k, b) => all().filter(g => g.cat === k && (!b || g.sub === b)).length;
  $('cbarw').innerHTML = [['all', '全部遊戲'], ...(STATIC ? [] : [['hot', '熱門'], ['played', '最多人玩']]), ...Object.entries(CATS).map(([k, v]) => [k, v[0]])].map(([k, t]) => `<button class="flat" data-act="top" data-v="${k}" aria-pressed="${on && k === top}">${t}</button>`).join(''); $('cbarw').scrollLeft = keep;
  $('megaw').innerHTML = Object.entries(CATS).map(([k, [t, S]]) => `<div><button class="flat m1" data-act="top" data-v="${k}">${t}<small>${n(k)}</small></button>${Object.entries(S).map(([b, u]) => `<button class="flat" data-act="top" data-v="${k}.${b}">${u}${n(k, b) ? `<small>${n(k, b)}</small>` : ''}</button>`).join('')}</div>`).join('');
}
function fillMe() { const m = me(); $('me-name').value = m?.n || ''; $('me-role').value = m?.r || 'p'; myCol = m?.c || 0; $('mmsg').textContent = ''; }
function drawMe() {
  drawWallet();
  const m = me(), n = $('me-name').value.trim();
  $('logout').hidden = !m; $('logs').hidden = !!m || !accts.length; $('mewrap').hidden = !m && out;
  $('alist').innerHTML = m ? '' : accts.map((x, i) => `<li>${avatar(x.me.n, x.me.c)}<div><strong>${esc(x.me.n)}</strong><span class="soft">${x.u ? 'Claude 帳號' : '這台裝置的帳號'}</span></div><button class="pri" data-act="login" data-v="${i}">登入</button>${x.u ? '' : `<button class="txt" data-act="acdel" data-v="${i}">刪除</button>`}</li>`).join('');
  $('mh').textContent = m ? '我的帳號' : accts.length ? '登入' : '建立帳號'; $('newh').hidden = !!m || !accts.length || out; $('msave').textContent = m ? '儲存變更' : '建立帳號';
  $('mcols').innerHTML = COLS.map((c, i) => `<button type="button" class="flat" data-act="col" data-v="${i}" style="background:${c}" aria-label="顏色 ${i + 1}" aria-pressed="${i === myCol}"></button>`).join('');
  $('mcard').innerHTML = `${avatar(n || '?', myCol)}<div><strong>${esc(n || '你的暱稱')}</strong><span class="soft">${{ p: '玩家', d: '遊戲開發者', b: '玩家與開發者' }[$('me-role').value]}${m?.at ? `，${new Date(m.at).toLocaleDateString('zh-TW')} 加入` : ''}</span></div>`;
  const P = players[uid] || {}, cnt = o => Object.values(o || {}).filter(Boolean).length;
  $('mstat').innerHTML = [['玩過', `${cnt(lib.last)} 款`], ['收藏', `${cnt(lib.fav)} 款`], ['評分', `${cnt(revs[uid]?.r)} 則`], ['上傳', `${raw.filter(g => uid && g.uid === uid).length} 款`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('mnote').textContent = canWrite ? '帳號跟著你的 Claude 登入，換裝置登入同一個帳號就會回來。暱稱只有你送出評論時才會公開，遊玩紀錄只有你和站長看得到。' : '這台裝置會記住你的帳號、收藏和投稿，不用密碼。清除瀏覽器資料會一起清掉，換裝置請用下面的帳號碼。';
  $('bk').hidden = !m;
}
// ---- 點數：帳本在 points/<id>，只有站長能寫，玩家只能看自己的。沒有接金流，不收錢
const ledger = id => Object.values(points[id]?.log || {}).filter(x => x && Number.isInteger(x.n)).sort((a, b) => b.at - a.at);
const balance = id => ledger(id).reduce((n, x) => n + x.n, 0);
function drawWallet() {
  $('wal').hidden = !canWrite || out; if (!canWrite || out) return; const L = ledger(uid);
  $('bal').textContent = balance(uid).toLocaleString();
  $('plog').innerHTML = L.slice(0, 30).map(x => `<li><span>${esc(String(x.why || '').slice(0, 40))}</span><span class="soft">${new Date(Number(x.at) || 0).toLocaleDateString('zh-TW')}</span><b>${x.n > 0 ? '+' : ''}${x.n.toLocaleString()}</b></li>`).join('');
  $('gp').hidden = !owner; if (!owner) return;
  const o = '<option value="">選擇玩家</option>' + Object.keys(players).filter(prof).map(id => `<option value="${esc(id)}">${esc(prof(id).n)}（${balance(id).toLocaleString()} 點）</option>`).join(''), s = $('gp-u'), k = s.value; if (s.dataset.o !== o) { s.dataset.o = o; s.innerHTML = o; s.value = k; }
}
function setVote(v) { vote = v; $('rate').innerHTML = [1, 2, 3, 4, 5].map(i => `<button type="button" class="flat" data-act="vote" data-v="${i}" aria-label="${i} 顆星" aria-pressed="${i === v}">${i <= v ? '★' : '☆'}</button>`).join(''); }
function loadReview() { $('rpf').reset(); $('rp-m').textContent = ''; $('rpd').open = false; const r = revs[uid]?.r?.[cur]; setVote(r?.s || 0); $('r-text').value = r?.t || ''; $('r-msg').textContent = '會以你的帳號暱稱公開顯示'; }
function ask(text) { return new Promise(res => { $('askt').textContent = text; const d = $('ask'); d.returnValue = ''; $('asky').onclick = () => d.close('y'); $('askn').onclick = () => d.close(''); d.onclose = () => res(d.returnValue === 'y'); d.showModal(); }); }

// ---- 壓縮與切塊
async function pipe(data, s) { return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(s)).arrayBuffer()); }
function b64(u) { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function loadHTML(g) {
  if (!db) throw Error('請先登入，才能載入社群遊戲。');
  const parts = await Promise.all(Array.from({ length: g.n }, (_, i) => db.doc(`files/${g.uid}/${g.gid}-${g.ver}/${i}`).get()));
  if (parts.some(p => !p.exists)) throw Error('遊戲檔案不完整，作者可能正在更新，請稍後再試。');
  return new TextDecoder().decode(await pipe(unb64(parts.map(p => p.data().d).join('')), new DecompressionStream('gzip')));
}

// ---- 放進遊戲框架的小工具：存檔、分數、錯誤回報
function sdk(init) {
  const send = (t, v) => parent.postMessage({ zhenglong: t, v }, '*');
  const make = (data, on) => {
    const m = new Map(Object.entries(data));
    const api = { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem(k, v) { m.set(String(k), String(v)); on(m); }, removeItem(k) { m.delete(String(k)); on(m); }, clear() { m.clear(); on(m); }, key: i => [...m.keys()][i] ?? null };
    return new Proxy(api, { get: (o, k) => k === 'length' ? m.size : k in o ? o[k] : m.get(k), set: (o, k, v) => (o.setItem(k, v), true), deleteProperty: (o, k) => (o.removeItem(k), true), ownKeys: () => [...m.keys()], has: (o, k) => k in o || m.has(k), getOwnPropertyDescriptor: (o, k) => m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined });
  };
  const def = (k, v) => { try { Object.defineProperty(window, k, { value: v, configurable: true }); } catch {} };
  def('localStorage', make(init.save, m => send('save', Object.fromEntries(m)))); def('sessionStorage', make({}, () => {}));
  window.Overclock = window.Zhanjian = window.Zhenglong = { score: n => send('score', Number(n)) };
  addEventListener('error', e => send('error', e.message ? `${e.message}（第 ${e.lineno} 行）` : `載入失敗：${e.target?.src || e.target?.href || '某個檔案'}`), true);
  addEventListener('unhandledrejection', e => send('error', String(e.reason?.message || e.reason)));
  addEventListener('keydown', e => e.key === 'Escape' && send('esc'));
}
function wrap(html, save) {
  const s = `<script>(${sdk})(${JSON.stringify({ save }).replace(/</g, '\\u003c')})<\/script>`;
  const m = /<head(\s[^>]*)?>/i.exec(html) || /<html(\s[^>]*)?>/i.exec(html) || /^\s*<!doctype[^>]*>/i.exec(html), i = m ? m.index + m[0].length : 0;
  return html.slice(0, i) + s + html.slice(i);
}

// ---- 播放
let P = null;
function mega(on) { $('mega').hidden = !on; $('mbtn').setAttribute('aria-expanded', on); }
let statsReady = () => {};
async function readMine() { if (!canWrite || owner) return; try { const s = await db.doc('players/' + uid).get(); if (s.exists) players = { [uid]: s.data() }; } catch {} }
function record(gid) {
  lib.last = { ...lib.last, [gid]: Date.now() }; if (out) return local.set('lib', lib); saveLib({ last: { [gid]: Date.now() } });
  if (canWrite) put('players/' + uid, { p: { [gid]: (Number(players[uid]?.p?.[gid]) || 0) + 1 }, t: { [gid]: Date.now() } }).then(readMine).catch(() => {});
}
const better = (g, a, b) => b == null || (g.rank === 'low' ? a < b : a > b);
async function play(g, testHTML) {
  $('play').hidden = false; document.body.style.overflow = 'hidden'; $('pt').textContent = g.title || '試玩檢查'; $('ps').textContent = ''; $('errs').hidden = true; $('errs').textContent = '';
  $('stage').innerHTML = '<p id="pmsg">載入中…</p>';
  const me = P = { g, test: !!testHTML, html: testHTML, save: {}, best: null };
  try {
    me.html ??= await loadHTML(g);
    if (!me.test) {
      me.save = local.get('save-' + g.gid) || {};
      if (canWrite) { const s = await db.doc(`data/users/${uid}/save-${g.gid}`).get(); if (s.exists) me.save = JSON.parse(s.data().d); }
      me.best = players[uid]?.s?.[g.gid] ?? local.get('best-' + g.gid);
      record(g.gid);
    }
    if (P === me) boot();
  } catch (e) { if (P === me) $('pmsg').textContent = why(e); }
}
function boot() {
  const f = document.createElement('iframe');
  f.setAttribute('sandbox', 'allow-scripts allow-pointer-lock'); f.allow = 'autoplay; fullscreen; gamepad'; f.title = P.g.title || '試玩檢查';
  f.onload = () => f.focus(); f.srcdoc = wrap(P.html, P.save); P.frame = f; $('stage').replaceChildren(f); showBest();
}
function showBest() { $('ps').textContent = P.g.rank !== 'none' && P.best != null ? `最高 ${Number(P.best).toLocaleString()}` : ''; if (P.g.rank === 'low' && P.best != null) $('ps').textContent = `最佳 ${Number(P.best).toLocaleString()}`; }
function flush(p) {
  clearTimeout(p.t); p.t = 0;
  if (p.test) return;
  const id = p.g.gid;
  if (p.ds) { p.ds = false; const d = JSON.stringify(p.save); if (d.length <= SAVE_MAX) { local.set('save-' + id, p.save); if (canWrite) queueSet(`data/users/${uid}/save-${id}`, { d }); } }
  if (p.db) { p.db = false; local.set('best-' + id, p.best); if (canWrite) put('players/' + uid, { s: { [id]: p.best } }).catch(() => {}); }
}
function queueSet(path, d) { queue[path] = (queue[path] || Promise.resolve()).catch(() => {}).then(() => db.doc(path).set(d)); queue[path].catch(() => {}); }
addEventListener('message', e => {
  if (!P?.frame || e.source !== P.frame.contentWindow || !e.data?.zhenglong) return;
  const { zhenglong: t, v } = e.data;
  if (t === 'score' && Number.isFinite(v)) { if (P.test) $('ps').textContent = `收到分數 ${v}`; else if (P.g.rank !== 'none' && better(P.g, v, P.best)) { P.best = v; P.db = true; showBest(); } }
  else if (t === 'save' && v && typeof v === 'object') { P.save = v; P.ds = true; }
  else if (t === 'error' && P.test) { const E = $('errs'); if (E.childElementCount < 30) { const d = document.createElement('div'); d.textContent = String(v).slice(0, 400); E.append(d); E.hidden = false; } }
  else if (t === 'esc') return;
  if ((P.ds || P.db) && !P.t) { const p = P; p.t = setTimeout(() => flush(p), 2000); }
});
addEventListener('pagehide', () => P && flush(P));
function exit() { if (P) flush(P); P = null; $('stage').replaceChildren(); $('play').hidden = true; document.body.style.overflow = ''; if (document.fullscreenElement) document.exitFullscreen(); draw(); }
if (!document.fullscreenEnabled) $('fs').hidden = true;
function saveLib(d) { local.set('lib', lib); if (canWrite && !out) put(`data/users/${uid}/lib`, d).catch(() => {}); }

// ---- 讀取上傳的檔案
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', mp4: 'video/mp4', webm: 'video/webm', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', json: 'application/json', txt: 'text/plain', csv: 'text/csv' };
async function unzip(buf) {
  const v = new DataView(buf), out = {}; let i = buf.byteLength - 22, total = 0;
  while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw Error('這個 ZIP 打不開，請重新壓縮一次。');
  let p = v.getUint32(i + 16, true);
  for (let n = v.getUint16(i + 10, true); n--;) {
    const m = v.getUint16(p + 10, true), c = v.getUint32(p + 20, true), raw = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), o = v.getUint32(p + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(buf, p + 46, nl)).replace(/\\/g, '/');
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    if (name.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(name)) continue;
    if ((total += raw) > 40 * 1024 * 1024) throw Error('ZIP 解開後超過 40 MB，太大了。');
    const st = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true), d = new Uint8Array(buf, st, c);
    if (m !== 0 && m !== 8) throw Error('不支援這種壓縮方式，請用一般 ZIP。');
    out[name] = m ? await pipe(d, new DecompressionStream('deflate-raw')) : d;
  }
  return out;
}
const resolve = (base, rel) => { try { return decodeURIComponent(new URL(rel, 'http://z/' + base).pathname.slice(1)); } catch { return ''; } };
const isLocal = u => u && !/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(u);
function assetShim(F) {
  const at = u => { u = String(u); if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(u)) return null; try { return F[decodeURIComponent(new URL(u, 'http://z/').pathname.slice(1))]; } catch { return null; } };
  const of = window.fetch;
  window.fetch = (u, o) => { const d = at(u?.url || u); if (!d) return of.call(window, u, o); const [h, b] = d.split(','); return Promise.resolve(new Response(Uint8Array.from(atob(b), c => c.charCodeAt(0)), { headers: { 'Content-Type': h.slice(5, -7) } })); };
  for (const C of [HTMLImageElement, HTMLMediaElement, HTMLSourceElement]) { const D = Object.getOwnPropertyDescriptor(C.prototype, 'src'); Object.defineProperty(C.prototype, 'src', { ...D, set(v) { D.set.call(this, at(v) || v); } }); }
  const oa = Element.prototype.setAttribute; Element.prototype.setAttribute = function (k, v) { return oa.call(this, k, /^src$/i.test(k) && at(v) || v); };
  const A = window.Audio; window.Audio = function (s) { const a = new A(); if (s) a.src = s; return a; };
}
function bundle(raw) {
  const idx = Object.keys(raw).filter(n => /(^|\/)index\.html?$/i.test(n)).sort((a, b) => a.split('/').length - b.split('/').length)[0];
  if (!idx) throw Error('ZIP 裡找不到 index.html。');
  const root = idx.slice(0, idx.lastIndexOf('/') + 1), F = {}, txt = u => new TextDecoder().decode(u), data = {};
  for (const n in raw) if (n.startsWith(root)) F[n.slice(root.length)] = raw[n];
  for (const n in F) { const x = n.split('.').pop().toLowerCase(); if (!/^(js|mjs|css|html?|map)$/.test(x)) data[n] = `data:${MIME[x] || 'application/octet-stream'};base64,` + b64(F[n]); }
  const css = (s, base) => s.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) => isLocal(u) && data[resolve(base, u)] ? `url("${data[resolve(base, u)]}")` : m);
  const doc = new DOMParser().parseFromString(txt(raw[idx]), 'text/html'), miss = [];
  for (const s of doc.querySelectorAll('script')) {
    const u = s.getAttribute('src'); let code = s.textContent;
    if (isLocal(u)) { const f = F[resolve('', u)]; if (!f) { miss.push(u); continue; } code = txt(f); s.removeAttribute('src'); if (s.defer || s.async) { s.removeAttribute('defer'); s.removeAttribute('async'); if (s.type !== 'module') doc.body.append(s); } s.textContent = code.replace(/<\/script/gi, '<\\/script'); }
    if (s.type === 'module' && /(^|[\s;}])(import|from)\s*\(?\s*['"]\.{0,2}\//.test(code)) throw Error('這個 ZIP 用 ES module 拆檔。請先用 Vite 或 esbuild 打包成單一檔案再上傳。');
  }
  for (const l of doc.querySelectorAll('link[rel~=stylesheet]')) { const u = l.getAttribute('href'); if (!isLocal(u)) continue; const p = resolve('', u); if (!F[p]) { miss.push(u); continue; } const s = doc.createElement('style'); s.textContent = css(txt(F[p]), p); l.replaceWith(s); }
  doc.querySelectorAll('style').forEach(s => s.textContent = css(s.textContent, ''));
  doc.querySelectorAll('img,audio,video,source').forEach(e => { const u = e.getAttribute('src'); if (isLocal(u) && data[resolve('', u)]) e.setAttribute('src', data[resolve('', u)]); });
  if (miss.length) throw Error('ZIP 裡少了這些檔案：' + miss.slice(0, 5).join('、'));
  const s = doc.createElement('script'); s.textContent = `(${assetShim})(${JSON.stringify(data).replace(/</g, '\\u003c')})`; doc.head.prepend(s);
  return '<!DOCTYPE html>' + doc.documentElement.outerHTML;
}
const msg = t => $('fmsg').textContent = t;
async function takeFile(f) {
  pack = null; if (!f) return; msg(''); $('finfo').textContent = '讀取中…';
  try {
    if (f.size > 40 * 1024 * 1024) throw Error('檔案太大了，請壓在 5 MB 以內。');
    let html;
    if (/\.zip$/i.test(f.name)) html = bundle(await unzip(await f.arrayBuffer())); else if (/\.html?$/i.test(f.name)) html = await f.text(); else throw Error('請選 .html 或 .zip 檔。');
    const gz = await pipe(html, new CompressionStream('gzip'));
    if (gz.length > MAX) throw Error(`壓縮後是 ${(gz.length / 1048576).toFixed(1)} MB，超過 5 MB 上限。試著縮小圖片或音效。`);
    pack = { html, data: b64(gz) }; $('finfo').textContent = `${f.name}，壓縮後 ${Math.max(1, Math.round(gz.length / 1024)).toLocaleString()} KB，可以試玩檢查`;
    if (!$('f-title').value) { const t = /<title[^>]*>([^<]*)/i.exec(html)?.[1].trim(); if (t) $('f-title').value = new DOMParser().parseFromString(t, 'text/html').body.textContent.slice(0, 40); }
  } catch (e) { $('finfo').textContent = why(e); }
}
async function shrink(f, W = 640, H = 400) {
  let im; try { im = await createImageBitmap(f); } catch { throw Error('封面圖片讀不出來，請換 JPG 或 PNG。'); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const k = Math.max(W / im.width, H / im.height), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); let q = .82, d; do d = c.toDataURL('image/jpeg', q); while (d.length > 230000 && (q -= .12) > .2); return d;
}
const delChunks = async g => { for (let i = 0; i < g.n; i++) await db.doc(`files/${g.uid}/${g.gid}-${g.ver}/${i}`).delete(); };
let mode = 'link';
function setMode(m) { for (const k of ['ai', 'link', 'file']) $('m-' + k).setAttribute('aria-pressed', k === m); $('aibox').hidden = m !== 'ai'; $('gform').hidden = m === 'ai'; $('fmsg').textContent = ''; if (m === 'ai') { $('gbox').append($('fmsg')); m = 'link'; } mode = m; $('linkbox').hidden = m !== 'link'; if (!$('gform').hidden) $('gform').append($('fmsg')); $('drop').hidden = $('testb').hidden = $('rankl').hidden = m !== 'file'; $('f-url').required = m === 'link'; }
function goodURL(v) { try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : 'https://' + v); return u.protocol === 'https:' && u.hostname.includes('.') && !u.username ? u.href : ''; } catch { return ''; } }
function guessTitle() {
  const u = goodURL($('f-url').value.trim()); if (!u || $('f-title').value) return;
  const { hostname: h, pathname: p } = new URL(u), last = p.split('/').filter(x => x && !/^index|\.html?$/i.test(x)).pop();
  $('f-title').value = decodeURIComponent(last || h.replace(/^www\./, '').split('.')[0]).replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase()).slice(0, 40);
  if (/\.itch\.io$/.test(h) && !$('f-studio').value) $('f-studio').value = h.split('.')[0];
}
function resetForm() { $('f-code').value = ''; $('c-cover').value = ''; $('c-ok').checked = false; $('codemsg').textContent = ''; $('codeok').hidden = true; code = null; $('modes').hidden = false; setMode('ai'); editing = null; pack = null; $('gform').reset(); fillSub(); for (const k of ['c', 'f']) $(k + '-prev').hidden = true; $('fh').textContent = '上傳遊戲'; $('pub').textContent = '送出審核'; $('cancel').hidden = $('notel').hidden = true; $('finfo').textContent = 'HTML 或 ZIP，壓縮後 5 MB 以內。可以直接拖進來。'; }
const shotFile = () => ($('aibox').hidden ? $('f-cover') : $('c-cover')).files[0];
async function publish() {
  if (busy) return;
  if (!canWrite) return msg('你目前的帳號沒有上傳權限。把上架碼或遊戲連結傳給站長，由站長貼上就能上架。');
  if (!shotFile() && !editing?.cv) return msg('請附上一張真實的遊戲畫面截圖。');
  if (!($('aibox').hidden ? $('f-ok') : $('c-ok')).checked) return msg('請先閱讀並勾選同意入口公約。');
  const url = mode === 'link' ? goodURL($('f-url').value.trim()) : '';
  if (mode === 'link' && !url) return msg('請填寫 https:// 開頭的網址。');
  if (mode === 'link' && [...all(), ...raw].some(g => g.url && g.gid !== editing?.gid && g.url.replace(/\/$/, '') === url.replace(/\/$/, ''))) return msg('這個連結已經收錄，可以直接到遊戲頁評分。');
  if (mode === 'file' && !pack && !editing) return msg('請先選擇檔案。');
  busy = true; $('pub').disabled = true; msg('上傳中，請不要關閉頁面…'); const bar = $('prog'); bar.hidden = false; bar.value = 0;
  try {
    const old = editing && { ...editing }, gid = old?.gid || 'g' + Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join('');
    let ver = old?.ver || 1, n = old?.n || 0, cv = old?.cv || 0, cp = old?.cp || gid;
    if (pack && mode === 'file') {
      if (old) ver++; n = Math.ceil(pack.data.length / CHUNK);
      for (let i = 0; i < n; i++) { await db.doc(`files/${uid}/${gid}-${ver}/${i}`).set({ d: pack.data.slice(i * CHUNK, (i + 1) * CHUNK) }); bar.value = (i + 1) / (n + 1); }
    }
    const cf = shotFile(); if (cf) { cv++; cp = `${gid}-${cv}`; await db.doc(`files/${uid}/covers/${cp}`).set({ d: await shrink(cf) }); }
    const V = k => $('f-' + k).value.trim();
    const item = { title: V('title'), studio: V('studio'), tag: V('tag'), desc: V('desc'), ctrl: V('ctrl'), cat: V('cat'), sub: V('sub'), size: V('size'), rank: url ? 'none' : V('rank'), url, phone: V('phone'), multi: $('f-multi').value === 'y', login: V('login'), pay: V('pay'), acct: V('acct'), video: vidURL(V('video')), note: old ? V('note') : '', ver, n, cv, cp, consent: Date.now(), at: Date.now() };
    await put('games/' + uid, { items: { [gid]: item } });
    if (owner) await approve(clean(uid, { [gid]: item })[0]);
    if (old && pack) delChunks(old).catch(() => {});
    resetForm(); if (owner) { msg('已公開。'); location.hash = 'game-' + gid; } else { msg(old ? '更新已送出，站長通過後就會換成新內容。' + (pubOf(old) ? '這段期間，現在公開的版本照常顯示。' : '') : '已送出，正在等站長審核。通過後才會公開，狀態會顯示在「我上傳的遊戲」。'); draw(); $('fmsg').scrollIntoView({ block: 'center' }); }
  } catch (e) { msg(why(e)); }
  busy = false; $('pub').disabled = false; bar.hidden = true;
}

// ---- 操作
// ---- 上架碼：玩家的 AI 依照說明產生一段 JSON，貼上後檢查並上架
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSd6hwBYk75_DCuLWvBzhlSXUupqpPaw4v2XDb9ZRMEhm9a1pA/viewform?usp=pp_url&entry.522521666=';
// 點開就直接送出，不經過表單畫面
const SENDURL = FORM.replace('/viewform?usp=pp_url&', '/formResponse?submit=Submit&');
const LINK = (t, c) => `4. 做出投稿連結：${c ? `在 JSON 最後加上 "code":"${c.c}" 和 "verify":"${c.v}"（照抄），再` : ''}把 JSON 壓成一行（desc 200 字以內），整段做 URL 編碼（等同 encodeURIComponent，中文、引號、& 都要編碼；你能執行程式就用程式編碼），接在下面網址的後面：
${SENDURL}
我一點開這個連結，資料就會直接送給站長，所以由我自己點，你不要打開它。
5. 最後回覆只要這些，不要多寫：
   先列出遊戲名稱、一句話介紹和網址，讓我看一眼對不對。
   一個可以點的連結，文字是「${t}」。
   一句話：點一下就送出，看到「已記錄」就完成，審核約 1 到 2 小時。要改內容，先跟你說，不要點。`;
function access() {
  $('gdet').hidden = $('modes').hidden = $('adbox').hidden = !canWrite; document.querySelector('#v-dev .dev aside h2').hidden = $('mine').hidden = !canWrite;
  $('prompt').textContent = PROMPT();
}
const SHARE = `   【重點】遊戲放在 claude.ai 時，回覆的最上面、投稿連結之前，一定要先放這一段，標題用粗體，不能省略或只帶過：
   **先做這一步，不然別人打不開**
   你的遊戲頁和截圖頁，預設只有你自己打得開。兩頁都要各做一次：
   1. 打開 Chrome 或 Edge，把網址貼到網址列（遊戲頁和截圖頁的完整網址分別放進程式碼區塊，方便我複製）。一定要用瀏覽器開，在 App 裡可能找不到「分享」。
   2. 如果要登入，用做這個遊戲的 Claude 帳號登入。
   3. 按畫面右上角的「分享」（Share，向上箭頭），在「對話」的右邊。
   4. 改成「知道連結的任何人」（Anyone with the link）。
   5. 右上角變成「已共用」，再用無痕視窗打開同一個網址，不用登入也看得到畫面，就成功了。
   兩頁都看得到，再點下面的投稿連結。我說找不到按鈕，就請我截圖給你看，一步一步教我，直到兩頁都打得開。沒有截圖頁就只教遊戲頁。你能確定已經公開的那一頁可以不用提。`;
const PROMPT = c => `你是我的遊戲上架代理人。請幫我準備好全部上架資料，讓我只要點一次連結就能把網頁遊戲上架到「Sprocade」。它只是遊戲入口：玩家看完介紹後會直接連到我的網站，平台不會複製、改作或代管我的遊戲。

請依序完成：
1. 我只需要給你遊戲網址，還沒給就問我這一題，其他都不要問，直接做完。打開網址，看遊戲頁面了解名稱、作者、玩法、操作與是否需要註冊或付費。看不出作者就寫「未署名」，不確定的欄位留空，不要編造。只有網址完全打不開時才停下來告訴我。
2. 確認它符合收錄標準：任何人打開網址就能玩，不是私人連結、短網址或只能下載的檔案；內容足以玩半小時以上；網址是 https 開頭。禁止色情內容，也不收詐騙、惡意程式和違法內容，其他類型都可以。明顯不符合才停下來告訴我原因。
${c ? `平台只收作者本人的遊戲。如果你能修改這款遊戲的檔案，請直接在首頁的 head 加上 <meta name="sprocade-verify" content="${c.v}">，並提醒我重新發布；如果我明顯不是作者，就停下來告訴我不能投稿。
` : ''}   準備 5 張以上的遊戲截圖，這是必要的。由你實際打開遊戲截取，每張內容不同：標題畫面、實際遊玩、戰鬥或主要玩法、介面或角色、後期或特色內容。橫式 1280×800 左右，JPG，每張 500 KB 以內，只能用真實畫面，不要用 AI 生成的圖，也不要拍到個人資料。你能修改遊戲檔案，就存成遊戲網站裡的 sprocade/1.jpg 到 sprocade/5.jpg 並重新發布，確認每個網址都打得開。你不能截圖或上傳時，才請我提供缺的張數。
   遊戲放在 claude.ai 時，圖片不會有單獨的網址，不要因此停下來：把截圖放進一個新的 Claude 頁面（artifact），shots 填空陣列，shotpage 填那個頁面的網址，並在最後教我把那個頁面和遊戲都設成公開（教法見最後的【重點】）。做不出截圖頁就把 shotpage 留空，遊戲有公開就能投稿，站長會自己從遊戲裡截圖。
3. 產生「上架碼」，格式是下面這個 JSON，全部用繁體中文填寫，不要改欄位名稱：
{
  "title": "遊戲名稱，40 字以內",
  "studio": "作者或工作室，30 字以內",
  "url": "https 開頭的遊戲網址",
  "tag": "一句話介紹，60 字以內",
  "desc": "詳細介紹，40 到 2000 字，寫明玩法、篇幅、是否需要註冊或付費",
  "cat": "${Object.entries(CATS).map(([k, v]) => `${k}=${v[0]}`).join('、')}，填英文代號",
  "sub": "細項，依 cat 選一個英文代號。${Object.entries(CATS).map(([k, v]) => `${k}：${Object.entries(v[1]).map(([b, n]) => `${b}=${n}`).join('、')}`).join('；')}。都不合適就填空字串",
  "size": "m=快節奏可反覆對戰、l=長局或長期養成",
  "phone": "y=手機可玩、n=需要電腦、空字串=不確定",
  "multi": "y=可多人、空字串=單人",
  "login": "y=需要註冊才能玩、n=不用註冊、空字串=不確定",
  "pay": "n=完全免費、p=免費但有付費內容、y=需要付費、空字串=不確定",
  "acct": "y=遊戲程式已支援從網址 #player- 讀取平台暱稱、空字串=不支援或不確定",
  "shots": ["5 到 8 張真實遊戲畫面的公開圖片網址，https 開頭，第一張當入口圖。遊戲放在 claude.ai 就填 []"],
  "shotpage": "只有遊戲放在 claude.ai 才用：放截圖的 Claude 公開頁面網址，沒有就空字串",
  "video": "宣傳影片網址，沒有就空字串。最簡單是把 mp4 放在遊戲網站的 sprocade/video.mp4，填那個網址；遊戲放在 claude.ai 就先留空；已經有 YouTube、Vimeo 或 Bilibili 影片也可以",
  "contact": "審核結果要通知我的地方，例如 Threads 帳號或 Email，只給站長看、不會公開。遊戲頁上有我公開的帳號就填，沒有就空字串，不用為了這題問我"
}
${LINK('同意並上架《遊戲名稱》', c)}
   再一句：點下去就表示我同意入口公約，產權與相關法律責任由我自行承擔。${c ? `
   再一句：管理碼 ${c.c} 請自己存好，不要公開，之後更新或下架會用到。
   再一句：證明你是作者：把驗證碼 ${c.v} 放到遊戲頁上，說明文字或原始碼都可以。站長看到才會公開，公開後可以拿掉。
   最後問一句：要不要我順便做一支 15 到 30 秒的宣傳影片？（我說要，再做；只能用真實的遊戲畫面。做好存成遊戲網站裡的 sprocade/video.mp4，不用上傳 YouTube，再給我一個新的投稿連結。）` : ''}
${SHARE}
遊戲不在 claude.ai、截圖又不到 5 張時，不要產生連結，先告訴我還缺幾張；遊戲在 claude.ai 就照樣產生連結。我點連結之前，不要說已經送出。連結真的做不出來時，才把 JSON 放進程式碼區塊給我，請我貼到這份表單的「上架資料」：${FORM.split('?')[0]}

入口公約：平台只放連結和介紹，不複製、改作或搬走遊戲；我是作者或已取得授權；產權與相關法律責任由我自行承擔，平台收到權利人通知會移除連結；平台可以在遊戲頁展示我提供的遊戲截圖和宣傳影片；我隨時可以要求下架。`;
const asCode = g => ({ id: g.gid, title: g.title, studio: g.studio, url: g.url, tag: g.tag, desc: g.desc, cat: g.cat, sub: g.sub, size: g.size, phone: g.phone, multi: g.multi ? 'y' : '', login: g.login, pay: g.pay, acct: g.acct, video: g.video, note: '' });
const UPDATE = g => { const p = PROMPT(), f = p.slice(p.indexOf('{\n  "title"'), p.indexOf('}\n4. ') + 1); return `你是我的遊戲上架代理人。我的遊戲「${g.title}」已經在「Sprocade」上架，現在要更新介紹。

遊戲連結：${g.url}

請依序完成：
1. 打開連結看看現在的版本，再問我這次改了什麼。打不開就問我，不要編造。
2. 根據下面的現有資料，改掉需要更新的欄位，沒變的照抄。id 不能改。畫面有變才重新截圖，附 5 張以上；沒變就不要放 shots。在 note 用一句話寫這次更新了什麼，200 字以內。
${JSON.stringify(asCode(g), null, 2)}
3. 各欄位的填法：
${f}
${LINK(`投稿更新《${g.title}》`)}
我點連結之前，不要說已經送出。`; };
// 上傳者改內文：不用登入，複製後由他的 AI 改好，給一個連結自己點
const EDIT = g => { const f = PROMPT(), t = f.slice(f.indexOf('{\n  "title"'), f.indexOf('}\n4. ') + 1), { id, ...now } = asCode(g), c = devc ? { c: devc.c, v: devc.v } : { c: '管理碼', v: '' }; return `你是我的遊戲上架代理人。我的遊戲「${g.title}」已經在「Sprocade」上架，我要更改遊戲頁的內容。

遊戲連結：${g.url}

請依序完成：
1. 只問我一題：「你想改什麼？」我可以說得很隨便，例如「介紹寫短一點」「加上新角色」「換截圖」。我說「你幫我改」，就打開遊戲連結看現在的版本，自己把介紹改得更清楚、更吸引人。只能寫遊戲裡真的有的內容，不要編造。
2. 根據下面的現有資料改好需要改的欄位，沒提到的照抄。url 不能改。在 note 用一句話寫這次改了什麼。
${JSON.stringify(now, null, 2)}
3. 各欄位的填法如下。畫面有變才重新截圖，附 5 張以上（遊戲放在 claude.ai 就改填 shotpage）；沒變就不要放 shots。
${t}
${devc ? '' : `   做連結前，再問我管理碼（上架時拿到的，格式像 ABCD-EFGH）。我忘記了就填「忘記」，並提醒我：站長會用其他方式確認我是作者。
`}${LINK(`送出《${g.title}》的修改`, c).replace(/ 和 "verify":""/, '').replace('（照抄）', devc ? '（照抄）' : '（換成我給你的管理碼）')}
${isArt(g.url) ? SHARE + '\n' : ''}   再一句：站長確認後就會換成新內容，約 1 到 2 小時，這段期間舊的照常顯示。
回覆連結前，先用「原本／改成」列出有改的欄位給我看。我點連結之前，不要說已經送出。`; };
const isArt = u => { try { const x = new URL(u); return /(^|\.)claude\.(ai|site)$/.test(x.hostname) && /artifact/.test(x.pathname) || /(^|\.)claude\.site$/.test(x.hostname); } catch { return false; } };
const tip = u => `上架前，請用無痕視窗打開<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">你的連結</a>，確認別人也打得開。${isArt(u) ? '<strong>這是 Claude 的 artifact，預設只有你自己看得到。請先在那一頁按「分享」，開放給所有人。</strong>' : ''}`;
let code = null, upd = null;
function readCode() {
  code = upd = null; $('codeok').hidden = true; const t = $('f-code').value, out = m => $('codemsg').textContent = m;
  if (!t.trim()) return out('先貼上 AI 給你的上架碼。');
  const body = t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1); let j; try { j = JSON.parse(body); } catch { try { j = JSON.parse(body.replace(/[“”]/g, '"')); } catch {} } if (!j || typeof j !== 'object') { return out('讀不懂這段上架碼。請 AI 重新輸出完整的 JSON，從 { 到 } 都要複製。'); }
  const S = k => typeof j[k] === 'string' ? j[k].trim() : '', bad = [], url = goodURL(S('url')), eq = g => g.url && g.url.replace(/\/$/, '') === url.replace(/\/$/, ''), mineG = raw.filter(g => uid && g.uid === uid);
  upd = mineG.find(g => g.gid === S('id')) || mineG.find(g => url && eq(g)) || null;
  if (S('id') && !upd) bad.push('找不到這個 id 的遊戲，請到「我上傳的遊戲」重新複製更新指令'); if (S('note').length > 200) bad.push('更新說明超過 200 字（note）');
  for (const [k, n, max] of [['title', '遊戲名稱', 40], ['studio', '作者', 30], ['tag', '一句話介紹', 60]]) if (!S(k)) bad.push(`缺少${n}（${k}）`); else if (S(k).length > max) bad.push(`${n}超過 ${max} 字`);
  if (S('desc').length < 40) bad.push('詳細介紹不到 40 字（desc）'); if (S('desc').length > 2000) bad.push('詳細介紹超過 2000 字');
  if (!url) bad.push('網址必須是 https 開頭（url）'); if (!Object.hasOwn(CATS, S('cat'))) bad.push(`類型要填 ${Object.keys(CATS).join('、')} 其中一個（cat）`); else if (S('sub') && !Object.hasOwn(CATS[S('cat')][1], S('sub'))) bad.push(`${CATS[S('cat')][0]}的細項要填 ${Object.keys(CATS[S('cat')][1]).join('、')} 其中一個，或留空（sub）`); if (!Object.hasOwn(SIZES, S('size'))) bad.push('篇幅要填 m 或 l（size）');
  if (url && [...all(), ...raw].some(g => g.gid !== upd?.gid && eq(g))) bad.push('這個連結已經收錄了');
  const pics = [...new Set((Array.isArray(j.shots) ? j.shots : []).filter(x => typeof x === 'string').map(x => goodURL(x.trim())).filter(Boolean))].slice(0, 8); const page = isArt(S('shotpage')) ? goodURL(S('shotpage')) : ''; if (pics.length < 5 && !isArt(url) && (!upd || j.shots?.length)) bad.push(`遊戲截圖至少要 5 張不同的 https 網址，現在有 ${pics.length} 張（shots）`);
  if (bad.length) return out('需要修正：' + bad.join('；') + '。把這段話貼回給你的 AI，它就會改好。');
  code = { title: S('title'), studio: S('studio'), tag: S('tag'), desc: S('desc'), url, cat: S('cat'), sub: S('sub'), size: S('size'), phone: ['y', 'n'].includes(S('phone')) ? S('phone') : '', multi: S('multi') === 'y' || j.multi === true ? 'y' : '', login: ['y', 'n'].includes(S('login')) ? S('login') : '', pay: ['n', 'p', 'y'].includes(S('pay')) ? S('pay') : '', acct: S('acct') === 'y' ? 'y' : '', video: vidURL(S('video')) };
  code.note = upd ? S('note') : ''; const vf = /^sprocade-[A-Z2-9]{8}$/.test(S('verify')) ? S('verify') : ''; $('vfy').textContent = owner && !upd ? vf ? `公開前先確認：遊戲頁或原始碼上找得到驗證碼 ${vf}。` : '這份資料沒有驗證碼，請先確認對方是作者。' : '';
  out(upd ? `檢查通過，這會更新你原本的「${upd.title}」。畫面沒變就不用換截圖。` : '檢查通過。附上遊戲截圖、同意入口公約後就能送出審核。'); $('shotnote').textContent = upd ? '（沒變可以不換）' : ''; $('usecode').textContent = upd ? '送出更新' : '送出審核'; $('c-tip').innerHTML = tip(code.url); const g = { ...code, gid: 'preview', multi: code.multi === 'y' };
  $('codepre').innerHTML = `<div><h3>${esc(g.title)}</h3><p>${esc(g.tag)}</p></div><div><p class="soft">${esc(g.studio)}，${CATS[g.cat][0]}${g.sub ? `（${CATS[g.cat][1][g.sub]}）` : ''}，${esc(new URL(g.url).hostname)}</p><p class="pre">${esc(g.desc)}</p>${pics.length ? `<p>遊戲截圖：${pics.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">第 ${i + 1} 張</a>`).join('、')}</p>` : ''}${page ? `<p><a href="${esc(page)}" target="_blank" rel="noopener noreferrer">看截圖頁面</a></p>` : isArt(url) && !pics.length ? '<p class="flag">沒有附截圖，公開前請從遊戲裡截 5 張。</p>' : ''}${code.video ? `<p><a href="${esc(code.video)}" target="_blank" rel="noopener noreferrer">看宣傳影片</a></p>` : ''}</div>`; $('codeok').hidden = false; $('codeok').scrollIntoView({ block: 'nearest' });
}

async function rv(f) { const s = m => { const e = $('rvmsg'); if (e) e.textContent = m; }; s('處理中…'); try { const m = await f(); draw(); s(m); } catch (e) { s(why(e)); } }
const SNIP = `// 讀取從平台帶進來的暱稱；沒有就用你原本的方式
const m = /^#player-((?:[0-9a-f]{2})+)$/.exec(location.hash);
const playerName = m ? new TextDecoder().decode(Uint8Array.from(m[1].match(/../g), h => parseInt(h, 16))).slice(0, 16) : '';
// 顯示時請用 textContent，不要用 innerHTML。暱稱可以被竄改，不能當成登入憑證`;
const ACT = {
  bkcopy: async (v, b) => { const t = packMe(); try { await navigator.clipboard.writeText(t); b.textContent = '已複製，請存在安全的地方'; } catch { $('bk-in').value = t; $('bkd').open = true; $('bk-in').select(); $('bkm').textContent = '請手動複製上面這段文字。'; } },
  bkload: async () => {
    const d = unpackMe($('bk-in').value), s = m => $('bkm').textContent = m; if (!d) return s('這段帳號碼讀不懂，請確認有完整複製。');
    if (me() && me().n !== d.me.n && !await ask(`要把這台裝置的帳號「${me().n}」換成「${d.me.n}」嗎？收藏會合併。`)) return;
    try { if (canWrite) { await put('players/' + uid, { me: d.me }); await readMine(); } } catch (e) { return s(why(e)); }
    mineLocal = d.me; local.set('me', d.me); lib = { fav: { ...lib.fav, ...d.fav }, last: { ...d.last, ...lib.last } }; saveLib({ fav: d.fav, last: d.last }); if (d.dev) { devc = d.dev; local.set('dev', devc); }
    $('bk-in').value = ''; fillMe(); draw(); s(`已找回「${d.me.n}」。`);
  },
  logout: async () => {
    const m = me(); if (!m || !await ask(`要登出「${m.n}」嗎？之後在這台裝置點一下就能登回來。`)) return;
    const cloud = canWrite && prof(uid), x = { me: m, lib: okLib(lib), dev: devc, u: cloud ? uid : '' }; accts = [x, ...accts.filter(y => cloud ? y.u !== uid : y.me.at !== m.at || y.me.n !== m.n)].slice(0, 5);
    if (!local.set('accts', accts)) return $('mmsg').textContent = '這個瀏覽器不能保存資料，登出會遺失帳號。請先複製帳號碼。';
    if (cloud) { out = true; local.set('out', true); } forgetLocal(); fillMe(); draw(); $('v-me').scrollIntoView(); $('lmsg').textContent = '已登出。';
  },
  login: async v => {
    const x = accts[+v]; if (!x) return; accts.splice(+v, 1); local.set('accts', accts); out = false; local.set('out', false);
    mineLocal = x.me; local.set('me', x.me); lib = { fav: { ...x.lib.fav }, last: { ...x.lib.last, ...lib.last } }; devc = x.dev; if (devc) local.set('dev', devc); if (x.u) await loadLib(); local.set('lib', lib); fillMe(); draw(); $('lmsg').textContent = ''; $('mmsg').textContent = `歡迎回來，${me().n}。`;
  },
  acdel: async v => { const x = accts[+v]; if (!x || !await ask(`要從這台裝置刪除「${x.me.n}」嗎？沒有存帳號碼的話就找不回來了。`)) return; accts.splice(+v, 1); local.set('accts', accts); draw(); $('lmsg').textContent = '已刪除。'; },
  vask: () => { $('vq').hidden = false; $('vcp').textContent = '複製影片指令給我的 AI'; $('vq').scrollIntoView({ block: 'center' }); },
  vcopy: async (v, b) => { try { await navigator.clipboard.writeText(VPROMPT()); b.textContent = '已複製，去貼給你的 AI'; } catch { $('prompt').textContent = VPROMPT(); $('pbox').open = true; $('pbox').scrollIntoView(); } },
  vno: () => { $('vq').hidden = true; },
  snip: async (v, b) => { try { await navigator.clipboard.writeText('請幫我的網頁遊戲加上這段功能：玩家從遊戲平台進來時，自動使用平台帶來的暱稱，不用再輸入一次。\n\n' + SNIP); b.textContent = '已複製，貼給你的 AI'; } catch { b.textContent = '請手動選取複製'; } },
  top: v => { mega(false); const rk = !!RANK[v]; [cat, sub = ''] = rk ? ['all'] : v.split('.'); $('sort').value = rk ? v : 'new'; only = {}; $('q').value = ''; if (location.hash !== '#menu' && location.hash) location.hash = 'menu'; else draw(); setTimeout(() => $(v === 'all' ? 'v-menu' : 'list').scrollIntoView(), 30); },
  sub: v => { sub = v; drawMenu(); },
  mega: () => mega($('mega').hidden),
  pause: () => setRun(!run),
  adslot: (v, b, e) => { e.preventDefault(); if (location.hash === '#dev') route(); location.hash = 'dev'; setTimeout(() => { if (!$('adbox').hidden) $('adbox').scrollIntoView(); }, 60); },
  adrm: async v => { if (!await ask('要把這則廣告從看板撤下嗎？')) return; try { const cs = new Set([rawAds.find(x => x.uid === v)?.cv, pubs[v]?.ad?.cv]); await put('games/' + v, { ad: null }); if (owner) await put('pub/' + v, { ad: null }); for (const c of cs) if (c) db.doc(`files/${v}/covers/ad-${c}`).delete().catch(() => {}); if (v === uid) { adPic = ''; $('ad-img').value = ''; $('ad-line').value = ''; $('ad-ok').checked = false; } $('admsg').textContent = '已撤下。'; draw(); } catch (x) { $('admsg').textContent = why(x); } },
  adoff: () => ACT.adrm(uid),
  col: v => { myCol = +v; drawMe(); },
  shot: (v, b) => { const f = document.querySelector('#ghead .f3'); if (f.querySelector('.vd')) { f.innerHTML = pic(find(cur)); f.closest('.k3').classList.remove('still'); } const i = f.querySelector('.cv'); i.src = v; i.hidden = false; press(b); },
  vid: (v, b) => { const s = vidHere(find(cur).video), f = document.querySelector('#ghead .f3'); f.closest('.k3').classList.add('still'); f.innerHTML = s.f ? `<iframe class="vd" src="${esc(s.f)}" title="宣傳影片" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : `<video class="vd" src="${esc(s.v)}" controls autoplay playsinline></video>`; press(b); },
  prompt: async () => { const s = $('cpt'); try { await navigator.clipboard.writeText(PROMPT(devCode())); drawSubs(); s.textContent = '已複製，貼給你的 AI'; setTimeout(() => s.textContent = '點我複製對話', 6000); } catch { $('prompt').textContent = PROMPT(devCode()); $('pbox').open = true; s.textContent = '請長按下方文字複製'; $('pbox').scrollIntoView(); } },
  usecode: () => { if (!code || busy) return; editing = upd; for (const k in code) { $('f-' + k).value = code[k]; if (k === 'cat') fillSub(); } publish(); },
  go: v => { if (location.hash === '#' + v) route(); location.hash = v; },
  play1: () => $('list').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }),
  browse: (v, b, e) => { e.preventDefault(); $('all').scrollIntoView({ behavior: 'smooth' }); },
  play: v => { const g = find(v); if (g) play(g); },
  exit, again: () => { if (P?.html) { flush(P); boot(); } },
  full: () => $('play').requestFullscreen?.().catch(() => {}),
  fav: () => { const on = !lib.fav?.[cur]; lib.fav = { ...lib.fav, [cur]: on }; saveLib({ fav: { [cur]: on } }); drawGame(); },
  vote: v => { setVote(+v); $('r-msg').textContent = '按送出就會記錄'; },
  only: v => { only = { ...only, [v]: !only[v] }; drawMenu(); },
  clear: () => { cat = 'all'; sub = ''; $('sort').value = 'new'; only = {}; $('q').value = ''; draw(); },
  visit: v => record(v),
  mode: v => { setMode(v); if (v === 'link') $('gform').scrollIntoView(); else $('aibox').scrollIntoView(); },
  delrev: async v => { if (await ask('要刪除這則評論嗎？')) put('revs/' + v, { r: { [cur]: null } }).catch(e => $('r-msg').textContent = why(e)); },
  test: () => pack ? play({ gid: 'test', title: $('f-title').value || '試玩檢查', rank: 'high' }, pack.html) : msg('請先選擇檔案。'),
  share: async () => { const g = find(cur); if (!g) return; const s = shareOf(g), m = $('gsm'); if (navigator.share) try { await navigator.share({ title: g.title, text: s.text, url: s.url }); return; } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(s.text + '\n' + s.url); m.textContent = '已複製，貼給朋友就好。'; } catch { m.textContent = s.url; } },
  tell: async () => { const text = '你用 AI 做的遊戲，可以免費上架到 Sprocade。複製一段話給你的 AI，它會幫你準備好，點一下就送出：', url = 'https://sprocade.github.io/upload/', m = $('tellm'); if (navigator.share) try { await navigator.share({ title: 'Sprocade', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text + url); m.textContent = '已複製，貼給朋友就好。'; } catch { m.textContent = url; } },
  tk: () => { $('tkb').hidden = !$('tkb').hidden; $('tkm').textContent = ''; },
  edcopy: async (v, b) => { const t = EDIT(find(cur)); try { await navigator.clipboard.writeText(t); $('edt').hidden = true; $('edm').textContent = '已複製。貼給你的 AI，告訴它想改什麼，再點它給的連結就送出。'; } catch { $('edt').hidden = false; $('edt').value = t; $('edt').select(); $('edm').textContent = '請手動複製上面這段文字，貼給你的 AI。'; } },
  aiup: async (v, b) => { const g = own(v); if (!g) return; const t = UPDATE(g); try { await navigator.clipboard.writeText(t); b.textContent = '已複製，貼給你的 AI'; $('mmsg2').textContent = '貼給你的 AI，它會問你改了什麼，再給你一個連結，點一下就送出更新。'; } catch { $('prompt').textContent = t; $('pbox').open = true; $('pbox').scrollIntoView(); } },
  shotup: v => { shotFor = v; $('ms').value = ''; $('ms').click(); },
  cancel: () => { resetForm(); msg(''); },
  edit: v => { const g = own(v); if (!g) return; resetForm(); editing = g; setMode(g.url ? 'link' : 'file'); $('gform').append($('fmsg')); $('modes').hidden = true; for (const k of ['title', 'studio', 'tag', 'desc', 'ctrl', 'cat', 'size', 'rank', 'url', 'phone', 'login', 'pay', 'acct', 'video']) $('f-' + k).value = g[k]; fillSub(); $('f-sub').value = g.sub; $('f-multi').value = g.multi ? 'y' : '';  $('fh').textContent = `更新「${g.title}」`; $('pub').textContent = owner ? '更新' : '送出更新審核'; $('cancel').hidden = $('notel').hidden = false; $('finfo').textContent = '不選檔案就只更新介紹。'; msg(''); $('fh').scrollIntoView(); },
  remove: async v => { const g = own(v); if (!g || !await ask(`要下架「${g.title}」嗎？無法復原。`)) return; try { await put('games/' + g.uid, { items: { [g.gid]: null } }); delChunks(g).catch(() => {}); for (let i = 1; i <= Math.min(g.cv, 200); i++) db.doc(`files/${g.uid}/covers/${g.gid}-${i}`).delete().catch(() => {}); if (owner) put('pub/' + g.uid, { items: { [g.gid]: null } }).catch(() => {}); if (cur) location.hash = 'menu'; } catch (e) { await ask(why(e)); } },
  pass: v => rv(async () => { const g = own(v); await approve(g); return `已通過「${g.title}」。`; }),
  deny: (v, b) => rv(async () => { const g = own(v), w = b.parentNode.querySelector('input').value.trim(); if (!w) return '請先寫退回原因，開發者會看到。'; await put('pub/' + g.uid, { no: { [v]: { why: w, at: g.at } } }); return `已退回「${g.title}」。`; }),
  passad: v => rv(async () => { await approveAd(rawAds.find(x => x.uid === v)); return '廣告已通過。'; }),
  denyad: v => rv(async () => { await put('pub/' + v, { noad: rawAds.find(x => x.uid === v).at }); return '廣告已退回。'; }),
  repdone: v => rv(async () => { const [u, gid] = v.split('|'); await put('reports/' + u, { r: { [gid]: null } }); return '已處理。'; }),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) ACT[b.dataset.act](b.dataset.v, b, e); });
$('q').oninput = drawMenu; $('sort').onchange = draw;
document.addEventListener('click', e => { if (!$('mega').hidden && !e.target.closest('#mega,#mbtn')) mega(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('mega').hidden) { mega(false); $('mbtn').focus(); } });
// 看板持續移動：滑鼠停留或點過都不停；手指滑動時讓開一下，按暫停或用鍵盤選取卡片時才停
let run = false, hold = 0, pos = 0, lastT = 0;
const board = $('board0');
function setRun(on) { run = on; $('pause').textContent = on ? '暫停' : '播放'; $('pause').setAttribute('aria-label', on ? '暫停看板移動' : '播放看板移動'); if (on) requestAnimationFrame(t => { lastT = t; move(t); }); }
function move(t) {
  if (!run) return; const dt = Math.min(t - lastT, 50) / 1000; lastT = t; const S = board.children, half = S.length > 1 ? S[1].offsetLeft - S[0].offsetLeft : 0;
  if (Math.abs(board.scrollLeft - pos) > 2) pos = board.scrollLeft;
  if (half && t > hold && !board.querySelector(':focus-visible') && board.offsetParent) { pos += 42 * dt; if (pos >= half) pos -= half; board.scrollLeft = pos; }
  requestAnimationFrame(move);
}
for (const t of ['touchstart', 'touchmove', 'touchend', 'wheel']) board.addEventListener(t, () => hold = performance.now() + (t === 'touchstart' ? 1200 : 500), { passive: true });
setRun(!matchMedia('(prefers-reduced-motion:reduce)').matches);
$('ad-line').oninput = $('ad-g').onchange = prevAd;
$('ad-img').onchange = async e => { const f = e.target.files[0]; adPic = ''; try { if (f) adPic = await shrink(f, 960, 480); } catch (x) { e.target.value = ''; $('admsg').textContent = why(x); } prevAd(); };
$('adform').onsubmit = async e => {
  e.preventDefault(); const out = m => $('admsg').textContent = m, g = find($('ad-g').value), line = $('ad-line').value.trim();
  if (!canWrite) return out('你目前的帳號沒有刊登權限。'); if (!g || g.uid !== uid) return out('請先選擇你上傳的遊戲。'); if (!line) return out('請寫一句廣告標語。'); if (!$('ad-ok').checked) return out('請先勾選確認。');
  $('adgo').disabled = true; out('刊登中…');
  try { const a = adOf(uid); let cv = a?.cv || 0; if (adPic) { cv = Date.now() % 1e9; await db.doc(`files/${uid}/covers/ad-${cv}`).set({ d: adPic }); } const ad = { g: g.gid, line, cv, at: Date.now() }; await put('games/' + uid, { ad }); if (owner) await approveAd({ uid, ...ad }); if (a?.cv && a.cv !== cv && a.cv !== pubs[uid]?.ad?.cv) db.doc(`files/${uid}/covers/ad-${a.cv}`).delete().catch(() => {}); adPic = ''; $('ad-img').value = ''; out(owner ? '已刊登，首頁看板會開始輪播。' : '已送出，站長通過後就會在首頁看板輪播。'); draw(); } catch (x) { out(why(x)); }
  $('adgo').disabled = false;
};
$('rpf').onsubmit = async e => { e.preventDefault(); const k = $('rp-k').value, s = m => $('rp-m').textContent = m; if (!k) return s('先選一個原因。'); s('送出中…'); try { await put('reports/' + uid, { r: { [cur]: { k, t: $('rp-t').value.trim(), at: Date.now() } } }); $('rpf').reset(); s('已送給站長，謝謝你。'); } catch (x) { s(why(x)); } };
$('rform').onsubmit = async e => { e.preventDefault(); if (!vote) return $('r-msg').textContent = '先點幾顆星。'; $('r-msg').textContent = '送出中…'; try { await put('revs/' + uid, { n: me()?.n || '玩家', r: { [cur]: { s: vote, t: $('r-text').value.trim(), at: Date.now() } } }); $('r-msg').textContent = '已送出，再送一次就會更新。'; } catch (x) { $('r-msg').textContent = why(x); } };
$('me-name').oninput = $('me-role').onchange = drawMe;
$('mform').onsubmit = async e => {
  e.preventDefault(); const n = $('me-name').value.trim().replace(/\s+/g, ' '); if ([...n].length < 2) return $('mmsg').textContent = '暱稱至少要 2 個字。';
  if (Object.keys(revs).some(id => id !== uid && String(revs[id]?.n || '').toLowerCase() === n.toLowerCase())) return $('mmsg').textContent = '這個暱稱有人用了，換一個試試。';
  const old = me(), m = { n, c: myCol, r: $('me-role').value, at: old?.at || Date.now() }; $('msave').disabled = true; $('mmsg').textContent = '儲存中…';
  try { if (canWrite) { await put('players/' + uid, { me: m }); if (revs[uid]) await put('revs/' + uid, { n: m.n }); await readMine(); } mineLocal = m; const kept = local.set('me', m); draw(); $('mmsg').textContent = (old ? '已儲存。' : `歡迎加入，${n}。`) + (kept || canWrite ? '這台裝置會記住你。' : '這個瀏覽器不讓網頁記住資料，請複製下面的帳號碼存起來。'); } catch (x) { $('mmsg').textContent = why(x); }
  $('msave').disabled = false;
};
$('gp').onsubmit = async e => {
  e.preventDefault(); const u = $('gp-u').value, n = Number($('gp-n').value), w = $('gp-w').value.trim(), s = m => $('gp-m').textContent = m;
  if (!u) return s('先選擇玩家。'); if (!Number.isInteger(n) || !n || Math.abs(n) > 100000) return s('點數要是整數，最多 100,000。'); if (!w) return s('請寫原因，玩家會看到。'); if (balance(u) + n < 0) return s('扣完會變成負數，請確認點數。');
  $('gp-b').disabled = true; try { const at = Date.now(); await put('points/' + u, { log: { ['p' + at.toString(36)]: { n, why: w, at } } }); $('gp-n').value = $('gp-w').value = ''; s(`已${n > 0 ? '發放' : '扣回'} ${Math.abs(n).toLocaleString()} 點給 ${prof(u)?.n || '玩家'}。`); } catch (x) { s(why(x)); } $('gp-b').disabled = false;
};
$('gform').onsubmit = e => { e.preventDefault(); publish(); };
// 開發者代碼：每台裝置一組，所有作品共用。管理碼自己留；驗證碼放在遊戲頁，證明能改那個網頁
const rnd = n => { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => A[b % 32]).join(''); };
function devCode() { if (!devc) { devc = { c: rnd(4) + '-' + rnd(4), v: 'sprocade-' + rnd(8) }; local.set('dev', devc); } return devc; }
const sameURL = (x, y) => x.replace(/\/$/, '') === y.replace(/\/$/, '');
// 直接送給站長：獨立網站在頁面上送；Claude 頁面不能連外站，改成點一下開啟「已記錄」的頁面
const sendFor = (...l) => SENDURL + encodeURIComponent(l.filter(Boolean).join('\n'));
async function sendHere(e, out, done) {
  if (!STATIC) { out.textContent = '新分頁出現「已記錄」就代表送出了。'; return; }
  e.preventDefault(); out.textContent = '送出中…';
  try { await fetch(e.currentTarget.href, { mode: 'no-cors', credentials: 'omit' }); out.textContent = done; } catch { out.textContent = '沒有送出，請檢查網路後再按一次。'; }
}
const formFor = (...l) => FORM + encodeURIComponent(l.filter(Boolean).join('\n'));
const CLIP = /^https:\/\/[^?#]+\.(mp4|webm)([?#].*)?$/i;
const vidURL = v => { const u = goodURL(String(v || '').trim()); return u && (/^(www\.|m\.|player\.)?(youtube\.com|youtu\.be|vimeo\.com|bilibili\.com)$/i.test(new URL(u).hostname) || CLIP.test(u)) ? u : ''; };
// 影片網址轉成可以在頁面上播放的來源：{ f: 內嵌網址 } 或 { v: 影片檔 }
const vidSrc = v => {
  if (/^shots\/[\w-]+\.(mp4|webm)$/.test(v)) return { v }; if (!vidURL(v)) return null; if (CLIP.test(v)) return { v };
  const u = new URL(v), h = u.hostname, s = u.pathname.split('/').filter(Boolean); let m;
  if (/youtu/.test(h)) { m = /youtu\.be$/.test(h) ? s[0] : u.searchParams.get('v') || (['shorts', 'embed', 'live'].includes(s[0]) && s[1]); return /^[\w-]{11}$/.test(m || '') ? { f: `https://www.youtube-nocookie.com/embed/${m}?autoplay=1&rel=0&playsinline=1` } : null; }
  if (/vimeo/.test(h)) { m = s.find(x => /^\d+$/.test(x)); return m ? { f: `https://player.vimeo.com/video/${m}?autoplay=1` } : null; }
  m = s.find(x => /^BV[A-Za-z0-9]{10}$/.test(x)) || u.searchParams.get('bvid'); return /^BV[A-Za-z0-9]{10}$/.test(m || '') ? { f: `https://player.bilibili.com/player.html?bvid=${m}&autoplay=1&danmaku=0` } : null;
};
const vidHere = v => { const s = vidSrc(v); return s && (STATIC || s.v && !/^https/.test(s.v)) ? s : null; }; // Claude 頁面不能載入外站影片，改成開新分頁
const VPROMPT = () => `請幫我的網頁遊戲做一支簡單的宣傳短片，重點是玩起來的樣子。

遊戲網址：（先問我）

規格：
- 長度 15 到 30 秒，橫式 16:9，1080p，MP4。
- 開頭 3 秒內就要看到實際玩的畫面，不要先放 Logo。
- 只用真實的遊戲畫面，不要用 AI 生成假的遊戲內容，也不要出現遊戲裡沒有的功能。
- 關掉聲音也看得懂：用大字幕，每句 12 個字以內，總共不超過 5 句。
- 結尾 3 秒放遊戲名稱和「打開瀏覽器就能玩」。
- 不用配樂，也不用旁白。素材只用這款遊戲自己的畫面，不要用別人的角色或影片。

請這樣進行：
1. 打開遊戲看過，找出 3 到 4 個最吸引人的瞬間，先寫一份分鏡，每個鏡頭寫明秒數、畫面和字幕。
2. 你能錄影或剪輯，就直接做成影片檔給我。還缺畫面，就告訴我該錄哪幾段、各錄幾秒。
3. 你不能做影片，就把分鏡、字幕檔和錄影步驟給我，寫到我照著做就能完成。
4. 影片做好後，存成遊戲網站裡的 sprocade/video.mp4（H.264 編碼、20 MB 以內），重新發布，確認網址打得開。不用上傳 YouTube，也不用另外註冊帳號。你不能改遊戲網站時，才問我有沒有現成的影片網址（YouTube、Vimeo、Bilibili 或 mp4 都可以）。
5. 把下面四行做 URL 編碼，接在這個網址後面，給我一個可以點的連結，文字是「送出宣傳影片」。我自己點，你不要打開它：
${SENDURL}
申請：宣傳影片
管理碼：${devCode().c}
遊戲網址：（填我的遊戲網址）
影片網址：（填影片網址）`;
function drawSubs() {
  $('sent').hidden = !devc; if (!devc) return; $('d-c').textContent = devc.c; $('d-v').textContent = devc.v;
 
}
$('tkc').oninput = () => tkLink(find(cur)); $('tkgo').onclick = e => sendHere(e, $('tkm'), '已送出下架申請。站長約 1 到 2 小時內核對，之後會移除這一頁，截圖也會刪除。');
let shotFor = '';
$('ms').onchange = async e => {
  const f = e.target.files[0], g = own(shotFor), s = m => $('mmsg2').textContent = m; if (!f || !g) return;
  if (!await ask('同意讓 Sprocade 用這張真實遊戲截圖當入口圖嗎？')) return; s('上傳中…');
  try { const cv = g.cv + 1, cp = `${g.gid}-${cv}`, at = Date.now(); await db.doc(`files/${g.uid}/covers/${cp}`).set({ d: await shrink(f) }); await put('games/' + g.uid, { items: { [g.gid]: { cv, cp, at, consent: at } } }); if (owner) await approve({ ...own(g.gid), cv, cp, at }); s(owner ? '截圖已更新。' : '截圖已送出，等站長審核。'); draw(); } catch (x) { s(why(x)); }
};
$('prompt').textContent = PROMPT(); $('snip').textContent = SNIP;
const fTip = () => { const u = goodURL($('f-url').value.trim()); $('f-tip').innerHTML = u ? tip(u) : ''; };
let codeT = 0;
$('f-code').oninput = () => { code = upd = null; editing = null; $('codeok').hidden = true; $('codemsg').textContent = ''; clearTimeout(codeT); codeT = setTimeout(() => { if ($('f-code').value.trim()) readCode(); }, 350); };
for (const k of ['c', 'f']) $(k + '-cover').onchange = e => { const f = e.target.files[0], i = $(k + '-prev'); i.hidden = !f; if (f) i.src = URL.createObjectURL(f); };
$('f-url').oninput = fTip; $('f-url').onchange = guessTitle;
$('f-file').onchange = e => takeFile(e.target.files[0]);
for (const [t, on] of [['dragover', 1], ['dragleave', 0], ['drop', 0]]) $('drop').addEventListener(t, e => { e.preventDefault(); $('drop').classList.toggle('on', !!on); if (t === 'drop') takeFile(e.dataTransfer.files[0]); });
$('f-cat').innerHTML = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join(''); $('f-size').innerHTML = Object.entries(SIZES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
const fillSub = () => $('f-sub').innerHTML = '<option value="">不指定</option>' + Object.entries(CATS[$('f-cat').value][1]).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
$('f-cat').onchange = fillSub; fillSub();
setVote(0); setMode('ai');
addEventListener('hashchange', () => { if (P) exit(); route(); });
route();

// ---- 連上共用資料。其他人寫的內容一律檢查過再用
function clean(id, items) {
  const S = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  return Object.entries(items || {}).filter(([k, g]) => g && /^g[a-z0-9]{10}$/.test(k) && S(g.title, 40) && (goodURL(S(g.url, 500)) || Number.isInteger(g.n) && g.n > 0 && g.n < 40) && (g.ver == null || Number.isInteger(g.ver))).map(([gid, g]) => ({ gid, uid: id, title: S(g.title, 40), studio: S(g.studio, 30), tag: S(g.tag, 60), desc: S(g.desc, 2000), ctrl: S(g.ctrl, 120), note: S(g.note, 200), ...(() => { const c = Object.hasOwn(OLD_CATS, g.cat) ? OLD_CATS[g.cat] : Object.hasOwn(CATS, g.cat) ? g.cat : 'act'; return { cat: c, sub: typeof g.sub === 'string' && Object.hasOwn(CATS[c][1], g.sub) ? g.sub : '' }; })(), size: Object.hasOwn(SIZES, g.size) ? g.size : 'm', rank: ['high', 'low'].includes(g.rank) ? g.rank : 'none', url: goodURL(S(g.url, 500)), phone: ['y', 'n'].includes(g.phone) ? g.phone : '', login: ['y', 'n'].includes(g.login) ? g.login : '', pay: ['n', 'p', 'y'].includes(g.pay) ? g.pay : '', acct: g.acct === 'y' ? 'y' : '', video: vidURL(S(g.video, 300)), consent: Number(g.consent) || 0, cp: typeof g.cp === 'string' && /^g[a-z0-9]{10}(-\d{1,6})?$/.test(g.cp) && g.cp.startsWith(gid) ? g.cp : gid, multi: g.multi === true || g.multi === 'y', ver: g.ver ?? 1, n: Number.isInteger(g.n) ? g.n : 0, cv: Number(g.cv) || 0, at: Math.min(Number(g.at) || 0, Date.now()) }));
}
(async () => {
  access();
  if (!window.claude?.use) return;
  $('note').textContent = '';
  const slow = setTimeout(() => $('note').textContent = '開發者上傳的遊戲暫時連不上，其他遊戲不受影響。', 10000);
  const done = () => { clearTimeout(slow); $('note').textContent = ''; };
  // Claude 版：現在開著這一頁的人數
  claude.use('room').then(r => r?.onPeers(p => { const L = [...(p?.values?.() || p || [])].filter(x => x?.kind !== 'agent'), el = document.querySelector('[data-on]'); if (el) { el.hidden = L.length < 1; el.textContent = `目前 ${L.length} 人在線`; } })).catch(() => {});
  [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
  if (user) { uid = await user.id(); owner = await user.isOwner() === true; canWrite = !!db && !!uid && await user.can('data.write') !== false; }
  access();
  if (!db) { clearTimeout(slow); $('note').textContent = '登入後可以看到開發者上傳的遊戲。'; draw(); return; }
  const lost = () => { clearTimeout(slow); $('note').textContent = '社群資料的連線中斷了，重新開啟頁面可以再試。'; };
  // raw：開發者交的內容；pubs：站長通過的副本。兩邊都有才公開，所以開發者可以隨時自己下架
  let G = [];
  const readAd = (id, x) => x && typeof x.g === 'string' && typeof x.line === 'string' ? [{ uid: id, g: x.g, line: x.line.slice(0, 30), cv: Number(x.cv) || 0, ch: typeof x.ch === 'string' ? x.ch : '', at: Number(x.at) || 0 }] : [];
  const merge = () => {
    raw = G.flatMap(([id, d]) => clean(id, d?.items)); rawAds = G.flatMap(([id, d]) => readAd(id, d?.ad));
    community = Object.entries(pubs).flatMap(([id, d]) => clean(id, d?.items).map(g => ({ ...g, ch: String(d.items[g.gid].ch || '-') }))).filter(g => raw.some(x => x.gid === g.gid && x.uid === g.uid));
    ads = Object.entries(pubs).flatMap(([id, d]) => readAd(id, d?.ad)).filter(x => rawAds.some(y => y.uid === x.uid)); if (!P) draw();
  };
  db.collection('pub').onSnapshot(s => { pubs = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); merge(); if (!s.metadata.fromCache) statsReady(); }, lost);
  db.collection('games').onSnapshot(s => { G = s.docs.map(d => [d.id, d.data()]); if (!s.metadata.fromCache) done(); merge(); }, lost);
  const pt = s => { if (!P) draw(); };
  if (owner) db.collection('points').onSnapshot(s => { points = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); pt(); }, () => {});
  else if (canWrite) db.doc('points/' + uid).get().then(s => { points = { [uid]: s.data() }; pt(); }).catch(() => {});
  if (owner) db.collection('reports').onSnapshot(s => { reports = Object.fromEntries(s.docs.map(d => [d.id, d.data()?.r])); if (!P) draw(); }, () => {});
  let first = true, gotR = false, gotP = false, gotS = false, statT = 0;
  const loaded = () => { keepMe(); if (first && cur) loadReview(); if (first && !$('v-me').hidden) fillMe(); first = false; if (!P) draw(); };
  // 站長開著頁面時，把遊玩紀錄加總成不含身分的數字，給排行用
  const pushStats = () => { if (!owner || !gotP || !gotS) return; clearTimeout(statT); statT = setTimeout(() => { const o = { p: {}, c: {}, h: {} }; for (const p of Object.values(players)) for (const k in p?.p || {}) { o.p[k] = plays(k); o.c[k] = people(k); o.h[k] = recentN(k); } const s = pubs.stats || {}; if (['p', 'c', 'h'].some(f => Object.keys(o[f]).some(k => o[f][k] !== s[f]?.[k]))) put('pub/stats', o).catch(() => {}); }, 1500); };
  statsReady = () => { gotS = true; pushStats(); };
  if (owner) db.collection('players').onSnapshot(s => { players = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); if (!s.metadata.fromCache) { gotP = true; pushStats(); } loaded(); }, lost);
  else if (canWrite) readMine().then(loaded);
  db.collection('revs').onSnapshot(s => { revs = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); if (!gotR) { gotR = true; if (cur) loadReview(); } if (!P) draw(); }, lost);
  await loadLib();
  draw();
})();
}
