namespace Effects116

-- u represents the unrounded daily adjusted amount in rational subunits.
-- y is the truncated result of a 50% cut. k is a positive denominator.
theorem uncut_bounds (u k y : Nat) (pos : 0 < k)
    (lo : 2*y*k ≤ u) (hi : u < 2*(y+1)*k) :
    2*y ≤ u/k ∧ u/k ≤ 2*y+1 := by
  constructor
  · exact (Nat.le_div_iff_mul_le pos).mpr lo
  · have h := (Nat.div_lt_iff_lt_mul pos).mpr hi
    omega

-- At 75% of the uncut reward, an unknown remainder can move the
-- restored reward by at most one integer unit per affected day.
theorem quarter_bounds (y z : Nat)
    (lo : 6*y < 4*(z+1)) (hi : 4*z < 6*(y+1)) :
    (3*y)/2 ≤ z ∧ z ≤ (3*y)/2 + 1 := by omega

theorem overlapping_windows (x : Nat) : min x x = x := by omega

theorem above_both (x f g q : Nat) (a : f ≤ x) (b : g ≤ x) :
    q / max x f = q / max x g := by
  rw [Nat.max_eq_left a, Nat.max_eq_left b]

theorem two_interventions (without either combined : Int) :
    without - combined = (without - either) + (either - combined) := by omega

theorem late_cannot_precede (filed decided opened : Nat)
    (h : filed ≤ opened) (tooLate : opened - filed ≤ decided - filed)
    (proper : filed ≤ decided) : ¬ decided < opened := by omega

theorem cost_reversal (baseline scenario extra : Int) :
    baseline < scenario + extra ↔ baseline - scenario < extra := by omega
end Effects116
