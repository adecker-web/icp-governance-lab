import Std

namespace Paths80

-- Each of the n missing rejection outcomes can be either zero or one.
-- These are bounds on the numerator of the effect on the selected cases.
theorem missing_outcomes (n retained omitted : Int) (r : 0 ≤ retained)
    (s : retained ≤ n) (h : 0 ≤ omitted) (e : omitted ≤ n) :
    retained - n ≤ retained - omitted ∧ retained - omitted ≤ retained ∧
    retained - n ≤ 0 ∧ 0 ≤ retained := by omega

-- A later unconditional assignment erases a difference at the endpoint.
def overwrite (previous next atTime horizon : Nat) : Nat :=
  if atTime ≤ horizon then next else previous

theorem endpoint_tie (x y z t limit : Nat) (h : t ≤ limit) :
    overwrite x z t limit = overwrite y z t limit := by simp [overwrite, h]

-- Equal endpoints need not mean equal paths before the overwrite.
theorem early_difference (x y z t whenSeen : Nat) (h : whenSeen < t) (d : x ≠ y) :
    overwrite x z t whenSeen ≠ overwrite y z t whenSeen := by
  simp [overwrite, Nat.not_le.mpr h, d]

def confirmed (expected actual value : Nat) : Nat :=
  if expected = actual then value else actual

theorem stale_blocks (a b v : Nat) (h : a ≠ b) : confirmed a b v = b := by
  simp [confirmed,h]

-- An alternative may cost more up front and less each year.
theorem cheaper_iff (baseline saved recurring replacement setup years : Int) :
    baseline - saved + years * replacement + setup < baseline - saved + years * recurring ↔
    setup < years * (recurring - replacement) := by
  rw [Int.mul_sub]
  omega

theorem example_threshold (years : Nat) :
    years * 100000 + 1000000 < years * 250000 ↔ 7 ≤ years := by omega

-- Protecting provider payments prevents the avoided amount from exceeding the residual.
theorem cap (gross provider reserve potential : Nat) (ok : provider ≤ gross) :
    provider + min (gross - provider - reserve) potential ≤ gross := by omega

end Paths80
