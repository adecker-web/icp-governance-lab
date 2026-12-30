"""A bounded, resumable experiment on a specified benchmark canister. No wallet or voting API."""
from pathlib import Path
import sys,subprocess,os,time,json,struct,datetime as dt
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
def decode(data):
    b=bytes.fromhex(data.strip())
    assert b[:7]==bytes.fromhex('4449444c000171')
    i=7
    while b[i] & 128:i+=1
    val=json.loads(b[i+1:])
    if isinstance(val,dict) and val.get('error'):raise ValueError(val)
    return val

class Lab:
    def __init__(self,cid,tag):
        assert tag.isalnum() and cid.endswith('-cai')
        self.cid=cid
        self.log=Path('reports')/(tag+'.jsonl')
        self.tag=tag
        self.log.parent.mkdir(exist_ok=True)
    def call(self,method,*args,quiet=False):
        query=method in ['status','forecast','evaluate','classify','review']
        ident='anonymous' if query else os.environ['LAB_IDENTITY']
        if method in ['evaluate','classify']:
            s='(blob "'+''.join('\\%02x'%v for v in args[0])+'")'
        else:s='('+','.join(map(str,args))+')'
        cmd=['icp','canister','call','-e','ic','--identity',ident,'--candid','trainer.did','--output','hex']
        if query:cmd+=['--query']
        when=dt.datetime.now(dt.timezone.utc).isoformat()
        t=time.monotonic()
        p=subprocess.run(cmd+[self.cid,method,s],text=True,capture_output=True,timeout=220)
        meta=dict(at=when,canister=self.cid,method=method,args=list(args) if method=='run' else [],elapsed_s=round(time.monotonic()-t,3))
        if p.returncode:
            meta['failure']=p.stderr[-1300:]
        else: meta['result']=decode(p.stdout)
        with open(self.log,'a') as h:print(json.dumps(meta,separators=(',',':')),file=h)
        if p.returncode:raise RuntimeError(meta['failure'])
        out=meta['result']
        if not quiet:
            print(self.tag,method,*meta['args'],'s='+str(meta['elapsed_s']),str(out)[:300],flush=True)
        return out
    def train(self,d=64,resume=False):
        r=self.call('status')['last'] if resume else self.call('run',0,d,0,0)
        assert r['width']==d
        for mode,target in [(1,6980),(2,9400)]:
            while (s:=r['lm']+r['ballots'])<target:
                after=self.call('run',mode,d,s,target-s)
                assert 0<after['steps']<=target-s and after['lm']+after['ballots']==s+after['steps']
                r=after
        assert r['lm']==6980 and r['ballots']==2420
        if d==64:assert r['fp']==2297676983
        self.call('forecast')
    def scale(self,widths):
        for d in widths:
            self.call('run',0,d,0,0)
            r=self.call('run',1,d,0,1)
            assert r['lm']==1
            after=self.call('run',3,d,1,1)
            assert after['fp']==r['fp']
            self.call('run',1,d,1,1)
    def evaluate(self):
        triples=json.load(open('data/lm-test.json'))
        for i in range(0,len(triples),96):
            buf=b''.join(struct.pack('<HHH',*t) for t in triples[i:i+96])
            self.call('evaluate',buf)
if __name__=='__main__':
    cid,tag,mode,*args=sys.argv[1:]
    lab=Lab(cid,tag)
    if mode in ('train','resume'):lab.train(int(args[0]) if args else 64,mode=='resume')
    elif mode=='scale':lab.scale(list(map(int,args)))
    elif mode=='lm-test':lab.evaluate()
    else:lab.call(mode,*map(int,args))
