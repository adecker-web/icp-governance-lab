namespace Phase97
def rate (s n : Nat) := (s+5000)/(n+1)
def early (p r : Nat) (ready : Bool) :=
  let q := (p+r)/2
  if ready = true ∧ (q < 5000 ↔ p < 5000) then q else p
def update (q r hi n : Nat) (eligible confirmed : Bool) :=
  if eligible = true ∧ confirmed = true ∧ q ≥ 5000 ∧ n ≥ 3 ∧ hi < 5000 then r else q

theorem smoothed_rate (s n : Nat) (h : s ≤ 10000*n) : rate s n ≤ 10000 := by
  have b : rate s n < 10001 := by
    unfold rate
    rw [Nat.div_lt_iff_lt_mul (by omega : 0 < n+1)]
    omega
  omega
theorem cutoff (p r : Nat) (ready : Bool) : early p r ready < 5000 ↔ p < 5000 := by
  unfold early
  dsimp
  split <;> simp_all
theorem bounded (p r : Nat) (ready : Bool) (hp : p ≤ 10000) (hr : r ≤ 10000) :
    early p r ready ≤ 10000 := by
  unfold early
  dsimp
  split <;> omega
theorem no_early_change_on_watch (p r : Nat) : early p r false = p := by simp [early]
theorem no_confirmation (q r hi n : Nat) (eligible : Bool) :
    update q r hi n eligible false = q := by simp [update]
theorem no_eligibility (q r hi n : Nat) (confirmed : Bool) :
    update q r hi n false confirmed = q := by simp [update]
theorem exact_reversal (q r hi n : Nat) (eligible confirmed : Bool) (h : r ≤ hi) :
    update q r hi n eligible confirmed ≠ q ↔
    eligible = true ∧ confirmed = true ∧ q ≥ 5000 ∧ n ≥ 3 ∧ hi < 5000 := by
  unfold update
  split
  · rename_i ok
    exact iff_of_true (by omega) ok
  · rename_i no
    exact iff_of_false (by simp) no
theorem stable_omission (q r hi n omission : Nat) (eligible confirmed : Bool)
    (hr : r ≤ hi) (h : omission ≤ hi) (changed : update q r hi n eligible confirmed ≠ q) :
    update q r hi n eligible confirmed < 5000 ∧ omission < 5000 ∧ 5000 ≤ q := by
  have ok := (exact_reversal q r hi n eligible confirmed hr).mp changed
  unfold update
  rw [if_pos ok]
  omega
end Phase97
