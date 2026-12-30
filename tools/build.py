#!/usr/bin/env python3
"""由 catalog.js 產生遊戲頁、多語頁、首頁清單、sitemap.xml、llms.txt。
用法：python3 tools/build.py   需要 node 和 opencc-python-reimplemented
新增遊戲：改 catalog.js、放 shots/，再到 i18n/{en,ja,ko}.txt 各加一行「代號|遊戲名（空白＝原名）|一句話|介紹」。簡體自動轉換。"""
import urllib.parse
import json,re,subprocess,hashlib,os,html,shutil
from urllib.parse import urlparse,parse_qs
import opencc
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
B='https://sprocade.github.io/'
rd=lambda f:open(f,encoding='utf-8').read()
def wr(f,s):
    os.makedirs(os.path.dirname(f) or '.',exist_ok=True);open(f,'w',encoding='utf-8').write(s)
e=lambda s:html.escape(s,quote=True).replace('&#x27;',"'")
J=lambda o:json.dumps(o,ensure_ascii=False).replace('</','<\\/')
md=lambda f:hashlib.md5(open(f,'rb').read()).hexdigest()[:8]
D=json.loads(subprocess.run(['node','-e',"const s=require('fs').readFileSync('catalog.js','utf8');console.log(JSON.stringify(new Function(s+';return {CATS,LINKS,SHOTVER}')()))"],capture_output=True,text=True,check=True).stdout)
CATS,G=D['CATS'],D['LINKS']
SV=lambda g:f'?v={D["SHOTVER"][g["id"]]}' if g['id'] in D['SHOTVER'] else ''
for g in G: g['id']=g['gid'][5:]
cc=opencc.OpenCC('tw2sp').convert
LOGO=re.search(r'<svg.*?</svg>',rd('upload/index.html'),re.S)[0]
CSS=md('g.css')
LANGS=[('zh-Hant','','繁體中文'),('en','en/','English'),('ja','ja/','日本語'),('ko','ko/','한국어'),('zh-Hans','zh-cn/','简体中文')]
OG={'zh-Hant':'zh_TW','en':'en_US','ja':'ja_JP','ko':'ko_KR','zh-Hans':'zh_CN'}
zh=dict(home='所有遊戲',up='上傳遊戲',enter='進入遊戲',about='遊戲介紹',facts='遊戲資料',more='你可能也想玩',
 title='{t}｜{c}網頁遊戲，免下載就能玩 - Sprocade',desc='{t}：{g}免下載，打開瀏覽器就能玩。',alt='{t} 的遊戲畫面',shot='{t} 遊戲截圖 {n}',nth='第 {n} 張畫面',view='遊戲畫面',vid='宣傳影片',watch='▶ 看影片',
 credit='遊戲畫面：{x}。',disc='本平台只附加連結，不代管遊戲。產權與相關法律責任由創作者自行承擔；權利人可以隨時要求移除連結。',
 foot='遊戲與名稱屬於各自的開發者，收錄不代表合作關係。',edit='我是作者，要更改或下架',rep='回報問題',sep='、',comma='，',
 author='作者',type='類型',len='篇幅',login='註冊',pay='費用',ppl='人數',dev='裝置',site='網站',
 size={'m':'快節奏','l':'長局養成'},lg={'y':'需要註冊','n':'不用註冊'},py={'n':'免費','p':'免費，有付費內容','y':'需要付費'},mp=['單人','可多人'],ph={'y':'電腦與手機','n':'需要電腦','':'電腦（手機未確認）'},
 chip={'nolog':'免註冊','free':'免費','paid':'免費＋付費項目','phone':'手機可玩'},lang='語言',
 ht='Sprocade｜AI 遊戲平台，免下載網頁遊戲打開就能玩',hd='',lead='',new='',all='所有遊戲',mk='',mkb='',n='')
en=dict(zh,home='All games',up='Submit a game',enter='Play now',about='About this game',facts='Details',more='You may also like',
 title='{t} | Free {c} browser game, no download - Sprocade',desc='{t}: {g} No download, plays in your browser.',alt='{t} gameplay',shot='{t} screenshot {n}',nth='Screenshot {n}',view='Gameplay',vid='Trailer',watch='▶ Trailer',
 credit='Screenshots: {x}.',disc='Sprocade only shares links and does not host the games. Creators bear sole responsibility for ownership rights and any related legal liability. Rights holders can ask us to remove a link at any time.',
 foot='Games and names belong to their developers. A listing does not imply a partnership.',edit='I made this game: edit or remove it',rep='Report a problem',sep=' · ',comma=', ',
 author='Author',type='Genre',len='Pace',login='Sign-up',pay='Price',ppl='Players',dev='Devices',site='Website',
 size={'m':'Quick matches','l':'Long play'},lg={'y':'Required','n':'Not needed'},py={'n':'Free','p':'Free, with paid items','y':'Paid'},mp=['Single-player','Multiplayer'],ph={'y':'Desktop and mobile','n':'Desktop only','':'Desktop (mobile unconfirmed)'},
 chip={'nolog':'No sign-up','free':'Free','paid':'Free + paid items','phone':'Mobile'},lang='Language',
 ht='Sprocade | Free browser games and AI-made games, no download',hd='Discover free browser games and games made with AI. No download: preview each game, check prices and sign-up needs, then play on the developer\'s own site.',lead='See the game first, then play it on the developer\'s own site. Nothing to download.',new='New this week',mk='Made a game with AI?',mkb='Listing is free and you keep all rights. The submission page is in Chinese, but you can copy the prompt to any AI assistant and it will guide you in your language.',n='{n} games')
ja=dict(zh,home='すべてのゲーム',up='ゲームを投稿',enter='プレイする',about='ゲーム紹介',facts='ゲーム情報',more='こちらもおすすめ',
 title='{t}｜無料の{c}ブラウザゲーム、ダウンロード不要 - Sprocade',desc='{t}：{g}ダウンロード不要、ブラウザですぐ遊べます。',alt='{t} のゲーム画面',shot='{t} スクリーンショット {n}',nth='画像 {n}',view='ゲーム画面',vid='紹介動画',watch='▶ 動画を見る',
 credit='ゲーム画面：{x}。',disc='Sprocadeはリンクの紹介のみを行い、ゲームは提供・保管していません。権利および関連する法的責任は制作者本人が負います。権利者はいつでもリンクの削除を依頼できます。',
 foot='ゲームと名称は各開発者に帰属します。掲載は提携を意味しません。',edit='作者の方：変更・掲載終了',rep='問題を報告',sep='・',comma='、',
 author='作者',type='ジャンル',len='プレイ感',login='登録',pay='料金',ppl='人数',dev='対応端末',site='サイト',
 size={'m':'短時間で遊べる','l':'じっくり長く'},lg={'y':'必要','n':'不要'},py={'n':'無料','p':'無料（有料項目あり）','y':'有料'},mp=['一人用','マルチプレイ対応'],ph={'y':'PC・スマホ','n':'PCのみ','':'PC（スマホ未確認）'},
 chip={'nolog':'登録不要','free':'無料','paid':'無料＋有料項目','phone':'スマホ対応'},lang='言語',
 ht='Sprocade｜無料ブラウザゲームとAI製ゲーム、ダウンロード不要',hd='無料のブラウザゲームとAIで作られたゲームを紹介。ダウンロード不要。画面イメージ、料金、登録の有無を確認してから、開発者のサイトで遊べます。',lead='まずゲーム画面をチェック。気に入ったら開発者のサイトで遊べます。ダウンロード不要。',new='今週の新着',mk='AIでゲームを作りましたか？',mkb='掲載は無料、権利はすべて作者のものです。投稿ページは中国語ですが、指示文をAIに貼り付ければ日本語で案内してくれます。',n='{n}本')
