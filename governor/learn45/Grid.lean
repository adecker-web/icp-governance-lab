import Trace
set_option autoImplicit false
open SSGI SSGI.Learn SSGI.Search

-- One ticket of one unit realizes every used-ID and funds comparison on a safe book.
def flag (m i : Nat) : Nat := if m.testBit i then 1 else 0

def main : IO Unit := do
  let ops : List Kind := [.withdraw,.convert,.redeemN,.redeemC,.invoice,.voteReward,.raiseLimit,.readOnly]
  for k in ops do
    for m in [0:128] do
      let b := sample (flag m 1) (flag m 2) (flag m 3) (flag m 4) (flag m 5) 0
      let initial := {b with used := if m.testBit 0 then [1] else []}
      let t : Ticket := ⟨1,k,1⟩
      let limit := flag m 6
      let r := reason limit initial t
      let paid := decide (Paid limit initial t)
      if paid != (r == 0) then throw (IO.userError "Payment mismatch")
      IO.println r
