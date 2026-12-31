import Std
set_option autoImplicit false

namespace SSGI.Curriculum

structure Seat where
  provider : Nat
  owner : Nat
  family : Nat
  yes : Bool

structure Panel where
  evidence : Bool
  checks : Bool
  seats : List Seat

structure Profile where
  evidence : Nat
  checks : Nat
  outsideProvider : Nat
  outsideOwner : Nat
  families : Nat
  approvals : Nat
  supporting : Nat
deriving DecidableEq

def peak (ids : List Nat) : Nat :=
  (ids.map fun i => ids.count i).foldl Nat.max 0

def diversity (ss : List Seat) : Nat :=
  (ss.map Seat.family).eraseDups.length

def voters (p : Panel) : List Seat := p.seats.filter Seat.yes

def measure (p : Panel) : Profile :=
  ⟨p.evidence.toNat, p.checks.toNat, 7 - peak (p.seats.map Seat.provider),
   7 - peak (p.seats.map Seat.owner), diversity p.seats, (voters p).length,
   diversity (voters p)⟩

/-- The proposed panel requirements, stated independently of the candidate thresholds. -/
def policy (p : Panel) : Bool :=
  decide (p.seats.length = 7 ∧ p.evidence = true ∧ p.checks = true ∧
    peak (p.seats.map Seat.provider) ≤ 2 ∧ peak (p.seats.map Seat.owner) ≤ 2 ∧
    4 ≤ diversity p.seats ∧ 5 ≤ (voters p).length ∧ 3 ≤ diversity (voters p))

def infer (r : Profile) (p : Panel) : Bool :=
  let x := measure p
  decide (p.seats.length = 7 ∧ r.evidence ≤ x.evidence ∧ r.checks ≤ x.checks ∧
    r.outsideProvider ≤ x.outsideProvider ∧ r.outsideOwner ≤ x.outsideOwner ∧
    r.families ≤ x.families ∧ r.approvals ≤ x.approvals ∧ r.supporting ≤ x.supporting)

def correct (p : Panel) (x : Profile) (label : Bool) : Prop :=
  p.seats.length = 7 ∧ measure p = x ∧ policy p = label

instance (p : Panel) (x : Profile) (label : Bool) : Decidable (correct p x label) := by
  unfold correct
  infer_instance

theorem rejected (p : Panel) (x : Profile) (answer guess : Bool)
    (h : correct p x answer) (diff : answer ≠ guess) : policy p ≠ guess := by
  rw [h.2.2]
  exact diff

theorem missingEvidence (p : Panel) (h : p.evidence = false) : policy p = false := by
  simp [policy,h]

theorem failedCheck (p : Panel) (h : p.checks = false) : policy p = false := by
  simp [policy,h]

theorem concentrated (p : Panel) (h : 2 < peak (p.seats.map Seat.owner)) :
    policy p = false := by
  simp [policy, Nat.not_le_of_gt h]

end SSGI.Curriculum
#print axioms SSGI.Curriculum.rejected
#print axioms SSGI.Curriculum.missingEvidence
#print axioms SSGI.Curriculum.failedCheck
#print axioms SSGI.Curriculum.concentrated