ko=dict(zh,home='모든 게임',up='게임 등록',enter='플레이하기',about='게임 소개',facts='게임 정보',more='이런 게임은 어때요',
 title='{t} | 무료 {c} 웹게임, 다운로드 없이 플레이 - Sprocade',desc='{t}: {g} 다운로드 없이 브라우저에서 바로 플레이하세요.',alt='{t} 게임 화면',shot='{t} 스크린샷 {n}',nth='화면 {n}',view='게임 화면',vid='홍보 영상',watch='▶ 영상 보기',
 credit='게임 화면: {x}.',disc='Sprocade는 링크만 소개하며 게임을 호스팅하지 않습니다. 권리와 관련 법적 책임은 제작자 본인에게 있습니다. 권리자는 언제든 링크 삭제를 요청할 수 있습니다.',
 foot='게임과 이름은 각 개발자의 것입니다. 소개가 제휴를 뜻하지는 않습니다.',edit='제작자입니다: 수정 또는 삭제',rep='문제 신고',sep=' · ',comma=', ',
 author='제작자',type='장르',len='플레이 방식',login='가입',pay='요금',ppl='인원',dev='기기',site='사이트',
 size={'m':'짧은 판','l':'오래 즐기기'},lg={'y':'필요','n':'불필요'},py={'n':'무료','p':'무료(유료 항목 있음)','y':'유료'},mp=['1인용','멀티플레이 가능'],ph={'y':'PC와 휴대폰','n':'PC 전용','':'PC(휴대폰 미확인)'},
 chip={'nolog':'가입 불필요','free':'무료','paid':'무료+유료 항목','phone':'휴대폰 가능'},lang='언어',
 ht='Sprocade | 무료 웹게임과 AI로 만든 게임, 다운로드 없음',hd='무료 웹게임과 AI로 만든 게임을 모았습니다. 다운로드 없이 화면 미리보기, 요금, 가입 여부를 확인하고 개발자 사이트에서 플레이하세요.',lead='게임 화면을 먼저 보고 개발자 사이트에서 플레이하세요. 다운로드가 필요 없습니다.',new='이번 주 신작',mk='AI로 게임을 만들었나요?',mkb='등록은 무료이고 권리는 모두 제작자에게 있습니다. 등록 페이지는 중국어지만 안내문을 AI에 붙여 넣으면 한국어로 도와줍니다.',n='{n}개')
