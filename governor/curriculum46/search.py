"""Membership-query learning. No import of the panel policy, proof answers or evaluator."""
import numpy as np
from design import profiles, reserve, rank, full, arms, require, materialize, sha


def difference(a,b):
    return sum(abs(i-j) for i,j in zip(a,b))


class Space:
    def __init__(self):
        self.rules = profiles()
        self.index = {p:i for i,p in enumerate(self.rules)}
        self.hold = set(reserve(self.rules))
        self.start = (1<<len(self.rules))-1
        self.width = (len(self.rules)+7)//8
        require(len(self.index)==17836 and len(self.hold)==128, 'Unexpected search space')
        # One bit per rule, set when the proposed profile satisfies all its lower bounds.
        matrix = np.asarray(self.rules,dtype=np.uint8)
        flags = [[int.from_bytes(np.packbits(matrix[:,j]<=v,bitorder='little').tobytes(),'little')
                  for v in range(8)] for j in range(7)]
        self.accept = []
        self.level = []
        for p in self.rules:
            mask = self.start
            for j,v in enumerate(p):
                mask &= flags[j][v]
            self.accept.append(mask)
            self.level.append(sum(a!=b for a,b in zip(p,full)))
        self.pools = {k:[i for i,p in enumerate(self.rules) if self.level[i]<=k and p not in self.hold]
                      for k in (2,4,7)}

    def signature(self, state):
        return sha(state.to_bytes(self.width,'little'))

    def query(self,state,x):
        return (self.accept[self.index[tuple(x)]] & state).bit_count()

    def filter(self,state,x,label):
        i = self.index[tuple(x)]
        require(tuple(x) not in self.hold,'Cannot train on reserved panel')
        require(label in (0,1), 'Missing feedback')
        result = state & (self.accept[i] if label else ~self.accept[i])
        require(result and result & ~state==0,'Inconsistent supervision')
        return result


class Learner:
    def __init__(self,space,arm):
        require(arm in arms,'Unknown strategy')
        self.space,self.arm = space,arm
        self.state = space.start
        self.seen = set()
        self.last = None

    def propose(self,step):
        """Score only unlabeled questions. Preserve entire count profiles for the test."""
        cap = 2 if step<=6 else 4 if step<=12 else 7
        s, n = self.space, self.state.bit_count()
        pool = [i for i in s.pools[cap] if i not in self.seen]
        counts = [(self.state & s.accept[i]).bit_count() for i in pool]
        splits = [(i,y) for i,y in zip(pool,counts) if 0<y<n]
        choices = splits if splits else list(zip(pool,counts))
        anchor = self.last if self.arm=='adaptive' else None
        def order(pair):
            i,y = pair
            imbalance = abs(2*y-n)
            tie = rank('pick',step,i)
            if self.arm=='random':
                return (tie,)
            if anchor:
                return (10*imbalance//n,difference(s.rules[i],anchor[1]),imbalance,tie)
            return (imbalance,tie)
        i,y = min(choices, key=order)
        x = s.rules[i]
        return dict(x=x,panel=materialize(x,['course',step,i]),guess=int(2*y>n),yes=y,before=n,
                    cap=cap,changed=s.level[i],eligible=len(pool),splits=len(splits),
                    anchor=anchor[0] if anchor else None)

    def learn(self,step,question,label):
        x = question['x']
        idx = self.space.index[x]
        require(idx not in self.seen and self.space.query(self.state,x)==question['yes'],'Stale proposal')
        self.state = self.space.filter(self.state,x,label)
        self.seen.add(idx)
        if label!=question['guess']:
            self.last = step,x
        return self.state.bit_count()

    def snapshot(self,tests):
        n = self.state.bit_count()
        return dict(remaining=n,digest=self.space.signature(self.state),
                    rule=self.space.rules[self.state.bit_length()-1] if n==1 else None,
                    votes=[self.space.query(self.state,p) for p in tests])
