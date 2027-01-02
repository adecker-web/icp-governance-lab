"""Use Git trees and subjects as data. Never check out, build or run an upstream revision."""
from pathlib import Path
import hashlib, json, re, subprocess as sp, sys, collections
out=Path('build/130')
root=out/'upstream'
tip='a6ee4ba03e550b6aed63906ee095395bf2d998fc'
areas=['nns','sns','nervous_system','registry','node_rewards','ledger_suite']
def git(*args):
    return sp.check_output(['git','-C',str(root),*args],encoding='utf-8')
def prepare():
    root.mkdir(parents=True,exist_ok=True)
    if not (root/'.git').exists():git('init','-q')
    if '--fresh' in sys.argv or not (root/'.git/FETCH_HEAD').exists():
        git('fetch','--no-tags','--filter=blob:none','--depth=12601','https://github.com/dfinity/ic.git',tip)
    assert git('rev-parse','FETCH_HEAD').strip()==tip
    git('fsck','--connectivity-only','--no-dangling')
def subject(s):
    s=re.sub(r'^\s*(?:[a-zA-Z]+(?:\([^)]*\))?!?:\s*|\[[^\]]+\]\s*)+','',s)
    s=re.sub(r'https?://\S+|\S*@\S+|#\d+|\b[a-fA-F0-9]{7,}\b',' ',s)
    return ' '.join(re.findall('[a-z]+',s.lower())[:18])
def tokens(paths):
    raw=re.sub(r'([a-z])([A-Z])',r'\1 \2',' '.join(paths)).lower()
    stop=set('lib src mod rs main tests test common unit bin gen generated types canister canisters'.split())
    return sorted(set(re.findall('[a-z]{3,}',raw))-stop)[:60]
def collect():
    prepare()
    args=['log','--first-parent','--no-renames','--max-count=12600']
    titles=git(*args,'--format=%H %s',tip).splitlines()
    files=git(*args,'--name-only','--format=@@commit@@%H',tip)
    batches=re.split(r'(?m)^@@commit@@',files)[1:]
    assert len(titles)==len(batches)==12600
    counts=[collections.Counter(),collections.Counter()]
    prior=json.loads(Path('reader129/repository.json').read_bytes())
    assert prior['tip']==tip and prior['areas']==areas
    assert all(titles[r['id']-1].startswith(r['rev']+' ') for r in prior['cases'])
    oldNotes={r['note'] for r in prior['cases']}
    oldSets={tuple(r['words']) for r in prior['cases']}
    notes=set();sets=set();cases=[]
    for i in reversed(range(3599,len(titles))):
        rev,_,msg=titles[i].partition(' ')
        code,*paths=batches[i].splitlines()
        assert code==rev and re.fullmatch('[0-9a-f]{40}',rev)
        train=i>=8100
        c=counts[0 if train else 1]
        touched=collections.defaultdict(list)
        for path in paths:
            m=re.fullmatch(r'rs/([a-z_]+)/(.+\.rs)',path)
            if m and m[1] in areas:touched[m[1]].append(m[2])
        if not touched:c['outside']+=1;continue
        if len(touched)>1:c['multiple']+=1;continue
        role=next(iter(touched))
        note=subject(msg)
        words=tokens(touched[role])
        if len(note.split())<3:c['short']+=1;continue
        if not words:c['empty']+=1;continue
        if note in oldNotes:c['previousSubject']+=1;continue
        if tuple(words) in oldSets:c['previousPaths']+=1;continue
        if note in notes:c['repeatSubject']+=1;continue
        if tuple(words) in sets:c['repeatPaths']+=1;continue
        notes.add(note);sets.add(tuple(words))
        c['kept']+=1
        cases.append(dict(id=i+1,role=areas.index(role)+1,rev=rev,note=note,words=words,split='fit' if train else 'test'))
    assert sum(counts[0].values())==4500 and sum(counts[1].values())==4501
    return dict(tip=tip,areas=areas,counts=counts,cases=cases)
if __name__=='__main__':
    data=collect()
    print(data['counts'])
    print('Kept by area',[collections.Counter(t['role'] for t in data['cases'] if t['split']==s) for s in ['fit','test']])
    (out/'repository.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
    if '--verify' in sys.argv:assert data==json.loads(Path('resolve130/repository.json').read_bytes())
