"""Reproduce the frozen decoder's hidden states, output scores and 512 local checks."""
import subprocess
import sys
from pathlib import Path
from prompts import prompts

sys.path.insert(0, "expert42")
from fit import check, m, s, np, sha
from predict import heads

test = sys.argv[1:] == ['test']
if sys.argv[1:] not in (['train'], ['test']):
    raise ValueError('Choose train or test')
dest = Path('build/49') / sys.argv[1]
dest.mkdir(exist_ok=True, parents=True)
check()
text = prompts(test)
if len(text) != 48 or any(not (x.isascii() and x.isprintable() and 0 < len(x) < 180) for x in text):
    raise ValueError('Bad input')
exe = dest/'language'
subprocess.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','-fopenmp','-I'+str(s),
                '-I'+str(m/'build/p5'),'rsi49/language.cpp',m/'build/p5/weights.o','-o',exe],check=True)
b = subprocess.check_output([exe],input=('\n'.join(text)+'\n').encode())
x = np.frombuffer(b,dtype='<f4').reshape(48,584)
if not np.isfinite(x).all():
    raise ValueError('Nonfinite features')
v = np.clip(x[:,:576]*256,-32767,32767).astype('<i2')
logits = np.rint(x[:,576:]*256).astype('<i4')
w = heads().astype('int64')
checks = np.stack([v[:,(73*np.arange(192)+113*k)%576]@a[:192]+256*a[192]>0
                   for k,a in enumerate(w)],axis=1)
packed = np.packbits(checks,axis=1,bitorder='little')
for key,obj in [('vectors',v),('logits',logits),('local',packed)]:
    (dest/(key+'.bin')).write_bytes(obj.tobytes())
    print(key, sha(obj.tobytes()))
