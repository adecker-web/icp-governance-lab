"""Fingerprint a fixed public source sample per immutable revision. Never execute fetched code."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
import json, re, sys, time, tomllib
from urllib.error import HTTPError
from urllib.request import urlopen

FILES = ('rs/replica/src/main.rs','rs/messaging/src/message_routing.rs',
         'rs/execution_environment/src/execution_environment.rs','rs/replicated_state/src/lib.rs','Cargo.lock')
CACHE=Path('build/94/source')
def read(version,filename):
    if not re.fullmatch('[0-9a-f]{40}',version):
        raise ValueError('Expected a full revision')
    path=CACHE/version/filename
    if path.is_file():
        return path.read_bytes()
    for attempt in range(3):
        try:
            url='https://raw.githubusercontent.com/dfinity/ic/'+version+'/'+filename
            with urlopen(url,timeout=16) as r:
                if r.status!=200 or r.geturl()!=url:
                    raise ValueError('Unexpected response')
                data=r.read(4_000_001)
            if not data or len(data)>4_000_000:
                raise ValueError('Unexpected sample size')
            if filename=='Cargo.lock':
                tomllib.loads(data.decode())['package']
            elif filename.endswith('Cargo.toml'):
                tomllib.loads(data.decode())['package']
            elif b'fn ' not in data and b'mod ' not in data:
                raise ValueError('Invalid source sample')
            path.parent.mkdir(parents=True,exist_ok=True)
            path.write_bytes(data)
            return data
        except HTTPError as exc:
            if exc.code in (403,404,429):
                break
        except (OSError,ValueError,KeyError):
            pass
        time.sleep(1+attempt)
    return None

def entry(version):
    manifest=read(version,'rs/replica/Cargo.toml')
    if not manifest:
        return None,None
    paths=[r.get('path','src/main.rs') for r in tomllib.loads(manifest.decode()).get('bin',[]) if r['name']=='replica']
    key='rs/replica/'+(paths[0] if paths else 'src/main.rs')
    if key not in ('rs/replica/bin/replica/main.rs','rs/replica/src/main.rs'):
        return None,None
    return key,read(version,key)

def packages(payload):
    return Counter((r['name'],r['version'],r.get('source','')) for r in tomllib.loads(payload.decode())['package'])

def collect(refs):
    versions=sorted(set(v for _,v,b in refs for v in (v,b) if v))
    tasks=[(v,k) for v in versions for k in FILES[1:]]
    with ThreadPoolExecutor(max_workers=5) as pool:
        entries=dict(zip(versions,pool.map(entry,versions)))
        found=dict(zip(tasks,pool.map(lambda t:read(*t),tasks)))
    for version,(_,payload) in entries.items():
        found[version,FILES[0]]=payload
    def stamp(data):
        return sha256(data).hexdigest() if data else None
    def sample(i,v,b):
        pairs=[[stamp(found.get((version,k))) for version in (b,v)] for k in FILES]
        delta=None
        if all(pairs[-1]):
            a,c=(packages(found[version,FILES[-1]]) for version in (b,v))
            delta=[sum((a-c).values()),sum((c-a).values())]
        return dict(id=i,version=v,base=b,entry=[entries.get(x,(None,))[0] for x in (b,v)],files=pairs,packages=delta)
    return [sample(*row) for row in refs]

if __name__=='__main__':
    if sys.argv[1:]==['history']:
        base=Path('build/94')
        base.mkdir(parents=True,exist_ok=True)
        doc={d['id']:d for d in json.loads(Path('forecast87/notes.json').read_bytes())['list']}
        old=json.loads(Path('stall89/input.json').read_bytes())
        refs=[(r['id'],r['version'],doc[r['id']]['base']) for g in ('fit','cal','fresh','replay') for r in old[g]]
        data=collect(refs)
        (base/'source.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
        print('Pairs',len(data),'complete',sum(all(all(p) for p in x['files']) for x in data))
    elif sys.argv[1:]==['batch']:
        print(json.dumps(collect(json.load(sys.stdin)),separators=(',',':')))
    else:
        raise ValueError('Expected history or batch')
