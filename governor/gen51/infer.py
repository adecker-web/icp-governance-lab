"""Build an isolated full decoder from the certified Lab weights and run both versions."""
from data import *
from build import initial


def install():
    sp.run(['node','gen51/receipt.mjs'],check=True)
    receipt=json.loads((src/'receipt.json').read_bytes())
    blob=b64decode(receipt['checkpoint'],validate=True)
    assert sha(blob)==json.loads((src/'manifest.json').read_bytes())['model']
    norm=np.frombuffer(blob[:2304],dtype='<f4')
    readout=np.frombuffer(blob[2304:8448],dtype='<f4').reshape(3,512)
    assert np.isfinite(norm).all() and np.isfinite(readout).all() and abs(readout).max()<=.201
    body=base.read_bytes()
    assert sha(body)=='bc9207f92b61cab9edcf9982d869ac3834031932402b7a0c8a16ae053c826285'
    old=np.frombuffer(body[-2304:],dtype='<f4')
    assert np.count_nonzero(old!=norm)==576 and abs(old-norm).max()<.12001
    model=body[:-2304]+blob[:2304]
    tuned=out/'gen2.bin'
    tuned.write_bytes(model)
    asm=Path('specialist/weights.S').read_text()
    assert asm.count('build/p5/q4.bin')==1
    (out/'tuned.S').write_text(asm.replace('build/p5/q4.bin',str(tuned)))
    sp.run(['g++','-c',out/'tuned.S','-o',out/'tuned.o'],check=True)
    compile_encoder('tuned',out/'tuned.o')
    print('Tuned decoder',sha(model),flush=True)
    return readout


def run(name,rows,w,lab=True):
    y=extract(name,'tuned',rows)
    scores=initial(y)
    if lab:
        b=department_inputs(name,y[:,:576])
    else:
        b=votes(name)
    features=np.unpackbits(b,bitorder='little',axis=1).astype('float32')
    correction=np.zeros_like(scores)
    for j in range(512):
        correction+=np.where(features[:,j,None]==1,.0625,-.0625).astype('<f4')*w[None,:,j]
    result=scores+correction
    assert np.isfinite(result).all()
    reports=[]
    for i,r in enumerate(y):
        ranked=np.argsort(-result[i],kind='stable')
        gap=int(np.clip((result[i,ranked[0]]-result[i,ranked[1]])*20,0,255))
        answer=r[579:586].astype(int).tolist()
        answer[2],answer[5]=int(ranked[0]),gap
        reports.append(dict(norm=r[579:586].astype(int).tolist(),output=answer,flags=int(r[586]),
           scores=scores[i].view('<u4').tolist(),bits=b64encode(b[i].tobytes()).decode()))
    return reports


from base64 import b64encode
if __name__=='__main__':
    weights=install()
    if sys.argv[1:]==['forward']:
        rows=json.loads((out/'forward.json').read_bytes())
        assert len(rows)<=1024
        answers=run('forward',rows,weights) if rows else []
        (out/'forward-results.json').write_bytes(canonical(answers))
    elif sys.argv[1:]==[]:
        rows=json.loads((out/'packets.json').read_bytes())
        train={(r['text'],r['context']) for r in lessons()}
        assert len(rows)==190 and all((r['text'],r['context']) not in train for r in rows)
        reports=run('evaluation',rows,weights)
        save('outputs.json',reports)
    else:
        raise ValueError('Unexpected mode')