def conv(o): return cc(o) if isinstance(o,str) else {k:conv(v) for k,v in o.items()} if isinstance(o,dict) else [conv(v) for v in o]
zh.update(hd='Sprocade 是免費的 AI 遊戲平台與網頁遊戲入口：打開瀏覽器就能玩，不用下載。',lead='先看遊戲畫面，再前往開發者的網站玩，不用下載。',new='本週新上架',mk='用 AI 做了遊戲嗎？',mkb='上架免費，權利都屬於你。複製一段話給你的 AI，就能完成投稿。',n='{n} 款')
UI={'zh-Hant':zh,'en':en,'ja':ja,'ko':ko,'zh-Hans':conv(zh)}
# 「AI 遊戲」主題頁：開發者投稿的作品，加上公開介紹為 AI 製作的作品
AI_NEW='ridgerush pawpaw tofu meowcity permission waterballoon pigletpop onestrokecat mahjongarcana honghuang headless darkloot starcore goddess pokevault taiwan368 fogharbor xiuxian minguo weekendmarket summongorge'.split()
AI_JAM=[]
AI={'zh-Hant':dict(nav='AI 遊戲',t='AI 遊戲推薦：{n} 款免費網頁遊戲，打開就能玩 - Sprocade',h='AI 遊戲：{n} 款打開就能玩',d='AI 遊戲平台 Sprocade 整理 {n} 款 AI 時代的網頁遊戲：免下載，並標明要不要註冊、有沒有收費。開發者可以免費上架。',
 i='這裡收的是個人開發者投稿的作品，也歡迎用 AI 做遊戲的人來上架。每款都標明要不要註冊、有沒有付費項目。各作者使用 AI 的程度不同，平台沒有逐款查證。',a='開發者投稿',b='AI 遊戲比賽與國際作品',q='常見問題',
 f=[('有哪些免費的 AI 遊戲？','這一頁的遊戲都能免費開始玩。想挑策略類，可以試《女神不能倒》或《洪荒志：三皇五帝》；想輕鬆一點，可以試試《週末市集》。標示「免費＋付費項目」的遊戲，裡面有付費內容。'),('AI 遊戲平台是什麼？','常見有兩種。一種是「製作平台」，輸入文字就幫你生成遊戲；另一種是「展示平台」，讓做好的遊戲被玩家找到。Sprocade 是展示平台：不幫你生成遊戲，但免費幫你上架。'),('可以用 AI 製作網頁遊戲嗎？','可以。把想法告訴 Claude、ChatGPT、Gemini 這類 AI，它可以寫出能在瀏覽器執行的遊戲。先從一個小玩法開始，能玩了再慢慢加內容。'),('AI 做的遊戲要放在哪裡給人玩？','先讓遊戲有公開網址，例如 GitHub Pages 或 Claude 的分享頁，再到 Sprocade 免費上架。'),('玩這些遊戲要下載或註冊嗎？','都不用下載，打開瀏覽器就能玩。多數不用註冊，需要註冊的會在遊戲頁標明。')]),
'en':dict(nav='AI games',t='{n} Free AI Games to Play in Your Browser - Sprocade',h='AI games: {n} to play in your browser',d='{n} free browser games from the AI era: submitted by independent developers, with clear notes on sign-up and paid items. No download.',
 i='Games submitted by independent developers. Each page says whether you need an account or whether it has paid items. Authors use AI to different degrees, and we have not verified each one.',a='Submitted by developers',b='AI game jams and international picks',q='Questions',
 f=[('Are there free AI games?','Every game on this page is free to start. For strategy, try Don\'t Let the Goddess Fall; to relax, stroll through Weekend Market. Games marked "Free + paid items" contain paid content.'),('What is an AI game platform?','There are two common kinds. Creation platforms generate a game from text. Showcase platforms help players find finished games. Sprocade is a showcase: it does not generate games, but it lists yours for free.'),('Can I make a browser game with AI?','Yes. Describe your idea to an assistant such as Claude, ChatGPT or Gemini and it can write a game that runs in a browser. Start with one small mechanic and build from there.'),('Where can I publish a game made with AI?','Give it a public address first, for example on GitHub Pages or a Claude share page, then list it on Sprocade for free.'),('Do I need to download or sign up?','No downloads. Most games need no account, and the ones that do say so on their page.')]),
'ja':dict(nav='AIゲーム',t='AIゲーム{n}選：無料、ブラウザですぐ遊べる - Sprocade',h='AIゲーム：ブラウザで遊べる{n}本',d='個人開発者の投稿作を中心に、無料で始められるブラウザゲーム{n}本。登録や有料項目の有無を掲載。ダウンロード不要。',
 i='個人開発者の投稿作を集めました。各ページで登録の要否、有料項目の有無を確認できます。AIの使い方は作者により異なり、一本ずつの検証はしていません。',a='開発者の投稿作',b='AIゲーム大会と海外作品',q='よくある質問',
 f=[('無料のAIゲームはありますか？','このページのゲームはすべて無料で始められます。戦略なら『女神を倒させるな』、のんびりなら『週末マーケット』がおすすめ。「無料＋有料項目」の表示があるゲームには有料コンテンツがあります。'),('AIゲームプラットフォームとは？','文章からゲームを生成する「制作型」と、完成したゲームを紹介する「掲載型」があります。Sprocadeは掲載型で、生成はしませんが無料で掲載できます。'),('AIでブラウザゲームを作れますか？','はい。Claude、ChatGPT、GeminiなどのAIにアイデアを伝えると、ブラウザで動くゲームを書いてくれます。小さな遊びから始めて少しずつ増やすのがコツです。'),('AIで作ったゲームはどこで公開できますか？','GitHub PagesやClaudeの共有ページなどで公開URLを用意し、Sprocadeに無料で掲載してください。'),('ダウンロードや登録は必要ですか？','ダウンロードは不要です。多くは登録も不要で、必要な場合はゲームページに記載しています。')]),
'ko':dict(nav='AI 게임',t='무료 AI 게임 {n}선: 브라우저에서 바로 플레이 - Sprocade',h='AI 게임: 브라우저에서 즐기는 {n}개',d='개인 개발자가 등록한, 무료로 시작하는 웹게임 {n}개. 가입, 유료 항목 여부를 표시합니다. 다운로드 없음.',
 i='개인 개발자가 등록한 게임을 모았습니다. 게임마다 가입 여부, 유료 항목 여부를 확인할 수 있습니다. AI를 쓴 정도는 제작자마다 다르며 하나씩 검증하지는 않았습니다.',a='개발자 등록작',b='AI 게임 대회와 해외 작품',q='자주 묻는 질문',
 f=[('무료 AI 게임이 있나요?','이 페이지의 게임은 모두 무료로 시작할 수 있습니다. 전략은 여신을 지켜라, 편안한 게임은 주말 시장을(를) 추천합니다. "무료+유료 항목" 표시가 있는 게임에는 유료 콘텐츠가 있습니다.'),('AI 게임 플랫폼이란 무엇인가요?','글로 게임을 만들어 주는 제작형과, 완성된 게임을 소개하는 전시형이 있습니다. Sprocade는 전시형으로, 게임을 만들어 주지는 않지만 무료로 등록해 드립니다.'),('AI로 웹게임을 만들 수 있나요?','네. Claude, ChatGPT, Gemini 같은 AI에 아이디어를 말하면 브라우저에서 돌아가는 게임을 만들어 줍니다. 작은 놀이 하나부터 시작해 조금씩 늘려 보세요.'),('AI로 만든 게임은 어디에 공개하나요?','GitHub Pages나 Claude 공유 페이지로 공개 주소를 만든 뒤 Sprocade에 무료로 등록하세요.'),('다운로드나 가입이 필요한가요?','다운로드는 필요 없습니다. 대부분 가입도 필요 없으며, 필요한 게임은 게임 페이지에 표시합니다.')])}
