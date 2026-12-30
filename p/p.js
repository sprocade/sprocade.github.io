// 「放到桌面」頁：每款遊戲有自己的圖示和名字。從桌面圖示打開（?go=1）就直接進遊戲；平常打開則顯示安裝按鈕和步驟。
(() => {
  const $ = i => document.getElementById(i), D = document.body.dataset, q = new URLSearchParams(location.search), ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), and = /Android/.test(ua), phone = ios || and;
  const inapp = /Line\/|FBAN|FBAV|FB_IAB|Instagram|Barcelona|MicroMessenger|; wv\)/i.test(ua), line = /Line\//.test(ua), on = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const nl = (q.get('l') || navigator.language || '').toLowerCase(), l = /^zh-(cn|sg|hans)/.test(nl) ? 'zh-Hans' : /^zh/.test(nl) ? 'zh-Hant' : /^(ja|ko|en)/.test(nl) ? nl.slice(0, 2) : 'en';
  const S = {
    'zh-Hant': { h: p => p ? '把遊戲變成手機 App' : '把遊戲變成桌面程式', sub: p => p ? '放到手機桌面，點圖示就能玩。' : '放到電腦桌面，點兩下就能玩。', add: '放到桌面', play: '進入遊戲', done: '完成！到桌面或應用程式清單找它的圖示。', copy: '複製網址', ok: '已複製', out: '用瀏覽器打開', back: '看遊戲介紹',
      ios: ['點畫面下方的「分享」。沒看到就先點「⋯」。', '往下滑，點「加入主畫面」。', '點右上角的「加入」。'], and: ['點瀏覽器右上角的「⋮」。', '點「加到主畫面」或「安裝應用程式」。', '點「安裝」或「新增」。'], pc: ['把下面的遊戲圖示用滑鼠拖到電腦桌面。', '放開後，桌面會出現捷徑。', '點兩下捷徑就能玩。'], drag: '拖我到桌面',
      app: '你在別的 App 裡面，這裡不能放到桌面。請複製網址，貼到 Safari 或 Chrome 打開。', note: '免費，幾乎不佔空間。遊戲在開發者自己的網站上，要連網才能玩。', save: 'iPhone 桌面版和 Safari 的存檔可能分開。已經玩過的話，先在遊戲裡備份或記下帳號。' },
    en: { h: p => p ? 'Turn this game into a phone app' : 'Turn this game into a desktop app', sub: p => p ? 'Put it on your home screen and tap the icon to play.' : 'Put it on your desktop and double-click to play.', add: p => p ? 'Add to home screen' : 'Add to desktop', play: 'Play now', done: 'Done! Look for its icon on your desktop, home screen or app list.', copy: 'Copy link', ok: 'Copied', out: 'Open in browser', back: 'About this game',
      ios: ['Tap Share at the bottom. If you can\'t see it, tap ⋯ first.', 'Scroll down and tap Add to Home Screen.', 'Tap Add in the top corner.'], and: ['Tap ⋮ in the top corner of your browser.', 'Tap Add to Home screen or Install app.', 'Tap Install or Add.'], pc: ['Drag the game icon below onto your desktop.', 'Let go and a shortcut appears.', 'Double-click the shortcut to play.'], drag: 'Drag me to the desktop',
      app: 'You are inside another app, which can\'t add icons. Copy the link and open it in Safari or Chrome.', note: 'Free, and takes up almost no space. The game runs on the developer\'s own site, so you need to be online.', save: 'On iPhone, the home screen version may keep separate saves from Safari. If you have already played, back up your progress first.' },
    ja: { h: p => p ? 'ゲームをスマホアプリにする' : 'ゲームをデスクトップアプリにする', sub: p => p ? 'ホーム画面に置いて、アイコンをタップすれば遊べます。' : 'デスクトップに置いて、ダブルクリックすれば遊べます。', add: p => p ? 'ホーム画面に追加' : 'デスクトップに追加', play: 'プレイする', done: '完了！デスクトップやアプリ一覧でアイコンを探してください。', copy: 'URLをコピー', ok: 'コピーしました', out: 'ブラウザで開く', back: 'ゲーム紹介を見る',
      ios: ['画面下の「共有」をタップ。見つからないときは先に「⋯」をタップ。', '下にスクロールして「ホーム画面に追加」をタップ。', '右上の「追加」をタップ。'], and: ['ブラウザ右上の「⋮」をタップ。', '「ホーム画面に追加」か「アプリをインストール」をタップ。', '「インストール」か「追加」をタップ。'], pc: ['下のゲームアイコンをデスクトップにドラッグ。', '離すとショートカットができます。', 'ダブルクリックで遊べます。'], drag: 'デスクトップへドラッグ',
      app: '別のアプリの中では追加できません。URLをコピーして、SafariかChromeで開いてください。', note: '無料で、容量もほとんど使いません。ゲームは開発者のサイトで動くため、ネット接続が必要です。', save: 'iPhoneでは、ホーム画面版とSafariのセーブデータが別になることがあります。すでに遊んでいる場合は、先にバックアップしてください。' },
    ko: { h: p => p ? '게임을 휴대폰 앱으로 만들기' : '게임을 데스크톱 앱으로 만들기', sub: p => p ? '홈 화면에 두고 아이콘을 누르면 바로 플레이합니다.' : '바탕화면에 두고 두 번 클릭하면 바로 플레이합니다.', add: p => p ? '홈 화면에 추가' : '바탕화면에 추가', play: '플레이하기', done: '완료! 바탕화면이나 앱 목록에서 아이콘을 찾아보세요.', copy: '링크 복사', ok: '복사했습니다', out: '브라우저에서 열기', back: '게임 소개 보기',
      ios: ['화면 아래 "공유"를 누르세요. 안 보이면 먼저 "⋯"를 누르세요.', '아래로 내려 "홈 화면에 추가"를 누르세요.', '오른쪽 위 "추가"를 누르세요.'], and: ['브라우저 오른쪽 위 "⋮"를 누르세요.', '"홈 화면에 추가" 또는 "앱 설치"를 누르세요.', '"설치" 또는 "추가"를 누르세요.'], pc: ['아래 게임 아이콘을 바탕화면으로 끌어다 놓으세요.', '놓으면 바로가기가 생깁니다.', '두 번 클릭하면 플레이할 수 있습니다.'], drag: '바탕화면으로 끌어오세요',
      app: '다른 앱 안에서는 추가할 수 없습니다. 링크를 복사해 Safari나 Chrome에서 여세요.', note: '무료이며 공간을 거의 차지하지 않습니다. 게임은 개발자 사이트에서 실행되므로 인터넷이 필요합니다.', save: 'iPhone에서는 홈 화면 버전과 Safari의 저장 데이터가 따로일 수 있습니다. 이미 플레이했다면 먼저 백업하세요.' },
    'zh-Hans': { h: p => p ? '把游戏变成手机 App' : '把游戏变成桌面程序', sub: p => p ? '放到手机桌面，点图标就能玩。' : '放到电脑桌面，双击就能玩。', add: '放到桌面', play: '进入游戏', done: '完成！到桌面或应用列表找它的图标。', copy: '复制网址', ok: '已复制', out: '用浏览器打开', back: '看游戏介绍',
      ios: ['点屏幕下方的“分享”。没看到就先点“⋯”。', '往下滑，点“添加到主屏幕”。', '点右上角的“添加”。'], and: ['点浏览器右上角的“⋮”。', '点“添加到主屏幕”或“安装应用”。', '点“安装”或“添加”。'], pc: ['把下面的游戏图标用鼠标拖到电脑桌面。', '松开后，桌面会出现快捷方式。', '双击快捷方式就能玩。'], drag: '拖我到桌面',
      app: '你在别的 App 里面，这里不能放到桌面。请复制网址，粘贴到 Safari 或 Chrome 打开。', note: '免费，几乎不占空间。游戏在开发者自己的网站上，要联网才能玩。', save: 'iPhone 桌面版和 Safari 的存档可能分开。已经玩过的话，先在游戏里备份或记下账号。' }
  }, READY = { // 瀏覽器允許一鍵安裝時的文字，和 /app/ 頁同樣的卡片
    'zh-Hant': ['可以直接安裝', '按一下就好，不用照步驟。', '安裝 App'], 'zh-Hans': ['可以直接安装', '点一下就好，不用照步骤。', '安装 App'],
    en: ['Ready to install', 'One click and you are done.', 'Install app'], ja: ['そのままインストールできます', 'ボタンを押すだけです。', 'アプリをインストール'], ko: ['바로 설치할 수 있어요', '버튼만 누르면 됩니다.', '앱 설치']
  }, t = S[l], f = x => typeof x === 'function' ? x(phone) : x;
  document.documentElement.lang = l;
  try { const n = JSON.parse(D.names)[l]; if (n) $('name').textContent = n; } catch {}
  $('play').textContent = t.play; $('back').textContent = t.back;
  $('back').href = `../../${{ en: 'en/', ja: 'ja/', ko: 'ko/', 'zh-Hans': 'zh-cn/' }[l] || ''}g/${D.id}/`;
  navigator.serviceWorker?.register('/sw.js').catch(() => {});
  // 從桌面圖示打開：直接進遊戲。從遊戲按上一頁回來時不再跳，留在這頁
  let went = false; try { went = sessionStorage.getItem('sp-go') === D.id; } catch {}
  // 在 Sprocade App 視窗裡點按鈕進來的（有上一頁）要留在這頁，只有從桌面圖示開啟才直接進遊戲
  if (q.get('go') || (on && history.length < 2)) {
    if (!went) { try { sessionStorage.setItem('sp-go', D.id); } catch {} $('play').click(); }
    return;
  }
  $('h').textContent = f(t.h); $('sub').textContent = f(t.sub); $('note').textContent = t.note; $('add').textContent = f(t.add); // 拖出去的要是「連結」才會變捷徑：圖片本身不能拖（否則桌面會多一個圖片檔）。連結裡的文字就是捷徑檔名，所以只放遊戲名稱
  const dn = document.createElement('b'); dn.textContent = $('name').textContent; dn.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
  $('drag').querySelector('img').draggable = false; $('drag').lastElementChild.dataset.t = t.drag; $('drag').insertBefore(dn, $('drag').lastElementChild);
  document.body.classList.add('set');
  const kind = ios ? 'ios' : and ? 'and' : 'pc', url = location.origin + location.pathname + '?l=' + l;
  const steps = () => { const pic = window.STEPS(kind, l, document.querySelector('main > img').src, $('name').textContent); $('steps').className = kind; $('steps').replaceChildren(...t[kind].map((s, i) => { const li = document.createElement('li'), p = document.createElement('p'); li.innerHTML = pic[i]; p.textContent = s; li.append(p); return li; })); $('steps').hidden = false; $('drag').hidden = kind !== 'pc'; };
  if (ios) { $('save').textContent = t.save; $('save').hidden = false; }
  if (inapp || (on && phone)) {
    $('sub').textContent = t.app; $('add').hidden = false; $('add').textContent = line ? t.out : t.copy;
    $('add').onclick = async () => { if (line) { location.href = url + '&openExternalBrowser=1'; return; } try { await navigator.clipboard.writeText(url); $('add').textContent = t.ok; } catch { prompt(t.copy, url); } };
    return;
  }
  steps(); let ev = null;
  // Chrome、Edge 可以一鍵放到桌面；這時不用看步驟
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); ev = e; const [h, sub, btn] = READY[l];
    $('h').textContent = h; $('sub').textContent = sub; $('add').textContent = btn;
    document.body.classList.add('ready'); $('add').hidden = false; $('steps').hidden = $('drag').hidden = true;
  });
  $('add').onclick = async () => { if (!ev) return; const x = ev; ev = null; x.prompt(); const c = await x.userChoice; $('add').hidden = true; if (c.outcome !== 'accepted') { document.body.classList.remove('ready'); $('h').textContent = f(t.h); $('sub').textContent = f(t.sub); steps(); } };
  addEventListener('appinstalled', () => { $('add').hidden = $('steps').hidden = $('drag').hidden = true; $('sub').textContent = t.done; });
})();
