"""Captions on the tight-cut timeline -> remotion/src/words.json. Whisper (small) words + hand fixes + keyword styles.
k: '' plain | g gold serif | r red serif | 'g box' / 'r box' maroon pill."""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
w = json.load(open(os.path.join(HERE, 'an', 'voice16_words.json')))
REN = {'cloud': 'Claude', 'linux': 'Linux', 'windows': 'Windows', 'apple': 'Apple', 'i': 'I'}
DROP = {(26.44, 'i'), (26.68, 'am')}                                  # stutter "I am, I am happy"
RETIME = {(24.52, 'it'): 24.50, (24.7, 'is'): 24.60, (24.72, 'very'): 24.86, (24.84, 'less'): 24.98}
INSERT = [('eating', 24.70)]                                          # heard in the full-length pass
KW = {'Claude': 'g', 'promised': 'g', 'removed': 'r box', 'Windows': 'r', 'Linux': 'g', 'Apple': 'g', 'customized': 'g',
      'animations': 'g', 'compact': 'g', 'nice': 'g', 'clean': 'g', 'better': 'g box', 'RAM': 'g box', 'game': 'g',
      'development': 'g', 'skills': 'g', 'blender': 'g', 'assets': 'g', 'expensive': 'r box', 'squeeze': 'g',
      'tokens': 'g box', '50%': 'r box', '3': 'g', 'productive': 'g', '4': 'g box', 'happy': 'g'}
words = []
for x in w:
    if (x['s'], x['w']) in DROP: continue
    t = REN.get(x['w'].strip('.,?!').lower() if x['w'].strip('.,?!').lower() in REN else x['w'], x['w'])
    t = REN.get(x['w'], t)
    words.append([t, RETIME.get((x['s'], x['w']), x['s'])])
words += [[t, s] for t, s in INSERT]
# merge "50" + "%"
for i, (t, s) in enumerate(words):
    if t == '%' and i and words[i - 1][0] == '50': words[i - 1][0] = '50%'; words[i][0] = ''
words = sorted([x for x in words if x[0]], key=lambda a: a[1])
out = []
for i, (t, s) in enumerate(words):
    e = min(words[i + 1][1] - 0.02, s + 0.6) if i + 1 < len(words) else s + 0.5
    c = t.strip('.,?!')
    k = KW.get(c, KW.get(c.lower(), ''))
    if c == 'Linux' and abs(s - 6.58) < 0.05: k = 'g box'             # the reveal
    if c == '3' and s < 1: k = 'g'                                    # "day 3" in the hook
    out.append(dict(t=c, s=round(s, 2), e=round(max(e, s + 0.08), 2), k=k))
json.dump(out, open(os.path.join(HERE, 'remotion', 'src', 'words.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(' '.join(f"{d['t']}{'*' if d['k'] else ''}" for d in out))
