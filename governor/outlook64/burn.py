"""Cross-check the frozen total against the two ledger API burn types, in e8s."""
import json,sys
from concurrent.futures import ThreadPoolExecutor
from sources import day,start,until,urls,get,save,root

def component(kind):
    items=get(urls[2]+f'?start={start}&end={until}&step={day}&burn_type={kind}')
    if isinstance(items,dict):
        assert len(items)==1
        items=next(iter(items.values()))
    assert [t for t,v in items]==list(range(start,until+1,day))
    return [str(int(v)) for t,v in items]

days=json.loads((root/'daily.json').read_bytes())
if '--live' in sys.argv:
    with ThreadPoolExecutor(2) as p:
        principal,fees=p.map(component,['burn','fee'])
    save('split.json',[[t,a,b] for (t,*_),a,b in zip(days,principal,fees,strict=True)])
split=json.loads((root/'split.json').read_bytes())
for (t,a,b),row in zip(split,days,strict=True):
    assert t==row[0] and int(a)+int(b)==int(row[3])
print('Cumulative burn equals principal plus fees at',len(days),'UTC boundaries.')
