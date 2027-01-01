import Std
namespace World85

inductive Guard where
 | hold
 | defer
 deriving DecidableEq

def guard (prior : Guard) (ok : Bool) : Guard × Bool :=
  if prior = .hold then (.hold,false) else (.defer,ok)

theorem preserved (ok : Bool) : guard .hold ok = (.hold,false) := by simp [guard]
theorem blocked (g : Guard) : (guard g false).2 = false := by cases g <;> simp [guard]

def ready (v seen age : Nat) (same pending checks : Bool) : Bool :=
  (seen > v) && (age ≤ 120) && same && !pending && checks

theorem divergent (v seen age : Nat) (pending checks : Bool) :
    ready v seen age false pending checks = false := by simp [ready]

theorem stale (v seen age : Nat) (s p c : Bool) (h : age > 120) :
    ready v seen age s p c = false := by simp [ready,Nat.not_le.mpr h]

theorem restored (demand capacity spare : Nat) :
    min demand capacity ≤ min demand (capacity + spare) := by omega

theorem conserved (base newWork served : Nat) (h : served ≤ base + newWork) :
    served + (base + newWork - served) = base + newWork := by omega

theorem economics (d served rate cost penalty : Nat) (h : served ≤ d) :
    cost + (d-served)*(rate+penalty) + served*rate =
    cost + d*rate + (d-served)*penalty := by
  have k : (d-served)*rate + served*rate = d*rate := by
    rw [← Nat.add_mul, Nat.sub_add_cancel h]
  rw [Nat.mul_add]
  omega

def weighted (prob normal shock : Nat) := (10000-prob)*normal + prob*shock

theorem both_branches (p low high baseLow baseHigh : Nat)
    (h : low ≤ baseLow) (j : high ≤ baseHigh) :
    weighted p low high ≤ weighted p baseLow baseHigh :=
  Nat.add_le_add (Nat.mul_le_mul_left _ h) (Nat.mul_le_mul_left _ j)

theorem contingent (p : Nat) (fixed : List (Nat × Nat)) (a b : Nat)
    (h : ∀ x ∈ fixed, a ≤ x.1 ∧ b ≤ x.2) :
    ∀ x ∈ fixed, weighted p a b ≤ weighted p x.1 x.2 := by
  intro x hx
  exact both_branches p _ _ _ _ (h x hx).1 (h x hx).2

theorem best (scores : List Nat) (start : Nat) :
    scores.foldl min start ≤ start ∧ ∀ v ∈ scores, scores.foldl min start ≤ v := by
  induction scores generalizing start with
  | nil => simp
  | cons a l ih =>
    have r := ih (min start a)
    rw [List.foldl_cons]
    constructor
    · omega
    · intro v hv
      rcases List.mem_cons.mp hv with h|h
      · omega
      · exact r.2 v h

def branch (a : Nat) (tails : Bool → List Nat) (shock : Bool) := a :: tails shock

theorem first_fixed (a : Nat) (tails : Bool → List Nat) :
    (branch a tails true).head? = (branch a tails false).head? := rfl
end World85
