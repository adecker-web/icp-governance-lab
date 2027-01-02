-- Prove the integer guard used in the review, assuming supplied facts.
namespace Phase129
def base (a p c : Int) : Int :=
 if a = -1 ∨ p = -1 ∨ c = -1 then -1 else
 if a = 1 ∧ p = 1 ∧ c = 1 then 1 else 0
def guard (a p c r : Int) : Int :=
 if base a p c = 1 ∧ r ≠ 1 then 0 else base a p c
theorem noRescue (a p c r : Int) (h : guard a p c r = 1) :
    a = 1 ∧ p = 1 ∧ c = 1 ∧ r = 1 := by
  by_cases u : a = -1 ∨ p = -1 ∨ c = -1
  · simp [guard,base,u] at h
  by_cases v : a = 1 ∧ p = 1 ∧ c = 1
  · by_cases w : r = 1
    · exact ⟨v.1,v.2.1,v.2.2,w⟩
    · simp [guard,base,u,v,w] at h
  · simp [guard,base,u,v] at h
theorem veto (a p c r : Int) (h : a = -1 ∨ p = -1 ∨ c = -1) :
    guard a p c r = -1 := by
  simp [guard,base,h]
theorem missing (a p c r : Int) (nil : a = 0 ∨ p = 0 ∨ c = 0 ∨ r = 0) :
    guard a p c r ≠ 1 := by
  intro h
  have facts := noRescue a p c r h
  omega

-- A full 14-day window must be observable before any label can enter the fit.
theorem pastOnly (execution event filing : Nat)
    (observed : event ≤ execution + 1209600)
    (closed : execution + 1209600 < filing) : event < filing := by omega

-- The top quarter of 2n descriptions cannot exceed n/2.
theorem budget (n : Nat) : (2 * n) / 4 = n / 2 := by omega

-- Dominating every alternate tie ordering requires separated intervals.
theorem separated (low a high b : Nat)
    (h1 : low ≤ a) (h2 : b ≤ high) (lead : high < low) : b < a := by omega

theorem smoothed (positives total : Nat) (h : positives ≤ total) :
    0 < 10000*(positives+1) ∧ 10000*(positives+1) < 10000*(total+2) := by omega
end Phase129
