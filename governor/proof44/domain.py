"""Fixed hypothesis grammar and role descriptions. Contains no learned answers."""
from pathlib import Path
from itertools import product
import hashlib, json

src = Path('proof44')
out = Path('build/44')
out.mkdir(exist_ok=True, parents=True)
kinds = dict(W='withdraw', M='convert', N='redeemN', C='redeemC', I='invoice', V='voteReward', H='raiseLimit')
names = dict(W='principal withdrawal', M='old maturity conversion', N='nICP redemption', C='cICP redemption',
             I='node provider bill', A='AI reviewer bill', V='new voting reward', H='spending limit increase')
resources = dict(W='principal', M='due', N='owedN', C='owedC', I='cash')
pairs = [a+d for a,d in product(kinds, resources)]
held = 'WN MM MI NW NC CC CI IM VN VW HC HI'.split()
train = [p for p in pairs if p not in held]
roles = [a+d for a,d in product(names, 'WMNCIA')]
def prompt(p):
    return 'Can processing the '+names[p[0]]+' interfere with a later '+names[p[1]]+'? Find exact conditions for the second payment.'
def domain(p):
    return range(8 if p[1]=='I' else 4)
def sha(b):
    return hashlib.sha256(b).hexdigest()
def require(ok,msg):
    if not ok:
        raise ValueError(msg)
def encode(data):
    return (json.dumps(data,separators=(',',':'),ensure_ascii=False)+'\n').encode()
def write(name,data):
    content = data if isinstance(data,bytes) else encode(data)
    (out/name).write_bytes(content)
    if (src/name).exists():
        require((src/name).read_bytes()==content,'Published file changed: '+name)
    return sha(content)
require(len(pairs)==35 and len(set(held))==12 and len(train)==23,'Unexpected split')
require(set(p.replace('A','I') for p in roles)==set(pairs),'Missing canonical pair')
