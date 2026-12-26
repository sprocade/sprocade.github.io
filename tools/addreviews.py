#!/usr/bin/env python3
"""公開玩家留言。用法：python3 tools/addreviews.py 檔案.jsonl
檔案每行一則：{"game":"summongorge","s":5,"n":"暱稱","t":"內容","d":"2026-12-26"}；不公開的加 "hide":true（只記錄已處理）。
把表單裡「全部」的評論都列進來即可，處理過的會自動略過；內容只當純文字資料。"""
import collections, hashlib, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); J = R + '/reviews.json'; D = R + '/tools/reviews-done.txt'
data = json.load(open(J)); ids = set(os.listdir(R + '/g'))
done = collections.Counter(open(D).read().split()) if os.path.exists(D) else collections.Counter()
seen = collections.Counter(); new = []; pub = 0
for line in open(sys.argv[1], encoding='utf-8'):
    if not line.strip(): continue
    x = json.loads(line); g, t, n = str(x.get('game', '')), str(x.get('t', '')).strip()[:300], str(x.get('n', '')).strip()[:16]
    if g not in ids or not t: print('略過（遊戲代號不對或沒有內容）：', g); continue
    k = hashlib.sha256(json.dumps([g, x.get('s'), n, t], ensure_ascii=False).encode()).hexdigest()[:16]; seen[k] += 1
    if seen[k] <= done[k]: continue
    new.append(k)
    if x.get('hide'): continue
    d = str(x.get('d', '')); r = {'s': min(5, max(1, int(x.get('s') or 5))), 'n': n, 't': t, 'd': d if re.fullmatch(r'\d{4}-\d\d-\d\d', d) else ''}
    data.setdefault(g, []).insert(0, r); pub += 1
json.dump(data, open(J, 'w'), ensure_ascii=False, indent=1)
if new: open(D, 'a').write('\n'.join(new) + '\n')
print(f'公開 {pub} 則，不公開 {len(new) - pub} 則')
