"""Time exact feature extraction and offline refitting. Run from governor/."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import random
import shutil
import statistics
import subprocess
import sys
import tempfile
import time

ROOT = Path.cwd()
EXAMPLES = 'e8a40dc5d8ea4c36d56b5ba9dcfb2b768f869682417d309f5999d5dfc2b6096a'
FEATURES = 'fb9d4bdc6ece66a93de8ed4cee5555b2d62eeccb360437d93d1df2a465f8e627'
ADAPTER = 'ec0bbccce6dea0b8b3bc97f789ac88602518a8cc8a903291f27b6fe9229e05f9'
WASM = '04762c5eac90b808c60e26749f2e7d64b9c907991ee8f78e6b4cabd4ff6af3db'
ROW = 3 * 582 * 4
VNFLAGS = ['-mavx512f', '-mavx512bw', '-mavx512vnni', '-DBATCH_VNNI']


def checked(raw, digest):
    actual = hashlib.sha256(raw).hexdigest()
    if actual != digest:
        raise ValueError(f'got {actual}, expected {digest}')
    return raw


def has_vnni():
    cpuinfo = Path('/proc/cpuinfo')
    if not cpuinfo.exists():
        return False
    sets = [set(s.split()) for s in cpuinfo.read_text().splitlines() if s.startswith('flags')]
    return bool(sets) and all({'avx512f', 'avx512bw', 'avx512_vnni'} <= s for s in sets)


def run(folder, args, **kw):
    return subprocess.run(args, cwd=folder, check=True, **kw)


def prepare(work):
    for name in ['specialist', 'sgm', 'sgm2', 'sgm3']:
        shutil.copytree(ROOT / name, work / name, ignore=shutil.ignore_patterns('__pycache__'))
    (work / 'build/p5').mkdir(parents=True)
    for name in ['positions.hpp', 'vocab.bin', 'q4.bin']:
        src = ROOT / 'build/p5' / name
        if not src.is_file():
            raise FileNotFoundError('Prepare the pinned checkpoint with python3 specialist/pack.py')
        (work / 'build/p5' / name).symlink_to(src)
    # Use the original hash checks and decoder generator. No v2 refit is needed.
    run(work, [sys.executable, 'sgm2/train.py'])
    run(work, [sys.executable, 'sgm3/lessons.py'])
    return checked((work / 'build/23/examples.tsv').read_bytes(), EXAMPLES)


def compile_model(work, method):
    model = work / 'build/22/model'
    obj = 'build/p5/weights.o'
    if not (model / obj).exists():
        run(model, ['g++', '-c', '-o', obj, 'specialist/weights.S'])
    flags = ['g++', '-std=c++20', '-O3', '-msse4.1', '-ffp-contract=off', '-fopenmp']
    exe = work / method
    if method == 'reference':
        args = ['-DFIT', 'specialist/native.cpp']
    else:
        args = ['-Ispecialist', work / 'sgm3/speed/extract.cpp']
        if method == 'vnni':
            if not has_vnni():
                raise RuntimeError('Use prefix mode on hosts without AVX-512 BW and VNNI')
            args += VNFLAGS
    run(model, flags + args + [obj, '-o', exe])
    return exe


def extract(exe, raw, threads):
    env = dict(os.environ, OMP_NUM_THREADS=str(threads), OMP_DYNAMIC='FALSE')
    start = time.perf_counter()
    out = subprocess.check_output([exe], env=env, input=raw)
    return out, time.perf_counter() - start


def selftest(work, data, exe, threads):
    # Include different lengths, adjacent repeats, order changes, and a changed
    # target action. The final label cannot affect a teacher-forced hidden state.
    lines = data.splitlines(keepends=True)
    subset = [lines[i] for i in [644, 32, 97, 31, 0, 0, 83, 197, 245, 455, 519, 595, 647, 400]]
    subset.append(subset[4][:4] + b'2' + subset[4][5:])
    payload = b''.join(subset)
    ref = compile_model(work, 'reference')
    expected, _ = extract(ref, payload, threads)
    if expected[4*ROW:5*ROW] != expected[-ROW:]:
        raise ValueError('unexpected action dependence')
    for n in {1, threads}:
        if extract(exe, payload, n)[0] != expected:
            raise ValueError(f'failed with {n} threads')
    for bad in [b'', b'6 0 1\tA\tB\n', b'1 0 3\tA\tB\n', b'0 0 1\tX\t\n',
                b'1 1 2\t' + b'a'*139 + b'\tB\n', lines[0]*649]:
        p = subprocess.run([exe], input=bad, capture_output=True)
        if p.returncode != 2 or p.stdout:
            raise ValueError('malformed input was not rejected')
    print('Reference agreement, order, duplicate, target isolation, bounds and invalid-input tests passed.')


def compare(work, data, threads):
    methods = ['reference', 'prefix'] + (['vnni'] if has_vnni() else [])
    executables = {m: compile_model(work, m) for m in methods}
    # Time identical rows in rotated order and reject a single differing byte.
    lines = data.splitlines(keepends=True)
    raw = b''.join(random.Random(23).sample(lines, 56))
    times = {m: [] for m in methods}
    ref = None
    for k in range(len(methods)):
        for m in methods[k:] + methods[:k]:
            val, dt = extract(executables[m], raw, threads)
            if ref is None:
                ref = val
            if len(val) != 56*ROW or val != ref:
                raise ValueError(f'different extracted features in {m}')
            times[m].append(round(dt, 4))
            print(m, times[m][-1], flush=True)
    print(json.dumps({'rows': 56, 'threads': threads, 'seconds': times,
                      'median': {m: statistics.median(v) for m, v in times.items()}}))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--method', choices=['auto', 'reference', 'prefix', 'vnni', 'cached'], default='auto')
    p.add_argument('--threads', type=int, default=min(7, os.cpu_count() or 1))
    p.add_argument('--test', action='store_true', help='Check alternate extractor against reference on edge cases')
    p.add_argument('--compare', action='store_true', help='Run only a rotated 56-row benchmark')
    p.add_argument('--wasm', action='store_true', help='Also build and compare the frozen lab executable locally')
    args = p.parse_args()
    if not 1 <= args.threads <= 64 or not __debug__ or os.environ.get('PYTHONOPTIMIZE'):
        p.error('use 1–64 threads with Python assertions enabled')
    if args.compare and (args.wasm or args.test or args.method != 'auto'):
        p.error('--compare is a standalone timing experiment')
    method = ('vnni' if has_vnni() else 'prefix') if args.method == 'auto' else args.method
    if args.test and method not in ('prefix', 'vnni'):
        p.error('--test requires one of the optimized extractors')
    cache = ROOT / 'build/23/speed/hidden.f32'
    cache.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=ROOT/'build') as d:
        work = Path(d)
        data = prepare(work)
        if args.compare:
            return compare(work, data, args.threads)
        if method == 'cached':
            sample = cache if cache.exists() else ROOT / 'build/23/hidden.f32'
            start = time.perf_counter()
            out = checked(sample.read_bytes(), FEATURES)
            dt = time.perf_counter() - start
        else:
            exe = compile_model(work, method)
            if args.test:
                selftest(work, data, exe, args.threads)
            out, dt = extract(exe, data, args.threads)
        inp = work / 'build/23/hidden.f32'
        inp.write_bytes(checked(out, FEATURES))
        start = time.perf_counter()
        run(work, [sys.executable, 'sgm3/build.py', '--fit'])
        fit_time = time.perf_counter() - start
        checked((work / 'sgm3/adapter.csv').read_bytes(), ADAPTER)
        if args.wasm:
            (work / 'deploy/sgm3').mkdir(parents=True)
            run(work, [sys.executable, 'sgm3/bundle.py'])
            checked((work / 'build/sgm3.wasm').read_bytes(), WASM)
        if not cache.exists():
            inp.replace(cache)
        print(json.dumps({'method': method, 'threads': args.threads, 'rows': len(data.splitlines()),
                          'feature_seconds': round(dt, 5), 'verified_feature_bytes': len(out),
                          'refit_and_restore_seconds': round(fit_time, 5), 'adapter_sha256': ADAPTER,
                          'verified_wasm': args.wasm}))


if __name__ == '__main__':
    main()
