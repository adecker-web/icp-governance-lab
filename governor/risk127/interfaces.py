"""Structural comparison for a restricted subset of publisher Candid files.
Preserve type references, ordering and names. This is not a compatibility test."""
from collect import root,cache,digest,wire,read,save,json,sys,Path,re
from functools import lru_cache
def check(ok):
 if not ok:raise ValueError("Unsupported Candid or inconsistent manifest")
def tokens(s):
 rx=r'\s+|//[^\n]*|"(?:\\.|[^"\\])*"|->|[a-zA-Z_0-9]+|[^\s]'
 check('/*' not in s)
 return [t for t in re.findall(rx,s) if not t.isspace() and not t.startswith('//')]
def split(ts):
 stack=[];pairs={')':'(','}':'{'};s=[]
 for t in ts:
  if t in '({':stack.append(t)
  if t in pairs:check(stack and stack.pop()==pairs[t])
  if t==';' and not stack:
   if s:yield s
   s=[]
  else:s.append(t)
 check(not stack)
 if s:yield s
def methods(s):
 defs={};service=None
 ts=tokens(s)
 # The last type declaration may omit its final semicolon.
 for j in range(len(ts)-1):
  if ts[j:j+2]==['service',':'] and j and ts[j-1]!=';':ts.insert(j,';'); break
 for stmt in split(ts):
  if stmt[0]=='type':
   check(stmt[2]=='=' and stmt[1] not in defs)
   defs[stmt[1]]=stmt[3:]
  else:
   check(stmt[:2]==['service',':'] and service is None and stmt[-1]=='}')
   level=0
   for j,t in enumerate(stmt):
    if t=='(' :level+=1
    if t==')' :level-=1
    if not level and t=='{':break
   check(level==0 and t=='{')
   service=stmt[j+1:-1]
 check(service)
 out={}
 for stmt in split(service):
  name=stmt[0].strip('"')
  check(stmt[1]==':' and '->' in stmt and name not in out and re.fullmatch(r'\w+',name))
  refs={};todo=list(stmt[2:])
  while todo:
   t=todo.pop()
   if t in defs and t not in refs:
    refs[t]=defs[t];todo.extend(defs[t])
  out[name]=digest(wire([stmt[2:],sorted(refs.items())]).encode())
 return out
@lru_cache(None)
def extract(rev,fn):
 if not rev:return None,{}
 f=cache/(rev+'-SHA256SUMS');did=cache/(rev+'-'+fn+'.did')
 if not f.exists():return None,{}
 raw=f.read_bytes()
 items=re.findall(r'^([0-9a-f]{64})[ \t]+\*?(\S+)$',raw.decode(),re.M)
 check(items and len(items)==len(set(k for v,k in items)))
 m={k:v for v,k in items}
 info=dict(manifest=digest(raw),file=m.get(fn),did=m.get(fn+'.did'))
 if not did.exists() or not info['did']:return info,{}
 b=did.read_bytes()
 check(digest(b)==info['did'])
 return info,methods(b.decode())
def project(p):
 old,a=extract(p['oldRev'],p['file'])
 new,b=extract(p['rev'],p['file'])
 return dict(id=p['id'],before=old,after=new,delta=None if not (a and b) else
  dict(added=sorted(b.keys()-a.keys()),removed=sorted(a.keys()-b.keys()),
   changed=sorted(k for k in a.keys()&b.keys() if a[k]!=b[k])))
if __name__=='__main__':
 out=[project(p) for p in read('records')['cases']]
 save('interfaces',out)
 print('Structural comparisons',sum(r['delta']!=None for r in out))
 if '--verify' in sys.argv:check(out==json.loads(Path('risk127/interfaces.json').read_bytes()))
