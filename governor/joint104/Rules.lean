namespace Joint104

def mix (p k n : Nat) := (8*p + 10000*k) / (8+n)
def adjust (v a b : Nat) := v*(b+8) / (a+b+8)
def forecast (p k n a b : Nat) := adjust (mix p k n) a b

theorem floorMono {u v d : Nat} (h : u ≤ v) (hd : 0 < d) : u/d ≤ v/d :=
  (Nat.le_div_iff_mul_le hd).mpr (Nat.le_trans (Nat.div_mul_le_self u d) h)

theorem mixMono (q p i k n : Nat) (h : q ≤ p) (hi : i ≤ k) :
    mix q i n ≤ mix p k n := by
  unfold mix
  exact floorMono (by omega) (by omega)

theorem mixBound (p k n : Nat) (hp : p ≤ 10000) (hk : k ≤ n) :
    mix p k n ≤ 10000 := by
  have h : 8*p + 10000*k ≤ 10000*(8+n) := by omega
  exact Nat.le_trans (floorMono h (by omega)) (by rw [Nat.mul_div_cancel _ (by omega)]; exact Nat.le_refl _)

theorem shrink (v a b : Nat) : adjust v a b ≤ v := by
  have h := Nat.mul_le_mul_left v (show b+8 ≤ a+b+8 by omega)
  exact Nat.le_trans (floorMono h (by omega)) (by rw [Nat.mul_div_cancel _ (by omega)]; exact Nat.le_refl _)

theorem nested (q p i k n a b : Nat) (h : q ≤ p) (hi : i ≤ k) :
    forecast q i n a b ≤ forecast p k n a b := by
  exact floorMono (Nat.mul_le_mul_right (b+8) (mixMono q p i k n h hi)) (by omega)

theorem simplex (q p i k n a b : Nat) (h : q ≤ p) (hp : p ≤ 10000) (hi : i ≤ k) (hk : k ≤ n) :
    let d := forecast p k n a b
    let t := forecast q i n a b
    t ≤ d ∧ d ≤ 10000 ∧ t + (d-t) + (10000-d) = 10000 := by
  have ht := nested q p i k n a b h hi
  have hd : forecast p k n a b ≤ 10000 :=
    Nat.le_trans (shrink _ _ _) (mixBound p k n hp hk)
  dsimp
  omega

theorem unchanged (p b : Nat) : forecast p 0 0 0 b = p := by
  unfold forecast mix adjust
  simp [Nat.mul_div_cancel_left, Nat.mul_div_cancel, Nat.add_pos_right]

end Joint104
