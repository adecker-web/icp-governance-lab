namespace Transfer105

def mix (p u k : Nat) := ((8-k)*p + k*u)/8
def scale (v a b : Nat) := v*(8+b)/(8+a+b)

theorem floorMono {u v d : Nat} (h : u ≤ v) (hd : 0 < d) : u/d ≤ v/d :=
  (Nat.le_div_iff_mul_le hd).mpr (Nat.le_trans (Nat.div_mul_le_self u d) h)

theorem ordered {p u q v : Nat} (k : Nat) (hq : q ≤ p) (hv : v ≤ u) :
    mix q v k ≤ mix p u k :=
  floorMono (Nat.add_le_add (Nat.mul_le_mul_left (8-k) hq)
    (Nat.mul_le_mul_left k hv)) (by decide)

theorem same (p k : Nat) (hk : k ≤ 8) : mix p p k = p := by
  unfold mix
  rw [← Nat.add_mul, Nat.sub_add_cancel hk, Nat.mul_comm, Nat.mul_div_cancel _ (by decide)]

theorem between (p u k : Nat) (hk : k ≤ 8) :
    min p u ≤ mix p u k ∧ mix p u k ≤ max p u := by
  have h₁ := ordered k (Nat.min_le_left p u) (Nat.min_le_right p u)
  have h₂ := ordered k (Nat.le_max_left p u) (Nat.le_max_right p u)
  rw [same _ _ hk] at h₁ h₂
  exact ⟨h₁,h₂⟩

theorem shrink (v a b : Nat) : scale v a b ≤ v := by
  have h := Nat.mul_le_mul_left v (show 8+b ≤ 8+a+b by omega)
  exact Nat.le_trans (floorMono h (by omega)) (by rw [Nat.mul_div_cancel _ (by omega)]; exact Nat.le_refl _)

theorem coherent (p q u v k a b : Nat) (hq : q ≤ p) (hv : v ≤ u)
    (hp : p ≤ 10000) (hu : u ≤ 10000) (hk : k ≤ 8) :
    let d := scale (mix p u k) a b
    let t := scale (mix q v k) a b
    t ≤ d ∧ d ≤ 10000 ∧ t + (d-t) + (10000-d) = 10000 := by
  have h : scale (mix q v k) a b ≤ scale (mix p u k) a b :=
    floorMono (Nat.mul_le_mul_right (8+b) (ordered k hq hv)) (by omega)
  have high := Nat.le_trans (shrink (mix p u k) a b) (between p u k hk).2
  dsimp
  omega

-- A positive certified worst gain is strictly positive on every retained fold.
theorem positive (lower denominator gain count : Nat)
    (h : 0 < lower) (n : 0 < count) (bound : lower*count ≤ gain*denominator) :
    0 < gain := by
  have pos := Nat.lt_of_lt_of_le (Nat.mul_pos h n) bound
  by_cases g : gain = 0
  · simp [g] at pos
  · omega

end Transfer105
