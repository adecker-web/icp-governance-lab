"""The reference evaluator is private to the verification step. Its answers require Lean proofs."""
import sys
from collections import Counter
from design import encode, out, sha, src, require, save

sys.path.insert(0,'learn45')
from verify import check_file, prepare

pins = {
    'curriculum46/Panel.lean':'e6124eeec1365494f37dceeaeee65b559197e66db7d0ec423284b9396f644565',
    'curriculum46/PROTOCOL.md':'c936650508e16fd58e762f0fc5c5fa894813b17fb35f17d8e48cb5ca061dce1a',
    'curriculum46/design.py':'4ccbb1d12de6f99e28755042b679f7a8dab7a0e447fddc9c0f383d3f4feeb992',
    'learn45/Winner.lean':'99a1d747e392cce2ab239cc3c5589bb01942eab7be5201e60ec3e0abb5d667db',
    'learn45/weights.json':'f4a17dd9818b2a4b0be2bb52a3dff6ba29b01f676469a84492d80eefd29d0ef9',
    'learn45/lab.json':'355b9893cf67ec0a0dfade5d1eae98462850c440a45be435f142701ad7c801af',
}


def setup():
    for name,pin in pins.items():
        require(sha((src.parent/name).read_bytes())==pin,'Changed input '+name)
    prepare()
    check_file(src/'Panel.lean','Panel','Panel')
    check_file(src.parent/'learn45/Winner.lean','Winner','Winner')
    print('Reverified Phase 45 classifier and panel definitions',flush=True)


def oracle(panel):
    seats = panel['seats']
    supporters = [s for s in seats if s[3]]
    independent = all(max(Counter(r[j] for r in seats).values())<=2 for j in [0,1])
    return int(len(seats)==7 and panel['evidence'] and panel['checks'] and independent and
               len({s[2] for s in seats})>=4 and len(supporters)>=5 and len({s[2] for s in supporters})>=3)


def flag(n):
    require(n in (0,1), 'Nonbinary flag')
    return 'true' if n else 'false'


def number(n):
    require(type(n) is int and 0<=n<100000, 'Invalid natural')
    return str(n)


def roster(p):
    seats = ', '.join('⟨'+', '.join([number(a),number(b),number(c),flag(d)])+'⟩'
                      for a,b,c,d in p['seats'])
    return '⟨'+flag(p['evidence'])+', '+flag(p['checks'])+', ['+seats+']⟩'


def profile(x):
    require(len(x)==7,'Invalid profile')
    return '⟨'+', '.join(number(v) for v in x)+'⟩'


def panel_proof(name, data, y):
    return [f"def p{name} : Panel := {roster(data['panel'])}",
            f"theorem ok{name} : correct p{name} {profile(data['x'])} {flag(y)} := by decide"]


def header(module='Panel'):
    return [f'import {module}','open SSGI.Curriculum','set_option autoImplicit false',
            'set_option maxHeartbeats 2000000','']


def inspect(names):
    return ['']+['#print axioms '+n for n in names]


def verify(name, lines, names, publish=False):
    raw = ('\n'.join(lines+inspect(names))+'\n').encode()
    path = out/(name+'.lean')
    if publish:
        save(path.name,raw)
    else:
        path.write_bytes(raw)
    result = check_file(path,name)
    require(result['declarations']==len(set(names))==len(names),'Incomplete Lean evidence')
    return result


def teach(round_id, questions):
    """Only a checked batch can release its binary target. The caller updates afterwards."""
    code,names,answers = [],[],[]
    for arm,data in questions.items():
        n = arm[0].upper()+str(round_id).zfill(2)
        y = oracle(data['panel'])
        code.extend(panel_proof(n,data,y))
        names.append('ok'+n)
        if data['guess']!=y:
            guess = flag(data['guess'])
            code.append(f'theorem fail{n} : policy p{n} ≠ {guess} := rejected _ _ _ _ ok{n} (by decide)')
            names.append('fail'+n)
        code.append('')
        answers.append(y)
    audit = verify('Lesson'+str(round_id),header()+code,names)
    return answers,code,names,audit['digest']


if __name__=='__main__':
    setup()
