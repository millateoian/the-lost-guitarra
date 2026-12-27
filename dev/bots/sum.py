import json,sys,glob,statistics as S
from collections import Counter
for f in sys.argv[1:]:
    R=[]
    for l in open(f,encoding='utf8'):
        i=l.find('{')
        if i>=0:
            try: R.append(json.loads(l[i:]))
            except: print(f,l[:200])
        elif "Error" in l or "ERR" in l: print(f,l[:160].strip())
    if not R: print(f,'-'); continue
    h=[r['hits'] for r in R]; D=Counter()
    for r in R:
        for k,v in (r.get('D') or r.get('by') or {}).items(): D[k]+=v
    print(f"{f}: n={len(R)} hearts lost mean {S.mean(h):.1f} median {S.median(h)} | <=7: {sum(x<=6 for x in h)/len(h):.0%} | sec {S.mean(r['sec'] for r in R):.0f} | bad ends {sum(r['end'][:3] not in('WIN','LEF') for r in R)} | "+', '.join(f'{k} {v/len(R):.1f}' for k,v in D.most_common(7)))
