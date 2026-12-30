"""Capture public IC API observations without accounts, keys or proposal votes."""
import datetime as dt
import json
import subprocess
import sys
from decimal import Decimal
from pathlib import Path

IC = 'https://ic-api.internetcomputer.org/api/v3/'
LEDGER = 'https://ledger-api.internetcomputer.org/'
HISTORY = '?start=1780272000&end=1796083200'
SERIES = '?start=1780185600&end=1796169600&step=86400'
SOURCES = {
    'supply_total_series': LEDGER+'supply/total/series'+SERIES,
    'icp-burned_series': LEDGER+'icp-burned/series'+SERIES,
    'icp-burned_series_burn': LEDGER+'icp-burned/series'+SERIES+'&burn_type=burn',
    'icp-burned_series_fee': LEDGER+'icp-burned/series'+SERIES+'&burn_type=fee',
    'reward-node-providers': IC+'timeseries/reward-node-providers'+HISTORY,
    'last-reward-event': IC+'metrics/last-reward-event'+HISTORY+'&step=86400',
    'avg-icp-xdr-conversion-rates': IC+'avg-icp-xdr-conversion-rates'+HISTORY,
    'icp-xdr-conversion-rates': IC+'icp-xdr-conversion-rates'+HISTORY,
    'governance-metrics': IC+'governance-metrics',
    'supply_total_latest': LEDGER+'supply/total/latest',
    'avg-icp-xdr-conversion-rates-latest': IC+'avg-icp-xdr-conversion-rates',
    'icp-xdr-conversion-rates-latest': IC+'icp-xdr-conversion-rates'
}

def read(key):
    if '--cache' in sys.argv:
        raw = (Path('build/24')/key).read_bytes()
    else:
        raw = subprocess.check_output(['curl','--fail','--silent','--show-error','--retry','2',SOURCES[key]])
    data = json.loads(raw,parse_float=Decimal)
    if isinstance(data,dict):
        assert len(data)==1
        return next(iter(data.values()))
    return data

def extract():
    start,end,day=1780272000,1796083200,86400
    supply,burn,nonfee,fees,awards,spot,avg=[dict(read(k)) for k in (
        'supply_total_series','icp-burned_series','icp-burned_series_burn','icp-burned_series_fee',
        'last-reward-event','icp-xdr-conversion-rates','avg-icp-xdr-conversion-rates')]
    providers={int(t):int(value) for value,t in read('reward-node-providers')}
    assert len(providers)==6 and all(start<=t<end and t%day==0 for t in providers)
    daily=[]
    for t in range(start,end,day):
        def change(col): return int(col[t+day])-int(col[t])
        assert change(burn)==change(nonfee)+change(fees)
        reward=Decimal(awards[t])
        assert abs(reward-round(reward))<1
        daily.append([dt.datetime.fromtimestamp(t,dt.UTC).date().isoformat(),change(supply),
                      change(nonfee),change(fees),providers.get(t,0),round(reward),spot[t],avg[t]])
    names=['total_locked_e8s','total_staked_e8s','total_maturity_e8s_equivalent',
           'total_staked_maturity_e8s_equivalent','total_maturity_disbursements_in_progress_e8s_equivalent']
    metrics={}
    for record in read('governance-metrics'):
        key=record['name'].removeprefix('governance_')
        if key in names:
            [obs]=record['subsets']
            metrics[key]=obs['value']
    assert sorted(metrics)==sorted(names)
    stock={'supply_e8s':read('supply_total_latest'),**metrics,
           'spot_xdr_10000':read('icp-xdr-conversion-rates-latest')[0],
           'average_xdr_10000':read('avg-icp-xdr-conversion-rates-latest')[0]}
    times=[t for t,_ in stock.values()]
    assert max(times)-min(times)<=7200
    return dict(sources=SOURCES,stock=stock,
        boundaries={str(t):str(supply[t]) for t in [start,end]},
        columns=['utc','supply_change_e8s','nonfee_burn_e8s','fees_e8s','node_mint_e8s',
                 'award_sample_e8s','spot_xdr_10000','average_xdr_10000'],daily=daily)

if __name__=='__main__':
    data=extract()
    # Keep a fresh capture separate from the pinned experiment.
    out=Path('build/24/capture.json')
    out.parent.mkdir(exist_ok=True,parents=True)
    out.write_text(json.dumps({k:v for k,v in data.items() if k!='daily'},indent=2)[:-2]+
                   ',\n  "daily": [\n    '+',\n    '.join(map(json.dumps,data['daily']))+'\n  ]\n}\n')
    print('Wrote',len(data['daily']),'daily observations to',out)
