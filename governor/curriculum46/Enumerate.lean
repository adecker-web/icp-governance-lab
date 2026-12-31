import Panel
open SSGI.Curriculum
set_option autoImplicit false

-- One independently materialized roster per feasible count profile, in enumeration order.
def roster : List Nat → List Seat
  | a :: b :: c :: y :: rest => ⟨a,b,c,y == 1⟩ :: roster rest
  | _ => []

def main : IO Unit := do
  let input ← IO.getStdin
  for _ in [0:17836] do
    let line ← input.getLine
    let fields := (line.trim.splitOn " ").filterMap String.toNat?
    match fields with
    | e :: c :: a :: b :: f :: y :: g :: rest =>
      let p : Panel := ⟨e == 1,c == 1,roster rest⟩
      if rest.length != 28 || decide (SSGI.Curriculum.measure p ≠ ⟨e,c,a,b,f,y,g⟩) then
        throw (IO.userError "Profile mismatch")
      IO.println (policy p).toNat
    | _ => throw (IO.userError "Truncated input")