LN={'zh-Hant':'傳到 LINE','ja':'LINEで送る'}
SHARE={'zh-Hant':('分享給朋友','已複製連結'),'en':('Share','Link copied'),'ja':('共有する','リンクをコピーしました'),'ko':('공유하기','링크를 복사했습니다'),'zh-Hans':('分享给朋友','已复制链接')}
# 「變成手機 App／桌面程式」按鈕：（手機，電腦）
PUT={'zh-Hant':('變成手機 App','變成桌面程式'),'en':('Make it a phone app','Make it a desktop app'),'ja':('スマホアプリにする','デスクトップアプリにする'),'ko':('휴대폰 앱으로 만들기','데스크톱 앱으로 만들기'),'zh-Hans':('变成手机 App','变成桌面程序')}
# 分類翻譯：大類與細項（順序同 catalog.js 的代號）
CT={'en':dict(rpg='RPG',card='card',box='sandbox',fps='shooter',act='action',rts='strategy',sim='simulation',race='racing',sport='sports',mind='puzzle and board',adv='adventure',horror='horror',music='music',party='party'),
'ja':dict(rpg='RPG',card='カード',box='サンドボックス',fps='シューティング',act='アクション',rts='ストラテジー',sim='シミュレーション',race='レース',sport='スポーツ',mind='パズル・ボード',adv='アドベンチャー',horror='ホラー',music='音楽',party='パーティー'),
'ko':dict(rpg='RPG',card='카드',box='샌드박스',fps='슈팅',act='액션',rts='전략',sim='시뮬레이션',race='레이싱',sport='스포츠',mind='퍼즐·보드',adv='어드벤처',horror='공포',music='음악',party='파티')}
ST={'en':{'music.beat':'rhythm','horror.mind':'psychological horror','party.room':'party rooms','mind.puzzle':'puzzle','rpg.arpg':'action RPG','rpg.mmo':'MMORPG','rpg.turn':'turn-based RPG','rpg.crawl':'dungeon crawler','rpg.text':'text RPG','card.deck':'deckbuilder','card.duel':'card battles','card.auto':'auto-battler','box.build':'building','box.surv':'survival crafting','box.world':'multiplayer world','box.toy':'toy','fps.fp':'first-person','fps.br':'battle royale','fps.field':'large battlefield','fps.bow':'bows and special weapons','act.plat':'platformer','act.horde':'horde survival','act.fight':'fighting','act.stealth':'stealth','rts.live':'real-time','rts.turn':'turn-based','rts.td':'tower defense','rts.ally':'alliance war','sim.biz':'business','sim.city':'city building','sim.fly':'flight','sim.idle':'idle','race.time':'time trial','race.kart':'kart','race.drive':'driving','sport.gm':'team manager','sport.ball':'ball games','sport.solo':'solo sports','mind.board':'board games','mind.block':'blocks','mind.guess':'deduction and geography','mind.puzzle':'puzzle','adv.text':'text adventure','horror.mind':'psychological horror'},
'ja':{'music.beat':'リズムゲーム','horror.mind':'サイコホラー','party.room':'ルーム対戦','mind.puzzle':'パズル','rpg.arpg':'アクションRPG','rpg.mmo':'MMORPG','rpg.turn':'ターン制RPG','rpg.crawl':'ダンジョン探索','rpg.text':'テキストRPG','card.deck':'デッキ構築','card.duel':'カード対戦','card.auto':'オートバトラー','box.build':'自由建築','box.world':'マルチ世界','fps.fp':'一人称視点','fps.br':'バトルロイヤル','fps.field':'大型戦場','fps.bow':'弓・特殊武器','act.plat':'プラットフォーマー','act.horde':'大群サバイバル','rts.live':'リアルタイム','rts.turn':'ターン制','rts.td':'タワーディフェンス','rts.ally':'同盟戦','sim.biz':'経営','sim.fly':'フライト','sim.idle':'放置育成','race.time':'タイムアタック','race.kart':'カート','race.drive':'ドライブ','sport.gm':'チーム経営','sport.ball':'球技','sport.solo':'個人競技','mind.board':'ボードゲーム','mind.block':'ブロック','mind.guess':'推理・地理','adv.text':'テキストアドベンチャー','horror.mind':'心理ホラー'},
'ko':{'music.beat':'리듬 게임','horror.mind':'심리 공포','party.room':'방 만들기','mind.puzzle':'퍼즐','rpg.arpg':'액션 RPG','rpg.mmo':'MMORPG','rpg.turn':'턴제 RPG','rpg.crawl':'던전 탐험','rpg.text':'텍스트 RPG','card.deck':'덱 빌딩','card.duel':'카드 대전','card.auto':'오토배틀러','box.build':'자유 건설','box.world':'멀티 세계','fps.fp':'1인칭','fps.br':'배틀로얄','fps.field':'대형 전장','fps.bow':'활·특수 무기','act.plat':'플랫포머','act.horde':'대규모 생존','rts.live':'실시간','rts.turn':'턴제','rts.td':'타워 디펜스','rts.ally':'동맹 전쟁','sim.biz':'경영','sim.fly':'비행','sim.idle':'방치 육성','race.time':'타임 어택','race.kart':'카트','race.drive':'운전','sport.gm':'팀 경영','sport.ball':'구기 종목','sport.solo':'개인 종목','mind.board':'보드게임','mind.block':'블록','mind.guess':'추리·지리','adv.text':'텍스트 어드벤처','horror.mind':'심리 공포'}}
CR={'示意圖由 Sprocade 繪製，不是實際遊戲畫面':('Illustration by Sprocade, not actual gameplay','Sprocadeが描いたイメージ図で、実際のゲーム画面ではありません','Sprocade가 그린 이미지이며 실제 게임 화면이 아닙니다'),'作者提供':('provided by the author','作者提供','제작자 제공'),'Sprocade 試玩時截取':('captured by Sprocade during play','Sprocadeが試遊時に撮影','Sprocade가 플레이하며 촬영'),'遊戲標題畫面':('title screen','タイトル画面','타이틀 화면'),'作者提供的角色與場景圖，不是實際遊玩畫面':('character and scene art from the author, not actual gameplay','作者提供のキャラクター・背景画で、実際のプレイ画面ではありません','제작자가 제공한 캐릭터·배경 그림이며 실제 플레이 화면이 아닙니다')}
ILL={'zh-Hant':'{t} 示意圖','en':'{t} illustration','ja':'{t} のイメージ図','ko':'{t} 이미지','zh-Hans':'{t} 示意图'}
def credit(c,l):
    if l=='zh-Hant': return c
    if l=='zh-Hans': return cc(c)
    i=['en','ja','ko'].index(l)
    if c in CR: return CR[c][i]
    lic=(re.search(r'(CC BY-SA 4\.0|AGPL|GPL|MIT)',c) or [''])[0]
    return [f'official project images, {lic} license',f'プロジェクト公式画像、{lic}ライセンス',f'프로젝트 공식 이미지, {lic} 라이선스'][i]+(['; cropped','、トリミング済み',', 일부 잘라냄'][i] if '裁切' in c else '')
AU={'OpenFront 團隊':'OpenFront Team','Freeciv 開源社群':'Freeciv community','非營利組織 Lichess':'Lichess (non-profit)','Smogon 社群':'Smogon community','Maddy Thorson、Noel Berry':'Maddy Thorson, Noel Berry','DCSS 開發團隊':'DCSS team','Alarts 等人':'Alarts and others'}
AI['zh-Hans']=conv(AI['zh-Hant'])
TR={}
for l in('en','ja','ko'):
    TR[l]={}
    for r in rd(f'i18n/{l}.txt').strip().split('\n'):
        k,t,g,d=r.split('|');TR[l][k]=(t,g,d.replace('\\n','\n'))
def loc(g,l):
    if l=='zh-Hant': return g['title'],g['tag'],g['desc'],g['studio']
    if l=='zh-Hans': return cc(g['title']),cc(g['tag']),cc(g['desc']),cc(g['studio']).replace('𬭎','鋐')
    t=TR[l].get(g['id'])
    if not t: print('缺翻譯',l,g['id']);return g['title'],g['tag'],g['desc'],g['studio']
    return t[0] or g['title'],t[1],t[2],AU.get(g['studio'],g['studio'])
def cat(k,l): return CATS[k][0] if l=='zh-Hant' else cc(CATS[k][0]) if l=='zh-Hans' else CT[l][k]
def sub(g,l):
    if not g['sub']: return ''
    x=CATS[g['cat']][1][g['sub']]
    return x if l=='zh-Hant' else cc(x) if l=='zh-Hans' else ST[l][g['cat']+'.'+g['sub']]
cap=lambda s:s[:1].upper()+s[1:]
def alts(p): return ''.join(f'<link rel="alternate" hreflang="{l}" href="{B}{d}{p}">' for l,d,_ in LANGS)+f'<link rel="alternate" hreflang="x-default" href="{B}{"" if not p else p}">\n'
def pick(l,root,p): return f'<div class="lang" role="navigation" aria-label="{UI[l]["lang"]}">'+''.join(f'<span aria-current="true">{n}</span>' if k==l else f'<a href="{root}{d}{p}" hreflang="{k}" lang="{k}">{n}</a>' for k,d,n in LANGS)+'</div>'
FONT='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Chakra+Petch:ital,wght@1,700&family='+'{f}'+':wght@400;700;900&display=swap">'
FF={'zh-Hant':'Noto+Sans+TC','en':'Noto+Sans','ja':'Noto+Sans+JP','ko':'Noto+Sans+KR','zh-Hans':'Noto+Sans+SC'}
def head(l,p,title,desc,img,root,ld):
    d=dict((a,b) for a,b,_ in LANGS)[l];u=B+d+p
    return f'''<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{u}">
{alts(p)}<link rel="icon" href="{root}favicon.svg" type="image/svg+xml"><link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/app/icon-180.png"><meta name="apple-mobile-web-app-title" content="Sprocade">
<meta name="theme-color" content="#0a1b3d">
<meta property="og:type" content="website"><meta property="og:site_name" content="Sprocade"><meta property="og:locale" content="{OG[l]}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{u}"><meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
{FONT.replace('{f}',FF[l])}<link rel="stylesheet" href="{root}g.css?v={CSS}"><script defer src="{root}plays.js?v={md("plays.js")}"></script>{'<script defer src="'+root+'reviews.js?v='+md("reviews.js")+'"></script><script defer src="'+root+'dc.js?v='+md("dc.js")+'"></script>' if p.startswith('g/') else ''}
<script type="application/ld+json">{J(ld)}</script></head><body>
'''
def top(l,root,home,p): 
    u=UI[l]; return f'<header><div class="w"><a class="b" href="{home}">{LOGO}Sprocade</a><a href="{home}">{u["home"]}</a><a href="{home}ai-games/">{AI[l]["nav"]}</a><a href="{root}#dev">{u["up"]}</a></div></header>\n<div class="w">{pick(l,root,p)}</div>\n'
