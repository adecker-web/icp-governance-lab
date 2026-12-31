"""Recompute the held-out readings once the public checkpoint and seed exist."""
from features import *
import runpy
trainer = runpy.run_path(str(src/'build.py'))
compile_native, encode_vocab = trainer['compile_native'], trainer['encode_vocab']


def old_span(text):
    # Neutralize modal grammar. Do not translate comparison words to decisions.
    body = text.split('. ', 1)[1].lower().removesuffix('.')
    if body.startswith('permit '):
        return body
    phrase = body.split(' must ', 1)[1]
    for obj in ['the calculated change','the result']:
        phrase = phrase.replace(' '+obj, '')
    if phrase.startswith('be '):
        return 'is '+phrase[3:]
    if phrase.startswith('not '):
        return 'does '+phrase
    verb, *adj = phrase.split()
    return ' '.join(adj+[verb+('es' if verb.endswith('ch') else 's')])


def validate():
    a, b, c = map(lambda split:set(labels(split)), ('training','primary','transfer'))
    assert not (a&b or a&c or b&c)
    assert [len(a),len(b),len(c)]==[144,72,36]
    return b|c


def test():
    seed=(src/'SEED').read_text().strip()
    assert re.fullmatch('[a-f0-9]{40}',seed)
    manifest=read('manifest.json')
    assert sha(encode_vocab())==manifest['vocabulary']
    assert sha((src/'training.json').read_bytes())==manifest['phrases']
    assert sha(anchors())==manifest['base']
    model=weights('semantics54',manifest['model'])
    archive=json.loads(Path('discovery53/routes.json').read_bytes())['results']
    regression=sorted(archive)
    older={s:old_span(s) for s in regression}
    fresh=validate()
    assert not fresh.intersection(older.values())
    spans=sorted(fresh|set(older.values()))
    compile_reader()
    data, prior=bank(spans,regression)
    assert len(data)==len(spans)*6464
    # Reproduce the old model on the original prompts before relying on its control.
    assert list(prior[len(spans):])==[archive[s][1] for s in regression]
    compile_native()
    results=sp.check_output([out/'train','predict'], input=model+data)
    matrix=np.frombuffer(results,dtype='<i4').reshape(len(spans),4)
    assert 1<=matrix.min()<=matrix.max()<=6
    comparison=[2,3,6]
    calls={s:[comparison[prior[i]]]+row for i,(s,row) in enumerate(zip(spans,matrix.tolist(),strict=True))}
    print('Reproduced Phase 53 on all 36 archived prompts')
    print('Readings',len(calls),save('readings.json',dict(calls=calls,legacy=older,features=sha(data),seed=seed)))


if __name__=='__main__':
    test()
