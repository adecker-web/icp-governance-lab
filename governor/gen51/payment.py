"""Replay the same Phase 50 cases with the actual Gen 2 decoder and the original payment head."""
from data import *
import base64
sys.path.insert(0,'memory50')
from core50 import Bank,balanced,features as earlier,Decoder,TRAIN
from run import load_run
from fresh import wording
from protect import protect
from score50 import summarize,positions,replay_faults,projection


def language():
    exe=out/'language'
    assert sha((out/'gen2.bin').read_bytes())=='4bd657d3b1fa8d4becdd6d619432799a57b656a8c13ac3c116d116f8ac362e5b'
    sp.run(['g++','-O3','-std=c++20','-ffp-contract=off','-msse4.1','-fopenmp','-Ispecialist',
            '-Ibuild/p5','rsi49/language.cpp',out/'tuned.o','-o',exe],check=True)
    buf=sp.check_output([exe],input=('\n'.join(wording())+'\n').encode())
    x=np.frombuffer(buf,dtype='<f4').reshape(48,584)
    z=np.clip(x[:,:576]*256,-32767,32767).astype('int64')
    live=department_inputs('transfer',x[:,:576])
    bits=np.unpackbits(live,axis=1,bitorder='little').astype('int64')
    train,_=earlier('train')
    decoder=Decoder.__new__(Decoder)
    decoder.x=np.c_[z,64*bits]-train[TRAIN].sum(0)//len(TRAIN)
    decoder.base=np.rint(x[:,576:]*256).astype('int64')
    return decoder


def original(rowset,model):
    v=rowset.visible
    z,a=np.array(model['z']),np.array(model['table'])
    return np.argsort(-(z[v.phrase]+a[np.arange(8),v.left+2*v.right]),axis=1,kind='stable')


def main():
    published=Path('memory50/test.json').read_bytes()
    assert sha(published)=='909aac038238a31df5c845705cf60c8558ef6a51c112def3a1b05948924442a1'
    prior=json.loads(published)
    seal=Path('memory50/freeze.json').read_bytes()
    assert sha(seal)==prior['seal']
    _,chain=load_run(50100,'adaptive',json.loads(seal))
    rows=balanced(50003,range(48),6144,True)
    assert bytes(x for r in rows for x in r[1:4])==base64.b64decode(prior['cases'])
    bank=Bank(rows)
    before=original(bank,prior['display'][-1]['model'])
    base=positions(bank,before)
    assert summarize(rows,bank,before,base)['order']==prior['display'][-1]['result']['order']
    decoder=language()
    plan=chain[-1].rank(decoder,bank.visible)
    k=np.array([r[-1][0] for r in rows])
    assert np.array_equal(before,protect(before,plan,None))
    # Continue the *protected* predecessor on the trusted path. Only the simulator
    # can supply the authenticated type. Absent a tag, preserve the prior order.
    protected=original(bank,prior['display'][0]['model'])
    for entry in prior['display'][1:]:
        protected=protect(protected,original(bank,entry['model']),k)
    ref=positions(bank,protected)
    assert summarize(rows,bank,protected,ref)['order']==prior['series'][0]['protected']['order']
    update=protect(protected,plan,k)
    assert (positions(bank,update)<=ref).all()
    trial=summarize(rows,bank,plan,base)
    shield=summarize(rows,bank,update,ref)
    verified=replay_faults(rows,plan)+replay_faults(rows,update)
    result=dict(model=projection(chain[-1],decoder),trial=trial,shield=shield,verified=verified,
                votes=sha(votes('transfer').tobytes()),different=int((before!=plan).any(1).sum()))
    print('Phase 50 transfer',trial,shield,verified,save('payment.json',result))


if __name__=='__main__':
    main()
