import Learn60
set_option autoImplicit false
namespace Edits61

-- Only the five clause contributions are supported. Reversal never creates
-- an instruction where none exists.
def flip (a : Nat) : Nat :=
  match a with
  | 1 => 2
  | 2 => 1
  | 5 => 8
  | 8 => 5
  | x => x

def step (op a b : Nat) : Nat :=
  match op with
  | 6 => a
  | 7 => 0
  | 8 => flip a
  | 9 => b
  | _ => 0

abbrev State := Nat × Nat
structure Edit where
  right : Bool
  enabled : Bool
  op : Nat
  alt : Nat

def applyOne (s : State) (e : Edit) : State :=
  if !e.enabled then s else if e.right then (s.1,step e.op s.2 e.alt)
  else (step e.op s.1 e.alt,s.2)

theorem inactive (s : State) (r : Bool) (op b : Nat) :
    applyOne s ⟨r,false,op,b⟩ = s := rfl
theorem isolateLeft (s : State) (op b : Nat) :
    (applyOne s ⟨false,true,op,b⟩).2 = s.2 := rfl
theorem isolateRight (s : State) (op b : Nat) :
    (applyOne s ⟨true,true,op,b⟩).1 = s.1 := rfl
theorem differentRulesCommute (s : State) (i j p q : Nat) :
    applyOne (applyOne s ⟨false,true,i,p⟩) ⟨true,true,j,q⟩ =
    applyOne (applyOne s ⟨true,true,j,q⟩) ⟨false,true,i,p⟩ := rfl
theorem cancelThenReverse (a b c : Nat) : step 8 (step 7 a b) c = 0 := rfl
theorem cancelThenReplace (a b c : Nat) : step 9 (step 7 a b) c = c := rfl
theorem orderMatters (a b c : Nat) (nz : c ≠ 0) :
    step 9 (step 7 a b) c ≠ step 7 (step 9 a c) b := nz
theorem reverseTwice : [0,1,2,5,8].all (fun t => flip (flip t) == t) := by decide
theorem anchor : [6,7,8,9].map (fun op => step op 1 5) = [1,0,2,5] := by decide
theorem appendEdits (s : State) (xs ys : List Edit) :
    (xs ++ ys).foldl applyOne s = ys.foldl applyOne (xs.foldl applyOne s) := by
  exact List.foldl_append

def checked (d rs : List Nat) (t : Nat) : Bool :=
  rs.length ≤ 11 && rs.all (· < (if d == [0,1] then 2 else 8)) &&
    Learn60.errors t rs == 2 && Learn60.keep d rs == [t]

#print axioms Edits61.inactive
#print axioms Edits61.isolateLeft
#print axioms Edits61.isolateRight
#print axioms Edits61.differentRulesCommute
#print axioms Edits61.cancelThenReverse
#print axioms Edits61.cancelThenReplace
#print axioms Edits61.orderMatters
#print axioms Edits61.reverseTwice
#print axioms Edits61.anchor
#print axioms Edits61.appendEdits
end Edits61
