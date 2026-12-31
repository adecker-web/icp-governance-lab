"""Run the frozen decoder and seven advisory departments. No held labels in the feature path."""
from pathlib import Path
from base64 import b64decode
from hashlib import sha256
import json, os, re, subprocess as sp, sys
import numpy as np
sys.path.insert(0, 'reasoning52')
import capture

src, out = Path('semantics54'), Path('build/54')
out.mkdir(parents=True, exist_ok=True)


def sha(b):
    return sha256(b).hexdigest()


def save(name, data):
    if not isinstance(data, bytes):
        data = (json.dumps(data, sort_keys=True, separators=(',', ':'))+'\n').encode()
    if (src/name).exists() and (src/name).read_bytes() != data:
        raise ValueError('Mismatch in '+name)
    (out/name).write_bytes(data)
    return sha(data)


def read(name):
    return json.loads((src/name).read_bytes())


def labels(split):
    rows = [(s, int(m)) for m, items in read(split+'.json').items() for s in items]
    assert all(re.fullmatch('[a-z]+( [a-z]+)*', s) and len(s)<78 for s, _ in rows)
    assert len(set(s for s, _ in rows)) == len(rows)
    size = {'training':24, 'primary':12, 'transfer':6}[split]
    assert all(sum(m == k for _, m in rows) == size for k in range(1, 7))
    return dict(rows)


def weights(folder, expected):
    b = b64decode(json.loads(Path(folder, 'receipt.json').read_bytes())['checkpoint'], validate=True)
    assert sha(b) == expected
    return b


def anchors():
    a = weights('reasoning52', '27359b1babe2f5f29514b1784fe8359f12a5cfa3f8baf2541c903701a503f0e1')
    b = weights('discovery53', '68ae19eeef574f284af8343a9ab2b605c069436cd4e287a1b028d3f9ca6d4c01')
    return a[:9024*4]+b


def compile_reader():
    capture.prepare()
    for path, name in [('discovery53/pool.cpp','pool'), ('semantics54/reader.cpp','reader')]:
        sp.run(capture.flags+['-Ibuild/52', '-Ibuild/p5', path, 'build/51/tuned.o', '-o', out/name], check=True)


def encode(texts):
    assert len(texts)==len(set(texts)) and 0<len(texts)<=512
    assert all('\n' not in s and len(s.encode())<=138 for s in texts)
    raw = sp.check_output([out/'pool'], input=('\n'.join(texts)+'\n').encode(),
                          env=dict(os.environ, OMP_NUM_THREADS='7'))
    x = np.frombuffer(raw, dtype='<f4').reshape(len(texts), 2688)
    assert np.isfinite(x).all()
    lock = Path('build/51/inference.lock')
    lock.mkdir()
    try:
        votes = capture.data.department_inputs('forward', x[:,2112:])
    finally:
        lock.rmdir()
    inputs = b''.join(row[:2112].tobytes()+q.tobytes() for row, q in zip(x, votes, strict=True))
    pred = sp.check_output([out/'reader'], input=anchors()+inputs)
    z = np.frombuffer(pred, dtype='<f4').reshape(len(texts), 577)
    prior = z[:,0].copy().view('<i4')
    assert min(prior)>=0 and max(prior)<=2 and np.isfinite(z[:,1:]).all()
    return z[:,1:], votes, prior


def terms(s):
    # All contiguous 1–4 word sequences. End markers preserve local word order.
    words = s.split()+['$']
    for i in range(len(words)-1):
        for n in range(1, min(4, len(words)-i)+1):
            yield ' '.join(words[i:i+n]), n


def vocabulary():
    v = sorted({w for s in labels('training') for w, _ in terms(s)})
    assert len(v) <= 1024
    return {s:i for i, s in enumerate(v)}


def bank(spans, legacy=None):
    lex = vocabulary()
    texts = ['Review this transfer. The claim '+s+' the limit.' for s in spans]
    if legacy:
        texts += legacy
    hidden, votes, prior = encode(texts)
    data = []
    for i, s in enumerate(spans):
        words = np.zeros(1024, dtype='<f4')
        for word, n in terms(s):
            if word in lex:
                words[lex[word]] += n
        data.append(hidden[i].tobytes()+votes[i].tobytes()+words.tobytes())
    return b''.join(data), prior


def prepare():
    rows = labels('training')
    spans = sorted(rows)
    compile_reader()
    b, _ = bank(spans)
    targets = bytes(int(bool(rows[s] & (1<<j))) for s in spans for j in range(3))
    assert len(b)==144*6464 and len(targets)==432
    print('Training inputs', save('training.bin', b+targets),len(vocabulary()),'word sequences',flush=True)


if __name__=='__main__':
    prepare()
