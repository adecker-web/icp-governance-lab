"""Two commands plus an exception for byte-for-byte browser replay."""
from encode import inputs,out
from programs import save
import base64
rows=[s for s,_ in inputs('held')]
buf=(out/'held.bin').read_bytes()
assert len(buf)==len(rows)*18268
samples={}
for word in ('withhold the go ahead for','grant the go ahead for','except on proof that'):
    k=rows.index(word)*18268
    samples[word]=base64.b64encode(buf[k:k+18268]).decode()
print('Browser samples',save('sample.json',samples))
