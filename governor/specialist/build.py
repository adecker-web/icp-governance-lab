"""Build the model canister with an explicit single authorized collector."""
import os,subprocess,json,pathlib
P=pathlib.Path
p=P('build/p5')
who=os.getenv('SPECIALIST_ID') or json.loads(P('deploy/specialist/.icp/data/mappings/ic.ids.json').read_text())['governance-specialist']
buf=subprocess.check_output(['node','--input-type=module','-e',
 "import {Principal} from '@icp-sdk/core/principal';process.stdout.write([...Principal.fromText(process.argv[1]).toUint8Array()].join(','))",who])
(p/'caller.hpp').write_text('static const unsigned char allowed[]={'+buf.decode()+'};\n')
def size(n): return bytes([n%128+128*(n>=128)])+(size(n>>7) if n>=128 else b'')
def field(b):return size(len(b))+b
out=P('build/language.wasm')
subprocess.run(['zig','cc','-target','wasm32-freestanding','-c','-o',str(p/'q4.o'),'specialist/weights.S'],check=True)
subprocess.run(['zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3',
 '-nostdlib','-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector',
 '-Wl,--no-entry','-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all','-o',str(out),
 'specialist/language.cpp',str(p/'q4.o')],check=True)
section=field(b'icp:public candid:service')+P('specialist/language.did').read_bytes()
out.write_bytes(out.read_bytes()+b'\0'+field(section))
with out.open('ab') as f:
    for key,file in [('license','Apache-2.0.txt'),('notice','NOTICE')]:
        section=field(('icp:public '+key).encode())+P('specialist/'+file).read_bytes()
        f.write(b'\0'+field(section))
assert out.stat().st_size<100*1024*1024
print('Wasm',out.stat().st_size,'bytes. Sole inference caller',who)
