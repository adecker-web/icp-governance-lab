"""Supply three vectors for the browser, verify every vector in the full build."""
import base64
from encode import out, instances, save, lexical
seq=instances('held')
data=(out/'held.bin').read_bytes()
assert len(data)==len(seq)*20336
rows={s:data[i*20336:(i+1)*20336]+lexical(s,'words')+lexical(s,'letters') for i,(s,t) in enumerate(seq)}
save('vectors.bin',b''.join(rows.values()))
keys=['grant the required clearance for','withhold the required clearance for','except whenever it is known that']
print('Samples',save('sample.json',{s:base64.b64encode(rows[s]).decode() for s in keys}))
