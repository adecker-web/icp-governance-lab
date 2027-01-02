"""Independently encode unseen evaluation examples and edited documents, never refit."""
from features import encode
from pathlib import Path
import json
def read(n): return json.loads(Path('policy113/'+n+'.json').read_bytes())
probes=read('probes')
cases=read('masked')
idx=read('vectors')['coords']
# Stress the two forms of bounded support through content edits, not label edits.
for row in cases:
    clauses=row['clauses']
    ops=[]
    if any('design process' in s for s in clauses):
        ops=[('later governance review','discussion'),('does not itself impose','may impose'),
             ('does not itself impose fees','must immediately charge fees')]
    if any('non-binding' in s for s in clauses):
        ops=[('non-binding','binding'),('lawful and technically available','available'),
             ('qualified US counsel','the sponsor'),('prominent warning','plain interface')]
    for a,b in ops:
        edited=[s.replace(a,b) for s in clauses]
        assert edited!=clauses
        probes.append([0,edited,a])
sentences=list(dict.fromkeys(c for _,cs,*_ in probes for c in cs))
features={s:[v[i] for i in idx] for s,v in zip(sentences,encode(sentences))}
data=[dict(want=w,clauses=c,x=[features[s] for s in c],edit=e[0] if e else '') for w,c,*e in probes]
Path('build/113/challenge.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
