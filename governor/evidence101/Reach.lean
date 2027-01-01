-- Post-replay diagnostic. No new coefficients or movement limits.
namespace Reach101

def allowed (p q low high r : Int) : Prop :=
  q ≤ r ∧ min low p ≤ r ∧ r ≤ max high p ∧ p-490 ≤ r ∧ r ≤ p+490

-- If a disputed forecast admits a 50% decision on each side, it must
-- begin within this band. The lower endpoint reaches 50% exactly.
theorem band (p q low high a b : Int)
    (ha : allowed p q low high a) (hb : allowed p q low high b)
    (h : a < 5000) (k : 5000 ≤ b) : 4510 ≤ p ∧ p ≤ 5489 ∧ q < 5000 := by
  unfold allowed at *
  omega

theorem missed144948 (q low high r : Int)
    (h : allowed 4216 q low high r) : r ≤ 4706 ∧ r < 5000 := by
  unfold allowed at *
  omega

theorem required144948 (step r : Int) (h : r ≤ 4216 + step) (k : 5000 ≤ r) :
    784 ≤ step := by omega

end Reach101
