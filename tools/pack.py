"""Generate immutable training cases. Never compile test votes or test triples into the model."""
from pathlib import Path
import json
def data(s):return json.loads(Path('data/'+s+'.json').read_text())
def arr(v):return '{'+','.join(map(str,v))+'}'
def record(x):
    return arr([arr([len(f),arr(f)]) for f in x['x']])
out=['#include "../src/model.hpp"','namespace circuit {','struct Case {Field fields[2];};','struct Triple {u16 a,b,c;};']
for group in ['train','test']:
    cases=data(group)
    out+=['static constexpr Case '+group+'_set[] = {',*['{'+record(t)+'},' for t in cases],'};']
    out+=['constexpr u32 n_'+group+'='+str(len(cases))+';']
out+=['static constexpr u8 labels[]='+arr(t['label'] for t in data('train'))+';']
out+=['static constexpr Triple corpus[]={',*[arr(t)+',' for t in data('lm-train')],'};','constexpr u32 n_lm=sizeof(corpus)/sizeof(Triple);','}']
Path('build').mkdir(exist_ok=True)
Path('build/dataset.hpp').write_text('\n'.join(out)+'\n')
