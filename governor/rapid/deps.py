"""Fetch the pinned Motoko dependency only. Run from governor/."""
from pathlib import Path as P
import hashlib,subprocess
d=P('build/7')
d.mkdir(exist_ok=True,parents=True)
tar=d/'sha2.tar.gz'
if not tar.exists():
    subprocess.run(['curl','-fsSL','--retry','3','-o',str(tar),
        'https://codeload.github.com/research-ag/sha2/tar.gz/687e63d39282b8efdaf118599b7b98d28c47351e'],check=True)
if hashlib.sha256(tar.read_bytes()).hexdigest()!='9b7292f7107b1bef6a1b2a8a1c35c045206610a684830cc96855f992c20ce4d5':
    raise ValueError('Motoko SHA-2 integrity mismatch')
folder=d/'sha2.tar.gz-dir'
folder.mkdir(exist_ok=True)
subprocess.run(['tar','--strip-components=1','-xzf',str(tar),'-C',str(folder)],check=True)
