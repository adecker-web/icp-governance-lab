"""Snapshot two public ICP/USD books. No credentials or orders. Publish only depth aggregates."""
from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal as D
import datetime as dt, hashlib, json, subprocess, time, argparse
from pathlib import Path
urls={'Coinbase':'https://api.exchange.coinbase.com/products/ICP-USD/book?level=2',
      'Kraken':'https://api.kraken.com/0/public/Depth?pair=ICPUSD&count=500'}
cuts=[1,2,5,10]
def get(name):
    raw=subprocess.check_output(['curl','-fsSL','--max-time','15','--retry','1',urls[name]])
    end=int(time.time())
    j=json.loads(raw)
    if name=='Coinbase':
        assert not j['auction_mode']
        asof=int(dt.datetime.fromisoformat(j['time'][:19]+'+00:00').timestamp())
    else:
        assert not j['error']
        j=j['result']['ICPUSD']
        asof=max(x[2] for x in j['bids']+j['asks'])
    assert abs(end-asof)<60, (end,asof)
    bids=[(D(p),D(n)) for p,n,_ in j['bids']]
    ask=D(j['asks'][0][0])
    top=bids[0][0]
    assert all(ask>p>0 and n>0 for p,n in bids)
    assert all(p[0]>=q[0] for p,q in zip(bids,bids[1:]))
    assert bids[-1][0]<top*D('.9')
    def band(c):
        a=[(p,n) for p,n in bids if 100*p>=top*(100-c)]
        return [len(a),str(sum(n for _,n in a)),str(sum(p*n for p,n in a))]
    return dict(venue=name,seen=end,asof=asof,sha256=hashlib.sha256(raw).hexdigest(),
                bestBid=str(top),bestAsk=str(ask),bands=[band(c) for c in cuts])
if __name__=='__main__':
    arg=argparse.ArgumentParser()
    arg.add_argument('--samples',type=int,default=1,choices=range(1,13))
    args=arg.parse_args()
    out=Path('build/38/depth.json')
    out.parent.mkdir(exist_ok=True,parents=True)
    rows=[]
    with ThreadPoolExecutor(2) as pool:
        for ix in range(args.samples):
            if ix: time.sleep(30)
            pair=list(pool.map(get,urls))
            assert abs(pair[0]['seen']-pair[1]['seen'])<15
            rows.append(pair)
            print(ix+1,[x['asof'] for x in pair],sum(D(x['bands'][2][1]) for x in pair),flush=True)
            out.write_text(json.dumps(dict(urls=urls,bandsPctBelowBestBid=cuts,columns=['levels','ICP','USD'],rows=rows),indent=2)+'\n')
