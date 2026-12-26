// Sprocade：分類與入口。遊戲畫面只放授權允許使用的真實截圖；其他遊戲等開發者同意後才顯示畫面。
const CATS = {
  rpg: ['RPG', { arpg: '動作 RPG', mmo: '多人線上 RPG', turn: '回合制 RPG', crawl: '地城冒險', text: '劇情文字' }],
  card: ['卡牌', { deck: '牌組構築', duel: '卡牌對戰', auto: '自走棋', solo: '接龍與單人牌' }],
  box: ['沙盒', { build: '自由建造', surv: '生存創造', world: '多人世界', toy: '實驗玩具' }],
  fps: ['射擊', { fp: '第一人稱', br: '大逃殺', field: '大型戰場', bow: '弓箭與特殊武器' }],
  act: ['動作', { plat: '平台跳躍', horde: '割草生存', fight: '格鬥', stealth: '潛行' }],
  rts: ['策略', { live: '即時戰略', turn: '回合制策略', td: '塔防與防守', ally: '聯盟戰爭' }],
  sim: ['模擬經營', { biz: '經營管理', city: '城市建設', fly: '飛行模擬', idle: '放置養成' }],
  race: ['競速', { time: '計時賽', kart: '道具賽', drive: '擬真駕駛' }],
  sport: ['運動', { gm: '球隊經理', ball: '球類對戰', solo: '個人競技' }],
  mind: ['益智棋類', { board: '棋類', block: '方塊', guess: '推理與地理', puzzle: '解謎' }],
  adv: ['冒險劇情', { story: '劇情冒險', text: '文字冒險', escape: '密室逃脫', vn: '視覺小說' }],
  horror: ['恐怖', { surv: '恐怖生存', mind: '心理恐怖', coop: '多人驚悚' }],
  music: ['音樂節奏', { beat: '節奏打擊', make: '音樂創作' }],
  party: ['派對多人', { io: '.io 對戰', room: '開房同樂', coop: '合作' }],
};
// 舊分類代號對照
const OLD_CATS = { mmo: 'rpg', solo: 'act' };
const SUB = { summongorge: 'rpg.arpg', weekendmarket: 'sim.biz', minguo: 'rpg.arpg', xiuxian: 'sim.idle', taiwan368: 'rts.ally', taipeirush: 'race.drive', capybara: 'race.drive', tinyskies: 'sim.fly', haldane4: 'horror.mind', nullrange: 'fps.field', fullsend: 'race.time', greattaxi: 'race.time', vibesail: 'sport.solo', loststorm: 'rpg.arpg', serversurvival: 'rts.td', cayley: 'sim.fly', hexgl: 'race.time', krunker: 'fps.fp', venge: 'fps.fp', warbrokers: 'fps.field', narrowone: 'fps.bow', survev: 'fps.br', polytrack: 'race.time', smashkarts: 'race.kart', openfront: 'rts.live', generals: 'rts.live', freeciv: 'rts.turn', travian: 'rts.ally', lichess: 'mind.board', tetrio: 'mind.block', geoguessr: 'mind.guess', showdown: 'rpg.turn', flyff: 'rpg.mmo', hordes: 'rpg.mmo', steinworld: 'rpg.mmo', vampire: 'act.horde', celeste: 'act.plat', dcss: 'rpg.crawl', backpackhero: 'card.deck', dieinthedungeon: 'card.deck', slaytheweb: 'card.deck', dominion: 'card.duel', superautopets: 'card.auto', bloxd: 'box.world', townscaper: 'box.build', basketballgm: 'sport.gm', fallenlondon: 'rpg.text', adarkroom: 'adv.text' };
// 真實遊戲截圖：[張數, 授權說明]
const SHOTS = {
  summongorge: [5, '作者提供'],
  weekendmarket: [8, '作者提供'],
  minguo: [6, '作者提供'],
  xiuxian: [7, '作者提供'],
  taiwan368: [5, '作者提供'],
  pokevault: [5, '作者提供'],
  fogharbor: [5, '作者提供的角色與場景圖，不是實際遊玩畫面'],
  loststorm: [3, 'The Lost Storm 專案官方截圖，MIT 授權'],
  openfront: [2, 'OpenFront 官方截圖，CC BY-SA 4.0，經裁切'],
  freeciv: [1, 'Freeciv-web 專案截圖，AGPL 授權專案'],
  serversurvival: [1, 'Server Survival 專案官方截圖，MIT 授權'],
  cayley: [1, 'Cayley 專案官方截圖，MIT 授權'],
  hexgl: [1, 'HexGL 遊戲畫面，MIT 授權專案'],
  survev: [1, 'survev.io 遊戲畫面，GPL 授權專案'],
  lichess: [1, 'Lichess 棋盤畫面，AGPL 授權專案，經裁切'],
};
// 註冊與費用 [註冊 y/n, 費用 n=免費 p=免費含付費內容 y=付費]；不確定就留空，不標示
const FACT = { summongorge: 'n,n', weekendmarket: 'n,n', minguo: 'n,n', xiuxian: 'y,n', taiwan368: 'y,n', fogharbor: 'n,n', pokevault: 'n,n', taipeirush: 'n,n', capybara: 'n,n', tinyskies: 'n,n', haldane4: 'n,n', nullrange: 'n,n', fullsend: ',n', greattaxi: 'n,n', vibesail: ',n', loststorm: 'n,p', steinworld: 'y,', serversurvival: 'n,n', cayley: 'n,n', hexgl: 'n,n', venge: ',p', openfront: ',p', freeciv: ',n', travian: 'y,p', lichess: 'n,n', geoguessr: 'y,p', showdown: ',n', flyff: 'y,p', vampire: 'n,n', celeste: 'n,n', dcss: ',n', backpackhero: 'n,n', dieinthedungeon: 'n,n', slaytheweb: ',n', dominion: ',p', superautopets: ',p', bloxd: ',p', townscaper: 'n,n', basketballgm: 'n,n', fallenlondon: 'y,p', adarkroom: ',n' };
// 宣傳影片網址（YouTube、Vimeo、Bilibili），格式：代號: 'https://…'
const VIDEO = {};
// 上架日期（台灣時間），越新排越前；7 天內會出現在首頁「本週新上架」
const ADDED = { pokevault: '2026-12-26', taiwan368: '2026-12-26', fogharbor: '2026-12-26', xiuxian: '2026-12-26', minguo: '2026-12-26', weekendmarket: '2026-12-26' };
const LINKS = [
  // gid, 名稱, 作者, 類型, 篇幅(m/l), 手機(y/n/空), 多人, 網址, 一句話, 介紹
  ['summongorge', '召喚峽谷', '', 'rpg', 'l', 'y', 0, 'https://summon-gorge.github.io/', '帶著七種屬性的靈魂一起戰鬥的 2D 像素動作 RPG。', '2D 橫向捲軸即時動作 RPG。從劍士、弓箭手、盜賊、法師選一個職業，帶著會進化的屬性靈魂打怪、練等、轉職、挑戰巨大王，還有衝裝、寵物和兩百多件時裝。適合長期養成。\n\n電腦用鍵盤，手機有觸控按鈕。\n\n目前封測為單人遊玩，隊友由電腦操作；正式公測將開放多人連線。\n\n不用註冊，封測期間完全免費，每個角色送 10,000 點，儲值還沒開放。進度存在你自己的瀏覽器裡，換裝置不會同步。'],
  ['weekendmarket', '週末市集', '', 'sim', '', 'y', 0, 'https://claude.ai/artifact/4Mmh6NA3Lrvy1g8GbUnUod', '走進可愛的 3D 市集，換造型、逛五個主題街區、進店挑商品，還能自己開店。', '第一人稱 3D 逛街遊戲。先換造型，再逛生活小街、二手市集、百貨商城、3C 專賣街和服裝大道，走進店裡看商品，體驗購物籃、下單和退貨。\n\n也能上傳照片開一間自己的店。外部玩家開的店只存在自己的瀏覽器。\n\n電腦用 WASD 走路、Shift 跑步、拖曳畫面轉頭，手機用搖桿。沒有關卡，可以自由逛。\n\n目前是測試版，付款不會扣錢，免費玩，不用另外註冊遊戲帳號。'],
  ['minguo', '民國亂世', '', 'rpg', 'l', 'y', 1, 'https://ewgre.github.io/wars-in-the-early-Republic-of-China/play/', '民國軍閥混戰的 3D 開放世界：從一匹馬、一把大刀開始，招兵買馬、攻城掠地。', '民國十一年，軍閥割據。在涵蓋整個中國的 3D 開放世界裡騎馬、開車、出海，招募部下、跑商、接任務或投靠一方勢力，帶兵打會戰、炸開城牆攻下城池，最後一統天下。可存檔的長篇遊戲。\n\n電腦用鍵盤滑鼠，手機有觸控按鍵。可以用邀請連結，最多四人連線。\n\n有戰爭暴力內容。\n\n免註冊、免費，網頁上的贊助完全自願。第一次需要下載約 75 MB，手機建議用 Wi-Fi。'],
  ['xiuxian', '求仙路', '', 'sim', 'l', 'y', 1, 'https://xiuxian-idle.a0988952591.chatgpt.site/', '拜入宗門、研習百藝，搭配功法挑戰五百層試煉之塔。', '放置型修仙遊戲。離線也會累積修為，從鍛體一路修到九轉聖人。可以安排功法的出招順序、闖秘境、煉丹煉器，也能在玩家坊市交易。\n\n開局從劍修、方士、法士、散修中選一條路，選定後不能更換。\n\n免費遊玩，需要用信箱註冊。請不要使用和其他網站相同的密碼。'],
  ['taiwan368', '佔領台灣大作戰', '南投戰神', 'rts', 'l', 'y', 1, 'https://taiwan-368.yceng916.workers.dev/', '全台灣 368 鄉鎮市區同一張地圖開戰，守家鄉、搶首都當縣市長！', '台灣 368 鄉鎮市區的多人連線領土戰。依家鄉選擇縣市，和同縣市的玩家一起派兵攻打鄰區、搶下首都當縣市長，還能任命區長、結盟投票。\n\n週六、週日有大型國戰，另有東沙島、太平島、地標加成、商城道具與外觀。含兩岸戰爭題材。\n\n每天 08:00 到 24:00 開戰，只開放台灣、香港、澳門的網路連線。\n\n免費遊玩，沒有付費儲值，需要註冊帳號。請不要使用和其他網站相同的密碼。'],
  ['fogharbor', '霧港行動', 'DingLab', 'fps', '', 'y', 0, 'https://dinglabtw.com/shooter/', '守住信標的雙搖桿射擊，打開就能玩。', '守住信標的雙搖桿射擊遊戲。主角嵐獨自出戰，敵人分波進攻，隊友會在後面的關卡加入幫忙。\n\n左搖桿移動，右搖桿瞄準射擊，手機和電腦都能玩，手機建議橫放。\n\n免費、不用註冊，網頁上有廣告。'],
  ['pokevault', 'POKÉVAULT 抽卡模擬器', '小市民卡牌日記', 'card', 'l', 'y', 1, 'https://pokevault-oripa.pages.dev/', '免費抽虛擬寶可夢卡，抽完告訴你真錢會虧多少的戒賭模擬器。', '用虛擬點數抽卡池、開卡盒卡包、挑戰 RUSH，看看換成真錢會虧多少。還能收集圖鑑、用熔爐合成、挑戰道館與擂台、玩小遊戲。手機和電腦都能玩。\n\n這是模擬抽卡，不涉及真錢：免費、不用儲值、不用註冊，點數和卡片不能兌換。網站上的贊助為自願，不會換到任何獎勵。\n\n非官方作品，與寶可夢及其權利人沒有關係。內容與版權由作者自行負責。'],
  ['taipeirush', '臺北狂飆', 'aicodewithme', 'race', 'l', 'y', 1, 'https://www.taipei-rush.app/', '騎車開車逛遍西門町、臺北 101 的 3D 開放世界，台灣獨立開發。', '把臺北街頭搬進瀏覽器的 3D 開放世界，可以走路、騎機車、開車，搭捷運快速移動。除了臺北，還有高雄、臺中、臺南，以及東京、首爾等城市。\n\n另有校園挑戰、世界地鐵，多人連線為測試版。\n\n不用下載也不用註冊，訪客的進度存在這台裝置。電腦和手機都能玩，作者建議用電腦，畫質較好。網站上的抖內為自願。'],
  ['capybara', 'A Game About Capybaras Delivering Food', 'leocooout', 'race', 'm', 'n', 0, 'https://capybara-vibejam26.leocoout.dev/', '水豚騎車送外賣，貨疊得越高越晃。Vibe Jam 2026 冠軍。', '扮演水豚外送員，騎著機車在城市裡接單送貨。貨物高高疊在車上，轉彎太急就會掉。可以甩尾和加速，有日夜變化。\n\nAI 遊戲大賽 Vibe Jam 2026 第一名。建議用電腦，搭配鍵盤和滑鼠。'],
  ['tinyskies', 'Tiny Skies', 'Danny Limanseta', 'sim', 'm', '', 0, 'https://tinyskies.vercel.app/', '開著雙翼機，繞一顆小小的星球慢慢探險。', '輕鬆的飛行探索遊戲。從雙翼機開始，在迷你星球的島嶼和海面之間飛行，之後還能解鎖其他飛行工具。\n\nVibe Jam 2026「最精緻」獎。建議用電腦並打開聲音。'],
  ['haldane4', 'HALDANE-4', 'denisbondare', 'horror', 'm', '', 0, 'https://haldane4.denisbondare.com/', '南極冰層下，一艘沒有窗戶的潛艇，你只有一台終端機。', '你看不見外面，只能靠終端機上的訊號駕駛潛艇，在黑暗的冰下水域摸索前進。氣氛壓迫，適合戴耳機玩。\n\n操作：WASD 推進，滑鼠轉向，Shift 關閉引擎，空白鍵開燈。\n\nVibe Jam 2026「最有創意」獎。英文介面。'],
  ['nullrange', 'Null Range', 'taylor_sntx', 'fps', 'm', '', 1, 'https://nullrange.com/', '第一人稱太空戰機，和其他玩家在深空纏鬥。', '選好戰機和武器、取個代號，就直接進入多人戰場。介面風格強烈，全橘色的機庫很好認。\n\nVibe Jam 2026「最佳美術」獎。部分戰機與武器還沒開放。英文介面。'],
  ['fullsend', 'FULL SEND', 'Daniel Vassallo', 'race', 'm', '', 1, 'https://fullsend.game/', '俯視角賽車，刷圈速、比排行榜，也能開房跟朋友比。', '在俯視角的賽道上追求最快圈速。有計時賽、對戰電腦車手，也能用房號邀請朋友同場競速。分新手與硬派兩種級別，支援鍵盤和手把。\n\n輸入暱稱就能開始。Vibe Jam 2026 得獎作品。'],
  ['greattaxi', 'Great Taxi Assignment', 'Tomáš Bencko', 'race', 'm', '', 0, 'https://great-taxi-assignment.netlify.app/', '80 年代霓虹城市的計程車，時間到之前把客人送到。', '在城市裡找乘客、照地圖送到目的地，別讓倒數歸零。棕櫚樹配復古電子音樂，節奏輕快。\n\n操作：WASD 或方向鍵開車，空白鍵煞車。\n\n作者用 60 小時做完，拿下 Vibe Jam 2025 金獎。'],
  ['vibesail', 'VibeSail', 'Nicola Manzini', 'sport', 'l', 'y', 1, 'https://vibesail.com/', '看風向、調船帆，在海上放鬆航行或參加每日賽。', '3D 帆船模擬。風向、帆的角度和轉向都會影響船速。可以自由航行、挑戰每日競賽，也會遇到其他玩家的船。\n\n沒開過帆船也沒關係，有互動教學。電腦、手機、手把都能玩，介面支援中文。'],
  ['loststorm', 'The Lost Storm', 'Margin Systems', 'mmo', 'l', 'y', 1, 'https://theloststorm.com/play/', '四個章節的黑暗奇幻動作 RPG，一打開就能砍。', '等角視角的 3D 動作角色扮演。從刀刃、弩、法杖或重武器中選一條路，在龐大的技能樹裡組出自己的流派，一路打穿四個章節；官方版可以邀最多三位朋友連線合作。電腦和觸控裝置都能玩，不用註冊。目前是公開測試版。'],
  ['serversurvival', 'Server Survival', 'Kostyantyn Pshenychnyy', 'rts', 'm', 'n', 0, 'https://pshenok.github.io/server-survival/', '你是雲端架構師，在 DDoS 攻擊中守住整套系統。', '用防火牆、快取、資料庫和運算節點搭出一座機房，擋住越來越兇的流量與攻擊，同時顧好預算和信譽。有生存模式、25 關戰役和自由沙盒。'],
  ['cayley', 'Cayley', 'Lionel Mora', 'race', 'l', 'n', 0, 'https://lauramionel.github.io/cayley-flight-simulator', '真實地形、即時天氣的瀏覽器飛行模擬。', '九架飛機各自依照公開的幾何與性能資料建模，飛在真實地形與即時天氣之上。座艙儀表可以操作，鍵盤就能飛，也支援搖桿。偏硬派，適合想認真學飛的玩家。'],
  ['hexgl', 'HexGL', 'Thibaut Despoulain', 'race', 'm', '', 0, 'https://hexgl.bkcore.com/play/', '貼地飛行的未來競速，跟時間賽跑。', '駕駛反重力飛行器衝過未來城市賽道。踩上加速帶、閃過護欄，在三圈內刷新自己的最佳時間。需要支援 WebGL 的瀏覽器。'],
  ['krunker', 'Krunker', 'Yendis Entertainment', 'fps', 'm', 'n', 1, 'https://krunker.io/', '滑步、甩狙、秒殺。網頁 FPS 的速度天花板。', '職業分工清楚、移動手感極快，有排名賽、自訂伺服器與大量自製地圖。上手容易，但滑步與瞄準的上限很高。建議使用滑鼠與鍵盤。'],
  ['venge', 'Venge.io', '', 'fps', 'm', '', 1, 'https://venge.io/', '以據點為核心、附英雄技能的競技場射擊。', '每位角色都有自己的技能，地圖目標會不斷改變交火位置。單場時間短、節奏緊湊，適合連續對戰。免費，不用下載。'],
  ['warbrokers', 'War Brokers', '', 'fps', 'm', '', 1, 'https://warbrokers.io/', '坦克、直升機與步兵同場的大型戰場。', '在大地圖上進行多人對戰，可以駕駛坦克與直升機，也能徒步搶點。載具與步兵互相牽制，隊伍配合比個人擊殺更重要。'],
  ['narrowone', 'Narrow One', 'Pelican Party', 'fps', 'm', '', 1, 'https://narrow.one/', '城堡之間的弓箭手奪旗戰，每一箭都要預判。', '兩隊弓箭手爭奪對方的旗幟。箭有飛行時間與落點，瞄準需要預判；城牆、塔樓與窄道讓路線選擇和準度一樣重要。'],
  ['survev', 'survev.io', '', 'fps', 'm', '', 1, 'https://survev.io/', '縮圈、搜刮、活到最後的 2D 大逃殺。', '俯視角的大逃殺射擊，承襲 surviv.io 的玩法並持續更新。空手落地、搜集武器與護具，在安全區縮小之前佔到有利位置。'],
  ['polytrack', 'PolyTrack', 'Kodub', 'race', 'm', '', 0, 'https://www.kodub.com/apps/polytrack', '追求零點幾秒的 3D 計時賽車，附完整賽道編輯器。', '迴圈、跳台與高速彎道組成的計時賽。失誤就重來，直到跑出理想路線；也能自己蓋賽道，與其他人交換挑戰。'],
  ['smashkarts', 'Smash Karts', 'Tall Team', 'race', 'm', '', 1, 'https://smashkarts.io/', '一邊甩尾一邊開火的卡丁車對戰。', '在小型競技場裡搶道具、互相攻擊，時間內擊殺最多的人獲勝。單場很短，可以開私人房與朋友對戰。'],
  ['openfront', 'OpenFront', 'OpenFront 團隊', 'rts', 'l', '', 1, 'https://openfront.io/', '上百人搶同一張世界地圖的即時戰略。', '從一個據點擴張成國家，建造城市、港口與飛彈基地，並在結盟與背叛之間找到時機。有自由混戰、團隊戰與排名模式。瀏覽器版免費。'],
  ['generals', 'generals.io', 'MUGA Gaming', 'rts', 'm', '', 1, 'https://generals.io/', '戰爭迷霧下的極速攻防，找到對方將軍就贏。', '在格子地圖上擴張領地、調動兵力，並判斷對手將軍的位置。有 1v1 天梯、團隊戰與自訂地圖，規則一分鐘就懂，差距全在效率。'],
  ['freeciv', 'Freeciv-web', 'Freeciv 開源社群', 'rts', 'l', '', 1, 'https://play.freeciv.org/', '從一座城市開始，帶領文明走過數千年的回合制策略。', '開源的 4X 策略遊戲：探索地圖、擴張城市、研究科技、經營外交或發動戰爭。可以單人對電腦，也能多人對戰。一局通常要好幾個小時。'],
  ['travian', 'Travian: Legends', 'Travian Games', 'rts', 'l', '', 1, 'https://www.travian.com/', '與聯盟一起經營村莊、協同出兵的長局戰爭策略。', '選擇部族、發展資源、訓練軍隊，並透過聯盟分工與外交爭奪世界。每個伺服器都有明確的終局，一輪往往歷時數月。\n\n免費遊玩，有付費加速。需要註冊帳號。'],
  ['lichess', 'Lichess', '非營利組織 Lichess', 'mind', 'l', '', 1, 'https://lichess.org/', '完全免費、沒有廣告的西洋棋。', '可以對電腦、配對真人，或傳連結給朋友。另有戰術題、對局分析與錦標賽，從初學到高段都適用。不註冊也能下。'],
  ['tetrio', 'TETR.IO', 'osk', 'mind', 'm', '', 1, 'https://tetr.io/', '消行就是攻擊。手速與堆疊的正面對決。', '線上方塊堆疊對戰，把垃圾行送給對手。TETRA LEAGUE 是 1v1 排名配對，也有單人衝刺與多人房，操作參數可以細調。'],
  ['geoguessr', 'GeoGuessr', 'Anton Wallén', 'mind', 'm', '', 1, 'https://www.geoguessr.com/', '從街景判斷自己身在世界何處。', '觀察路標、植被、建築與太陽方向，在地圖上標出位置。可以單人練習或與人對戰。免費遊玩有次數限制，需要註冊帳號。'],
  ['showdown', 'Pokémon Showdown', 'Smogon 社群', 'mind', 'l', '', 1, 'https://pokemonshowdown.com/', '不用練等，直接比組隊與預判的對戰模擬器。', '玩家社群製作的寶可夢對戰模擬器。可以使用隨機隊伍立刻開打，也能自己配招組隊。勝負取決於配置、換場與讀心。'],
  ['flyff', 'Flyff Universe', 'Gala Lab', 'mmo', 'l', 'y', 1, 'https://universe.flyff.com/', '能在天空飛行的 3D 多人線上角色扮演，電腦與手機共用同一個角色。', '2005 年的經典線上遊戲，以網頁技術重新製作。選擇職業、組隊打怪、加入公會，升到一定等級後就能飛行移動。\n\n免費遊玩，商城有付費道具。需要註冊帳號。'],
  ['hordes', 'Hordes.io', '', 'mmo', 'l', '', 1, 'https://hordes.io/', '以陣營對抗為核心的 3D 多人線上角色扮演。', '選定職業與陣營後直接進入開放世界，組隊練功、交易裝備，再投入大規模的陣營戰。引導很少，適合喜歡自己摸索的玩家。'],
  ['steinworld', 'Stein.world', '', 'mmo', 'l', '', 1, 'https://stein.world/', '重視任務與生活技能的 2D 奇幻線上世界。', '完成任務、學習職業技能、製作裝備，並與其他玩家一起挑戰地城。戰鬥是即時操作，不是掛機。'],
  ['vampire', 'Vampire Survivors', 'poncle', 'solo', 'm', '', 0, 'https://poncle.itch.io/vampire-survivors', '在無盡的夜襲中存活，並一步步組出自己的武器搭配。', '你只控制移動，武器會自動攻擊。每次升級都要在幾種強化之間取捨，組合得當，畫面會從狼狽逃命變成全面壓制。\n\n這是作者提供的網頁試玩版，一輪約半小時。'],
  ['celeste', 'Celeste Classic', 'Maddy Thorson、Noel Berry', 'solo', 'm', '', 0, 'https://maddymakesgamesinc.itch.io/celesteclassic', '精準的登山平台跳躍，完整版《Celeste》的原型。', '只有跳躍、衝刺與攀牆三個動作，關卡設計卻層層推進。每次失敗都會立刻重來，適合願意反覆琢磨的玩家。\n\n操作：方向鍵、X、C。'],
  ['dcss', 'Dungeon Crawl Stone Soup', 'DCSS 開發團隊', 'solo', 'l', 'n', 0, 'https://crawl.develz.org/play.htm', '持續開發多年的開源傳統 roguelike，深度極高。', '選擇種族與職業，深入隨機生成的地城取回寶珠。死亡就是重新開始，每個決定都有份量。官方頁面會引導你連到最近的線上伺服器。'],
  ['backpackhero', 'Backpack Hero', 'Thejaspel', 'solo', 'm', '', 0, 'https://thejaspel.itch.io/backpack-hero', '背包怎麼擺，就決定你有多強的 roguelike。', '武器、護甲與藥水都佔據背包空間，相鄰關係會影響效果。每場戰鬥之後重新整理，在有限的格子裡找出最好的組合。\n\n這是作者提供的網頁版，一輪約一小時。'],
  ['dieinthedungeon', 'Die in the Dungeon CLASSIC', 'Alarts 等人', 'solo', 'm', '', 0, 'https://alarts.itch.io/die-in-the-dungeon', '以骰子取代卡牌的回合制牌組構築。', '把攻擊、防禦與強化骰放上棋盤，位置與點數互相影響。一路上替換與升級骰子，找出能打穿整座地城的組合。一輪約半小時。'],
  ['slaytheweb', 'Slay the Web', 'oskarrough', 'card', 'm', '', 0, 'https://www.slaytheweb.cards/', '一張一張撿牌，組出能爬到塔頂的牌組。', '開源的單人牌組構築 roguelike，玩法參考《Slay the Spire》。沿著地圖選路線，每打贏一場就挑一張新牌，牌組的方向由你決定。程式碼以 AGPL 授權公開。'],
  ['dominion', 'Dominion Online', 'Shuffle iT', 'card', 'l', '', 1, 'https://dominion.games/', '牌組構築類型的始祖，官方授權網頁版。', '桌遊《Dominion》的官方網頁版。從一副小牌開始，每回合買進新的行動與財寶牌，邊打邊改造自己的牌組。可以與真人對戰。\n\n基本版卡牌免費，擴充要付費訂閱。介面支援中文。'],
  ['superautopets', 'Super Auto Pets', 'Team Wood Games', 'card', 'm', '', 1, 'https://teamwood.itch.io/super-auto-pets', '動物隊伍自動開打，不用趕時間的自走棋。', '用有限的金幣挑選動物、餵食物、安排站位，然後看隊伍自動對戰。對手是其他玩家的隊伍，但沒有倒數計時，可以慢慢想。免費遊玩，有付費擴充。'],
  ['bloxd', 'Bloxd.io', 'Bloxd', 'box', 'l', 'y', 1, 'https://bloxd.io/', '方塊世界裡蓋東西、生存，或直接開戰。', '多人方塊沙盒。創造與生存模式可以自由蓋東西，另外還有起床戰爭、空島戰爭、跑酷等玩家對戰模式。支援鍵盤滑鼠與觸控。免費遊玩。'],
  ['townscaper', 'Townscaper 網頁版', 'Oskar Stålberg', 'box', 'm', '', 0, 'https://oskarstalberg.com/Townscaper/', '點一下海面，長出一座小鎮。', '沒有目標也沒有失敗的蓋城玩具。放下彩色方塊，它會自動長成房子、拱門、階梯和庭院。這是作者提供的免費網頁試玩版，可以蓋的範圍比完整版小。'],
  ['basketballgm', 'Basketball GM', 'ZenGM', 'sport', 'l', 'y', 0, 'https://play.basketball-gm.com/', '當籃球隊總經理，打造你的王朝。', '管理球隊的選秀、交易、薪資與陣容，球季想模擬幾年都可以。完全免費，不用註冊，沒有付費加速。進度存在你自己的瀏覽器裡，換裝置不會同步。'],
  ['fallenlondon', 'Fallen London', 'Failbetter Games', 'rpg', 'l', 'y', 0, 'https://www.fallenlondon.com/', '倫敦被蝙蝠偷走了，你在地底展開新的人生。', '以文字為主的開放世界 RPG，背景是沉入地底的維多利亞時代倫敦。每天有固定的行動次數，用選擇累積能力、解開故事。全英文，文字量很大。\n\n免費遊玩，部分故事需要付費。'],
  ['adarkroom', 'A Dark Room', 'Doublespeak Games', 'adv', 'm', '', 0, 'https://adarkroom.doublespeakgames.com/', '從點燃一堆火開始，慢慢發現外面的世界。', '極簡的文字冒險。一開始只有一間冷冰冰的房間和一個按鈕，接著會長出村莊、探索與戰鬥。最好什麼都別查，直接開始。免費且開源，有繁體中文。'],
].map((a, i) => ({ gid: 'link-' + a[0], title: a[1], studio: a[2], cat: (SUB[a[0]] || a[3]).split('.')[0], sub: (SUB[a[0]] || '').split('.')[1] || '', login: (FACT[a[0]] || ',').split(',')[0], pay: (FACT[a[0]] || ',').split(',')[1], video: VIDEO[a[0]] || '', size: a[4], phone: a[5], multi: !!a[6], url: a[7], tag: a[8], desc: a[9], ctrl: '', rank: 'none', at: -i, ver: 1, pick: true, ...(SHOTS[a[0]] ? { shots: Array.from({ length: SHOTS[a[0]][0] }, (_, k) => `shots/${a[0]}-${k + 1}.webp`), credit: SHOTS[a[0]][1] } : {}) }));
const FOCUS = ['link-summongorge', 'link-weekendmarket', 'link-minguo', 'link-xiuxian', 'link-loststorm', 'link-openfront', 'link-cayley', 'link-serversurvival', 'link-freeciv'];
