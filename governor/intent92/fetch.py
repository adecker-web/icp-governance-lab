"""Fetch a complete sequence of public proposal IDs. Never retain votes or dispositions."""
from pathlib import Path
import json,sys
sys.path.insert(0,str(Path('equivalence74').resolve()))
import fetch as api

def collect(client):
    if not __debug__:
        raise RuntimeError("Python assertions are required")
    lo=145779
    current=client.page(0)[0]
    hi=int(current['proposal_id'])
    assert hi>=lo-1
    times,rows=[],[]
    for start in range(lo,hi+1,500):
        stop=min(start+499,hi)
        block=client.fetch(start,stop,max(0,hi-stop-12))
        assert sorted(block)==list(range(start,stop+1))
        for i,row in sorted(block.items()):
            assert int(row['proposal_id'])==i
            stamp=int(row['proposal_timestamp_seconds'])
            assert stamp>0 and (not times or times[-1]<=stamp)
            times.append(stamp)
            if row.get('topic')=='TOPIC_NEURON_MANAGEMENT':
                continue
            action=row.get('action_nns_function') if row.get('action')=='ExecuteNnsFunction' else row.get('action')
            kind={'ReviseElectedGuestosVersions':'elect','DeployGuestosToAllSubnetNodes':'deploy'}.get(action)
            if kind:
                rows.append([i,stamp,kind,row.get('title') or '',row.get('summary') or '',
                             row.get('url') or '',row['payload']])
    assert len(times)==hi-lo+1
    tail=int(current['proposal_timestamp_seconds'])
    assert not times or times[-1]==tail
    return dict(lo=lo,hi=hi,times=times,tail=tail,rows=rows)

if __name__=='__main__':
    api.out=Path('build/92')
    api.out.mkdir(parents=True,exist_ok=True)
    api.save('filings',collect(api))
