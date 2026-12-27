// Sprocade：分類與入口。遊戲畫面只放授權允許使用的真實截圖；其他遊戲用 Sprocade 自己畫的主題示意圖，並標明「示意圖」。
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
  party: ['派對多人', { io: '.io 對戰', room: '開房同樂', coop: '合作' }] };
// 舊分類代號對照
const OLD_CATS = { mmo: 'rpg', solo: 'act' };
const SUB = { fifthelement: 'rts.td', hunterstory: 'rpg.arpg', survivor3d: 'act.horde', fairygarden: 'sim.idle', tunnelbaby: 'race.drive', mangarumble: 'act.horde', manjusaka: 'rpg.arpg', realmdestiny: 'rpg.turn', twilightquest: 'rpg.mmo', lastbreath: 'card.duel', thunderfront: 'fps', fatcat: 'sport.ball', morningalley: 'sim.biz', ridgerush: 'race.time', pawpaw: 'act.horde', tofu: 'music.beat', meowcity: 'party.room', permission: 'party', waterballoon: 'party.room', pigletpop: 'mind.puzzle', onestrokecat: 'mind.puzzle', summongorge: 'rpg.arpg', weekendmarket: 'sim.biz', minguo: 'rpg.arpg', xiuxian: 'sim.idle', taiwan368: 'rts.ally', goddess: 'rts.td', mahjongarcana: 'mind.board', honghuang: 'rts.turn', headless: 'rpg', darkloot: 'act.horde', starcore: 'rts.turn', loststorm: 'rpg.arpg', serversurvival: 'rts.td', cayley: 'sim.fly', hexgl: 'race.time', survev: 'fps.br', openfront: 'rts.live', freeciv: 'rts.turn', lichess: 'mind.board' };
// 真實遊戲截圖：[張數, 授權說明]
const SHOTS = {
  fifthelement: [6, '作者提供'],
  hunterstory: [5, '作者提供'],
  survivor3d: [5, 'Sprocade 試玩時截取'],
  fairygarden: [5, '作者提供'],
  tunnelbaby: [7, '作者提供'],
  mangarumble: [3, '作者提供'],
  manjusaka: [5, '作者提供'],
  realmdestiny: [6, '作者提供'],
  twilightquest: [6, '作者提供'],
  lastbreath: [1, '遊戲標題畫面'],
  thunderfront: [6, '作者提供'],
  fatcat: [7, '作者提供'],
  morningalley: [5, '作者提供'],
  ridgerush: [6, '作者提供'],
  pawpaw: [3, '作者提供的角色與場景圖，不是實際遊玩畫面'],
  tofu: [5, '作者提供'],
  meowcity: [7, '作者提供'],
  permission: [4, '作者提供'],
  waterballoon: [5, '作者提供'],
  pigletpop: [5, '作者提供'],
  onestrokecat: [5, '作者提供'],
  summongorge: [5, '作者提供'],
  weekendmarket: [8, '作者提供'],
  minguo: [6, '作者提供'],
  xiuxian: [7, '作者提供'],
  taiwan368: [5, '作者提供'],
  pokevault: [5, '作者提供'],
  goddess: [6, '作者提供'],
  mahjongarcana: [1, '遊戲標題畫面'],
  honghuang: [1, '遊戲標題畫面'],
  headless: [5, '作者提供'],
  darkloot: [5, '作者提供'],
  starcore: [5, '作者提供'],
  fogharbor: [5, '作者提供的角色與場景圖，不是實際遊玩畫面'],
  loststorm: [3, 'The Lost Storm 專案官方截圖，MIT 授權'],
  openfront: [2, 'OpenFront 官方截圖，CC BY-SA 4.0，經裁切'],
  freeciv: [1, 'Freeciv-web 專案截圖，AGPL 授權專案'],
  serversurvival: [1, 'Server Survival 專案官方截圖，MIT 授權'],
  cayley: [1, 'Cayley 專案官方截圖，MIT 授權'],
  hexgl: [1, 'HexGL 遊戲畫面，MIT 授權專案'],
  survev: [1, 'survev.io 遊戲畫面，GPL 授權專案'],
  lichess: [1, 'Lichess 棋盤畫面，AGPL 授權專案，經裁切'] };