def vid(v):
    if not v: return ''
    q=urlparse(v)
    if 'youtu' in q.netloc:
        i=q.path.strip('/').split('/')[-1] if q.path!='/watch' else parse_qs(q.query)['v'][0]
        return f'data-f="https://www.youtube-nocookie.com/embed/{i}?autoplay=1&amp;rel=0&amp;playsinline=1"'
    assert re.search(r'\.(mp4|webm)$',q.path),v
    return f'data-v="{e(v)}"'
def related(g): return [x for x in G if x['cat']==g['cat'] and x is not g][:6]
def page(g,l):
    u=UI[l];d=dict((a,b) for a,b,_ in LANGS)[l];p=f'g/{g["id"]}/';root='../../' if not d else '../../../';home='../../'
    t,tag,desc,au=loc(g,l);n=len(g.get('shots',[]));ill=g.get('credit','').startswith('示意圖');S=lambda i:f'{root}shots/{g["id"]}-{i}.webp{SV(g)}'
    img=f'{B}shots/{g["id"]}-1.jpg{SV(g)}' if n else B+'og.png'
    ld={'@context':'https://schema.org','@type':'VideoGame','name':t,'url':g['url'],'description':tag,'genre':cap(cat(g['cat'],l)),'gamePlatform':'Web browser','applicationCategory':'Game'}
    if n: ld['image']=img
    if au: ld['author']={'@type':'Organization','name':au}
    h=head(l,p,u['title'].format(t=t,c=cat(g['cat'],l)),u['desc'].format(t=t,g=tag),img,root,ld)+top(l,root,home,p)
    pu=f'{B}{d}{p}';tx=f'{t}：{tag}';q=urllib.parse.quote
    lnb=f'<a class="share ln" href="https://line.me/R/share?text={q(tx+chr(10)+pu,safe="")}" data-pc="https://social-plugins.line.me/lineit/share?url={q(pu,safe="")}&amp;text={q(tx,safe="")}" target="_blank" rel="noopener noreferrer">{LN[l]}</a>' if l in LN else ''
    go=f'<h1>{e(t)}</h1><p>{e(tag)}</p><p class="pw"><b data-pl="{g["id"]}" hidden></b></p><a class="go" data-p="{g["id"]}" href="{e(g["url"])}" target="_blank" rel="noopener noreferrer">{u["enter"]}</a>{lnb}<button class="share" data-ok="{SHARE[l][1]}">{SHARE[l][0]}</button><a class="share put" href="{root}p/{g["id"]}/?l={l}" data-pc="{PUT[l][1]}">{PUT[l][0]}</a>'
    v=vid(g['video']);th=n>1 or v
    if n:
        b=(f'<button class="vt" {v}><img src="{S(1)}" alt="" width="1280" height="800"><span>{u["watch"]}</span></button>' if v else '')+''.join(f'<button data-i="{S(i)}" aria-label="{u["nth"].format(n=i)}"><img src="{S(i)}" alt="{e(u["shot"].format(t=t,n=i))}" width="1280" height="800" loading="lazy"></button>' for i in range(1,n+1))
        m=f'<div class="t"><div><div class="st" id="st"><img src="{S(1)}" width="1280" height="800" alt="{e((ILL[l] if ill else u["alt"]).format(t=t))}"></div>'+(f'<div class="th">{b}</div>' if th else '')+f'</div><div>{go}</div></div>'
    else: m=f'<div class="t n"><div>{go}</div></div>'
    s=sub(g,l)
    F=[(u['author'],au),(u['type'],cap(cat(g['cat'],l))+(u['comma']+s if s else '')),(u['len'],u['size'].get(g['size'])),(u['login'],u['lg'].get(g['login'])),(u['pay'],u['py'].get(g['pay'])),(u['ppl'],u['mp'][1 if g['multi'] else 0]),(u['dev'],u['ph'].get(g['phone'],u['ph'][''])),(u['site'],urlparse(g['url']).hostname)]
    R=''.join(f'<li><a href="../{x["id"]}/">{e(loc(x,l)[0])}</a><span>{e(loc(x,l)[1])}</span></li>' for x in related(g))
    k=f'{root}#game-link-{g["id"]}'
    h+=f'<main class="w">{m}\n<h2>{u["about"]}</h2><p class="d">{e(desc)}</p>'+(f'<p class="s">{e((u["credit"].replace(u["credit"].split("{x}")[0],"") if ill else u["credit"]).format(x=credit(g["credit"],l)))}</p>' if n else '')
    h+=f'\n<p class="s">{u["disc"]}</p><h2>{u["facts"]}</h2><dl>'+''.join(f'<div><dt>{a}</dt><dd>{e(b)}</dd></div>' for a,b in F if b)+'</dl>\n<section data-rv="'+g['id']+'"></section>\n'+(f'<h2>{u["more"]}</h2><ul>{R}</ul>' if R else '')+('<p class="s">看整理：'+'、'.join(f'<a href="../../list/{x[0]}/">{x[1]}</a>' for x in inlist(g))+'</p>' if l=='zh-Hant' and inlist(g) else '')+'</main>\n'
    h+=f'<footer><div class="w s">{u["foot"]} <a href="{k}">{u["edit"]}</a>{u["sep"]}<a href="{k}">{u["rep"]}</a></div></footer>'
    if n and th: h+="<script>document.querySelector('.th').onclick=function(e){var b=e.target.closest('button'),s=document.getElementById('st'),d,x;if(!b)return;d=b.dataset;if(d.i){x=new Image(1280,800);x.src=d.i;x.alt='"+u['view']+"'}else if(d.f){x=document.createElement('iframe');x.src=d.f;x.title='"+u['vid']+"';x.allow='autoplay; fullscreen; encrypted-media; picture-in-picture';x.allowFullscreen=true;x.referrerPolicy='strict-origin-when-cross-origin'}else{x=document.createElement('video');x.src=d.v;x.controls=x.autoplay=x.playsInline=true}s.replaceChildren(x)}</script>"
    h+="<script>var L=document.querySelector('.ln');if(L&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&!(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1))L.href=L.dataset.pc;var P=document.querySelector('.put');if(!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&!(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1))P.textContent=P.dataset.pc;document.querySelector('button.share').onclick=async function(){var b=this,u=document.querySelector('link[rel=canonical]').href,t=document.querySelector('h1').textContent;try{if(navigator.share)await navigator.share({title:t,url:u});else{await navigator.clipboard.writeText(u);b.textContent=b.dataset.ok}}catch(e){if(e.name!=='AbortError')prompt('',u)}}</script>"
    wr(d+p+'index.html',h+'</body></html>\n')
