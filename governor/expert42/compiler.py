"""Reused Wasm and public metadata helpers."""
from fit import P,src,out,sha,save,freeze,read,base64,np,sp,os,json,shutil
def seq(x):
    if isinstance(x,list):return '{'+','.join(seq(k) for k in x)+'}'
    return str(int(x))
def length(n):return bytes([n%128+128*(n>=128)])+(length(n>>7) if n>=128 else b'')
def field(b):return length(len(b))+b
def meta(dest,sections):
    with dest.open('ab') as f:
        for section,path in sections:
            f.write(b'\0'+field(field(('icp:public '+section).encode())+P(path).read_bytes()))
def compiler():
    os.environ.update(ZIG_GLOBAL_CACHE_DIR=str((out/'model/global').resolve()),ZIG_LOCAL_CACHE_DIR=str((out/'model/local').resolve()))
    return ['zig','c++','-std=c++20','-target','wasm32-freestanding','-msimd128','-mbulk-memory','-O3','-nostdlib',
        '-fno-exceptions','-fno-rtti','-fno-builtin','-ffp-contract=off','-fno-stack-protector','-Wl,--no-entry',
        '-Wl,--export-memory','-Wl,-z,stack-size=262144','-Wl,--strip-all']
def js(s):return sp.check_output(['node','--input-type=module','-e',s])
def materials():
    return js("import {evidence} from './swarm41/dockets.mjs';console.log(JSON.stringify(evidence()))")
