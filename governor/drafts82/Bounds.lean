import Std
namespace Drafts82

-- A balanced partition uses the larger blocks first.
def cumulative (w n j : Nat) := j * (w / n) + min j (w % n)

theorem zero (w n : Nat) : cumulative w n 0 = 0 := by simp [cumulative]
theorem complete (w n : Nat) (h : 0 < n) : cumulative w n n = w := by
  unfold cumulative
  rw [Nat.min_eq_right (Nat.le_of_lt (Nat.mod_lt w h))]
  exact Nat.div_add_mod w n

theorem block (w n j : Nat) :
    cumulative w n j + w / n ≤ cumulative w n (j+1) ∧
    cumulative w n (j+1) ≤ cumulative w n j + w / n + 1 := by
  unfold cumulative
  rw [Nat.add_mul, Nat.one_mul]
  omega

theorem bounded (w n j cap : Nat) (h : 0 < n) (enough : n ≤ w)
    (ok : w / n + (if w % n = 0 then 0 else 1) ≤ cap) :
    cumulative w n j < cumulative w n (j+1) ∧
    cumulative w n (j+1) ≤ cumulative w n j + cap := by
  have a := Nat.div_pos enough h
  have b := block w n j
  split at ok
  · rename_i hz
    simp only [cumulative, hz, Nat.min_zero, Nat.add_zero, Nat.add_mul, Nat.one_mul]
    omega
  · omega

theorem paired (i a b : Nat) (h : i ≤ 2) (ha : a ≤ i) (hb : b ≤ i) : a+b ≤ 4 := by
  omega

def score (peak extra penalty : Nat) := peak + penalty * extra

theorem prefer_shorter (a b e p : Nat) (h : a ≤ b + p) :
    score a e p ≤ score b (e+1) p := by
  unfold score
  rw [Nat.mul_add, Nat.mul_one]
  omega

theorem interrupt (n j : Nat) (h : j < n) : 0 < n - j ∧ j + (n - j) = n := by omega
end Drafts82
