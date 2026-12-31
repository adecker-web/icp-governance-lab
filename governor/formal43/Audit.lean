import Exit
open SSGI

-- Executable fixture generator for the SSGI model. Deliberately separate from the proofs.
def start : Book := ⟨12000,0,1879170,5000000,9000,9000,6000,6000,6000,94000,[]⟩
def cases : List (Kind × Nat) :=
  [(.withdraw,12000),(.convert,1879170),(.redeemN,9000),(.redeemC,6000),
   (.invoice,6000),(.voteReward,1),(.raiseLimit,1),(.readOnly,0)]

def main : IO Unit := do
  for (k,lim) in cases do
    for x in [1,lim,lim+1,2,lim+2,3,4,5,6,7,8,9,10,11,12,13] do
      for reused in [false,true] do
        let b := if reused then { start with used := [1] } else start
        let z := step 100000 b ⟨1,k,x⟩
        let a := [x, if reused then 1 else 0, if z = b then 0 else 1,
                  z.principal,z.released,z.due,z.issued,z.backingN,z.owedN,z.backingC,
                  z.owedC,z.cash,z.spent,z.used.length]
        IO.println (String.intercalate "," (a.map toString))
