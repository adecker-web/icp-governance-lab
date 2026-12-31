"""Separate, optional order constraint. Only an authenticated source may supply a kind."""
import numpy as np
from core50 import check, permutation


def kinds(tag, n):
    if tag is None:
        return np.full(n,-1,dtype=int)
    x = np.asarray(tag)
    check(x.shape==(n,) and x.dtype.kind in 'iu' and (x>=-1).all() and (x<8).all(),
          'Invalid ticket type')
    return x


def verify_guard(before, after, tag):
    n = len(before)
    k = kinds(tag,n)
    check(permutation(before,n) and permutation(after,n),'Malformed order')
    check(np.array_equal(before[k<0],after[k<0]),'Missing authentication')
    check((after[k>=5,0]==0).all(),'Reserved operation must check permission first')
    ranks = np.arange(8)[None,:]
    fixed = (ranks!=0) & ((ranks!=3)|(k[:,None]==4)) & (k[:,None]>=0) & (k[:,None]<5)
    check(((after.argsort(1)<=before.argsort(1))|~fixed).all(),'Possible failure delayed')


def protect(before, proposal, tag=None):
    """Keep each possible failure in place or move it earlier.
    A guaranteed pass can give its slot to the first unused proposed risk.
    """
    n = len(before)
    check(permutation(before,n) and permutation(proposal,n),'Expected two permutations')
    k = kinds(tag,n)
    allowed = (k>=0)&(k<5)
    arr = np.arange(n)
    gates = np.arange(8)[None,:]
    free = (gates==0)|((gates==3)&(k[:,None]!=4))
    order = np.empty_like(before)
    spare = np.ones((n,8),dtype=bool)
    for j in range(8):
        current = before[:,j]
        keep = ~free[arr,current] & spare[arr,current]
        useful = np.take_along_axis(spare & ~free,proposal,axis=1)
        choices = np.where(useful.any(1)[:,None],useful,np.take_along_axis(spare,proposal,axis=1))
        nxt = proposal[arr,choices.argmax(1)]
        order[:,j] = np.where(keep,current,nxt)
        spare[arr,order[:,j]] = False
    forced = before.copy()
    forced[:,0] = 0
    forced[:,1:] = before[before!=0].reshape(n,7)
    result = np.where(allowed[:,None],order,np.where((k>=5)[:,None],forced,before))
    verify_guard(before,result,k)
    return result
