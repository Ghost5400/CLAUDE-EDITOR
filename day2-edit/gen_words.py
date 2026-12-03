import json
w = json.load(open('an/cut_med_words.json'))
C, D = 18.0, 0.52
rm = lambda t: round(t if t < C else t - D, 3)
KW = {'changes.':'g box','previous':'r','new':'g','problems':'r','lag':'r box','slow.':'r','improved':'g box',
      'UI':'g','UX':'g','helping':'g','days.':'g box','2':'g'}
out = []
for i, x in enumerate(w):
    t = x['w'].strip(); s, e = rm(x['s']), rm(x['e'])
    if s < 2.6: continue                      # hook has its own headline
    if 14.45 <= s < 18.0: continue            # mobile takeover is self-captioned
    if 21.9 <= s < 22.8: continue             # WINDOWS -> LINUX takeover
    k = KW.get(t, '')
    if t == '2' and s < 27: k = 'g box'       # "2 days"
    out.append(dict(t=t, s=s, e=e, k=k))
    if t == 'Linux.' and s > 24:              # Hinglish line whisper skipped
        for tt, ss, kk in [('abhi', 24.56, ''), ('hum', 24.74, ''), ('backup', 24.92, 'g box'), ('lenge', 25.26, '')]:
            out.append(dict(t=tt, s=ss, e=ss + 0.2, k=kk))
out.sort(key=lambda d: d['s'])
# 'try' lands late in whisper's alignment; put "we will try" just before "switching"
for d in out:
    if d['t'] in ('We', 'will', 'try') and 24.4 < d['s'] < 24.9:
        d['s'] = {'We': 25.86, 'will': 26.04, 'try': 26.22}[d['t']]; d['e'] = d['s'] + 0.18
out.sort(key=lambda d: d['s'])
open('words.js', 'w').write('window.WORDS=' + json.dumps(out) + ';')
print(' '.join(f"{d['t']}[{d['s']}]" for d in out))
