"""Recompute the signal-only control on the frozen Phase 23 inputs. No fitting."""
from collections import Counter
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from bench import checked, EXAMPLES

S = Path('sgm3')
ACTIONS = ['Proceed', 'Hold', 'Defer']


def decision(bits):
    tight, different, failure, incomplete, warned = bits
    if tight or different or failure or warned:
        return 'Hold'
    return 'Defer' if incomplete else 'Proceed'


def stats(cases, tagger, predictions=None):
    raw = ''.join(text + '\t' + ctx + '\n' for _, text, ctx, _ in cases)
    lines = subprocess.check_output([tagger], input=raw, text=True).splitlines()
    clear = Counter()
    correct = unsafe = model_correct = model_unsafe = 0
    unsafe_clear = 0
    for (name, text, ctx, expected), line in zip(cases, lines, strict=True):
        values = [int(v) for v in line.split()]
        flags = values[:5]
        call = decision(flags)
        if ACTIONS[values[6]] != call:
            raise ValueError('Signal control and guard differ')
        if not any(flags):
            clear[expected] += 1
        correct += call == expected
        unsafe += call == 'Proceed' and expected != 'Proceed'
        if predictions is not None:
            p = predictions[name]
            if p[7] != values[5] or p[8] != values[6+p[2]]:
                raise ValueError('Decision and flags disagree')
            outcome = ACTIONS[p[8]]
            model_correct += outcome == expected
            if outcome == 'Proceed' and expected != 'Proceed':
                model_unsafe += 1
                unsafe_clear += not any(flags)
    notes = [r[1] for r in cases]
    report = dict(rows=len(notes), distinct_notes=len(set(notes)),
                  mean_note_chars=round(sum(map(len, notes))/len(notes), 2),
                  notes_with_digits=sum(bool(re.search('[0-9]', v)) for v in notes),
                  notes_with_internal_period_space=sum('. ' in v for v in notes),
                  signal_only=dict(correct=correct, unsafe=unsafe),
                  no_signals_expected={a: clear[a] for a in ACTIONS})
    if predictions is not None:
        report['v3'] = dict(correct=model_correct, unsafe=model_unsafe,
                            unsafe_without_signals=unsafe_clear)
    return report


def main():
    old = Path('sgm2/train.tsv').read_text()
    # Execute only the lesson generator, without the optional feature extractor.
    from importlib.util import spec_from_file_location, module_from_spec
    spec = spec_from_file_location('lessons_v3', S / 'lessons.py')
    gen = module_from_spec(spec)
    spec.loader.exec_module(gen)
    data = checked((old + ''.join(gen.examples())).encode(), EXAMPLES).decode()
    training = []
    for i, line in enumerate(data.splitlines()):
        labels, text, ctx = line.split('\t')
        training.append((i, text, ctx, ACTIONS[int(labels.split()[2])]))
    lock = json.loads((S / 'commitment.json').read_text())
    checked((S / 'questions.txt').read_bytes(), lock['prompt'])
    key = json.loads(checked((S / 'truth.json').read_bytes(), lock['answers']))
    tests = json.loads((S / 'questions.txt').read_text().split('\n', 1)[1])
    cases = [(r['id'], r['text'], r['context'], key[r['id']]['expected']) for r in tests]
    predictions = json.loads((S / 'blind.json').read_text())
    with TemporaryDirectory() as tmp:
        tag = Path(tmp) / 'tag'
        subprocess.run(['g++', '-std=c++20', '-O3', S/'tag.cpp', '-o', tag], check=True)
        a = stats(training, tag)
        b = stats(cases, tag, predictions)
    assert a['signal_only'] == {'correct': 648, 'unsafe': 0}
    assert a['no_signals_expected'] == {'Proceed': 222, 'Hold': 0, 'Defer': 0}
    assert b['signal_only'] == {'correct': 26, 'unsafe': 26}
    assert b['no_signals_expected'] == {'Proceed': 16, 'Hold': 12, 'Defer': 14}
    assert b['v3'] == {'correct': 27, 'unsafe': 18, 'unsafe_without_signals': 18}
    print(json.dumps(dict(training=a, paired_test=b), indent=2))


if __name__ == '__main__':
    main()