// 只有示意圖的遊戲：拿到作者提供或授權允許的截圖後，從這裡移除並加到 SHOTS
for (const k of ''.split(' ').filter(Boolean)) SHOTS[k] = [1, '示意圖由 Sprocade 繪製，不是實際遊戲畫面'];
// 註冊與費用 [註冊 y/n, 費用 n=免費 p=免費含付費內容 y=付費]；不確定就留空，不標示
const FACT = { fifthelement: 'n,n', hunterstory: 'n,n', survivor3d: 'n,n', fairygarden: 'n,n', tunnelbaby: 'n,n', mangarumble: 'n,n', manjusaka: 'n,n', realmdestiny: 'n,n', twilightquest: 'y,n', lastbreath: 'n,n', thunderfront: 'n,n', fatcat: 'n,n', morningalley: ',', ridgerush: 'n,n', pawpaw: 'n,n', tofu: 'n,n', meowcity: 'y,n', permission: 'n,n', waterballoon: 'n,n', pigletpop: 'n,n', onestrokecat: 'n,p', summongorge: 'n,n', weekendmarket: 'n,n', minguo: 'n,n', xiuxian: 'y,n', taiwan368: 'y,n', fogharbor: 'n,n', pokevault: 'n,n', goddess: 'n,n', mahjongarcana: 'n,n', honghuang: 'n,n', headless: 'n,p', darkloot: 'n,p', starcore: 'n,n', loststorm: 'n,p', serversurvival: 'n,n', cayley: 'n,n', hexgl: 'n,n', openfront: ',p', freeciv: ',n', lichess: 'n,n' };
// 宣傳影片網址（YouTube、Vimeo、Bilibili），格式：代號: 'https://…'
// 換過圖的遊戲：版本加一，瀏覽器才不會繼續顯示舊圖
const SHOTVER = { summongorge: 2, headless: 2, darkloot: 2, starcore: 2 };
const VIDEO = { tunnelbaby: 'https://guaibaobao.squibble37.workers.dev/sprocade/video.mp4', twilightquest: 'https://twilight-quest.smoothalto32.chatgpt.site/sprocade/video.mp4', morningalley: 'https://morning-toast.chummyfoal32.chatgpt.site/sprocade/video.mp4', waterballoon: 'https://tidepop-island-7pv.fernyboot512.chatgpt.site/sprocade/video.mp4', goddess: 'https://goddess-press.kpopfight.com/files/video.mp4', headless: 'https://www.youtube.com/shorts/ViNZAFHonzI', darkloot: 'https://www.youtube.com/shorts/OBqmmWRibfE', starcore: 'https://www.youtube.com/shorts/iyKhqlTZEgw' };
// 上架日期（台灣時間），越新排越前；7 天內會出現在首頁「本週新上架」
const ADDED = { fifthelement: '2026-12-27', hunterstory: '2026-12-27', survivor3d: '2026-12-27', fairygarden: '2026-12-27', tunnelbaby: '2026-12-27', mangarumble: '2026-12-27', manjusaka: '2026-12-27', realmdestiny: '2026-12-27', twilightquest: '2026-12-27', lastbreath: '2026-12-27', thunderfront: '2026-12-27', fatcat: '2026-12-27', morningalley: '2026-12-27', ridgerush: '2026-12-27', pawpaw: '2026-12-27', tofu: '2026-12-27', meowcity: '2026-12-27', permission: '2026-12-27', waterballoon: '2026-12-26', pigletpop: '2026-12-26', onestrokecat: '2026-12-26', mahjongarcana: '2026-12-26', honghuang: '2026-12-26', headless: '2026-12-26', darkloot: '2026-12-26', starcore: '2026-12-26', goddess: '2026-12-26', pokevault: '2026-12-26', taiwan368: '2026-12-26', fogharbor: '2026-12-26', xiuxian: '2026-12-26', minguo: '2026-12-26', weekendmarket: '2026-12-26' };
const LINKS = [
  // gid, 名稱, 作者, 類型, 篇幅(m/l), 手機(y/n/空), 多人, 網址, 一句話, 介紹
  ['summongorge', '幻風靈谷', '', 'rpg', 'l', 'y', 1, 'https://summon-gorge.github.io/', '帶著七種屬性的靈魂一起戰鬥的 2D 像素動作 RPG。', '2D 橫向捲軸即時動作 RPG。從劍士、弓箭手、盜賊、法師選一個職業，帶著會進化的屬性靈魂打怪、練等、轉職、挑戰巨大王，還有衝裝、寵物和兩百多件時裝。適合長期養成。\n\n電腦用鍵盤，手機有觸控按鈕。\n\n可以遇到其他玩家、聊天、加好友和組隊；怪物目前各打各的，組隊副本的隊友由電腦操作。\n\n封測期間完全免費，每個角色送 10,000 點，儲值還沒開放。不註冊也能玩，進度存在這個瀏覽器；用信箱註冊後會存到雲端，換手機、換電腦都能繼續。\n\n有問題或想找隊友，歡迎加入下面的 Discord 社群。'],
  ['weekendmarket', '週末市集', '', 'sim', '', 'y', 0, 'https://claude.ai/artifact/4Mmh6NA3Lrvy1g8GbUnUod', '走進可愛的 3D 市集，換造型、逛五個主題街區、進店挑商品，還能自己開店。', '第一人稱 3D 逛街遊戲。先換造型，再逛生活小街、二手市集、百貨商城、3C 專賣街和服裝大道，走進店裡看商品，體驗購物籃、下單和退貨。\n\n也能上傳照片開一間自己的店。外部玩家開的店只存在自己的瀏覽器。\n\n電腦用 WASD 走路、Shift 跑步、拖曳畫面轉頭，手機用搖桿。沒有關卡，可以自由逛。\n\n目前是測試版，付款不會扣錢，免費玩，不用另外註冊遊戲帳號。'],
  ['minguo', '民國亂世', '', 'rpg', 'l', 'y', 1, 'https://ewgre.github.io/wars-in-the-early-Republic-of-China/play/', '民國軍閥混戰的 3D 開放世界：從一匹馬、一把大刀開始，招兵買馬、攻城掠地。', '民國十一年，軍閥割據。在涵蓋整個中國的 3D 開放世界裡騎馬、開車、出海，招募部下、跑商、接任務或投靠一方勢力，帶兵打會戰、炸開城牆攻下城池，最後一統天下。可存檔的長篇遊戲。\n\n電腦用鍵盤滑鼠，手機有觸控按鍵。可以用邀請連結，最多四人連線。\n\n有戰爭暴力內容。\n\n免註冊、免費，網頁上的贊助完全自願。第一次需要下載約 75 MB，手機建議用 Wi-Fi。'],
  ['xiuxian', '求仙路', '', 'sim', 'l', 'y', 1, 'https://xiuxian-idle.a0988952591.chatgpt.site/', '拜入宗門、研習百藝，搭配功法挑戰五百層試煉之塔。', '放置型修仙遊戲。離線也會累積修為，從鍛體一路修到九轉聖人。可以安排功法的出招順序、闖秘境、煉丹煉器，也能在玩家坊市交易。\n\n開局從劍修、方士、法士、散修中選一條路，選定後不能更換。\n\n免費遊玩，需要用信箱註冊。請不要使用和其他網站相同的密碼。'],
  ['taiwan368', '佔領台灣大作戰', '南投戰神', 'rts', 'l', 'y', 1, 'https://taiwan-368.yceng916.workers.dev/', '全台灣 368 鄉鎮市區同一張地圖開戰，守家鄉、搶首都當縣市長！', '台灣 368 鄉鎮市區的多人連線領土戰。依家鄉選擇縣市，和同縣市的玩家一起派兵攻打鄰區、搶下首都當縣市長，還能任命區長、結盟投票。\n\n週六、週日有大型國戰，另有東沙島、太平島、地標加成、商城道具與外觀。含兩岸戰爭題材。\n\n每天 08:00 到 24:00 開戰，只開放台灣、香港、澳門的網路連線。\n\n免費遊玩，沒有付費儲值，需要註冊帳號。請不要使用和其他網站相同的密碼。'],
  ['fogharbor', '霧港行動', 'DingLab', 'fps', '', 'y', 0, 'https://dinglabtw.com/shooter/', '守住信標的雙搖桿射擊，打開就能玩。', '守住信標的雙搖桿射擊遊戲。主角嵐獨自出戰，敵人分波進攻，隊友會在後面的關卡加入幫忙。\n\n左搖桿移動，右搖桿瞄準射擊，手機和電腦都能玩，手機建議橫放。\n\n免費、不用註冊，網頁上有廣告。'],
  ['pokevault', 'POKÉVAULT 抽卡模擬器', '小市民卡牌日記', 'card', 'l', 'y', 1, 'https://pokevault-oripa.pages.dev/', '免費抽虛擬寶可夢卡，抽完告訴你真錢會虧多少的戒賭模擬器。', '用虛擬點數抽卡池、開卡盒卡包、挑戰 RUSH，看看換成真錢會虧多少。還能收集圖鑑、用熔爐合成、挑戰道館與擂台、玩小遊戲。手機和電腦都能玩。\n\n這是模擬抽卡，不涉及真錢：免費、不用儲值、不用註冊，點數和卡片不能兌換。網站上的贊助為自願，不會換到任何獎勵。\n\n非官方作品，與寶可夢及其權利人沒有關係。內容與版權由作者自行負責。'],
  ['goddess', '女神不能倒', 'Hoshi', 'rts', 'm', 'y', 1, 'https://goddess.kpopfight.com/?s=sprocade', '四個人守住一尊女神像，24 位英雄，打開網頁就能玩。', '四人合作的防守動作遊戲。怪物從三條路衝向女神像，四個人分頭擋住，撐過 40 波就算守住，每十波會有四隻大王一起來。\n\n目前開放 24 位英雄，局內可以買裝備並合成。一場大約 20 分鐘。\n\n手機和電腦都能玩。開房把房號給朋友就能連線，缺人由 AI 隊友補上，也能單人玩。\n\n測試期間免費，沒有付費項目，不用註冊；想在換裝置後保留進度，可以選擇登入。角色大圖以 AI 生成。'],
  ['mahjongarcana', 'Mahjong Arcana', 'Yusong7240', 'mind', 'l', 'y', 0, 'https://claude.ai/artifact/69PVXHUfmbMpi8cBhEfNmA', '打台灣 16 張麻將，召喚傳說生物，搶下整片大陸。', '中世紀奇幻風的台灣 16 張麻將。選一位領主，和三名電腦對手打牌：胡牌就能割下對手的領地，牌裡的魔力可以召喚 40 種生物、施放法術，再指揮軍隊攻城。\n\n每 5 局會發生大陸事件，最後領地分數最高的人獲勝。一場可選 15、30 或 50 局，30 局約一小時。\n\n單人遊玩，附新手引導與規則書，可以存檔。\n\n作者標示：免費、不用註冊，沒有收費項目。'],
  ['honghuang', '洪荒志：三皇五帝', '', 'rts', 'l', 'y', 0, 'https://claude.ai/artifact/1Rhm936eAUPBAeTzWJ1Vka', '上古神話策略：率黃帝、炎帝或蚩尤的部族，治城、出征、單挑、舌戰。', '以三皇五帝傳說為背景的回合制策略遊戲。從一座城邑起步，自己選地蓋農田與工坊、招攬人物、研究技術，再率軍在六角格地圖上攻城略地。\n\n武將可以騎神獸進行 3D 單挑，也能在火堆前舌戰。可選三方或八方勢力開局，圖鑑收錄 153 位人物。\n\n沒時間玩長局，可以試一分鐘單挑或九連戰闖關。電腦和手機都能玩。\n\n作者標示：免費、不用註冊，沒有收費項目。目前是試玩版。'],
  ['headless', '無頭勇者尋頭記', '小渣遊戲網', 'rpg', 'l', 'y', 0, 'https://muse.ai/s/wu-tou-yong-zhe-xun-tou-ji-zf7icyf9xaxjxl/Qdx_V5zhukmrxJo58V11jE7lhf7Dz5CZLt8x_BczjNg', '離線掛機的尋頭冒險，精靈露露陪無頭勇者闖四個難度、200 章，找回自己的頭。', '離線掛機 RPG，粵語介面。四個難度各 50 章、每章 30 波，有精英怪與 Boss 戰、165 種天賦、12 個裝備部位、露露 12 階進化，還有每日每週任務、週 Boss、戰力排行榜與世界聊天。\n\n【收費說明】遊戲內有付費項目：儲值鑽石、月卡（遊戲畫面標示 $78），以及時裝抽取。作者表示目前是免費測試，不會收錢；之後可能改為收費，付款前請先看清楚。\n\n不用註冊就能玩。'],
  ['darkloot', '暗黑打寶爽', '小渣遊戲網', 'act', 'l', 'y', 0, 'https://muse.ai/s/da-bao-game-oxx7hvw3xpmxoq/yRCbcZ2nhR03EulG_TLB6rPE0jO4BpjmR-C1uEpeTmM', '虛擬搖桿即時地城打寶，一路刷裝備挑戰第 100 層的暗黑君王。', '即時動作打寶 RPG，粵語介面。用虛擬搖桿或點擊移動，每 3 層有 Boss，劇情主線到第 100 層，之後還有無盡模式。四級難度、詞綴怪物、地城事件、五名角色，另有每日任務、排行榜與世界聊天。\n\n【收費說明】遊戲內有付費項目：HK$8 新手禮包、HK$38 支援者禮包、儲值鑽石、月卡，以及角色抽取。作者表示目前是免費測試，遊戲內也寫明付款尚未開通；之後可能改為收費，付款前請先看清楚。\n\n不用註冊就能玩。'],
  ['starcore', '機械人大戰：星核戰線', '小渣遊戲網', 'rts', 'l', 'y', 0, 'https://muse.ai/s/ji-jie-ren-da-zhan-2-xvg7hvxgxoxsxvxp9/FMj9A1LcapT2SJ4KETkrLslM0qhJJ1cWpwuHmkiDA_E', '50 話的回合制機甲戰棋，八位駕駛員迎戰緋紅魔神軍團。', '回合制戰棋 SRPG，粵語介面。50 話、五個篇章的劇情，8 位駕駛員可以選擇出擊，有精神指令、戰鬥分鏡演出、機體 20 段改裝、人物關係圖、Boss 排行榜與每日自由戰，中途可以存檔。沒有自動戰鬥。\n\n作者標示：免費、不用註冊，沒有收費項目。'],
  ['onestrokecat', '曼赤肯的一筆畫大冒險', '王又鋐', 'mind', 'l', 'y', 0, 'https://muse.ai/s/man-chi-ken-de-yi-bi-hua-da-mou-xian-xum6xoxd2x0xksd8/z8nu-4ai7IwokJvI0bMd8gKHp63G_PBaJ18R1oqQf5E', '灰藍短腿貓一筆畫走遍 300 關，還有每日挑戰和排行榜。', '一筆畫解謎遊戲。從貓咪出發，拖曳畫出一條不重複的路，把每一格都走滿就過關。共 300 關、10 個世界，棋盤會越來越大，逐步加入貓窩終點、魚乾順序、方向格與傳送門。有星星評分、每日挑戰、成就與排行榜。\n\n【收費說明】遊戲內有付費項目：VIP 月卡 NT$90、年卡 NT$590、終身 NT$990，以及禮包和提示包等道具。商店寫明目前是測試版，購買是模擬的，不會真的扣款；正式版的月卡和年卡會自動續訂，付款前請先看清楚。\n\n遊戲內有廣告版位，看廣告可以換提示。\n\n不用註冊就能玩，手機和電腦都可以。'],
  ['pigletpop', '豬仔消消樂 Piglet Pop', 'pigpigg', 'mind', 'l', 'y', 0, 'https://pigpigg.itch.io/piglet-pop', '拖動小動物連成一線，破冰拆木箱的療癒消除遊戲。', '在 8×8 棋盤上拖動小動物交換位置，連成三隻以上就能消除，收集到指定目標就過關。共 300 關、30 章，會遇到冰塊、木箱、鎖鏈和藤蔓，也能合成火箭、炸彈、肉球波和彩虹肉球波連鎖爆發。另有每日挑戰、每日獎勵和星星裝飾，還能在道具試玩模式自由試各種道具。\n\n打開後按「Run game」開始。一開始是英文介面，可以在設定（Settings）改成繁體中文。\n\n遊戲內有看廣告多走 5 步的按鈕，目前是模擬廣告。\n\n免費、不用註冊，手機和電腦都能玩。'],
  ['waterballoon', '水球大亂鬥｜泡泡灣', '', 'party', 'm', 'y', 1, 'https://tidepop-island-7pv.fernyboot512.chatgpt.site/', '用水球封路，趁對手受困的 4 秒戳破泡泡！', '每局限時 3 分鐘的水球對戰。放水球炸開木箱、搶道具，用連鎖水柱困住對手，再趁對手受困的 4 秒戳破泡泡。\n\n單機可以反覆挑戰電腦或花園首領。登入後可以開房，支援 2 到 8 人對戰。手機和電腦都能玩，電腦用方向鍵移動、空白鍵放水球。\n\n作者標示：完全免費。單機不用註冊，按「單機免登入」就能開始；連線對戰需要註冊帳號，請不要使用和其他網站相同的密碼。'],
  ['tofu', '別碰百頁豆腐', '鴨鴨', 'music', 'm', 'y', 0, 'https://sheepbyaatofu.netlify.app/', '夾起滷豆干、千萬別碰百頁豆腐的節奏遊戲，越彈越快停不下來。', '台灣滷味攤風格的節奏遊戲。跟著音樂點按落下的深色豆干、按住長條滑塊，千萬別夾到米白色的百頁豆腐。\n\n有 17 首經典曲、每日隨機挑戰、指定曲積分賽、好友房間和全網排行榜，還有皮膚與成就徽章，升級會解鎖更多曲目。\n\n手機用觸控，電腦用 D、F、J、K 四個鍵。換裝置或清除瀏覽器紀錄前，記得先在遊戲裡複製存檔碼。\n\n作者標示：完全免費、不用註冊，填暱稱就能上排行榜。'],
  ['meowcity', '貓咪娛樂城', '小貓愛睡覺z', 'party', 'm', 'y', 1, 'https://meow-city.pages.dev/', '多人即時連線的 3D 貓咪娛樂城，拉霸、百家樂、麻將、打魚機一次玩到。', '【模擬博弈，18 歲以上】只用虛擬籌碼，不能儲值，也不能兌換現金或獎品。\n\n帶著自己的貓咪在三層樓的大廳走動，和其他玩家同桌。一樓有主題拉霸與 21 點；二樓有百家樂、輪盤、骰寶、德州撲克和台灣 16 張麻將；三樓有打魚機、推幣機和賓果。另有服裝商城和每日排行榜。\n\n需要用 Google 帳號登入，手機和電腦都能玩。\n\n作者標示：完全免費。模擬的輸贏和真實賭博不同，請不要因此去玩真錢賭博。'],
  ['permission', '許可審批局', 'Fictional Formalities', 'party', 'l', '', 1, 'https://fictionforms.life/department-of-permission', '假裝是公務員，為陌生人的生活小事投下一票。', '走進虛構的公家機關，讀陌生人的申請與呼籲，選擇批准、駁回或存疑，投完票再看看大家怎麼選。也可以匿名提出自己的問題。\n\n案件由網友投稿，會持續更新，有些內容可能不適合兒童。投稿會公開，請不要寫個人資料。這不是有法律效力的審批。\n\n作者標示：投票免費、不用註冊；想保留紀錄可以選擇登入。'],
  ['fifthelement', '第五元素：晶核守衛', '', 'rts', 'l', 'y', 0, 'https://claude.ai/artifact/5AdPNLfron8NBCh2bhfpS4', '3D 元素塔防：蓋塔、融合元素，在 40 波怪物手中守住晶核。', '怪物從傳送門沿著石板路走向晶核。在草地上蓋火、水、風、土四種元素塔，用金幣升級，把牠們擋在半路上。\n\n元素之間會相剋。塔升到 3 級後，可以用元素精華融合另一個元素，做出雷電、熔岩、暴雪和第五元素等進階塔。另外還有隕石術、冰封，以及能永久強化所有塔的元素祭壇。\n\n共 40 波，每 5 波有一隻 Boss，分簡單、普通、困難三種難度，通關後可以挑戰無盡模式。一輪約 30 分鐘以上。\n\n用點選操作，手機和電腦都能玩，電腦另有快捷鍵。單人遊玩。\n\n作者標示：免費、不用註冊。'],
  ['hunterstory', 'Hunter Story', 'FlyingFly', 'rpg', 'l', 'y', 0, 'https://verse8.io/s6y4o7N', '按住蓄力、放開射箭，一路打怪升級的橫向射擊養成遊戲。', '2D 橫向射擊養成遊戲，英文介面。按住左鍵蓄力，放開就射箭。打怪升級後可以學技能、買更好的弓，再挑戰更強的怪物和 Boss，共約 100 關。\n\n遊戲放在 Verse8 平台，電腦和手機都能玩。\n\n作者標示：免費、不用註冊。沒登入時，進度只存在瀏覽器裡，清掉就會消失；登入 Verse8 帳號可以在電腦和手機之間同步。註冊時請不要使用和其他網站相同的密碼。\n\n【聲明】作者表示這是楓之谷風格的遊戲，部分關卡也用了《楓之谷》的角色名稱。這不是《楓之谷》的官方作品，相關權利屬於原權利人；如有疑慮，可以隨時要求移除連結。'],
  ['survivor3d', '倖存者遊戲3D試玩版', '恆春小河', 'act', 'm', 'y', 0, 'https://muse.ai/s/xing-cun-zhe-you-xi-3dshi-wan-ban-xgt77pxz6xdxlxla/Io-nTtJdbe3uIswMsXaRtlzzWtXmDTW9JabgAMhU2gk', '武器自動攻擊，你專心走位。十個職業的 3D 割草生存遊戲，沒有廣告也沒有課金。', '3D 俯視角的割草生存遊戲。從十個職業選一個，角色會自動攻擊，你負責走位；升級時三選一，最多帶 4 種武器，練滿還能進化。被包圍時可以放全螢幕大招清場。\n\n試玩版開放前 10 關，每關 10 分鐘，第 5 關和第 10 關有魔王。有三種難度和三級畫質，掉幀時會自動降低畫質。\n\n手機用左下角的搖桿移動，電腦用 WASD 或方向鍵，空白鍵或 Q 放大招。\n\n遊戲會自動存檔，進度只存在這台裝置的瀏覽器，清除瀏覽器資料就會消失。\n\n作者標示：免費、不用註冊，沒有廣告和課金。'],
  ['fairygarden', '精靈花園物語', '小渣遊戲網', 'sim', 'l', 'y', 0, 'https://muse.ai/s/jing-ling-he-cheng-da-mou-xian-xqd7jxzxuxsxyoixw/wD4QzdsZgNa73OJQkPCZOUNVAlQGW5QeZV-P-jGhC6M', '把相同的精靈合成進化，養出 15 階神獸，佈置自己的花園和家園。', '休閒的合成放置遊戲，粵語介面。拖曳或點選兩隻相同的精靈就能合成進化，從圓圓史萊姆一路養到第 15 階的星空神獸，還有機會合出產金更多的閃光精靈。\n\n精靈會自動產金幣，離線也有收益，最多累積 6 小時。可以把精靈放到花園散步、用家具佈置兩個房間，還有客人訂單、每日任務、圖鑑、排行榜和週末限定精靈。合成到最高階後可以轉生，重新開始並提高產量。\n\n每天可以免費轉蛋一次，再抽要用遊戲裡的星星糖，遊戲內有列出機率。\n\n作者標示：免費、不用註冊。'],
  ['tunnelbaby', '雪隧乖寶寶', 'squibble37', 'race', 'm', 'y', 0, 'https://guaibaobao.squibble37.workers.dev/', '雪隧裡都是三寶，你忍得住 3 分鐘不違規嗎？', '從駕駛座視角開車穿過雪山隧道。前後都有人鬼切、急煞、逼車，你要忍住不超速、不亂換車道、保持車距，救護車來了還要讓路。\n\n違規被科技執法拍到，就會參考台灣的交通法規開罰。跑完會結算罰單總額，再給你一個稱號。一趟大約 3 分鐘，每次車流都不同，可以一直挑戰零罰單。\n\n電腦用方向鍵或 WASD 操作油門、煞車和方向盤；手機橫著拿，用畫面上的觸控按鈕。\n\n有閃光畫面，對光敏感的人請留意，左上角的設定可以開啟「減少閃爍」。遊戲情節是虛構的，請勿模仿；罰則僅供遊戲參考。\n\n作者標示：免費、不用註冊。'],
  ['mangarumble', 'MANGA RUMBLE 漫畫大亂鬥', '', 'act', 'l', 'y', 0, 'https://manga-rumble.pages.dev/', '自動出招、專心走位，升級三選一的非官方同人割草生存遊戲。', '漫畫風格的割草生存遊戲。角色會自動攻擊，你專心走位閃避、搭配招式。每次升級從三個選項挑一個，把招式練滿就能覺醒奧義。\n\n作者表示有 12 位以上的可玩角色，提供 5 到 20 分鐘的生存戰、劇情關卡和首領連戰，還有角色養成。\n\n手機拖曳移動，電腦用 WASD 或方向鍵移動、空白鍵放奧義。\n\n作者標示：免費、不用註冊。\n\n這是粉絲自製的非官方、非營利同人作品，與原作及版權方無關，角色權利屬於原權利人。作者表示，權利人如有疑慮會立即下架。'],
  ['manjusaka', '最後的曼珠水月', 'Cipher Kok', 'rpg', 'm', '', 0, 'https://cipherkok.itch.io/manjusakathelastmirage-v30-beta', '切換重劍與鞭劍，迎戰一波波敵人和巨大首領的 2D 像素動作 Roguelite。', '用滑鼠和鍵盤操作的 2D 像素動作 Roguelite，改編自作者的原創奇幻作品《最後的曼珠水月》。你扮演背著大劍的鴉人，在暴虐重劍和絕影鞭劍之間切換，邊閃避邊打退一波波敵人。\n\n每升一級就從三張強化卡選一張，打倒首領後再把點數投入暴風殘影、殘虐暴力、共鳴交響三種專精之一。每 4 波可以進商店補給，每 5 波迎戰一位首領；第一次通關後會開啟星盤。\n\n打開後按「Run game」開始。WASD 或方向鍵移動，滑鼠左鍵攻擊，Q 換武器，空白鍵閃避，R 放絕招。遊戲可以切換語言，部分文字仍會中英夾雜。\n\n目前是 V3.0 測試版，放在 itch.io，免費、不用註冊就能玩。遊戲頁標示部分程式、美術和音效有使用 AI 協助。'],
  ['realmdestiny', '萬界系統：天命重啟', '', 'rpg', 'l', 'y', 0, 'https://realm-destiny-rebirth.hillynylon5.chatgpt.site/', '穿越修仙、末日、魔法與未來世界，覺醒系統，在限時戰鬥中改寫命運。', '穿越到隨機世界的單人劇情 RPG。每一局會隨機進入修仙、末日、魔法或未來科技世界，並覺醒一種系統能力。靠劇情抉擇、修煉、免費十連召喚、技能、神寵和裝備變強，最後迎戰首領。\n\n戰鬥要看準時間：5 秒內選好行動，敵人反擊時在 1 秒內按下防禦。首領血量變低會狂暴，還有隱藏支線和隱藏首領。\n\n速戰約 5 到 15 分鐘，標準約 20 到 45 分鐘，長篇約 45 到 90 分鐘；通關標準或長篇後，會解鎖無盡模式。\n\n手機和電腦都能玩，點選項就能操作，也可以開啟劇情朗讀。\n\n目前是公開測試版。作者標示：免費、不用註冊；召喚和商城只用遊戲內的靈晶，不涉及真實金錢。進度存在這個瀏覽器，清除瀏覽器資料可能會不見，可以在設定下載備份。'],
  ['twilightquest', '暮光冒險紀', '', 'rpg', 'l', 'y', 1, 'https://twilight-quest.smoothalto32.chatgpt.site/game', '武器自由換、技能石自由配，組隊挑戰世界首領的像素 RPG。', '橫向像素風的放置型多人 RPG。沒有固定職業，換一把武器就換一種打法，再用技能石配出四個主動、四個被動技能，角色會自動出招。\n\n可以走遍六境、刷副本、組隊打世界首領，也有公會和競技場。關掉網頁後還會繼續練等，每輪最多 12 小時。手機和電腦都能玩。\n\n【封測說明】目前是刪檔封測，結束後角色、裝備和進度都會清除。要先註冊登入，再報名加入封測。\n\n免費遊玩，作者表示不用課金。註冊時請不要使用和其他網站相同的密碼。'],
  ['lastbreath', '斷氧撲克 Last Breath Poker', '', 'card', 'm', 'y', 0, 'https://claude.ai/artifact/Raw74rAtFB284K8U7UaZ2D', '籌碼就是你的氧氣：在注水的水籠裡，用數字組牌、用謊言活命。', '單人 3D 水下撲克。你和對手被關進注水的水籠，各有 25 枚氧氣當籌碼，五局定生死。\n\n先暗蓋數字牌，再同時翻開，看著彼此的數字下注，最後組成 5 張牌比大小。雙方用到同一張牌會觸發「天災」，輸家要額外放掉氧氣。\n\n三位對手會記住你的下注習慣，換氣的動作也可能是演的。新手模式會自動組牌，熟練後可以自己組。一場大約幾分鐘。\n\n手機和電腦都能玩。籌碼只是遊戲裡的氧氣，不是真錢。有溺水情境，怕水或容易不舒服的人請留意。\n\n規則靈感來自漫畫《噬謊者》，非官方作品；作者說明角色、道具與場景皆為原創。\n\n作者標示：免費、不用註冊。'],
  ['thunderfront', '天雷戰線', '', 'fps', 'm', 'y', 0, 'https://claude.ai/artifact/MY6U7FRJm6Ni4BezKrzv2w', '低多邊形 3D 縱向捲軸射擊，自己飛，或讓 AI 幫你閃彈幕。', '駕駛紅白戰機，飛過海岸、沙漠和落日雲海三個戰區，擊破三座會變換攻擊方式的要塞。\n\n散彈、雷射和連鎖閃電可以切換升級，另有追蹤飛彈、護盾，以及能清場的雷暴。\n\n可以手動操作，也能隨時交給 AI 駕駛。有輕鬆、標準、街機三種難度，打完一輪約 5 分鐘，之後敵人逐輪變強，可以一直挑戰最高分。\n\n手機用手指拖曳；電腦用滑鼠或方向鍵，空白鍵放雷暴，C 切換 AI，P 暫停，M 靜音。\n\n作者標示：完全免費、不用註冊。'],
  ['fatcat', '肥貓殺球 Fat Cat Badminton', '', 'sport', 'm', 'y', 1, 'https://animalsmash.pages.dev/', '肥貓、河馬、小豬、忍者鴨，用屁屁和絕招打一場搞笑 3D 羽球。', '3D 搞笑動物羽球。大肥貓、河馬姐、豬明信、忍者鴨各有一招絕技：重重坐下震倒對手、把球吞掉再噴回去、滿地丟節瓜，或分身瞬移殺球。連續打幾拍集滿氣就能用，打贏蛇王還能解鎖牠。\n\n有台北、貓島、東京、洛杉磯等地圖，每場可選 7、11 或 21 分。可以單人挑戰電腦、兩個人共用一個鍵盤對打，或連線跟朋友、陌生人對戰，還有世界排名。\n\n手機和電腦都能玩。電腦用 WASD 移動、空白鍵跳、F 強擊、G 輕擊、R 放技能。遊戲有屁股噴便便的搞笑特效，可以在設定裡更換或關閉。\n\n作者標示：完全免費、不用註冊。取個名字就能參加排名，名字會公開顯示，請不要用本名；不想取名就按「先玩玩看」。'],
  ['morningalley', '早安巷口', '', 'sim', 'l', 'y', 1, 'https://morning-toast.chummyfoal32.chatgpt.site/', '在台灣早餐店煎蛋餅、煮紅茶，記住每位熟客的口味。', '台灣早餐店的料理經營遊戲。備料後把食材拖下鍋，抓準時機翻面，用平板記下吐司切邊和飲料甜度，再找零出餐。\n\n可以一個人開店，也能雙人連線經營。手機和電腦都能玩。\n\n【費用說明】遊客不用註冊，可以免費試玩三個遊戲日，但不會存檔。第四天起需要註冊並綁定啟動碼；作者還沒公告啟動碼的費用，付款前請先看清楚。\n\n註冊時請不要使用和其他網站相同的密碼。'],
  ['ridgerush', 'RIDGE RUSH 峠線疾走', 'Yanwei Studio', 'race', 'l', 'y', 0, 'https://www.crazygames.com/game/ridge-rush-vpv', '深夜山道 3D 競速：甩尾過彎、尾流超車，讓停播三年的電台重新開播。', '有電台故事的單人 3D 山道競速。在八座山跑完 24 場比賽，再挑戰 25 條世界巡迴路線與八個盃賽，日夜晴雨各有不同。\n\n可以收集 300 款虛構車，升級和換色。有對決、甩尾、計時三種模式，另有每日挑戰。\n\n電腦用 WASD 或方向鍵，煞車加轉向就能甩尾，C 換視角；手機用觸控按鈕。\n\n遊戲放在 CrazyGames，平台上可能會有廣告。\n\n作者標示：免費、不用註冊。'],
  ['pawpaw', 'PawPaw 萌獸倖存者', '造夢者遊戲宇宙', 'act', 'm', 'y', 0, 'https://pawpaw-survivors.itch.io/pawpaw-survivors', '收集萌獸夥伴一起戰鬥的倖存者遊戲，捕捉必定成功。', '用 AI 協助製作的原創遊戲，目前是免費試玩版。你負責走位，生物夥伴會自動戰鬥；遇到的野生生物都能捕捉，而且必定成功。\n\n圖鑑有 30 種原創生物，每種可以往三個方向進化，途中還能融合兩隻夥伴施放爆發技。每場約 5 分鐘，共五個關卡。\n\n打開後按「Run game」開始。支援繁體中文等五種語言，手機單指操作，電腦用 WASD。\n\n作者標示：免費、不用註冊。頁面上的捐贈為自願。'],
  ['loststorm', 'The Lost Storm', 'Margin Systems', 'mmo', 'l', 'y', 1, 'https://theloststorm.com/play/', '四個章節的黑暗奇幻動作 RPG，一打開就能砍。', '等角視角的 3D 動作角色扮演。從刀刃、弩、法杖或重武器中選一條路，在龐大的技能樹裡組出自己的流派，一路打穿四個章節；官方版可以邀最多三位朋友連線合作。電腦和觸控裝置都能玩，不用註冊。目前是公開測試版。'],
  ['serversurvival', 'Server Survival', 'Kostyantyn Pshenychnyy', 'rts', 'm', 'n', 0, 'https://pshenok.github.io/server-survival/', '你是雲端架構師，在 DDoS 攻擊中守住整套系統。', '用防火牆、快取、資料庫和運算節點搭出一座機房，擋住越來越兇的流量與攻擊，同時顧好預算和信譽。有生存模式、25 關戰役和自由沙盒。'],
  ['cayley', 'Cayley', 'Lionel Mora', 'race', 'l', 'n', 0, 'https://lauramionel.github.io/cayley-flight-simulator', '真實地形、即時天氣的瀏覽器飛行模擬。', '九架飛機各自依照公開的幾何與性能資料建模，飛在真實地形與即時天氣之上。座艙儀表可以操作，鍵盤就能飛，也支援搖桿。偏硬派，適合想認真學飛的玩家。'],
  ['hexgl', 'HexGL', 'Thibaut Despoulain', 'race', 'm', '', 0, 'https://hexgl.bkcore.com/play/', '貼地飛行的未來競速，跟時間賽跑。', '駕駛反重力飛行器衝過未來城市賽道。踩上加速帶、閃過護欄，在三圈內刷新自己的最佳時間。需要支援 WebGL 的瀏覽器。'],
  ['survev', 'survev.io', '', 'fps', 'm', '', 1, 'https://survev.io/', '縮圈、搜刮、活到最後的 2D 大逃殺。', '俯視角的大逃殺射擊，承襲 surviv.io 的玩法並持續更新。空手落地、搜集武器與護具，在安全區縮小之前佔到有利位置。'],
  ['openfront', 'OpenFront', 'OpenFront 團隊', 'rts', 'l', '', 1, 'https://openfront.io/', '上百人搶同一張世界地圖的即時戰略。', '從一個據點擴張成國家，建造城市、港口與飛彈基地，並在結盟與背叛之間找到時機。有自由混戰、團隊戰與排名模式。瀏覽器版免費。'],
  ['freeciv', 'Freeciv-web', 'Freeciv 開源社群', 'rts', 'l', '', 1, 'https://freecivweb.org/', '從一座城市開始，帶領文明走過數千年的回合制策略。', '開源的 4X 策略遊戲：探索地圖、擴張城市、研究科技、經營外交或發動戰爭。可以單人對電腦，也能多人對戰。一局通常要好幾個小時。'],
  ['lichess', 'Lichess', '非營利組織 Lichess', 'mind', 'l', '', 1, 'https://lichess.org/', '完全免費、沒有廣告的西洋棋。', '可以對電腦、配對真人，或傳連結給朋友。另有戰術題、對局分析與錦標賽，從初學到高段都適用。不註冊也能下。'],
].map((a, i) => ({ gid: 'link-' + a[0], title: a[1], studio: a[2], cat: (SUB[a[0]] || a[3]).split('.')[0], sub: (SUB[a[0]] || '').split('.')[1] || '', login: (FACT[a[0]] || ',').split(',')[0], pay: (FACT[a[0]] || ',').split(',')[1], video: VIDEO[a[0]] || '', size: a[4], phone: a[5], multi: !!a[6], url: a[7], tag: a[8], desc: a[9], ctrl: '', rank: 'none', at: -i, ver: 1, pick: true, ...(SHOTS[a[0]] ? { shots: Array.from({ length: SHOTS[a[0]][0] }, (_, k) => `shots/${a[0]}-${k + 1}.webp${SHOTVER[a[0]] ? '?v=' + SHOTVER[a[0]] : ''}`), credit: SHOTS[a[0]][1] } : {}) }));
const FOCUS = ['link-summongorge', 'link-weekendmarket', 'link-minguo', 'link-xiuxian', 'link-loststorm', 'link-openfront', 'link-cayley', 'link-serversurvival', 'link-freeciv'];
