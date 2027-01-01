namespace Agreement100

-- A certificate for four nonnegative integer weights with any positive
-- total. Compare the unprojected, truncated weighted mean to a threshold.
def numerator (a b c d p q r s : Nat) := a*p+b*q+c*r+d*s

theorem ordered (a b c d p q r s t : Nat)
    (hp : t ≤ p) (hq : t ≤ q) (hr : t ≤ r) (hs : t ≤ s) :
    (a+b+c+d)*t ≤ numerator a b c d p q r s := by
  unfold numerator
  rw [Nat.add_mul, Nat.add_mul, Nat.add_mul]
  exact Nat.add_le_add (Nat.add_le_add (Nat.add_le_add (Nat.mul_le_mul_left a hp)
    (Nat.mul_le_mul_left b hq)) (Nat.mul_le_mul_left c hr)) (Nat.mul_le_mul_left d hs)

theorem all_high (a b c d p q r s t : Nat) (h : 0 < a+b+c+d)
    (hp : t ≤ p) (hq : t ≤ q) (hr : t ≤ r) (hs : t ≤ s) :
    t ≤ numerator a b c d p q r s / (a+b+c+d) := by
  apply (Nat.le_div_iff_mul_le h).mpr
  rw [Nat.mul_comm]
  exact ordered a b c d p q r s t hp hq hr hs

theorem all_low (a b c d p q r s t : Nat) (h : 0 < a+b+c+d)
    (hp : p < t) (hq : q < t) (hr : r < t) (hs : s < t) :
    numerator a b c d p q r s / (a+b+c+d) < t := by
  apply (Nat.div_lt_iff_lt_mul h).mpr
  rw [Nat.mul_comm]
  have less := Nat.mul_lt_mul_of_pos_left (show t-1 < t by omega) h
  apply Nat.lt_of_le_of_lt _ less
  unfold numerator
  rw [Nat.add_mul, Nat.add_mul, Nat.add_mul]
  exact Nat.add_le_add (Nat.add_le_add (Nat.add_le_add
    (Nat.mul_le_mul_left a (by omega)) (Nat.mul_le_mul_left b (by omega)))
    (Nat.mul_le_mul_left c (by omega))) (Nat.mul_le_mul_left d (by omega))
end Agreement100
