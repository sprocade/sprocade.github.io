// 「放到桌面」的圖解：依裝置和語言畫出三張步驟圖，要按的地方用黃色標出來
window.STEPS = (kind, l, icon, name) => {
  const W = { 'zh-Hant': ['加入主畫面', '加入書籤', '在網頁中尋找', '加入', '取消', '打開為網頁 App', '新增分頁', '加到主畫面', '安裝應用程式', '安裝', '拷貝', '桌面'],
    'zh-Hans': ['添加到主屏幕', '添加书签', '在网页中查找', '添加', '取消', '作为网页 App 打开', '新标签页', '添加到主屏幕', '安装应用', '安装', '拷贝', '桌面'],
    en: ['Add to Home Screen', 'Add Bookmark', 'Find on Page', 'Add', 'Cancel', 'Open as Web App', 'New tab', 'Add to Home screen', 'Install app', 'Install', 'Copy', 'Desktop'],
    ja: ['ホーム画面に追加', 'ブックマークを追加', 'ページを検索', '追加', 'キャンセル', 'Webアプリとして開く', '新しいタブ', 'ホーム画面に追加', 'アプリをインストール', 'インストール', 'コピー', 'デスクトップ'],
    ko: ['홈 화면에 추가', '책갈피 추가', '페이지에서 찾기', '추가', '취소', '웹 앱으로 열기', '새 탭', '홈 화면에 추가', '앱 설치', '설치', '복사', '바탕화면'] }[l];
  const x = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), Y = '#fcee0a', N = '#0a1b3d';
  const short = [...name].reduce((a, c) => a.w + (c > '\u2e80' ? 2 : 1) > 16 ? { w: 99, s: a.s.endsWith('…') ? a.s : a.s + '…' } : { w: a.w + (c > '\u2e80' ? 2 : 1), s: a.s + c }, { w: 0, s: '' }).s;
  const T = (a, b, s, o = '') => `<text x="${a}" y="${b}" ${o}>${x(s)}</text>`, R = (a, b, w, h, r, f, o = '') => `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
  const img = (a, b, s) => `<image href="${icon}" x="${a}" y="${b}" width="${s}" height="${s}" style="clip-path:inset(0 round ${s * .22}px)"/>`;
  const svg = (b, w = 220, h = 250) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" font-family="Noto Sans TC,PingFang TC,sans-serif" font-size="13" fill="#fff">${b}</svg>`;
  const phone = b => svg(R(5, 5, 210, 240, 26, '#071430', 'stroke="#4a70b4" stroke-width="4"') + b);
  const tap = (a, b) => `<g class="tap"><circle cx="${a}" cy="${b}" r="21" fill="none" stroke="${Y}" stroke-width="3"/></g>`;
  const share = (a, b, c) => `<path d="M${a - 4} ${b - 1}h-4v13h16v-13h-4M${a} ${b + 6}v-16m-5 5l5-5 5 5" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line = d => `<path d="${d}" fill="none" stroke="#b9c8e6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  const page = y => img(24, y, 52) + R(88, y + 6, 96, 11, 5, '#2b4677') + R(88, y + 26, 70, 9, 4, '#1d3567') + R(24, y + 66, 172, 9, 4, '#1d3567') + R(24, y + 84, 140, 9, 4, '#1d3567');
  const bold = 'font-weight="700"', dark = `fill="${N}"`, mid = 'text-anchor="middle"';
  if (kind === 'ios') return [
    phone(page(34) + R(16, 190, 188, 40, 20, '#24407a') + line('M42 203l-7 7 7 7M73 203l7 7-7 7') + `<circle cx="110" cy="210" r="18" fill="${Y}"/>` + share(110, 209, N) + line('M147 204c-4-3-9-3-12-2v14c3-1 8-1 12 2 4-3 9-3 12-2v-14c-3-1-8-1-12 2zv14') + line('M178 206h11v11h-11zM182 206v-4h11v11h-4') + tap(110, 210)),
    phone(R(13, 34, 194, 203, 20, '#1b3262') + img(26, 46, 30) + T(66, 66, short, bold) + R(22, 88, 176, 32, 8, '#284580') + T(34, 109, W[10]) + R(22, 125, 176, 32, 8, '#284580') + T(34, 146, W[1]) + R(22, 162, 176, 34, 8, Y) + T(34, 184, W[0], bold + dark) + `<path d="M172 172h14v14h-14zM179 175v8M175 179h8" stroke="${N}" stroke-width="2" fill="none"/>` + R(22, 201, 176, 28, 8, '#284580') + T(34, 220, W[2])),
    phone(R(13, 34, 194, 180, 20, '#1b3262') + T(26, 62, W[4], 'fill="#b9c8e6"') + R(140, 44, 58, 28, 14, Y) + T(169, 63, W[3], bold + dark + mid) + img(26, 88, 48) + T(86, 116, short, bold) + R(22, 152, 176, 40, 10, '#284580') + T(32, 176, W[5], 'font-size="12"') + R(156, 161, 36, 22, 11, '#34c759') + '<circle cx="181" cy="172" r="9"/>')];
  if (kind === 'and') return [
    phone(R(16, 26, 188, 32, 16, '#24407a') + T(30, 47, 'sprocade…', 'fill="#b9c8e6"') + `<circle cx="186" cy="42" r="15" fill="${Y}"/><g fill="${N}"><circle cx="186" cy="35" r="2.4"/><circle cx="186" cy="42" r="2.4"/><circle cx="186" cy="49" r="2.4"/></g>` + tap(186, 42) + page(84)),
    phone(R(48, 28, 156, 186, 12, '#1b3262') + T(62, 58, W[6]) + T(62, 92, W[1]) + R(54, 108, 144, 48, 8, Y) + T(62, 128, W[7], bold + dark + 'font-size="12"') + T(62, 146, W[8], bold + dark + 'font-size="12"') + T(62, 188, W[2])),
    phone(R(16, 66, 188, 128, 18, '#1b3262') + img(30, 82, 44) + T(84, 108, short, bold) + T(66, 170, W[4], 'fill="#b9c8e6"' + mid) + R(104, 148, 90, 34, 17, Y) + T(149, 170, W[9], bold + dark + mid))];
  const desk = b => svg(R(5, 5, 270, 160, 10, '#1f57a4', 'stroke="#4a70b4" stroke-width="4"') + b, 280, 172), cur = (a, b) => `<path d="M${a} ${b}v21l5-5 4 9 5-2-4-9h7z" fill="#fff" stroke="${N}" stroke-width="1.6"/>`;
  return [
    desk(R(118, 22, 146, 116, 8, N) + R(118, 22, 146, 18, 8, '#2b4677') + `<rect x="152" y="58" width="78" height="62" rx="6" fill="none" stroke="${Y}" stroke-width="2.5" stroke-dasharray="6 4"/>` + img(170, 68, 42) + `<path d="M146 98C110 122 84 112 66 88m0 14V86l15 5" fill="none" stroke="${Y}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` + T(20, 40, W[11], bold)),
    desk(img(34, 34, 54) + T(61, 106, short, mid + bold + 'font-size="11"') + `<rect x="26" y="26" width="70" height="88" rx="8" fill="none" stroke="${Y}" stroke-width="2.5"/>` + cur(82, 78)),
    desk(img(34, 34, 54) + cur(68, 66) + `<path d="M58 60l-9-9M76 56l3-13M54 74H40" stroke="${Y}" stroke-width="4" stroke-linecap="round"/>` + T(116, 66, '× 2', `fill="${Y}" font-size="26" font-weight="900"`) + `<path d="M104 90h26m-8-8l8 8-8 8" fill="none" stroke="${Y}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` + R(146, 82, 112, 66, 8, N) + img(178, 90, 48))];
};
