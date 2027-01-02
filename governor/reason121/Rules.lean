namespace Reason121
inductive Finding where
  | defer | conflict | matched
  deriving DecidableEq
open Finding

-- The flags represent preconditions supplied by the adapter. These theorems
-- do not validate the adapter, word meanings or provenance of source data.
def check (source target units phrase agrees : Bool) (claim evidence : Nat) : Finding :=
  if source && target && units && phrase && agrees then
    if claim = evidence then matched else conflict
  else defer

theorem matched_iff (s t u p a : Bool) (x y : Nat) :
    check s t u p a x y = matched ↔
      s = true ∧ t = true ∧ u = true ∧ p = true ∧ a = true ∧ x = y := by
  cases s <;> cases t <;> cases u <;> cases p <;> cases a <;>
    simp [check] <;> split <;> simp_all

theorem no_source (t u p a : Bool) (x y : Nat) :
    check false t u p a x y = defer := by simp [check]

theorem ambiguous (s t u a : Bool) (x y : Nat) :
    check s t u false a x y = defer := by simp [check]

theorem contradiction (x y : Nat) (diff : x ≠ y) :
    check true true true true true x y = conflict := by simp [check,diff]

theorem reader_cannot_expand (s t u p a : Bool) (x y : Nat)
    (found : check s t u p a x y = matched) :
    check s t u p true x y = matched := by
  apply (matched_iff _ _ _ _ _ _ _).mpr
  obtain ⟨hs,ht,hu,hp,_,eq⟩ := (matched_iff _ _ _ _ _ _ _).mp found
  exact ⟨hs,ht,hu,hp,rfl,eq⟩

theorem bytes_exact : 10 * 2^30 = 10737418240 ∧ 10 * 2^30 ≠ 10000000000 := by decide
theorem rollout (n : Nat) (h : n ≤ 100) : n * 100 ≤ 10000 := by omega
theorem separate_optional (nodes opt months : Nat) (ho : 0 < opt) (ht : 0 < months) :
    nodes * months < (nodes + opt) * months := by
  exact Nat.mul_lt_mul_of_pos_right (by omega) ht
theorem capacity_exact : 288 * 24 = 6912 ∧ (288 + 48) * 24 = 8064 := by decide
end Reason121
