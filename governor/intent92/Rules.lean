namespace Phase92

def smooth (yes n prior k : Nat) : Nat :=
  (10000 * yes + prior * k) / (n + k)

theorem smooth_bounded (yes n prior k : Nat) (valid : yes ≤ n)
    (range : prior ≤ 10000) (weight : 0 < k) :
    smooth yes n prior k ≤ 10000 := by
 unfold smooth
 have h := Nat.mul_le_mul_right k range
 have upper : 10000 * yes + prior * k ≤ 10000 * (n + k) := by
   rw [Nat.mul_add]
   omega
 have hdiv : (10000 * yes + prior * k) / (n + k) < 10001 := by
   rw [Nat.div_lt_iff_lt_mul (by omega : 0 < n + k)]
   omega
 omega

theorem no_evidence (prior k : Nat) (weight : 0 < k) :
    smooth 0 0 prior k = prior := by
 simp [smooth, Nat.mul_div_cancel _ weight]

theorem blend_range (a b : Nat) :
    min a b ≤ (a + 2*b)/3 ∧ (a + 2*b)/3 ≤ max a b := by omega

theorem first_delay (filed first : Nat)
    (after : filed < first) (withinDay : first ≤ filed + 86400) :
    first < filed + 172800 ∧ filed + 172800 ≤ first + 2*86400 := by omega

theorem strictly_earlier (event cutoff : Nat) (future : cutoff ≤ event) :
    ¬ event < cutoff := Nat.not_lt.mpr future

theorem index_range (peer repeatFlag target : Nat)
    (p : peer ≤ 2) (r : repeatFlag ≤ 1) (a : target ≤ 2) :
    6*peer + 3*repeatFlag + target < 18 := by omega

theorem unique_index (p r a x y z : Nat) (hr : r ≤ 1) (ha : a ≤ 2)
    (hy : y ≤ 1) (hz : z ≤ 2)
    (same : 6*p + 3*r + a = 6*x + 3*y + z) : p=x ∧ r=y ∧ a=z := by omega

end Phase92
