"""Recalculate supply, fees and sampled awards from bounded public API windows."""
import json, sys, subprocess
from pathlib import Path
from decimal import Decimal
from datetime import datetime, timezone

base = 'https://ic-api.internetcomputer.org/api/v3/'
ledger = 'https://ledger-api.internetcomputer.org/'
window = '?start=1767052800&end=1798675200&step=86400'
flows = '?start=1767225600&end=1798675200'
sources = {
    'ledger-api.internetcomputer.org_supply_total_series': ledger+'supply/total/series'+window,
    'ledger-api.internetcomputer.org_icp-burned_series': ledger+'icp-burned/series'+window,
    'v3_metrics_last-reward-event': base+'metrics/last-reward-event'+flows+'&step=86400',
    'v3_timeseries_reward-node-providers': base+'timeseries/reward-node-providers'+flows,
    **{f'v3_proposals_{i}':base+f'proposals/{i}' for i in [140888,141328,142681]}
}
def get(key):
    raw = (Path('build/ce')/key).read_bytes() if '--cached' in sys.argv else subprocess.check_output(
        ['curl','-fsSL','--max-time','40','--retry','2',sources[key]])
    data = json.loads(raw,parse_float=Decimal)
    return next(iter(data.values())) if isinstance(data,dict) and len(data)==1 else data

supply,burns,awards=[dict(get(n)) for n in list(sources)[:3]]
rounds = get('v3_timeseries_reward-node-providers')
payout = {t:int(x) for x,t in rounds}
nns = json.loads(Path('cashflow/nns.json').read_bytes())
assert {m['rateDay']:int(m['amountE8s']) for m in nns['monthly']}==payout
proposals=[]
for i in (140888,141328,142681):
    p=get(f'v3_proposals_{i}')
    assert p['status']=='EXECUTED'
    proposals.append([i,p['action'],p['executed_timestamp_seconds']])
def period(start,end):
    times=list(range(start,end,86400))
    as_day=lambda x:datetime.fromtimestamp(x,timezone.utc).date().isoformat()
    return dict(start=as_day(start),until=as_day(end),days=len(times),open=str(supply[start]),
        close=str(supply[end]),burn=str(int(burns[end])-int(burns[start])),
        nodes=str(sum(payout.get(t,0) for t in times)),
        rewardSample=str(sum(round(Decimal(awards[t])) for t in times)) if all(t in awards for t in times) else None)
periods=[period(a,b) for a,b in [(1767225600,1769904000),(1780272000,1796083200),
          (1796083200,1798675200),(1767225600,1798675200)]]
out=dict(sources=sources,units='e8s or e8s-equivalent, UTC, exclusive right boundary',
         proposals=proposals,periods=periods)
if '--verify' in sys.argv:
    assert out==json.loads(Path('cashflow/window.json').read_bytes())
    print('Provider totals, enacted proposals, supply, burns and award samples matched.')
else:
    Path('build/ce').mkdir(exist_ok=True,parents=True)
    Path('build/ce/window.json').write_text(json.dumps(out,indent=2)+'\n')
