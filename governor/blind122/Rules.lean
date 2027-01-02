namespace Blind122

-- Zero means no proposed action. The facts reflect the preprocessing contract.
def choose (label score gap limit margin : Nat) : Nat :=
  if limit ≤ score ∧ margin ≤ gap then label else 0

def combine (rule reader : Nat) : Nat := if rule = 0 then reader else rule

def confirm (bound : Bool) (suggested observed : Nat) : Nat :=
  if bound ∧ suggested = observed then suggested else 0

theorem rules_preserved (r b : Nat) (hr : r ≠ 0) : combine r b = r := by
  simp [combine,hr]

theorem errors_preserved (r b y : Nat) (hr : r ≠ 0) (wrong : r ≠ y) :
    combine r b ≠ y := by rw [rules_preserved r b hr]; exact wrong

theorem gained_only_on_defer (r b y : Nat) (prior : r ≠ y) (matched : combine r b = y) :
    r = 0 ∧ b = y := by
  by_cases h : r = 0
  · exact ⟨h,by simpa [combine,h] using matched⟩
  · exact False.elim (errors_preserved r b y h prior matched)

theorem tie_defers (k s t m : Nat) (positive : 0 < m) :
    choose k s 0 t m = 0 := by simp [choose, Nat.not_le.mpr positive]

theorem higher_bar (k s g t m t' m' : Nat) (h : t ≤ t') (j : m ≤ m')
    (ok : choose k s g t' m' ≠ 0) : choose k s g t m = k := by
  unfold choose at *
  split at ok
  · split <;> omega
  · contradiction

theorem no_reference (k y : Nat) : confirm false k y = 0 := by simp [confirm]
theorem mismatch (k y : Nat) (h : k ≠ y) : confirm true k y = 0 := by simp [confirm,h]
theorem positive_requires_agreement (b : Bool) (k y : Nat) (h : confirm b k y ≠ 0) :
    b = true ∧ k = y ∧ k ≠ 0 := by
  unfold confirm at h
  split at h
  · rename_i bound
    exact ⟨bound.1,bound.2,h⟩
  · contradiction
theorem no_double_credit (n correct wrong defer : Nat)
    (sum : correct + wrong + defer = n) : correct ≤ n ∧ wrong ≤ n - correct := by omega
end Blind122

namespace Blind122
-- Two records with identical text and different actions force a miss for every
-- single-valued deterministic title function, even if abstention is allowed.
theorem identical_text (f : String → Nat) (u v : String) (a b : Nat)
    (same : u = v) (different : a ≠ b) : f u ≠ a ∨ f v ≠ b := by
  subst v
  by_cases h : f u = a
  · exact Or.inr (h.symm ▸ different)
  · exact Or.inl h
theorem distinct_count (x y z w : Nat) (h : x + y ≤ 1) (g : z + w ≤ 1) :
    x + y + z + w ≤ 2 := by omega
end Blind122
