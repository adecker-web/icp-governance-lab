"""Re-run the separate CPU-only second-opinion benchmark."""
from fit import read,save,restore,forward,lessons
restore()
texts=[r['text'] for r in read('validation')]
assert len(set(t.lower() for t in texts))==len(texts)==32
assert not set(t.lower() for t in texts)&({t.lower() for _,t in lessons()}|{r['text'].lower() for r in read('cases')})
rows=[]
for line in forward([(0,t) for t in texts]).decode().splitlines():
    i,j,n,bits=line.split()
    rows.append([int(i),int(j),int(n),bits])
save('validation-results',rows)
print('Second-opinion cases',len(rows))
