namespace Bounded100

-- Each quantity is expressed in 1 / 6,000,000,000 units. The signed
-- settled balance may be negative. No credit is taken for a pending gain.
theorem offer (s pending limit worst : Int)
    (ok : s + pending ≤ limit) (fits : worst ≤ (limit - s - pending) / 4) :
    0 ≤ max 0 worst ∧ s + (pending + max 0 worst) ≤ limit := by omega

theorem settle (s pending limit worst actual : Int)
    (ok : s + pending ≤ limit) (held : max 0 worst ≤ pending) (bounded : actual ≤ worst) :
    0 ≤ pending - max 0 worst ∧
    (s + actual) + (pending - max 0 worst) ≤ limit := by omega

theorem cumulative (s pending outstanding limit : Int)
    (ok : s + pending ≤ limit) (path : outstanding ≤ pending) :
    s + outstanding ≤ limit := by omega

-- Integer portion of the curve before 24h or after the split.
def part (mass atTime total : Nat) := (mass * atTime) / total

theorem ordered (mass a b total : Nat) (h : a ≤ b) :
    part mass a total ≤ part mass b total := by
  by_cases pos : 0 < total
  · exact (Nat.le_div_iff_mul_le pos).mpr (Nat.le_trans (Nat.div_mul_le_self (mass*a) total) (Nat.mul_le_mul_left mass h))
  · have zero : total = 0 := by omega
    simp [part, zero]

theorem endpoint (mass total : Nat) (h : 0 < total) :
    part mass total total = mass := by
  exact Nat.mul_div_cancel mass h

theorem split (p q a b u v : Nat) (orderedMass : q ≤ p)
    (aBound : a ≤ u) (bBound : b ≤ v) (hu : 0 < u) (hv : 0 < v) :
    part q a u ≤ q + part (p-q) b v ∧ q + part (p-q) b v ≤ p := by
  have h1 := ordered q a u u aBound
  have h2 := ordered (p-q) b v v bBound
  rw [endpoint q u hu] at h1
  rw [endpoint (p-q) v hv] at h2
  omega

-- Ratio (2*A+G)/(2*A) lies in [1/2,3/2] when A is positive.
-- With A=0 every allowed path has zero gain and the policy uses one.
theorem factor (a g : Int) (lo : -a ≤ g) (hi : g ≤ a) :
    (a = 0 ∧ g = 0) ∨ (0 < a ∧ a ≤ 2*a+g ∧ 2*a+g ≤ 3*a) := by omega

theorem release_average (n : Nat) (a : 1 ≤ n) (b : n ≤ 6) :
    (60 / n) * n = 60 := by
  have h : n=1 ∨ n=2 ∨ n=3 ∨ n=4 ∨ n=5 ∨ n=6 := by omega
  rcases h with rfl|rfl|rfl|rfl|rfl|rfl <;> decide
end Bounded100
