import json,csv
from pathlib import Path
R=Path('reports')
def load(tag):
    return [json.loads(s) for s in (R/(tag+'.jsonl')).read_text().splitlines()]
def rows(tag):
    events=load(tag)
    out=[]
    for i in range(0,len(events),4):
        a,b,c,d=events[i:i+4]
        e0,e1,probe,e2=(e['result'] for e in [a,b,c,d])
        width=e1['width']
        assert all(e['width']==width for e in [e0,e1,probe,e2])
        assert e1['parameters']==8*width**2+2050*width
        assert [e['mode'] for e in [e0,e1,probe,e2]]==[0,1,3,1]
        assert [e['lm'] for e in [e0,e1,probe,e2]]==[0,1,1,2]
        assert e0['fp']!=e1['fp']==probe['fp']!=e2['fp']
        out.append(dict(engine='Standard' if tag.startswith('standard') else 'Nano',
                        width=width,params=e1['parameters'],heap_bytes=e1['heap_bytes'],
                        init_s=a['elapsed_s'],first_s=b['elapsed_s'],probe_s=c['elapsed_s'],
                        second_s=d['elapsed_s'],first_instructions=e1['instructions'],
                        second_instructions=e2['instructions'],loss_before=e1['avg_loss_micro']/1e6,
                        same_example_after=probe['avg_loss_micro']/1e6,fp_after=e2['fp']))
    return out
if __name__=='__main__':
    sts=rows('standardscale')+rows('standardwide')+rows('standardedge')
    ns=rows('nanoscale')
    for s,n in zip(sts,ns):
        for k in ['width','params','first_instructions','second_instructions','loss_before','same_example_after','fp_after']:
            assert s[k]==n[k]
    with open(R/'scaling.csv','w',newline='') as h:
        w=csv.DictWriter(h,list(sts[0]),lineterminator="\n")
        w.writeheader();w.writerows(sts+ns)
    print('Verified matched sizes:',len(ns),'max measured',sts[-1]['params'])
    print('Last test:',load('standardlimit')[-1])
