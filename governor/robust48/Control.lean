import Recovery
open SSGI.Curriculum
set_option autoImplicit false
namespace Robust

/-- Facts for these lemmas are supplied externally. Only control paths are modeled. -/
inductive Chain (edge : Nat → Nat → Prop) : Nat → Nat → Prop where
  | here (x : Nat) : Chain edge x x
  | link {x y z : Nat} : edge x y → Chain edge y z → Chain edge x z

def Respects (edge : Nat → Nat → Prop) (group : Nat → Nat) : Prop :=
  ∀ x y, edge x y → group x = group y

theorem follows {edge : Nat → Nat → Prop} {group : Nat → Nat}
    (ok : Respects edge group) (x root : Nat) (path : Chain edge x root) :
    group x = group root := by
  induction path with
  | here => rfl
  | link h _ ih => exact (ok _ _ h).trans ih

theorem commonRoot {edge : Nat → Nat → Prop} {group : Nat → Nat}
    (ok : Respects edge group) (x y root : Nat)
    (left : Chain edge x root) (right : Chain edge y root) :
    group x = group y :=
  (follows ok x root left).trans (follows ok y root right).symm

def ownerGate (evidence : Bool) (peakSeats : Nat) (approvers : List Nat) : Bool :=
  decide (evidence = true ∧ peakSeats ≤ 2 ∧ 4 ≤ approvers.eraseDups.length)

theorem aliasExample :
    ownerGate true 2 [0,0,1,1,2] = false ∧ ownerGate true 2 [0,0,1,2,3] = true := by
  decide

theorem uncertain (p : Nat) (xs : List Nat) : ownerGate false p xs = false := by
  simp [ownerGate]

def combined (current : Panel) (evidence : Bool) (peakSeats : Nat)
    (approvers : List Nat) : Bool :=
  infer learned current && ownerGate evidence peakSeats approvers

theorem necessary (p : Panel) (e : Bool) (peakSeats : Nat) (approvers : List Nat)
    (accept : combined p e peakSeats approvers = true) :
    policy p = true ∧ e = true ∧ peakSeats ≤ 2 ∧ 4 ≤ approvers.eraseDups.length := by
  simpa [combined, ownerGate, panelAgreement] using accept

end Robust
#print axioms Robust.commonRoot
#print axioms Robust.aliasExample
#print axioms Robust.uncertain
#print axioms Robust.necessary
