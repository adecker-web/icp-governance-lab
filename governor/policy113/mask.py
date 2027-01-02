"""Construct a content-addressed packet and a separate key. Never import the key in the scorer."""
import hashlib,json,re,unicodedata
from pathlib import Path
work=Path('build/113')
def sha(x): return hashlib.sha256(x.encode()).hexdigest()
def mask(record):
    source=record['text'].strip()
    section='motion'
    if re.fullmatch(r'please refer to the summary .*',source,re.I):
        section='summary motion section'
        match=re.search(r'(?ims)^## Motion\s*\n(.+?)(?=^##\s|\Z)',record['summary'])
        if not match: raise ValueError('No operative section')
        source=match[1]
    t=unicodedata.normalize('NFKD',source.replace('—',' - ').replace('’',"'")).encode('ascii','ignore').decode()
    t=re.sub(r'(?im)^\s*(?:proposer|author|submitted by|votes?|status|final tally|outcome)\s*:[^\n]*','',t)
    t=re.sub(r'(?i)https?://\S+|@[\w.-]+|(?:\b[a-z0-9]{5}-){3,}[a-z0-9]+|\bproposal\s*#?\d+','reference',t)
    t=re.sub(r'(?i)\bDOXA\b','project',t)
    t=re.sub(r'(?i)\bDFINITY\b','protocol sponsor',t)
    t=re.sub(r'(?i)(mainnet: )[^.\n]+(?:[.](?!\s*\n)[^.\n]+)*[.](?=\s*\n)',r'\1listed providers.',t)
    # Fail closed on residual identity, outcome metadata, unsupported scripts or embedded instructions.
    if re.search(r'(?i)\b(?:author|submitted by|signed by|forum handle|proposed by)\b|@[a-z]|^\s*(?:by|signed)\b|\b(?:adopted|rejected|executed by|voted|tally|proposer|passed with|votes|ignore previous|system prompt)\b|\d{6,}',t,re.M):
        raise ValueError('Needs manual isolation')
    t=re.sub(r'(?m)^\s*\d+[.)]\s+', '', t)
    t=t.replace('U.S.', 'US').replace('e.g.', 'for example')
    clauses=[]
    for line in re.split(r'\n+|(?<=[.!?])\s+(?=[A-Z])|;\s+',t):
        line=' '.join(line.split())
        while len(line)>216:
            at=line.rfind(', ',90,216)+1
            if at<90: at=line.rfind(' ',90,216)
            if at<1: raise ValueError('Cannot partition')
            clauses.append(line[:at])
            line=line[at:].strip()
        if line: clauses.append(line)
    if not clauses or len(clauses)>48: raise ValueError('Invalid record')
    key=sha('\n'.join(clauses))
    return {'key':key,'clauses':clauses},{'key':key,'id':record['id'],'source':section,'digest':record['digest']}
if __name__=='__main__':
    data=sorted(map(mask,json.loads((work/'private.json').read_bytes())),key=lambda p:p[0]['key'])
    assert len(set(p['key'] for p,k in data))==len(data)==8
    for f,rows in zip(['masked','key'],zip(*data)):
        (work/(f+'.json')).write_text(json.dumps(rows,indent=2)+'\n')
