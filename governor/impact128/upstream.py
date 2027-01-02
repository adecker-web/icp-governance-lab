"""Run selected original pure decision functions and upstream Rust tests on small types.
Download only the exact files in the review manifest. Never compile an NNS payload.
"""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json,hashlib,subprocess as sp,re,sys
out=Path('build/128')
cache=out/'raw'
pins=json.loads(Path('impact128/pins.json').read_text())
def source(item):
    rev,path=item['rev'],item['path']
    assert re.fullmatch('[a-f0-9]{40}',rev)
    assert path in ('rs/nns/sns-wasm/src/sns_wasm.rs','rs/node_rewards/canister/src/canister/mod.rs')
    f=cache/(rev[:7]+'-'+path.split('/')[-1])
    if not f.exists() or '--fresh' in sys.argv:
        b=sp.check_output(['curl','--proto','=https','-fsS','--max-time','60','--retry','3',
            'https://raw.githubusercontent.com/dfinity/ic/'+rev+'/'+path])
        assert hashlib.sha256(b).hexdigest()==item['sha256']
        f.write_bytes(b)
    b=f.read_bytes()
    if hashlib.sha256(b).hexdigest()!=item['sha256']:raise ValueError('Source digest mismatch')
    return b.decode()
def load():
    cache.mkdir(parents=True,exist_ok=True)
    with ThreadPoolExecutor(4) as pool:return dict(zip([x['rev'][:7] for x in pins],pool.map(source,pins)))
def fn(s,name):
    match=re.search(r'^( *)((?:pub )?fn '+name+r'\(.*?\n\1\})',s,re.M|re.S)
    if not match:raise ValueError(name)
    return match[0]+'\n'
def section(s,start,stop):
    return s[s.index(start):s.index(stop,s.index(start))]+'\n'
def second(s):
    group=s.split('const REWARD_REDUCTIONS:')[1].split('providers: &[')[2]
    return group.split('],')[0]
def package(src,old):
    reward=src['87617d5'];sns=src['8aa4680']
    functions=section(reward,'struct RewardReduction {','thread_local! {')
    if old:
        assert functions.count(second(reward))==1
        functions=functions.replace(second(reward),second(src['fc79106']))
    for name in ['parse_reward_reductions','effective_multiplier','reduce_provider_results']:
        functions+=fn(reward,name)
    tests=reward[reward.index('    fn provider_rewards(adjusted_values:'):].rstrip()
    assert tests.endswith('}')
    tests=tests[:-1]
    # The DFINITY annotations, assertions, fixtures and test bodies are retained.
    code=Path('impact128/fixture.rs').read_text()+'\n'+functions+'\n'+tests
    code+='\nimpl Roster {\n'+fn(sns,'set_sns_subnets')+fn(src['00054df'] if old else sns,'get_available_sns_subnet')+'}\n'
    code+=section(sns,'    #[test]\n    fn test_get_available_sns_subnet_errors','    #[test]\n    fn test_api_get_wasm_returns_right_response')
    return code
def run(src,old):
    name='control' if old else 'current'
    code=package(src,old)
    path=out/(name+'.rs')
    path.write_text(code)
    exe=out/(name+'-tests')
    sp.run(['rustc','--test','--edition=2021','-C','overflow-checks=yes',str(path),'-o',str(exe)],check=True)
    result=sp.run([str(exe),'--test-threads=1','--color','never'],capture_output=True,text=True,timeout=20)
    (out/(name+'.txt')).write_text(result.stdout)
    found=re.findall(r'^test (\w+) \.\.\. (ok|FAILED)$',result.stdout,re.M)
    assert len(found)==code.count('#[test]') and len(found)>10
    assert (result.returncode==0)==all(v=='ok' for k,v in found)
    return dict(digest=hashlib.sha256(code.encode()).hexdigest(),tests={k:int(v=='ok') for k,v in found})
if __name__=='__main__':
    src=load()
    actual=run(src,False);control=run(src,True)
    assert actual['tests'].keys()==control['tests'].keys()
    print('Upstream tests',len(actual['tests']),'passed',sum(actual['tests'].values()),'control failures',[k for k,v in control['tests'].items() if not v])
    data=dict(actual=actual,control=control)
    (out/'upstream.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
    if '--verify' in sys.argv:assert data==json.loads(Path('impact128/upstream.json').read_text())
