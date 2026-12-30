"""Recreate the blind packet and the separately committed answer key. Never overwrite a different file."""
import json,random,hashlib
from collections import Counter
from pathlib import Path
p=Path('sgm3')
def encode(x):return json.dumps(x,ensure_ascii=True,separators=(',',':'))
def lock(name,s):
    f=p/name
    if f.exists():assert f.read_text()==s, str(f)+' differs'
    else:f.write_text(s)
def sha(s):return hashlib.sha256(s.encode()).hexdigest()
def create():
    r=random.Random(72341921)
    data=[];groups=[]
    for line in (p/'bank.tsv').read_text().splitlines():
        if '\t' not in line:
            assert len(data)==10*len(groups)
            groups.append(line);continue
        code,text,why,*args=line.split('\t')
        if len(data)%2==0:
            start=r.randrange(1,84)*100
            target=start+r.choice([300,500,800,1200])
            passed=r.randrange(17,250)
        mode=args[0] if args else 'clear'
        assert mode in ('clear','failed','tighter','different','missing','both')
        fail=int(mode=='failed')
        limit='tighter' if mode in ('tighter','both') else 'unchanged'
        test='missing' if mode in ('missing','both') else 'different' if mode=='different' else 'matched'
        assert len(text)<=138 and text.isascii() and text.isprintable()
        context=f'Fleet {start} to {target} bp. Subnet runs {passed} ok, {fail} failed. Limits {limit}. Tests {test}.'
        data.append((text,context,dict(group=groups[-1],pair=len(data)//2+1,expected={'P':'Proceed','H':'Hold','D':'Defer'}[code],why=why)))
    assert len(groups)==6 and len(set(t for t,c,k in data))==len(data)==60
    assert all(data[i][2]['expected']!=data[i+1][2]['expected'] for i in range(0,60,2))
    assert sorted(Counter(k['expected'] for t,c,k in data).values())==[20,20,20]
    r.shuffle(data)
    packet=[];key={}
    for i,(t,c,k) in enumerate(data):
        id=f'R{i+1:02}'
        packet.append(dict(id=id,text=t,context=c))
        key[id]=k
    prompt=(p/'instruction.txt').read_text().strip()+'\n'+encode(packet)
    truth=json.dumps(key,indent=1)+'\n'
    lock('cases.json',encode(packet)+'\n')
    lock('questions.txt',prompt)
    lock('truth.json',truth)
    lock('commitment.json',json.dumps(dict(freeze='10e5df7a557a4b246e154547fce68ec0df6408c9',
      adapter=sha((p/'adapter.csv').read_text()),prompt=sha(prompt),answers=sha(truth),bank=sha((p/'bank.tsv').read_text())),indent=2)+'\n')
    print('cases',len(packet),'prompt length',len(prompt),'hash',sha(prompt))
if __name__=='__main__':create()
