"""Restore the three published decoder checkpoints or extract release-note probabilities."""
from base64 import b64decode
from pathlib import Path
import sys,hashlib,json,os,struct,math,subprocess as sp
def read(f):
    return json.loads(Path(f).read_bytes())
def digest(b):
    return hashlib.sha256(b).hexdigest()
def verify(condition):
    if not condition:
        raise ValueError('Decoder identity or output mismatch')
dest=Path('build/89')
dest.mkdir(parents=True,exist_ok=True)
spec=read('select88/decoder.json')
names=['frozen','free','bounded']

def restore():
    base=Path('build/p5/q4.bin').read_bytes()
    verify(digest(base)=='bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285')
    raw=b64decode(read('gen51/receipt.json')['checkpoint'],validate=True)
    verify(digest(raw)==read('gen51/manifest.json')['model'])
    stages=[(raw[:2304],read('select88/basis.json')['root'])]+[
        (b64decode(w['scale'],validate=True),w['checkpoint']) for w in spec['weights']]
    for name,(tail,expected) in zip(names,stages,strict=True):
        model=base[:-2304]+tail
        verify(digest(model)==expected)
        f=dest/(name+'.bin')
        f.write_bytes(model)
        asm=dest/(name+'.S')
        asm.write_text(Path('specialist/weights.S').read_text().replace('build/p5/q4.bin',str(f)))
        sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp',
                '-Ispecialist','-Ibuild/p5','select88/encode.cpp',asm,'-o',dest/('encode-'+name)],check=True)

def predict(name,lines):
    verify(len(lines)>0 and all(0<len(s)<=138 and s.isascii() and s.isprintable() for s in lines))
    output=sp.check_output([dest/('encode-'+name)],input=('\n'.join(lines)+'\n').encode(),
                           env=dict(os.environ,OMP_NUM_THREADS='6'))
    verify(len(output)==len(lines)*578*4)
    return [round(10000/(1+math.exp(no-yes))) for yes,no in
            (struct.unpack_from('<ff',output,i*578*4) for i in range(len(lines)))]

def main():
    if sys.argv[1:]==['restore']:
        restore()
    elif sys.argv[1:]==['archive']:
        notes=read('forecast87/notes.json')['list']
        p=predict('frozen',[d['text'] for d in notes])
        values={d['id']:v for d,v in zip(notes,p,strict=True)}
        verify(all(values[i]==v for i,v,_,_ in spec['probabilities']))
        (dest/'scores.json').write_text(json.dumps(values,separators=(',',':'))+'\n')
        print('Replayed',len(notes),'filings and matched',len(spec['probabilities']),'previous probabilities')
    elif sys.argv[1:]==['predict']:
        lines=json.loads(sys.stdin.buffer.read())
        verify(isinstance(lines,list) and 1<=len(lines)<=20)
        print(json.dumps(list(zip(*(predict(k,lines) for k in names),strict=True))))
    else:
        raise ValueError('Expected restore, archive or predict')

if __name__=='__main__':
    main()
