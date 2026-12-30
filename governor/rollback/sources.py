"""Make a public extract from the Phase 9 NNS snapshot and version-pinned DFINITY source."""
import json,hashlib,re,concurrent.futures,subprocess,sys
from pathlib import Path as P
raw={int(x["proposal_id"]):x for f in P("build/9/raw").glob("*.json") for x in json.loads(f.read_text())["data"]}
assert len(raw)>=5000, 'Fetch with predict/corpus.py'
elections={r['payload']['replica_version_to_elect']:(k,r) for k,r in sorted(raw.items()) if r['self_describing_action']['type_name']=='Revise Elected GuestOS Versions' and r['executed_timestamp_seconds'] and r['payload'].get('replica_version_to_elect')}
stages=[i for i,*rest in json.load(open('evidence/history.json')) if rest[7]]
versions=sorted({raw[i]['payload'][s+'_replica_version_id'] for i in stages for s in ['new','old']})
root=P('build/11/sources');root.mkdir(exist_ok=True,parents=True)
def read(v):
    assert re.fullmatch('[0-9a-f]{40}',v)
    p=root/v
    if not p.exists():
        x=subprocess.check_output(['curl','-fsSL','--max-time','30','--retry','2','https://raw.githubusercontent.com/dfinity/ic/'+v+'/rs/config/src/embedders.rs'])
        assert b'const MAX_GLOBALS:' in x or b'const MAX_FUNCTIONS:' in x,(v,x[:90])
        p.write_bytes(x)
    b=p.read_bytes()
    caps=[]
    for k in ['MAX_GLOBALS','MAX_FUNCTIONS','MAX_CUSTOM_SECTIONS','MAX_NUMBER_EXPORTED_FUNCTIONS','MAX_NUMBER_EXPORTS','MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS']:
        hit=re.search(r'const '+k+r': usize = ([0-9_]+);',b.decode())
        caps.append(int(hit[1].replace('_','')) if hit else 0)
    return dict(digest=hashlib.sha256(b).hexdigest(),caps=caps)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    limits=dict(zip(versions,ex.map(read,versions)))
print('Tracked definitions',len(limits),sorted(set(str(v['caps']) for v in limits.values())))
def save(name,x):
    f=P('rollback/'+name+'.json')
    s=json.dumps(x,separators=(',',':'),ensure_ascii=False)+'\n'
    if f.exists():assert f.read_text()==s
    else:f.write_text(s)
if __name__=='__main__':save('limits',limits)
