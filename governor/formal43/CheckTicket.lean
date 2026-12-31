import Exit
open SSGI

/-- Independent scenarios on the same opening book as Audit.lean. -/
def evaluate (k : Kind) (x : Nat) (reused : Bool) : String :=
  let used : List Nat := if reused then [1] else []
  let before : Book := ⟨12000,0,1879170,5000000,9000,9000,6000,6000,6000,94000,used⟩
  let after := step 100000 before ⟨1,k,x⟩
  if after = before then "hold" else "pass"

def main (args : List String) : IO Unit := do
  for arg in args do
    let [name,amount,reused] := arg.splitOn "," | throw (IO.userError "Expected three fields")
    let some x := amount.toNat? | throw (IO.userError "Invalid amount")
    if x == 0 || (reused != "0" && reused != "1") then
      throw (IO.userError "Invalid ticket")
    let k : Kind ← match name with
      | "withdraw" => pure .withdraw
      | "convert" => pure .convert
      | "redeemN" => pure .redeemN
      | "redeemC" => pure .redeemC
      | "invoice" => pure .invoice
      | "voteReward" => pure .voteReward
      | "raiseLimit" => pure .raiseLimit
      | _ => throw (IO.userError "Unknown operation")
    IO.println (evaluate k x (reused == "1"))