def chips(g,l):
    c=UI[l]['chip'];return ''.join(f'<i>{x}</i>' for x in [g['login']=='n' and c['nolog'],g['pay']=='n' and c['free'],g['pay']=='p' and c['paid'],g['phone']=='y' and c['phone']] if x)
def cardh(g,l,big,up='../',gp=''):
    t,tag,_,_=loc(g,l);im=f'<img src="{up}shots/{g["id"]}-1.webp{SV(g)}" alt="" width="1280" height="800" loading="lazy">' if big and g.get('shots') else ''
    return f'<li><a href="{gp}g/{g["id"]}/">{im}{e(t)}</a><span>{e(tag)}</span><div class="ch">{chips(g,l)}</div></li>'
ADDED=re.findall(r'(\w+): \'',re.search(r'const ADDED = \{(.*?)\}',rd('catalog.js'))[1])
def homep(l,d):
    u=UI[l];by={g['id']:g for g in G}
    ld={'@context':'https://schema.org','@type':'WebSite','name':'Sprocade','url':B+d,'description':u['hd'],'inLanguage':l}
    h=head(l,'',u['ht'],u['hd'],B+'og.png','../',ld)+top(l,'../','./','')
    h+=f'<main class="w"><div class="t n"><div><h1>Sprocade</h1><p>{u["lead"]}</p><p class="on" data-on role="status" hidden></p></div></div>\n<h2>{u["new"]}</h2><ul class="cards">'+''.join(cardh(by[k],l,1) for k in ADDED[:8])+'</ul>\n'
    for k in CATS:
        X=[g for g in G if g['cat']==k]
        if X: h+=f'<h2>{e(cap(cat(k,l)))} <small>{u["n"].format(n=len(X))}</small></h2><ul>'+''.join(cardh(g,l,0) for g in X)+'</ul>\n'
    h+=f'<h2>{u["mk"]}</h2><p>{u["mkb"]}</p><a class="go" href="../#dev">{u["up"]}</a></main>\n<footer><div class="w s">{u["disc"]} {u["foot"]}</div></footer></body></html>\n'
    wr(d+'index.html',h)
