namespace Recall109

-- Remove one contradicting observation from a fixed neighborhood.
theorem removal (k n : Nat) (hn : 4 ≤ n) (hk : k ≤ n) :
    (n + 3 ≤ 4*k) ↔ (1 ≤ k ∧ n - 1 ≤ 4*(k - 1)) := by omega

theorem one_insufficient (n : Nat) (hn : 4 ≤ n) : ¬(n+3 ≤ 4*1) := by omega

theorem majority (votes size : Nat) (h : votes ≤ size) :
    size < 2*votes ↔ size-votes < votes := by omega

theorem pruning (candidate base gain localGain : Nat)
    (wins : candidate + gain < base) (le : localGain ≤ gain) :
    candidate + localGain < base := by omega

def adjust (deadline old floor localP : Nat) (action : Nat) : Nat :=
  if action = 1 then max floor (min deadline ((3*old + localP)/4)) else old

theorem safe (p q f a mode : Nat) (hf : f ≤ q) (hq : q ≤ p) :
    f ≤ adjust p q f a mode ∧ adjust p q f a mode ≤ p := by
  unfold adjust
  split <;> omega

theorem missing (p q f a : Nat) : adjust p q f a 2 = q := by simp [adjust]

theorem movement (p q f a : Nat) (hf : f ≤ q) (hq : q ≤ p) (ha : a ≤ 10000)
    (hp : p ≤ 10000) :
    adjust p q f a 1 ≤ q + 2500 ∧ q ≤ adjust p q f a 1 + 2500 := by
  simp [adjust]
  omega

end Recall109
