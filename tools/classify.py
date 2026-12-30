"""Query a public benchmark with a local JSON proposal containing title + summary.
Only use public text. The service sees token IDs. It does not register votes.
"""
import sys,json,struct,re
from pathlib import Path
from live import Lab
def encode(doc):
    vs={w:i for i,w in enumerate(json.loads(Path('data/words.json').read_text()))}
    raw=b''
    for part in ['title','summary']:
        xs=re.findall('[a-z]+|[0-9]+',(doc.get(part) or '').lower())
        ids=list(dict.fromkeys(vs[x] for x in xs if x in vs))[:24] or [2]
        raw+=struct.pack('<25H',len(ids),*ids,*([0]*(24-len(ids))))
    return raw
if __name__=='__main__':
    blob=encode(json.loads(Path(sys.argv[2]).read_text()))
    lab=Lab(sys.argv[1],'newquery')
    print('Experimental historical outcome score only. No vote or recommendation.')
    lab.call('classify',blob)
