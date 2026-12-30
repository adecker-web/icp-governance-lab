from pathlib import Path
import subprocess
def size(n): return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b): return size(len(b))+b
out=Path('build/router.wasm')
subprocess.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-O3','-nostdlib','-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry','-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o',str(out),'model/router.cpp'],check=True)
section=field(b'icp:public candid:service')+Path('model/router.did').read_bytes()
out.write_bytes(out.read_bytes()+b'\0'+field(section))
