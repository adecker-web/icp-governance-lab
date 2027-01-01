namespace Phase93

def joint (deploy timing : Nat) : Nat := deploy * timing / 10000

theorem joint_bounds (a t : Nat) (ha : a ≤ 10000) (ht : t ≤ 10000) :
    joint a t ≤ a ∧ joint a t ≤ t := by
 have h := Nat.mul_le_mul_left a ht
 have g := Nat.mul_le_mul_right t ha
 unfold joint
 omega

theorem no_adoption (t : Nat) : joint 0 t = 0 := by simp [joint]

theorem after_arrival (t : Nat) : joint 10000 t = t := by
 unfold joint
 omega

theorem monotone (a b t : Nat) (h : a ≤ b) : joint a t ≤ joint b t := by
 unfold joint
 have z := Nat.mul_le_mul_right t h
 omega

theorem rounding (a t : Nat) :
    10000 * joint a t ≤ a*t ∧ a*t < 10000 * joint a t + 10000 := by
 unfold joint
 omega

def smooth (yes n prior k : Nat) : Nat := (10000 * yes + prior * k) / (n + k)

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

theorem timing_bound (active base equal : Nat) (h : active ≤ 10000) :
    (active + min 10000 (10000 * base / max 1 equal)) / 2 ≤ 10000 := by omega

theorem distinct_horizons (a b i j : Nat) (ha : i < 13) (hb : j < 13)
    (same : 13*a+i = 13*b+j) : a = b ∧ i = j := by omega

-- A single hard decision for a group with identical inputs must miss at least its minority.
theorem tied_inputs (yes no : Nat) (choice : Bool) :
    min yes no ≤ (if choice then no else yes) := by
 cases choice <;> simp <;> omega

end Phase93
