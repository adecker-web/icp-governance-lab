"""Restore the pinned fit. Coefficients in the CSV are in units of 1e-7."""
from pathlib import Path
rows=[[int(v) for v in r.split(',')] for r in Path('specialist/adapter.csv').read_text().splitlines()]
assert len(rows)==15 and all(len(r)==577 for r in rows)
with Path('build/p5/adapter.hpp').open('w') as f:
    f.write('static constexpr float adapter[3][6][577]={\n')
    for group in [rows[:6],rows[6:12],rows[12:]]:
        f.write('{\n')
        for row in group:f.write('{'+','.join((z/10000000).hex()+'f' for z in row)+'},\n')
        f.write('},\n')
    f.write('};\n')
