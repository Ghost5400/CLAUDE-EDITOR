"""v2 captions: clean-audio word times on the uncut reel timeline (reel t = source - 2.40)."""
import json
w = json.load(open('an/clean_words_reel.json', encoding='utf-8'))
fix = {  # hand-corrected from the clean-audio loudness map
 (16.7,'Load'):[('Load',17.05),('used',17.38),('to',17.6),('be',17.78),('very',18.1),('slow',18.5)],
 (17.36,'was'):[], (18.58,'very'):[], (18.58,'slow,'):[],
 (5.8,'How'):[('on',6.12),('how',6.34),('I',6.54),('used',6.7),('Claude',6.95),('today',7.22)],
 (6.32,'did'):[], (6.32,'I'):[], (6.32,'use'):[], (6.32,'Claude'):[], (6.62,'today?'):[],
 (36.6,'It'):[('It',36.96)], (20.5,'And'):[('aur',20.88)], (21.82,'achchi'):[('achhe',21.82)],
 (23.78,'abh'):[('ab',23.78)], (24.06,'kuch'):[('kuch',24.12)], (4.1,'We'):[('We',4.52)],
}
KW = {'changes':'g box','previous':'r','new':'g','problems':'r','lag':'r box','slow':'r','improved':'g box',
      'mobile':'g box','possible':'g','UI':'g','UX':'g','Windows':'r','Linux':'g box','helping':'g',
      'backup':'g box','2':'g box','days':'g box'}
words = []
for x in w:
    key = (x['s'], x['w'])
    rep = fix.get(key, [(x['w'], x['s'])])
    for t, s in rep:
        words.append([t, s])
words.sort(key=lambda a: a[1])
out = []
for i, (t, s) in enumerate(words):
    e = min(words[i + 1][1] - 0.02, s + 0.6) if i + 1 < len(words) else s + 0.5
    c = t.strip('.,?!')
    k = KW.get(c, '')
    if c == '2' and s > 45: k = 'g'          # "day 2" near the end
    if c == 'Linux' and s > 39: k = 'g'
    out.append(dict(t=t, s=round(s, 2), e=round(e, 2), k=k))
open('words.js', 'w', encoding='utf-8').write('window.WORDS=' + json.dumps(out, ensure_ascii=False) + ';')
print(' '.join(f"{d['t']}[{d['s']}]" for d in out))
