"""Bounded IC Dashboard reads. Keep only public, non-voting data."""
import csv, json, subprocess as sp, time, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from decimal import Decimal as D
from datetime import datetime,timezone
from hashlib import sha256
day=86400
week=7*day
def utc(y,m,d):return int(datetime(y,m,d,tzinfo=timezone.utc).timestamp())
first=utc(2027,1,1)
start=utc(2026,3,16)
until=utc(2026,12,29)
root=Path('outlook64')
out=Path('build/64')
out.mkdir(exist_ok=True,parents=True)
names=['Deploy GuestOS To All Subnet Nodes','Deploy GuestOS To Some API Boundary Nodes',
 'Revise Elected GuestOS Versions','Update Standard Engine Replica Version','Install Code','Deploy HostOS To Some Nodes']
urls=['https://ic-api.internetcomputer.org/api/v3/metrics/'+s for s in ['message-execution-rate','cycle-burn-rate']]+[
 'https://ledger-api.internetcomputer.org/'+s+'/series' for s in ['icp-burned','supply/total']]
def get(url):
    return json.loads(sp.check_output(['curl','--proto','=https','--fail','--silent','--show-error','--retry','3',
            '--max-time','40',url]),parse_float=D)
def bytesof(o):return (json.dumps(o,sort_keys=True,separators=(',',':'))+'\n').encode()
def save(name,o):
    b=bytesof(o) if not isinstance(o,bytes) else o
    if (root/name).exists(): assert b==(root/name).read_bytes(),name
    (out/name).write_bytes(b)
    return sha256(b).hexdigest()
def series(a,b,cache=False):
    def one(i):
        k=['messages','usage','burns','supply'][i]
        rows=json.loads((out/(k+'.raw')).read_bytes(),parse_float=D) if cache else get(urls[i]+f'?start={a}&end={b}&step=86400')
        if isinstance(rows,dict):
            assert len(rows)==1
            rows=next(iter(rows.values()))
        result={}
        for t,v in rows:
            if a<=t<=b:
                n=D(v)
                assert n.is_finite() and n>0 and t not in result
                if i>=2:assert n==int(n)
                result[t]=str(n)
        assert sorted(result)==list(range(a,b+1,day))
        return result
    with ThreadPoolExecutor(4) as pool: tables=list(pool.map(one,range(4)))
    return [[t,*[s[t] for s in tables]] for t in range(a,b+1,day)]
def history():
    rows=[]
    with open('predict/frame.csv') as f:
        for r in csv.DictReader(f):
            g=int(r['group'])
            if g not in (0,1,2,3,4,6):continue
            rows.append([int(r['id']),int(r['filed']),int(r['event']),int(r['failed']),min(g,5),r['old'],r['next'],int(r['bp'] or 0)])
    return rows
def live_actions(a,b,coverage=None):
    # Require a continuous ID range through the leading and trailing boundaries.
    idx={}
    for offset in range(0,50000,100):
        page=get('https://ic-api.internetcomputer.org/api/v3/proposals?limit=100&offset='+str(offset))['data']
        if not page:break
        for r in page:
            i=int(r['proposal_id'])
            filed=int(r['proposal_timestamp_seconds'])
            if i in idx:assert idx[i][0]==filed
            idx[i]=filed,r
        if min(x[0] for x in idx.values())<a-week:break
        time.sleep(.18)
    ids=sorted(idx)
    assert ids and len(ids)==ids[-1]-ids[0]+1
    assert idx[ids[0]][0]<a-week
    if idx[ids[-1]][0]<b:
        # The opening week ended during a pause in public filings. The Phase
        # 63 certified opening is later than this cutoff and pins the same tip.
        assert b==until,'Waiting for a filing past this window'
        sp.run(['node','forecast63/receipt.mjs'],check=True)
        row=json.loads(Path('forecast63/opening.json').read_bytes())['wire'].splitlines()[1].split(',')
        assert int(row[3])>b and int(row[4])==ids[-1] and int(row[6])==idx[ids[-1]][0]
    assert [idx[i][0] for i in ids]==sorted(x[0] for x in idx.values())
    if coverage is not None:
        coverage.update(first=ids[0],last=ids[-1],count=len(ids),oldest=idx[ids[0]][0],latest=idx[ids[-1]][0],
                        anchor='forecast63/opening.json' if idx[ids[-1]][0]<b else 'index')
    rows=[]
    for i in ids:
        filed,r=idx[i]
        if not a-week<=filed<b:continue
        kind=r['self_describing_action']['type_name']
        assert isinstance(kind,str) and kind
        if kind not in names:continue
        failed=r['failed_timestamp_seconds']
        t=failed or r['executed_timestamp_seconds']
        if not t:
            assert r['status'] in ('OPEN','REJECTED','ADOPTED')
            continue
        assert r['status']==('FAILED' if failed else 'EXECUTED')
        assert not (failed and r['executed_timestamp_seconds'])
        if t>=b:continue
        g=names.index(kind)
        p=r['payload'] if g==3 else None
        info=[p['old_replica_version_id'],p['new_replica_version_id'],round(p['deployment_progress']*10000)] if g==3 else ['', '',0]
        rows.append([i,filed,t,int(bool(failed)),g,*info])
    return rows
def aggregate(a,daily,events):
    b=a+week
    days=[r for r in daily if a<=r[0]<=b]
    assert [r[0] for r in days]==list(range(a,b+1,day))
    msg=round(sum(D(r[1]) for r in days[:-1])/7)
    cycles=round(sum(D(r[2]) for r in days[:-1])/7_000_000)
    assert msg>0 and cycles>0
    burned=int(days[-1][3])-int(days[0][3])
    issued=int(days[-1][4])-int(days[0][4])+burned
    assert min(burned,issued)>=0
    counts=[0]*6
    failed=[];reversed=[];last={}
    for i,filed,t,bad,g,old,new,bp in sorted(events,key=lambda r:(r[2],r[0])):
        if not (a-week<=filed<b and t<b):continue
        assert filed<=t and 0<=g<6
        if filed>=a:
            counts[g]+=1
            if bad:failed.append(i)
        if g==3 and not bad:
            assert len(old)==len(new)==40 and 0<=bp<=10000
            key=(old,new)
            if filed>=a and key in last:
                k,at,prev=last[key]
                if 0<t-at<=week and bp<prev:reversed.append([k,i])
            last[key]=(i,t,bp)
    return dict(start=a,failed=failed,rollback=reversed,burnE8s=str(burned),mintE8s=str(issued),
        values=[int(bool(failed)),int(bool(reversed)),msg,cycles,round(D(burned)/10**8),round(D(issued)/10**8),*counts])
def read_period(a):
    assert a%day==0 and first-10*day<=a<=first+12*week
    assert int(time.time())>=a+week
    days=series(a,a+week)
    coverage={}
    events=live_actions(a,a+week,coverage)
    return dict(days=days,events=events,summary=aggregate(a,days,events),coverage=coverage)
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='period':
        a=int(sys.argv[2])
        (out/f'period-{a}.json').write_bytes(bytesof(read_period(a)))
    else:
        samples=series(start,until,'--cached' in sys.argv)
        print('Samples',len(samples),save('daily.json',samples))
