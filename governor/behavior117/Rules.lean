namespace Behavior117

def margin (keep stop redemption replacement burnLoss : Int) :=
  keep - stop - redemption - replacement - burnLoss

theorem principal_transfer (held liquid amount : Int) :
    (held - amount) + (liquid + amount) = held + liquid := by omega

theorem redemption_monotone (k s r r' p b : Int) (h : r ≤ r') :
    margin k s r' p b ≤ margin k s r p b := by
  unfold margin
  omega

theorem strict_advantage (k s r p b : Int) :
    margin k s r p b > 0 ↔ r + p + b < k - s := by
  unfold margin
  omega

theorem last_valid_bp (available unit x : Nat) (a : 0 < available) (u : 0 < unit) :
    x * unit < available ↔ x ≤ (available - 1) / unit := by
  rw [Nat.le_div_iff_mul_le u]
  omega

theorem scale_no_exit (cost premium : Nat) :
    cost * 0 * premium = 0 := by simp

theorem missing_bounds (seen unknown trueAmongUnknown : Nat) (h : trueAmongUnknown ≤ unknown) :
    seen ≤ seen + trueAmongUnknown ∧ seen + trueAmongUnknown ≤ seen + unknown := by omega

theorem strict_worst_case (best worst : Int) (ordered : worst ≤ best)
    (win : 0 < worst) : 0 < best := by omega
end Behavior117
