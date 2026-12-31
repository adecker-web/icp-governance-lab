import Release
open SSGI.Curriculum
set_option autoImplicit false
namespace Robust

/-- Counts of candidates with zero and one discrepancy, and remaining answers.
    The two groups can be partitioned arbitrarily, even by multi-panel questions. -/
inductive Possible : Nat → Nat → Nat → Prop where
  | done (a b r : Nat) (single : a+b ≤ 1) : Possible a b r
  | branch (x y z w r : Nat)
      (yes : Possible x (y+z) r) (no : Possible z (w+x) r) :
      Possible (x+z) (y+w) (r+1)

theorem width (n : Nat) : n+1 ≤ 2^n := by
  induction n with
  | zero => decide
  | succ n ih => rw [Nat.pow_succ]; omega

theorem capacity {a b r : Nat} (tree : Possible a b r) : (r+1)*a + b ≤ 2^r := by
  induction tree with
  | done a b r single =>
    have bound := width r
    have h : a=0 ∨ a=1 := by omega
    rcases h with h|h <;> simp only [h,Nat.mul_zero,Nat.mul_one] <;> omega
  | branch x y z w r yes no iy ineg =>
    rw [Nat.pow_succ, Nat.mul_add, Nat.succ_mul, Nat.succ_mul _ z]
    omega

theorem nineteen {r : Nat} (possible : Possible 17836 0 r) : 19 ≤ r := by
  have h := capacity possible
  by_cases small : r ≤ 18
  · have few : ∀ i : Fin 19, 2^i.val < (i.val+1)*17836 := by decide
    have f : 2^r < (r+1)*17836 := few ⟨r,by omega⟩
    omega
  · omega

/-- A clean target cannot share the prefix before the last question with
    another target having zero or one discrepancies. -/
theorem finalSeparation (a b : Nat) (clean : 0 < a) (other : 1 < a+b) :
    ¬ Possible a b 1 := by
  intro t
  have c := capacity t
  simp at c
  omega

structure Question where
  left : Panel
  right : Option Panel

def response (r : Profile) (q : Question) : Bool :=
  match q.right with
  | none => infer r q.left
  | some p => xor (infer r q.left) (infer r p)

abbrev Observation := Question × Bool
def errors (r : Profile) : List Observation → Nat
  | [] => 0
  | (q,y)::xs => errors r xs + (if response r q = y then 0 else 1)

structure State where
  clean : Profile → Prop
  spent : Profile → Prop

def update (s : State) (q : Question) (y : Bool) : State :=
  ⟨fun r => s.clean r ∧ response r q = y,
   fun r => (s.spent r ∧ response r q = y) ∨ (s.clean r ∧ response r q ≠ y)⟩

def replay (valid : Profile → Prop) : List Observation → State
  | [] => ⟨valid, fun _ => False⟩
  | (q,y)::xs => update (replay valid xs) q y

theorem invariant (valid : Profile → Prop) (r : Profile) (xs : List Observation) :
    ((replay valid xs).clean r ↔ valid r ∧ errors r xs = 0) ∧
    ((replay valid xs).spent r ↔ valid r ∧ errors r xs = 1) := by
  induction xs with
  | nil => simp [replay, errors]
  | cons head tail ih =>
    rcases head with ⟨q,y⟩
    by_cases same : response r q = y <;>
      simp [replay, errors, update, same, ih.1, ih.2]

theorem uniqueRecovery (valid : Profile → Prop) (target candidate : Profile)
    (xs : List Observation) (inClass : valid target) (one : errors target xs ≤ 1)
    (unique : ∀ r, (replay valid xs).clean r ∨ (replay valid xs).spent r → r = candidate) :
    target = candidate := by
  apply unique
  rw [(invariant valid target xs).1, (invariant valid target xs).2]
  have h : errors target xs = 0 ∨ errors target xs = 1 := by omega
  exact h.imp (And.intro inClass) (And.intro inClass)

end Robust
#print axioms Robust.capacity
#print axioms Robust.nineteen
#print axioms Robust.finalSeparation
#print axioms Robust.invariant
#print axioms Robust.uniqueRecovery
