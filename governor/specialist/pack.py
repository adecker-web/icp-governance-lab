"""Reproduce the 4-bit SSGI checkpoint from the original safetensors. No model code runs."""
from pathlib import Path
import hashlib,json,subprocess,struct
import numpy as np
REV='12fd25f77366fa6b3b4b768ec3050bf629380bac'
HASH={'config.json':'8eb740e8bbe4cff95ea7b4588d17a2432deb16e8075bc5828ff7ba9be94d982a',
      'tokenizer.json':'9ca9acddb6525a194ec8ac7a87f24fbba7232a9a15ffa1af0c1224fcd888e47c',
      'model.safetensors':'5af571cbf074e6d21a03528d2330792e532ca608f24ac70a143f6b369968ab8c'}
src=Path('build/smol')
out=Path('build/p5')
for folder in src,out: folder.mkdir(exist_ok=True,parents=True)
for file,h in HASH.items():
    f=src/file
    if not f.exists():
        subprocess.run(['curl','--fail','--location','--retry','3','--proto','=https','-o',str(f),
          'https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/resolve/'+REV+'/'+file],check=True)
    if hashlib.sha256(f.read_bytes()).hexdigest()!=h: raise ValueError('Wrong source bytes for '+file)
with (src/'model.safetensors').open('rb') as f:
    tensors=json.loads(f.read(int.from_bytes(f.read(8),'little')))
    base=f.tell()
count=0
def tensor(k):
    global count
    t=tensors['model.'+k+'.weight']
    assert t['dtype']=='BF16'
    a=np.memmap(src/'model.safetensors',dtype='<u2',mode='r',offset=base+t['data_offsets'][0],shape=tuple(t['shape']))
    count+=a.size
    return (a.astype('<u4')<<16).view('<f4')
def pack(f,t):
    # 16 low, 16 high. Float scale per 32 values. Signed max maps to -8.
    for start in range(0,t.shape[0],1024):
        z=t[start:start+1024].reshape(-1,32)
        peak=z[np.arange(len(z)),np.abs(z).argmax(1)]
        scale=np.where(peak==0,1,peak/np.float32(-8)).astype('<f4')
        q=(np.clip(np.rint(z/scale[:,None]),-8,7)+8).astype('u1')
        f.write(np.concatenate((scale.view('u1').reshape(-1,4),q[:,:16]|q[:,16:]<<4),axis=1).tobytes())
with (out/'q4.bin').open('wb') as f:
    pack(f,tensor('embed_tokens'))
    for i in range(30):
        p=f'layers.{i}.'
        for name in ('input_layernorm','post_attention_layernorm'):
            f.write(tensor(p+name).tobytes())
        for name in ('self_attn.q_proj','self_attn.k_proj','self_attn.v_proj','self_attn.o_proj',
                     'mlp.gate_proj','mlp.up_proj','mlp.down_proj'):
            pack(f,tensor(p+name))
    f.write(tensor('norm').tobytes())
print('SmolLM2-135M-Instruct',REV,count,'parameters')
data=json.loads((src/'tokenizer.json').read_text())['model']
v=data['vocab']
# ByteLevel inverse, including spaces and newlines.
bs=list(range(33,127))+list(range(161,173))+list(range(174,256))
rest=[i for i in range(256) if i not in bs]
dec={chr(i):i for i in bs}|{chr(256+j):i for j,i in enumerate(rest)}
with (out/'vocab.bin').open('wb') as f:
    for key,i in sorted(v.items(),key=lambda x:x[1]):
        word=bytes(dec[c] for c in key)
        f.write(struct.pack('<H',len(word))+word)
    for pair in data['merges']:
        a,b=pair if isinstance(pair,list) else pair.split(' ')
        f.write(struct.pack('<HHH',v[a],v[b],v[a+b]))
print(len(v),len(data['merges']),'BPE items and merges')
for k in ('q4.bin','vocab.bin'):
    p=out/k
    print(k,p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest())
# Exact hexadecimal literals keep the C++ reference and the replicated build identical.
import math
with (out/'positions.hpp').open('w') as f:
    f.write('namespace lm {extern const float phases[MAX][32][2]={\n')
    for i in range(224):
        def cs(j):
            x=i*100000**(-j/32)
            return '{'+math.cos(x).hex()+'f,'+math.sin(x).hex()+'f}'
        f.write('{'+','.join(cs(j) for j in range(32))+'},\n')
    f.write('};}\n')
