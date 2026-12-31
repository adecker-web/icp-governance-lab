"""Compile the seven separately weighted, query-only training workers."""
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
def heads():
    return np.frombuffer(b''.join(base64.b64decode(t,validate=True) for t in (src/'heads.b64').read_bytes().splitlines()),dtype='<i2').reshape(512,193)
if __name__=='__main__':
    b=materials()
    d=json.loads(b)
    assert all(0<=int(x)<2**61 for row in d['fields'] for test in row for x in test)
    root=out/'workers'
    root.mkdir(exist_ok=True)
    (root/'fields.hpp').write_text('constexpr u64 fields[32][16][4]='+seq(d['fields'])+';\n')
    h=heads()
    hashes={}
    for j,t in enumerate(d['teams']):
        name=t['name']
        a,n=t['start'],t['count']
        (root/'weights.hpp').write_text(f'constexpr int start={a},count={n},team={j};\nconstexpr i16 weights[count][193]='+seq(h[a:a+n].tolist())+';\n')
        dest=P('deploy/departments41')/(name+'.wasm')
        sp.run(compiler()+['-I'+str(root),'-o',str(dest),str(src/'department.cpp')],check=True)
        meta(dest,[('candid:service','swarm41/department.did')])
        hashes[name]=sha(dest.read_bytes())
    freeze(src/'workers.json',(json.dumps(dict(modules=hashes,material=sha(b)),indent=2)+'\n').encode())
    print(hashes)
