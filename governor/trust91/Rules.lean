namespace Phase91

def blend (fallback specialist : Nat) := (fallback + specialist) / 2

theorem blend_range (a b : Nat) :
    min a b ≤ blend a b ∧ blend a b ≤ max a b := by
 unfold blend
 omega

theorem half_distance (a b : Nat) :
    2 * blend a b ≤ a + b ∧ a + b ≤ 2 * blend a b + 1 := by
 unfold blend
 omega

theorem valid_bucket (stage : Nat) (h : stage < 5) (high : Bool) :
    2 * stage + (if high then 1 else 0) < 10 := by
 cases high <;> simp <;> omega

-- The Lab uses addition rather than possibly truncated natural subtraction.
theorem leave_one_out (a b fa fb : Nat) (ha : fa ≤ a) (hb : fb ≤ b) :
    a + fb > b + fa ↔ a - fa > b - fb := by omega

def allowed (n pos neg periods wins : Nat) (stable : Bool) : Prop :=
  8 ≤ n ∧ 3 ≤ pos ∧ 3 ≤ neg ∧ 4 ≤ periods ∧ periods < 2 * wins ∧ stable = true

theorem insufficient (n pos neg periods wins : Nat) (stable : Bool)
    (h : n < 8 ∨ pos < 3 ∨ neg < 3 ∨ periods < 4 ∨ 2*wins ≤ periods) :
    ¬ allowed n pos neg periods wins stable := by
 intro accepted
 unfold allowed at accepted
 omega

theorem veto_unstable (n pos neg periods wins : Nat) :
    ¬ allowed n pos neg periods wins false := by simp [allowed]

theorem historical_cutoff (finish start filing : Nat)
    (closed : finish < start) (later : start ≤ filing) : finish < filing := by omega

end Phase91
