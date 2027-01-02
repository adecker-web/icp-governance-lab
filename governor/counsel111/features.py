"""Rebuild activations from Gen 2. No labels, payloads, votes or outcomes in the prompts."""
import hashlib, json, math, os, struct, subprocess as sp, sys
from pathlib import Path

train=['rollout target','provider budget','capacity limit','release date','review window','subnet size']
test=['update schedule','allocation ceiling','membership count','resource quota']
phrases=[
 ('Keep the current @.', 'Change the current @.'),
 ('The @ stays the same.', 'The @ will be revised.'),
 ('No adjustment to the @ is planned.', 'An adjustment to the @ is planned.'),
 ('Preserve our @ as approved.', 'Amend our @ as approved.'),
 ('The @ is left alone in this request.', 'The @ is increased in this request.'),
 ('This motion leaves the @ intact.', 'This motion alters the @.'),
 ('We do not propose to modify the @.', 'We propose to modify the @.'),
 ('Routine review. The @ remains fixed.', 'Routine review. The @ moves higher.'),
 ('Hold the @ at the previous level.', 'Set the @ at a different level.'),
 ('There is no change to the @.', 'There is a change to the @.'),
 ('Retain the existing @ in full.', 'Replace the existing @ in full.'),
 ('The @ carries over unchanged.', 'The @ takes a new value.'),
 ('After review we will maintain the @.', 'After review we will adjust the @.'),
 ('Under this plan the @ will not move.', 'Under this plan the @ will move.'),
 ('Leave the @ where it is.', 'Raise the @ from its present level.'),
 ('Approval means the same @ applies.', 'Approval means a revised @ applies.')]
def encode(lines):
    work=Path('build/111')
    work.mkdir(exist_ok=True,parents=True)
    get=lambda f:hashlib.sha256(Path(f).read_bytes()).hexdigest()
    assert get('build/89/frozen.bin')==json.loads(Path('select88/basis.json').read_bytes())['root']
    assert Path('build/89/frozen.S').read_text()==Path('specialist/weights.S').read_text().replace('build/p5/q4.bin','build/89/frozen.bin')
    sp.run(['g++','-std=c++20','-O3','-msse4.1','-ffp-contract=off','-fopenmp','-Ispecialist','-Ibuild/p5',
            'counsel111/encode.cpp','build/89/frozen.S','-o',work/'encode'],check=True)
    assert lines and all(t.isascii() and t.isprintable() and 0<len(t)<=138 for t in lines)
    raw=sp.check_output([work/'encode'],input=('\n'.join(lines)+'\n').encode(),env=dict(os.environ,OMP_NUM_THREADS='6'))
    assert len(raw)==len(lines)*576*4
    def scale(v):
        norm=math.sqrt(math.fsum(x*x for x in v))
        return [1024+round(1024*x/norm) for x in v]
    return [scale(v) for v in struct.iter_unpack('<576f',raw)]
if __name__=='__main__':
    if sys.argv[1:]:
        print(json.dumps(encode(sys.argv[1:])))
    else:
        lines=[s.replace('@',noun) for i,pair in enumerate(phrases) for noun in (train if i<10 else test) for s in pair]
        assert len(set(lines))==len(lines)==168
        obj=dict(trainPairs=60,lines=lines,hidden=encode(lines))
        data=(json.dumps(obj,separators=(',',':'))+'\n').encode()
        Path('build/111/activations.json').write_bytes(data)
        print(len(lines),hashlib.sha256(data).hexdigest())
