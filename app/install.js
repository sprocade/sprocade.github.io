// 安裝按鈕與裝置判斷。Android 和電腦的 Chrome／Edge 可以一鍵安裝；iPhone 只能由使用者自己從分享選單加入。
(() => {
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), and = /Android/.test(ua), inapp = /Line\/|FBAN|FBAV|FB_IAB|Instagram|Barcelona|MicroMessenger|; wv\)/i.test(ua), on = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('/sw.js').catch(() => {});
  const links = document.querySelectorAll('[data-app]'); links.forEach(a => { a.hidden = on; });
  const $ = i => document.getElementById(i), box = $('ins'), gab = $('gab'); let ev = null;
  if (gab) {
    gab.textContent = ios || and ? '裝成手機 App' : '裝成電腦應用';
    // 瀏覽器支援時，首頁按一下就直接安裝；不支援就照原本連到教學頁
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; });
    gab.addEventListener('click', async e => { if (!ev) return; e.preventDefault(); const p = ev; ev = null; p.prompt(); await p.userChoice; });
    addEventListener('appinstalled', () => { gab.parentElement.hidden = true; });
  }
  if (!box) return;
  const say = (t, h) => { $('inst').textContent = t; $('insh').textContent = h; };
  if (on) say('你已經在用 App 了', '不用再安裝。');
  else if (inapp) { say('先換到瀏覽器打開', ios ? '你現在在別的 App 裡面，這裡不能安裝。請複製網址，貼到 Safari 打開。' : '你現在在別的 App 裡面，這裡不能安裝。請複製網址，貼到 Chrome 打開。'); $('cp').hidden = false; }
  else if (ios) say('你用的是 iPhone 或 iPad', '照下面 iPhone 的步驟做，約 10 秒。');
  else if (and) say('你用的是 Android', '照下面 Android 的步驟做，約 10 秒。');
  else say('你用的是電腦', '用 Chrome 或 Edge 按網址列右邊的安裝圖示。想裝在手機上，用手機打開這一頁。');
  if (ios && !on) $('ios').after($('and')), $('ios').classList.add('me'); else if (and && !on) { $('ios').before($('and')); $('and').classList.add('me'); }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; if (on) return; $('go').hidden = false; say('可以直接安裝', '按一下就好，不用照下面的步驟。'); });
  $('go').onclick = async () => { if (!ev) return; ev.prompt(); await ev.userChoice; ev = null; $('go').hidden = true; };
  addEventListener('appinstalled', () => { $('go').hidden = true; say('安裝完成', '到桌面或應用程式清單找 Sprocade。'); });
  $('cp').onclick = async () => { const u = 'https://sprocade.github.io/app/'; try { await navigator.clipboard.writeText(u); $('cp').textContent = '已複製網址'; } catch { prompt('複製這個網址', u); } };
})();