def aipage(l,d):
    a=AI[l];by={g['id']:g for g in G};A=[by[x] for x in AI_NEW if x in by];J2=[by[x] for x in AI_JAM if x in by];n=len(A)+len(J2);root='../' if not d else '../../';p='ai-games/'
    ld=[{'@context':'https://schema.org','@type':'FAQPage','inLanguage':l,'mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':t}} for q,t in a['f']]},
        {'@context':'https://schema.org','@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i,'name':loc(g,l)[0],'url':f"{B}{d}g/{g['id']}/"} for i,g in enumerate(A+J2,1)]}]
    h=head(l,p,a['t'].format(n=n),a['d'].format(n=n),B+'og.png',root,ld)+top(l,root,'../',p)
    h+=f'<main class="w"><div class="t n"><div><h1>{a["h"].format(n=n)}</h1><p class="d">{a["i"]}</p></div></div>\n<h2>{a["a"]}</h2><ul class="cards">'+''.join(cardh(g,l,1,root,'../') for g in A)+'</ul>'+(f'\n<h2>{a["b"]}</h2><ul>'+''.join(cardh(g,l,0,root,'../') for g in J2)+'</ul>' if J2 else '')+f'\n<h2>{a["q"]}</h2>'+''.join(f'<h3>{e(q)}</h3><p class="d">{e(t)}</p>' for q,t in a['f'])
    u=UI[l];h+=f'<h2>{u["mk"]}</h2><p>{u["mkb"]}</p><a class="go" href="{root}#dev">{u["up"]}</a></main>\n<footer><div class="w s">{u["disc"]} {u["foot"]}</div></footer></body></html>\n'
    wr(d+p+'index.html',h)
# 分類整理頁 list/代號/（只有繁體中文）。每筆：代號、短名、標題、介紹、挑選條件、怎麼挑（遊戲代號、一句話；{t} 會換成遊戲名，遊戲下架就自動略過）
LISTS=[
('rpg','RPG 網頁遊戲','免費 RPG 網頁遊戲推薦','開瀏覽器就能練等的角色扮演遊戲：有自己打怪撿裝的動作 RPG、能掛機的多人線上 RPG，也有回合制和文字修仙。多人線上的通常要註冊，單人的多半打開就能玩。',lambda g:g['cat']=='rpg',
 [('summongorge','想邊打邊收集時裝和寵物：《{t}》不註冊也能玩，進度先存在瀏覽器。'),('duskbell','想和朋友組隊打王：《{t}》最多 6 人一隊，有 25 位首領。'),('lamplands','沒空一直盯著：《{t}》可以自動掛機，離開後也有收穫。'),('baishi','喜歡文字和選擇：《{t}》是文字修仙，這一世結束，傳承會留給下一世。'),('zhudenglu','喜歡轉珠：《{t}》過關主要看你怎麼排珠子，不是看技能。')]),
('strategy','策略網頁遊戲','免費策略網頁遊戲與塔防推薦','從一場 9 分鐘的推塔，到要玩好幾個小時的文明型策略都有。先看你有多少時間，再決定要即時、回合制還是塔防。',lambda g:g['cat']=='rts',
 [('fifthelement','想蓋塔：《{t}》有四種元素塔，可以融合成進階塔，共 40 波。'),('goddess','想找朋友合作：《{t}》四個人守一尊女神像，一場約 20 分鐘，缺人由 AI 補上。'),('honghuang','喜歡回合制攻城：《{t}》可以招人、研究、出征，也有一分鐘單挑。'),('taiwan368','想替家鄉出征：《{t}》把 368 個鄉鎮市區放在同一張地圖上。'),('freeciv','有一整個下午：《{t}》是開源的 4X 策略，一局通常要好幾個小時。')]),
('simulation','模擬經營網頁遊戲','免費模擬經營與放置網頁遊戲推薦','開店、跑商、養成和放置遊戲。有的兩三分鐘就能玩一輪，有的可以每天回來收成。',lambda g:g['cat']=='sim',
 [('morningalley','想開早餐店：《{t}》要煎蛋餅、煮飲料，還要找對零錢。'),('bobashift','想考驗手感：《{t}》要自己抓茶、糖和冰的分量，交杯後會打分數。'),('oneguo','喜歡低買高賣：《{t}》的市場由所有玩家共用，價格會漲跌。'),('xiuxian','想掛著慢慢變強：《{t}》離線也會累積修為。'),('fairygarden','想要輕鬆合成：《{t}》把相同的精靈合在一起，一路養到第 15 階。')]),
('racing','賽車與競速網頁遊戲','免費賽車與競速網頁遊戲推薦','不只有賽車。這裡有甩尾山道、公路兜風、滑雪，也有考你守不守交通規則的雪隧。',lambda g:g['cat']=='race',
 [('ridgerush','想甩尾：《{t}》有 24 場故事賽事，另有計時和每日挑戰。'),('roadunfolds','不想比賽：《{t}》可以慢慢開，也能切自動駕駛看風景。'),('snowronin','想和真人比：《{t}》開房間最多 10 人一起滑。'),('tunnelbaby','只有三分鐘：《{t}》跑一趟就會結算罰單總額。'),('taoyuanflight','帶小孩一起玩：《{t}》有注音的親子模式，邊開車邊答題。')]),
('multiplayer','多人連線網頁遊戲','可以和朋友連線的免費網頁遊戲','不用每個人都安裝遊戲，傳網址就能一起玩。有開房間的派對遊戲，也有長期經營的多人線上世界；需要註冊的，每款下面都有寫。',lambda g:g['multi'],
 [('waterballoon','想快速來一局：《{t}》每局 3 分鐘，連線對戰支援 2 到 8 人，需要註冊。'),('goddess','想合作不想對打：《{t}》把房號給朋友就能四人一起守。'),('soulvalley','想打推塔：《{t}》是 4 對 4，真人不夠時由電腦補上。'),('fatcat','想笑著打球：《{t}》可以兩個人共用一個鍵盤，也能連線。'),('lichess','想下棋：《{t}》傳連結給朋友就能開局。')]),
('no-signup','免註冊手機網頁遊戲','免註冊、手機可玩的免費網頁遊戲','這一頁只收作者標示免費、不用註冊、手機也能玩的遊戲，打開網址就能開始。沒註冊時，進度多半只存在你的瀏覽器，清除瀏覽資料就會消失。',lambda g:g['login']=='n' and g['pay']=='n' and g['phone']=='y',
 [('tofu','等車的空檔：《{t}》是越來越快的節奏遊戲。'),('hachimi','想放鬆：《{t}》一竿大約 30 秒，釣到的魚可以收進圖鑑。'),('pigletpop','喜歡消除：《{t}》拖動小動物連成一線。'),('jademaster','喜歡鑑定：《{t}》用打燈和放大鏡判斷原石該不該買。'),('horden','想打怪練等：《{t}》有三章冒險，也可以之後再登入存檔。')])]
def inlist(g): return [x for x in LISTS if x[4](g)]
def listpage(x):
    k,nm,tt,intro,f,pk=x;l='zh-Hant';u=UI[l];A=[g for g in G if f(g)];by={g['id']:g for g in A};p=f'list/{k}/';root='../../'
    ld=[{'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Sprocade','item':B},{'@type':'ListItem','position':2,'name':nm,'item':B+p}]},
        {'@context':'https://schema.org','@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i,'name':g['title'],'url':f"{B}g/{g['id']}/"} for i,g in enumerate(A,1)]}]
    h=head(l,p,f'{tt}：{len(A)} 款免下載 - Sprocade',f'{len(A)} 款{nm}，免下載，打開瀏覽器就能玩。每款都有介紹，並標明要不要註冊、有沒有付費項目。',B+(f'shots/{A[0]["id"]}-1.jpg' if A[0].get('shots') else 'og.png'),root,ld)
    h=h.replace(alts(p),'')+re.sub(r'<div class="w"><div class="lang".*?</div></div>\n','',top(l,root,root,p),flags=re.S)
    P=''.join(f'<li><a href="{root}g/{i}/">{e(by[i]["title"])}</a><span>{e(t.format(t=by[i]["title"]))}</span></li>' for i,t in pk if i in by)
    def info(g):
        F=[sub(g,l),u['lg'].get(g['login']),u['py'].get(g['pay']),u['mp'][1 if g['multi'] else 0],u['ph'].get(g['phone'],u['ph'][''])]
        im=f'<img src="{root}shots/{g["id"]}-1.webp{SV(g)}" alt="{e(g["title"])} 的遊戲畫面" width="1280" height="800" loading="lazy">' if g.get('shots') else ''
        return f'<li><a href="{root}g/{g["id"]}/">{im}{e(g["title"])}</a><span>{e(g["tag"])}</span><div class="ch">'+''.join(f'<i>{y}</i>' for y in F if y)+'</div></li>'
    h+=f'<main class="w"><div class="t n"><div><h1>{tt}</h1><p class="d">{e(intro)}</p></div></div>\n'+(f'<h2>不知道從哪款開始？</h2><ul>{P}</ul>\n' if P else '')+f'<h2>全部 {len(A)} 款</h2><ul class="cards">'+''.join(info(g) for g in A)+'</ul>\n<h2>其他分類</h2><ul>'+''.join(f'<li><a href="../{y[0]}/">{y[2]}</a></li>' for y in LISTS if y is not x)+f'</ul>\n<h2>{u["mk"]}</h2><p>{u["mkb"]}</p><a class="go" href="{root}#dev">{u["up"]}</a></main>\n<footer><div class="w s">{u["disc"]} {u["foot"]}</div></footer></body></html>\n'
    wr(p+'index.html',h)
# 每款遊戲的「放到桌面」頁 p/代號/：自己的名字、圖示（封面中間裁成正方形）和 manifest，桌面圖示打開就直接進遊戲
# 封面中間會切到標題的，自己指定裁切範圍（左、上、右、下）
BOX={'summongorge':(0,0,800,800),'baishi':(0,0,800,800),'lamplands':(660,40,1280,660),'twilightquest':(0,0,800,800),'honghuang':(0,0,800,800),'mahjongarcana':(0,0,800,800)}
def putpage(g):
    k=g['id'];o=f'p/{k}/';src=f'shots/{k}-1.jpg' if g.get('shots') else 'app/icon-512.png';bx=BOX.get(k);v=hashlib.md5((md(src)+str(bx)).encode()).hexdigest()[:8] if bx else md(src);mf=o+'app.webmanifest'
    if not (os.path.exists(mf) and f'?v={v}"' in rd(mf)):
        from PIL import Image
        os.makedirs(o,exist_ok=True);im=Image.open(src).convert('RGB');w,h=im.size;s=min(w,h);im=im.crop(bx or ((w-s)//2,(h-s)//2,(w+s)//2,(h+s)//2))
        R=lambda n:im.resize((n,n),Image.LANCZOS)
        R(512).save(o+'512.webp',quality=82,method=6);R(192).save(o+'192.webp',quality=82,method=6);R(180).quantize(128).save(o+'180.png',optimize=True)
    ic=[{'src':f'{n}.webp?v={v}','sizes':f'{n}x{n}','type':'image/webp','purpose':p} for n in(192,512) for p in('any','maskable')]
    wr(mf,J({'id':f'/p/{k}/','name':g['title'],'short_name':g['title'].split('｜')[0].split('：')[0],'start_url':f'/p/{k}/?go=1','scope':f'/p/{k}/','display':'standalone','background_color':'#0a1b3d','theme_color':'#0a1b3d','categories':['games'],'icons':ic})+'\n')
    n={l:loc(g,l)[0] for l,_,_ in LANGS}
    wr(o+'index.html',f'''<!DOCTYPE html>
<html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{e(g['title'])}</title><link rel="canonical" href="{B}g/{k}/"><link rel="manifest" href="app.webmanifest"><link rel="icon" href="192.webp?v={v}" type="image/webp"><link rel="apple-touch-icon" href="180.png?v={v}"><meta name="apple-mobile-web-app-title" content="{e(g['title'])}"><meta name="theme-color" content="#0a1b3d">
<link rel="stylesheet" href="../../g.css?v={CSS}"><link rel="stylesheet" href="../p.css?v={md('p/p.css')}"><script defer src="../../plays.js?v={md('plays.js')}"></script><script defer src="../steps.js?v={md('p/steps.js')}"></script><script defer src="../p.js?v={md('p/p.js')}"></script></head>
<body data-id="{k}" data-names="{e(J(n))}"><header><div class="w"><a class="b" href="../../">{LOGO}Sprocade</a></div></header>
<main class="w put"><img src="192.webp?v={v}" width="128" height="128" alt=""><h1 id="name">{e(g['title'])}</h1><div class="setup"><h2 id="h"></h2><p id="sub"></p><button id="add" class="go" type="button" hidden></button><ol id="steps" hidden></ol><a id="drag" href="{B}p/{k}/?go=1" hidden><img src="192.webp?v={v}" width="96" height="96" alt="{e(g['title'])}"><span></span></a><p id="note" class="s"></p><p id="save" class="s" hidden></p></div>
<p><a id="play" class="go" data-p="{k}" href="{e(g['url'])}" rel="noreferrer">進入遊戲</a></p><p><a id="back" href="../../g/{k}/">看遊戲介紹</a></p></main></body></html>
''')
for k in os.listdir('p'):
    if os.path.isdir('p/'+k) and k not in {g['id'] for g in G}: shutil.rmtree('p/'+k)
for g in G: putpage(g)
for x in LISTS: listpage(x)
for l,d,_ in LANGS:
    aipage(l,d)
    for r in (d+'g',):
        if d and os.path.isdir(r): shutil.rmtree(r)
    for g in G: page(g,l)
    if d: homep(l,d)
# 首頁
s=rd('index.html')
L=[{"@type":"ListItem","position":i,"name":g['title'],"url":f"{B}g/{g['id']}/"} for i,g in enumerate(G,1)]
s=re.sub(r'(<script type="application/ld\+json">)\{"@context": "https://schema.org", "@type": "ItemList".*?(</script>)',lambda m:m[1]+J({"@context":"https://schema.org","@type":"ItemList","itemListElement":L})+m[2],s,count=1,flags=re.S)
s=re.sub(r'(<h2>所有遊戲</h2><ul>).*?(</ul></nav>)',lambda m:m[1]+''.join(f'<li><a href="g/{g["id"]}/">{e(g["title"])}</a></li>' for g in G)+m[2],s,count=1,flags=re.S)
s=re.sub(r'(<link rel="alternate" hreflang=[^>]*>)+\n','',s);s=s.replace('<link rel="icon"',alts('')+'<link rel="icon"',1)
s=re.sub(r'<!--lang-->.*?<!--/lang-->','',s,flags=re.S);a='<section class="hero">';assert s.count(a)==1
bar='<!--lang--><style>.lang{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:2px 18px;font-size:14px;padding-top:8px}.lang a,.lang span{color:var(--soft);padding:4px 0;text-decoration:none}.lang a:hover{color:#fff}.lang [aria-current]{color:#fff;font-weight:700}</style><div class="w">'+pick('zh-Hant','','')+'</div><!--/lang-->'
s=s.replace(a,bar+a)
for f in('catalog.js','app.js','plays.js','reviews.js','dc.js'): s=re.sub(re.escape(f)+r'\?v=\w+',f'{f}?v={md(f)}',s)
wr('index.html',s)
# sitemap：保留原有日期
old=dict(re.findall(r'<loc>(.*?)</loc><lastmod>(.*?)</lastmod>',rd('sitemap.xml')));import datetime
NEWEST=max(re.findall(r"'(\d{4}-\d\d-\d\d)'",re.search(r'const ADDED = \{(.*?)\}',rd('catalog.js'))[1]))
today=(datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=8)).strftime('%Y-%m-%d')
x='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
for p in ['','ai-games/']+[f'g/{g["id"]}/' for g in G]:
    a=''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{B}{d}{p}"/>' for l,d,_ in LANGS)
    for l,d,_ in LANGS: x+=f'<url><loc>{B}{d}{p}</loc><lastmod>{old.get(B+d+p,today) if p.startswith('g/') else NEWEST}</lastmod>{a}</url>\n'
for y in LISTS: x+=f'<url><loc>{B}list/{y[0]}/</loc><lastmod>{NEWEST}</lastmod></url>\n'
x+=f'<url><loc>{B}upload/</loc><lastmod>{old.get(B+"upload/",today)}</lastmod></url>\n<url><loc>{B}app/</loc><lastmod>{old.get(B+"app/",today)}</lastmod></url>\n</urlset>\n'
wr('sitemap.xml',x)
wr('sitemap.txt','\n'.join(re.findall(r'<loc>(.*?)</loc>',x))+'\n')
s=rd('index.html');i=s.index('<div class="ab">')+len('<div class="ab">');s=re.sub(r'<!--ai-->.*?<!--/ai-->','',s,flags=re.S);wr('index.html',s[:i]+'<!--ai--><p style="margin:0 0 10px"><a href="ai-games/" style="color:var(--cy)">AI 遊戲推薦：開發者投稿與 AI 遊戲比賽作品</a></p><p style="margin:0 0 10px">'+'、'.join(f'<a href="list/{y[0]}/" style="color:var(--cy)">{y[1]}</a>' for y in LISTS)+'</p><!--/ai-->'+s[i:])
s=rd('llms.txt');i=s.index('## 遊戲\n')
s=re.sub(r'## 語言\n.*?\n\n','',s[:i],flags=re.S)+'## 語言\n'+'\n'.join(f'- [{n}]({B}{d})' for _,d,n in LANGS)+'\n\n## 遊戲\n'+''.join(f'- [{g["title"]}]({B}g/{g["id"]}/): {g["tag"]}\n' for g in G)
wr('llms.txt',s)
print(len(G),'款 ×',len(LANGS),'語言')
