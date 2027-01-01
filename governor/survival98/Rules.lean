namespace Survival98
def bp (a b : Nat) := (10000*a)/b
def width (lo hi : Nat) := hi-lo

theorem interval_subset (lo hi stop : Nat) :
    width lo (min hi stop) ≤ width lo hi := by
  unfold width
  omega

theorem rate_bound (a b : Nat) (h : a ≤ b) : bp a b ≤ 10000 := by
  unfold bp
  by_cases hz : b=0
  · simp [hz]
  · have t : 10000*a/b < 10001 := by
      rw [Nat.div_lt_iff_lt_mul (by omega : 0 < b)]
      omega
    omega

theorem divide {a b d : Nat} (h : a ≤ b) : a/d ≤ b/d := by
  by_cases h0 : d = 0
  · simp [h0]
  · rw [Nat.le_div_iff_mul_le (by omega : 0 < d)]
    exact Nat.le_trans (Nat.div_mul_le_self a d) h

theorem next_day (a b inactive weight : Nat) (h : a ≤ b) :
    bp (weight*a) (weight*b+inactive) ≤ bp (weight*b) (weight*b+inactive) ∧
    bp (weight*b) (weight*b+inactive) ≤ 10000 := by
  refine ⟨?_,rate_bound _ _ (by omega)⟩
  exact divide (Nat.mul_le_mul_left _ (Nat.mul_le_mul_left _ h))

theorem cause_sum (a b den : Nat) (h : a+b ≤ den) :
    bp a den + bp b den ≤ 10000 := by
  by_cases z : den=0
  · simp [bp,z]
  · have ha := Nat.div_mul_le_self (10000*a) den
    have hb := Nat.div_mul_le_self (10000*b) den
    have hh : (bp a den + bp b den)*den ≤ 10000*den := by
      rw [Nat.add_mul]
      unfold bp
      omega
    exact Nat.le_of_mul_le_mul_right hh (by omega)

theorem conservation (a b den : Nat) (h : a+b ≤ den) :
    bp a den + bp b den + (10000-(bp a den+bp b den)) = 10000 := by
  have u := cause_sum _ _ _ h
  omega

theorem monotone_incidence (a b den : Nat) (h : a ≤ b) : bp a den ≤ bp b den :=
  divide (Nat.mul_le_mul_left _ h)

theorem omission_envelope (lo hi p : Nat) (h : lo ≤ p) (g : p ≤ hi) (u : hi ≤ 10000) :
    p ≤ 10000 ∧ (hi < 5000 → p < 5000) ∧ (5000 ≤ lo → 5000 ≤ p) := by omega
end Survival98

namespace Survival98
-- Inside a nonempty bin the quantile interpolation rounds up to a whole second.
theorem quantile_in_bin (need count span : Nat) (pos : count > 0)
    (ok : need ≤ count) :
    (need*span+count-1)/count ≤ span := by
  have m := Nat.mul_le_mul_right span ok
  have b : (need*span+count-1)/count < span+1 := by
    rw [Nat.div_lt_iff_lt_mul pos, Nat.add_mul, Nat.mul_comm span count]
    omega
  omega

theorem quantile_order (a b count span : Nat) (h : a ≤ b) :
    (a*span+count-1)/count ≤ (b*span+count-1)/count := by
  apply divide
  have h' := Nat.mul_le_mul_right span h
  omega

theorem anchored (p a b : Nat) (p0 : p ≤ 10000) (ha : a > 0) (hb : b > 0) :
    bp (p*(a*b)) (p*(a*b)+(10000-p)*(a*b)) = p := by
  rw [← Nat.add_mul, Nat.add_sub_of_le p0]
  unfold bp
  rw [← Nat.mul_assoc, Nat.mul_comm 10000 p, Nat.mul_assoc,
      Nat.mul_div_cancel _ (Nat.mul_pos (by decide) (Nat.mul_pos ha hb))]
end Survival98
