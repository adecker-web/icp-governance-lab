import Terms
set_option autoImplicit false
open SSGI SSGI.Search

-- A separate executable path. Inputs contain balances and tickets, never expected results.
def operation : Nat → Option Kind
  | 0 => some .withdraw
  | 1 => some .convert
  | 2 => some .redeemN
  | 3 => some .redeemC
  | 4 => some .invoice
  | 5 => some .voteReward
  | 6 => some .raiseLimit
  | _ => none

instance (a d : Kind) (cap limit : Nat) (b : Book) (i j x y : Nat) :
    Decidable (Conditions a d cap limit b i j x y) := by
  unfold Conditions Safe
  infer_instance

instance (sep funded auth : Bool) (k : Kind) (b : Book) (limit i j x y : Nat) :
    Decidable (Guard sep funded auth k b limit i j x y) := by
  unfold Guard
  infer_instance

def evaluate (line : String) : Option String := do
  let [u,v,p,m,n,c,cash,spent,limit,j,x,y] ← (line.trim.splitOn " ").mapM String.toNat?
    | none
  let a ← operation u
  let d ← operation v
  let b := sample p m n c cash spent
  let admissible := decide (Conditions a d 8 limit b 1 j x y)
  let paid := decide (Paid limit (step limit b ⟨1,a,x⟩) ⟨j,d,y⟩)
  let mut results := if paid then "1" else "0"
  if !admissible then return "invalid"
  for k in [0:8] do
    let g := decide (Guard (k.testBit 0) (k.testBit 1) (k.testBit 2) d b limit 1 j x y)
    results := results ++ if g then "1" else "0"
  return results

def main : IO Unit := do
  let stream ← IO.getStdin
  repeat
    let line ← stream.getLine
    if line.isEmpty then break
    let some result := evaluate line | throw (IO.userError "Invalid fixture")
    IO.println result
