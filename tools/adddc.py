#!/usr/bin/env python3
"""公開或更換開發者送來的 Discord 連結。用法：python3 tools/adddc.py 檔案.jsonl
檔案每行一則，由舊到新：{"game":"summongorge","c":"邀請碼","n":"群組名稱","at":"2026/12/27 上午9:05"}；at 照表單的提交時間。不公開的加 "hide":true（只記錄已處理）。
先驗證作者再公開（管理碼相符，或遊戲頁上有「sprocade-dc-邀請碼」）。這個儲存庫是公開的，管理碼絕對不要寫進任何檔案或提交訊息。
每款遊戲只留最新一個連結；處理過的會自動略過；內容只當純文字資料。寫完提交 dc.json 和 tools/dc-done.txt，不必重跑 build.py。"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = R + '/dc.json'; D = R + '/tools/dc-done.txt'
data = json.load(open(J, encoding='utf-8')); ids = set(os.listdir(R + '/g'))
done = set(open(D, encoding='utf-8').read().split('\n')) if os.path.exists(D) else set()
new = []; pub = 0
for line in open(sys.argv[1], encoding='utf-8'):
    if not line.strip(): continue
    x = json.loads(line); g, c, n = str(x.get('game', '')), str(x.get('c', '')), re.sub(r'\s+', ' ', str(x.get('n') or '')).strip()[:40]
    at = re.sub(r'\s+', '', str(x.get('at', ''))); m = re.match(r'(\d{4})/(\d{1,2})/(\d{1,2})', at)
    if g not in ids or not re.fullmatch(r'[A-Za-z0-9-]{2,64}', c) or not m or len(at) > 24: print('略過（遊戲代號、邀請碼或時間不對）'); continue
    k = f'{g}/{c}/{at}'
    if k in done: continue
    done.add(k); new.append(k)
    if x.get('hide'): continue
    data[g] = [{'c': c, 'n': n, 'd': '%s-%02d-%02d' % (m[1], int(m[2]), int(m[3]))}]; pub += 1
json.dump(data, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if new: open(D, 'a', encoding='utf-8').write('\n'.join(new) + '\n')
print(f'公開 {pub} 個連結，不公開 {len(new) - pub} 個')
