set_option autoImplicit false
namespace Gen51
inductive Call where
  | proceed
  | hold
  | defer
deriving DecidableEq, Repr

open Call

def combine : Call → Call → Call
  | hold, _ | _, hold => hold
  | proceed, proceed => proceed
  | _, _ => defer

theorem requiresBoth (m e : Call) :
    combine m e = proceed ↔ m = proceed ∧ e = proceed := by
  cases m <;> cases e <;> decide

theorem missing (m : Call) : combine m defer ≠ proceed := by
  cases m <;> decide

theorem confirmedFault (m : Call) : combine m hold = hold := by
  cases m <;> decide

theorem priorVeto (m e : Call) : combine hold (combine m e) = hold := by
  cases m <;> cases e <;> decide

theorem arbitraryChecks (m : Call) (checks : List Call) :
    checks.foldl combine m = proceed ↔ m = proceed ∧ ∀ e ∈ checks, e = proceed := by
  induction checks generalizing m with
  | nil => simp
  | cons e es ih =>
    rw [List.foldl_cons, ih, requiresBoth]
    simp [and_assoc]

def verdict (q : Prop) [Decidable q] : Call := if q then proceed else hold

def proof (kind : Nat) (fields : List Nat) : Call :=
  match kind, fields with
  | 0, [x,y,z,v] => verdict (x+y = z+v)
  | 1, [x,y,z,v,w] => verdict (x = y+z+v+w)
  | 2, [x,y,z,v] => verdict (x = y+z+v)
  | 3, [x,y,z] => verdict (y+z ≤ x)
  | 4, [x,y,z] => verdict (x = y+z)
  | 5, [x,y,z] => verdict (x+y ≤ z)
  | 6, [x,y,z] => verdict (y ≤ x ∧ x ≤ z)
  | 7, [peak,yes] => verdict (peak ≤ 2 ∧ 4 ≤ yes)
  | _, _ => defer

theorem conservation (x y z v : Nat) (model : Call)
    (ok : combine model (proof 0 [x,y,z,v]) = proceed) : x+y=z+v := by
  have h := ((requiresBoth _ _).mp ok).2
  simpa [proof,verdict] using h

theorem paymentBound (x y z : Nat) (model : Call)
    (ok : combine model (proof 6 [x,y,z]) = proceed) : y ≤ x ∧ x ≤ z := by
  have h := ((requiresBoth _ _).mp ok).2
  simpa [proof,verdict] using h

theorem separation (peak yes : Nat) (model : Call)
    (ok : combine model (proof 7 [peak,yes]) = proceed) : peak ≤ 2 ∧ 4 ≤ yes := by
  have h := ((requiresBoth _ _).mp ok).2
  simpa [proof,verdict] using h

end Gen51
#print axioms Gen51.requiresBoth
#print axioms Gen51.missing
#print axioms Gen51.confirmedFault
#print axioms Gen51.priorVeto
#print axioms Gen51.arbitraryChecks
#print axioms Gen51.conservation
#print axioms Gen51.paymentBound
#print axioms Gen51.separation
