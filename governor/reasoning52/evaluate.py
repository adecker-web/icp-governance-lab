"""Reproduce the post-commit test. No test-driven selection, fitting or optimization."""
from cards import *
from capture import prepare,bank,infer,data
from capture import flags
from base64 import b64decode
import numpy as np,sys,subprocess as sp

def baseline(rows):
    # Identical new proposal line, existing Gen 2 rollout template, no typed inputs.
    context='Fleet 0 to 900 bp. Subnet runs 30 ok, 0 failed. Limits unchanged. Tests matched.'
    packets=[dict(text=r['text'],context=context) for r in rows]
    weights=infer.install()
    result=infer.run('evaluation',packets,weights)
    assert len(result)==1000
    save('prior.json',dict(decisions=[r['output'][2] for r in result],
           records=sha(canonical(result)),votes=sha(data.votes('evaluation').tobytes())))

def evaluate(rows):
    sp.run(['node',src/'receipt.mjs'],check=True)
    payload=b64decode(json.loads((src/'receipt.json').read_bytes())['checkpoint'],validate=True)
    assert sha(payload)==json.loads((src/'manifest.json').read_bytes())['model']
    prepare()
    test=headers(True)
    states=bank('test',test)
    sp.run(flags+[src/"train.cpp","-o",out/"train"],check=True)
    buf=payload+struct.pack('<i',len(test))+states+inputs(rows,True)
    b=sp.check_output([out/'train','predict'],input=buf)
    res=np.frombuffer(b,dtype='<i4').reshape(len(rows),7)
    assert res.min()>=0 and res[:,:2].max()<8 and res[:,2:].max()<3
    save('calls.json',dict(outputs=res.tolist(),features=sha(states),test=sha(canonical(rows))))
    print('Tested',len(rows),'cards without action keys or topic labels')

def study():
    seed=(src/'SEED').read_text().strip()
    rows=generate(seed)
    old=generate()
    assert sha(canonical(old))==json.loads((src/'manifest.json').read_bytes())['cards']
    assert not {r['text'] for r in rows}.intersection(r['text'] for r in old)
    assert not set(headers(True)).intersection(headers(False))
    assert len(rows)==1000
    return rows

if __name__=='__main__':
    rows=study()
    save('cards.json',rows)
    if sys.argv[1:]==['prior']:baseline(rows)
    elif sys.argv[1:]==[]:evaluate(rows)
    else:raise ValueError('Unknown command')
