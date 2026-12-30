"""Extract only numeric facts from historical proposals #144944 and #143190.
Requires cached dashboard pages for a refresh. No proposal text is executed.
"""
import json,re,sys
from pathlib import Path
ds={p['proposal_id']:p for path in Path(sys.argv[1]).glob('page-*.json') for p in json.loads(path.read_bytes())['data']}
def table(i):
    rows=[]
    for line in ds[i]['summary'].splitlines():
        if not line.startswith('|'):continue
        r=[x.strip().strip('*') for x in line.strip('|').split('|')]
        if r[0]=='Total':return rows,r
        if r[0].startswith('---') or r[0] in ['Node provider','Subnet Type']:continue
        rows.append(r)
    raise ValueError('review source table format')
prov,total=table(144944)
topo,count=table(143190)
assert len(prov)==len({r[1] for r in prov})==9 and len(topo)==9
def numbers(r):return list(map(int,re.findall(r'\d+',r[3])))+[int(r[4]),int(r[5])]
def sites(r):
    assert r[4] in ['no','yes']
    return [*map(int,r[1:4]),int(r[4]=='yes'),int(r[5].split()[0]),int(r[6])]
def encoded(matrix):return '{'+','.join('{'+','.join(map(str,r))+'}' for r in matrix)+'}'
data='// Derived numeric inputs, in the row order of the two proposal tables.\n'
data+='constexpr Provider providers[]='+encoded([numbers(r) for r in prov])+';\n'
data+='constexpr Provider stated='+encoded([numbers(total)])[1:-1]+';\n'
data+='constexpr Tier tiers[]='+encoded([sites(r) for r in topo])+';\n'
data+='constexpr int target_subnets='+str(int(count[1]))+', target_nodes='+str(int(count[3]))+';\n'
Path('data/facts.hpp').write_text(data)
