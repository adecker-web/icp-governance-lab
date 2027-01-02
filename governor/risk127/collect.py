"""Read the public archive and publisher metadata. No proposal commands are run."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import sys,json,re,hashlib,subprocess,collections
root=Path('build/127')
cache=root/'publisher'
cache.mkdir(exist_ok=True,parents=True)
def digest(b):return hashlib.sha256(b).hexdigest()
def wire(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
def save(k,x):(root/(k+'.json')).write_text(wire(x)+'\n')
def read(k):return json.loads((root/(k+'.json')).read_bytes())
def get(url,path):
 if not path.exists():
  p=subprocess.run(['curl','-fsS','--retry','2','--max-time','45',url],capture_output=True)
  if p.returncode:return None
  assert 0<len(p.stdout)<12000000
  path.write_bytes(p.stdout)
 return path.read_bytes()
targets={'rrkah-fqaaa-aaaaa-aaaaq-cai':'governance','rwlgt-iiaaa-aaaaa-aaaaa-cai':'registry',
 'r7inp-6aaaa-aaaaa-aaabq-cai':'root','rkp4c-7iaaa-aaaaa-aaaca-cai':'cycles-minting',
 'sgymv-uiaaa-aaaaa-aaaia-cai':'node-rewards','qaa6y-5yaaa-aaaaa-aaafa-cai':'sns-wasm'}
def page(n):
 path=root/'pages'/str(n)
 path.parent.mkdir(exist_ok=True)
 return json.loads(get('https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='+str(n),path))['data']
def archive(cached=False):
 d={}
 def load(rs):
  for r in rs:
   n=r['proposal_id']
   if 139001<=n<=145778:
    if n in d and r['action'] in ('InstallCode','Motion'):
     for f in ('title','summary','action','payload'):assert d[n][f]==r[f]
    d[n]=r
 if cached:
  for p in sorted(Path('build/123/archive').glob('p*.json')):load(json.loads(p.read_bytes())['data'])
 else:
  head=page(0)[0]['proposal_id']
  with ThreadPoolExecutor(4) as pool:
   for rows in pool.map(page,range(max(0,head-145781),head-139000,98)):load(rows)
  for _ in range(12):
   missing=set(range(139001,145779))-d.keys()
   if not missing:break
   load(page(max(0,head-max(missing)-10)))
 assert len(d)==6778
 return [d[n] for n in sorted(d)]
def excerpt(s):
 s=re.sub(r'https?://\S+|\b[0-9a-fA-F]{7,64}\b|#\d+|\S+@\S+',' ',s)
 return ' '.join(re.sub(r'[\x60*#_\[\]]',' ',s).split()[:24])[:195].strip()
def first(p,s):
 m=re.search(p,s,re.M)
 return m[1] if m else None
def project(rows):
 cases=[];motions=[];counts=collections.Counter()
 for p in rows:
  i=p['proposal_id'];t=p['title'] or '';s=p['summary'];v=p['payload']
  if p['action']=='Motion' and i>=143000:
   motions.append(dict(id=i,title=t,evidence=digest(wire([i,t,s,v['motion_text']]).encode())))
  if p['action']!='InstallCode':continue
  who=v['canister_id']
  if who not in targets:counts['other']+=1;continue
  if v['install_mode']!=3 or v['skip_stopping_before_installing'] is not False:counts['mode']+=1;continue
  revs=set(re.findall(r'https://github\.com/dfinity/ic/tree/([0-9a-f]{40})\b',s))
  note=first(r'^## Features & Fixes[ \t]*\n([\s\S]*?)^## New Commits\s*$',s)
  prev=first(r'^__Current git hash__:\s*([a-f0-9]{40})\b',s)
  old=first(r'^__Current wasm hash__:\s*([a-f0-9]{64})\b',s)
  if len(revs)!=1 or note is None:counts['template']+=1;continue
  rev=next(iter(revs));key=v['wasm_module_hash'];assert re.fullmatch('[0-9a-f]{64}',key)
  file=targets[who]+'-canister.wasm.gz'
  files=re.findall(r'^[ \t]*sha256sum [^\n]*/([\w-]+\.wasm\.gz)\b',s,re.M)
  msg=first(r'^## New Commits\s*\n([\s\S]*?)^## ',s) or ''
  terms=re.findall(r'^\s*[0-9a-f]{7,40} (.+)$',msg,re.M)
  words=sorted(set(re.findall(r'[a-z]{4,}',re.sub(r'https?://\S+|\S+@\S+',' ',' '.join(terms)).lower())))[:90]
  vhash=digest(wire([i,t,s,who,key]).encode())
  cases.append(dict(id=i,target=who,role=list(targets).index(who)+1,file=file,rev=rev,oldRev=prev,wasm=key,oldWasm=old,
   declared=files==[file] and rev.startswith(t.split()[-1]) and bool(re.fullmatch('[0-9a-f]{7,40}',t.split()[-1])),
   evidence=vhash,note=excerpt(note),words=words,commits=len(terms)))
  counts['retained']+=1
 return dict(interval=[139001,145778],counts=dict(counts),cases=cases,motions=motions)
def fetch(args):
 rev,fn=args
 assert re.fullmatch('[0-9a-f]{40}',rev)
 assert fn=='SHA256SUMS' or fn in {t+'-canister.wasm.gz.did' for t in targets.values()}
 b=get('https://download.dfinity.systems/ic/'+rev+'/canisters/'+fn,cache/(rev+'-'+fn))
 if b is not None and fn=='SHA256SUMS':
  lines=re.findall(r'^([a-f0-9]{64})\s+\*?(\S+)$',b.decode(),re.M)
  assert lines and len(set(t for _,t in lines))==len(lines)
 return b is not None
def download(book):
 work=sorted(set((rev,f) for p in book['cases'] for rev in [p['rev'],p['oldRev']] if rev for f in ['SHA256SUMS',p['file']+'.did']))
 print('Requesting',len(work),'release files',flush=True)
 with ThreadPoolExecutor(6) as pool:ok=list(pool.map(fetch,work))
 print('Retrieved',sum(ok),'of',len(work))
if __name__=='__main__':
 data=project(archive('--cached' in sys.argv))
 save('records',data)
 print(data['counts'],len(data['motions']),flush=True)
 if '--verify' in sys.argv:assert data==json.loads(Path('risk127/records.json').read_text())
 if '--metadata' in sys.argv:download(data)
