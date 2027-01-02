-- Prove the integer guard used in the review, assuming supplied facts.
namespace Phase128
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

-- For nonnegative pre-reduction integer amounts, truncating a half
-- identifies exactly two possible inputs. The negative shift uses a ceiling.
theorem restore (t : Nat) : 2*(t/2) ≤ t ∧ t ≤ 2*(t/2)+1 := by omega
theorem reduce (t : Nat) : t - t/2 = (t+t%2)/2 := by omega
theorem rotation (k n : Nat) (h : 0 < n) : k % n < n := Nat.mod_lt k h
theorem single (k : Nat) : k % 1 = 0 := Nat.mod_one k
end Phase128
