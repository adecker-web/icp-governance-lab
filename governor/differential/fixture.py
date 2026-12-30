"""Build only the isolated lab workload. Keep it separate from the observer."""
from pathlib import Path as P
import subprocess as sp,hashlib
d=P('build/13')
d.mkdir(parents=True,exist_ok=True)
wasm=d/'workloads.wasm'
sp.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-O2','-nostdlib','-fno-exceptions','-fno-rtti',
 '-fno-builtin','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory','-Wl,--strip-all',
 '-Wl,-z,stack-size=65536','-o',str(wasm),'differential/workloads.cpp'],check=True)
s=hashlib.sha256(wasm.read_bytes()).hexdigest()+'\n'
p=P('differential/workloads.sha256')
if p.exists():assert p.read_text()==s
else:p.write_text(s)
print('Fixture',s.strip())
