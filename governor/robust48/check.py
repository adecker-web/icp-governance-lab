"""Audit the Lean statements and the inputs of this run."""
from evidence import require,src,out,sha
from common import check_file

require(sha((src/'PROTOCOL.md').read_bytes())=='b92bafdefc4a43bd0575e72ac35cbc857c6d7f73a8bf450f08133a5f039ecece',
        'Protocol mismatch')
require((src/'choices.json').read_bytes()==(out/'choices.json').read_bytes(),'Search choices mismatch')
for name,expected in [('Recovery',5),('Control',4)]:
    result = check_file(src/(name+'.lean'),name,name)
    require(result['declarations']==expected,'Missing theorem')
    print(name,expected,'proofs checked',result['digest'])
