"""Only title text is read by the test encoder. Keys stay separate until the predictions are public."""
from pathlib import Path
import sys,concurrent.futures
sys.path.insert(0,str(Path('equivalence74').resolve()))
import fetch as api
api.out=Path('build/76')
api.out.mkdir(exist_ok=True,parents=True)
def chunk(lo):
 hi=lo+999
 data=api.fetch(lo,hi,145778-hi-12)
 rows,excluded,answers=[],[],[]
 for n,item in sorted(data.items()):
  if item.get('topic')=='TOPIC_NEURON_MANAGEMENT' or item.get('action')=='ManageNeuron':
   excluded.append(n)
   continue
  title=item.get('title') or ''
  assert isinstance(title,str)
  op=item.get('action_nns_function') if item.get('action')=='ExecuteNnsFunction' else item.get('action')
  rows.append([n,title]);answers.append([n,op or 'Unspecified'])
 print('Fetched',lo,hi,len(rows),'public records',flush=True)
 return rows,answers,excluded,sorted(set(range(lo,hi+1))-set(data))
with concurrent.futures.ThreadPoolExecutor(3) as jobs:
 chunks=list(jobs.map(chunk,range(133001,139001,1000)))
titles,key,excluded,missing=([v for c in chunks for v in c[j]] for j in range(4))
assert len(titles)+len(excluded)+len(missing)==6000 and len(set(n for n,_ in titles))==len(titles)
api.save('titles',titles)
api.save('key',key)
api.save('window',dict(lo=133001,hi=139000,excluded=excluded,missing=missing))
