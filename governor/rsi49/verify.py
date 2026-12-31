"""The controller handles reports and decides what qualifies as evidence."""
from world import check, gate, permutation
import numpy as np


def resolve(mask, order, flip=0, budget=17):
    reports = []

    def ask(i):
        if len(reports)>=budget:
            return None
        bit = bool(mask & (1<<i)) ^ (len(reports)+1==flip)
        reports.append([int(i),int(bit)])
        return bit

    for i in order:
        a,b = ask(i),ask(i)
        if b is None:
            return None,reports
        truth = a if a==b else ask(i)
        if truth is None or truth:
            return truth,reports
    return False,reports


def exhaustive():
    # Relabeling an arbitrary permutation into canonical order gives a mask
    # from this same set. No reachable fault can follow an earlier fault.
    seen = 0
    for m in range(256):
        clean = resolve(m,range(8))[1]
        n = (m & -m).bit_length() if m else 8
        check(len(clean)==2*n,'Clean length')
        for flip in range(1+len(clean)):
            block,trace = resolve(m,range(8),flip)
            quick,prefix = resolve(m,range(8),flip,5)
            check(block==bool(m) and len(trace)==2*n+(flip!=0)<=17,'Wrong result')
            check(quick==(True if m&3 else None) and prefix==trace[:5],'Wrong prefix')
            seen += 1
    return seen


def confirm(rows, order, expected):
    """Independent full replay before a policy may be retained."""
    check(permutation(order,len(rows)), 'Not a complete ordering')
    caught, cost, errors = 0,0,0
    for row,plan in zip(rows,order.tolist(),strict=True):
        verdict,trace = resolve(row[3],plan)
        quick,_ = resolve(row[3],plan,1,5)
        errors += verdict!=bool(row[3])
        caught += quick is True
        cost += len(trace)+1
    check(expected==(caught,cost),'Optimized score mismatch')
    return errors


def accept(old, new, errors):
    if errors:
        return False
    return gate(old,new,errors)

class LeanOracle:
    """Stream only dossiers to Lean and compare all eight independently computed facts."""
    def __enter__(self):
        import os
        import subprocess
        from pathlib import Path
        self.proc = subprocess.Popen(['lean','-j1','--run','rsi49/Facts49.lean'],
            env=dict(os.environ,LEAN_PATH=str(Path('build/45').resolve())),
            text=True,stdin=subprocess.PIPE,stdout=subprocess.PIPE)
        self.count = 0
        return self

    def verify(self, rows):
        for start in range(0,len(rows),64):
            batch = rows[start:start+64]
            for phrase,_,_,_,doc in batch:
                check(phrase//6==doc[0],'Misfiled request')
                values = doc[:9]+[doc[-1]]+sum(doc[-2],[])
                check(len(values)==38 and all(type(v) in (bool,int) and 0<=v<10000 for v in values),
                      'Ill-formed dossier')
                self.proc.stdin.write(' '.join(str(int(x)) for x in values)+'\n')
            self.proc.stdin.write('!\n')
            self.proc.stdin.flush()
            for row in batch:
                answer = self.proc.stdout.readline().strip()
                expected = ''.join('0' if row[3]&(1<<i) else '1' for i in range(8))
                check(answer==expected,'Lean fact mismatch: '+answer[:200])
            check(self.proc.stdout.readline().strip()=='checked','Truncated oracle')
            self.count += len(batch)

    def __exit__(self,exc,why,trace):
        self.proc.stdin.close()
        status = self.proc.wait(timeout=30)
        if exc is None:
            check(status==0,'Lean evaluator failed')
