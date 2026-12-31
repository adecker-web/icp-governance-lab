"""Only publish evidence after Lean, TLC and independent book arithmetic agree."""
from check import *
def keep(name,data):
    text=json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n'
    (out/name).write_text(text)
    path=src/name
    if path.exists():require(path.read_text()==text,'Release changed: '+name)
    else:print('EXPORT '+name+' '+text.strip())
def lean():
    version=sp.check_output(['lean','--version'],text=True).strip()
    require('version '+lock['lean']['version']+',' in version,'Wrong Lean version')
    target=out/'Exit.olean'
    log=sp.check_output(['lean','-o',str(target),str(src/'Exit.lean')],text=True)
    (out/'lean.log').write_text(log)
    facts=re.findall(r"'SSGI\.(\w+)' depends on axioms: \[([^]]*)\]",log)
    expected=['conserved','preservesSafety','allHistories','retained','neverPayTwice','reserved','withdrawalNeverMints']
    require([name for name,_ in facts]==expected,'Missing audit')
    axioms=sorted({a for _,ls in facts for a in ls.split(', ')})
    require(set(axioms)<={'propext','Classical.choice','Quot.sound'},'Unexpected proof dependencies')
    require('warning:' not in log and 'sorry' not in log,'Unexpected Lean warning')
    raw=sp.check_output(['lean','--run',str(src/'Audit.lean')],env=dict(os.environ,LEAN_PATH=str(out.resolve())))
    table=[[int(v) for v in line.split(',')] for line in raw.decode().splitlines()]
    require(len(table)==256,'Fixture count')
    limits=[12000,1879170,9000,6000,6000,1,1,0]
    moves=[[(0,-1),(1,1)],[(2,-1),(3,1)],[(4,-1),(5,-1)],[(6,-1),(7,-1)],[(8,-1),(9,1)]]
    decisions=[]
    for i,line in enumerate(table):
        kind=i//32
        x,reused,ok,*book=line
        expected=[12000,0,1879170,5000000,9000,9000,6000,6000,6000,94000,reused]
        passes=kind<5 and reused==0 and x<=limits[kind]
        if passes:
            for j,d in moves[kind]:expected[j]+=d*x
            expected[-1]=1
        require(book==expected and ok==int(passes),'Executable mismatch')
        decisions.append(ok)
    print('Checked',len(facts),'theorems and',len(table),'Lean outcomes')
    return dict(version=lock['lean']['version'],theorems=[n for n,_ in facts],axioms=axioms,rows=len(table),
                trace=sha(raw),decisions=decisions)
if __name__=='__main__':
    verified_proofs=lean()
    models=upstream()
    tests=exit_checks()
    require(len(models)==2 and all(m['witnessLength']>1 for m in models),'Unreached ledger states')
    files={x:sha((src/x).read_bytes()) for x in ['sources.json','Exit.lean','Exit.tla','Audit.lean','attest.py','check.py']}
    keep('formal.json',dict(inputs=files,lean=verified_proofs,upstream=models,exit=tests))
