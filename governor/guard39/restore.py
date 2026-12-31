"""Restore only the decoder used by the Training Lab. Reuse a checked local copy when present."""
from pathlib import Path as P
import subprocess as sp,shutil
from fit import check,s,m
p=m/'build/p5'
p.mkdir(exist_ok=True,parents=True)
s.mkdir(exist_ok=True,parents=True)
files=['q4.bin','vocab.bin','positions.hpp']
if not all((p/name).is_file() for name in files):
    if not all((P('build/p5')/name).is_file() for name in files):
        sp.run(['python3','specialist/pack.py'],check=True)
    for name in files:
        if not (p/name).exists():
            (p/name).symlink_to((P('build/p5')/name).resolve())
for name in ['codec.hpp','transformer.hpp','weights.S']:shutil.copyfile(P('specialist')/name,s/name)
check()
sp.run(['g++','-c','-o','build/p5/weights.o','specialist/weights.S'],check=True,cwd=m)
