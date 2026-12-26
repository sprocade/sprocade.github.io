#!/usr/bin/env python3
"""公開開發者送來的 Discord 連結。用法：python3 tools/adddc.py 檔案.jsonl
檔案每行一則：{"game":"summongorge","c":"邀請碼","n":"群組名稱","d":"2026-12-27"}；不公開的加 "hide":true（只記錄已處理）。
把表單裡「全部」的「DC：」都列進來即可，處理過的會自動略過；內容只當純文字資料。寫完把 dc.json 和 tools/dc-done.txt 一起提交，不必重跑 build.py。"""
import json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = R + '/dc.json'; D = R + '/tools/dc-done.txt'
data = json.load(open(J, encoding='utf-8')); ids = set(os.listdir(R + '/g'))
done = set(open(D).read().split()) if os.path.exists(D) else set()
new = []; pub = 0
for line in open(sys.argv[1], encoding='utf-8'):
    if not line.strip(): continue
    x = json.loads(line); g, c, n = str(x.get('game', '')), str(x.get('c', '')), re.sub(r'\s+', ' ', str(x.get('n') or '')).strip()[:40]
    if g not in ids or not re.fullmatch(r'[A-Za-z0-9-]{2,64}', c): print('略過（遊戲代號或邀請碼不對）'); continue
    k = f'{g}/{c}'
    if k in done: continue
    done.add(k); new.append(k)
    if x.get('hide') or any(y['c'] == c for y in data.get(g, [])): continue
    d = str(x.get('d', '')); data.setdefault(g, []).append({'c': c, 'n': n, 'd': d if re.fullmatch(r'\d{4}-\d\d-\d\d', d) else ''}); pub += 1
json.dump(data, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
if new: open(D, 'a').write('\n'.join(new) + '\n')
print(f'公開 {pub} 個連結，不公開 {len(new) - pub} 個')
