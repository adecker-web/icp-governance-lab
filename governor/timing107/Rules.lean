namespace Timing107

def mass (h s : Nat) : List (Nat × Nat) → Nat
  | [] => 7200*s
  | (a,w)::xs => h*w*min 7200 (s+3600-a) + mass h s xs

theorem increasing (h : Nat) (xs : List (Nat × Nat)) {s u : Nat} (lt : s < u) :
    mass h s xs < mass h u xs := by
  induction xs with
  | nil => simp [mass,lt]
  | cons v xs ih =>
    obtain ⟨a,w⟩ := v
    simp only [mass]
    have hs : min 7200 (s+3600-a) ≤ min 7200 (u+3600-a) := by omega
    exact Nat.add_lt_add_of_le_of_lt (Nat.mul_le_mul_left (h*w) hs) ih

def cdf (p lower upper x : Nat) := p * (x-lower) / (upper-lower)

theorem monotone (p a b x y : Nat) (h : a < b) (l : x ≤ y) :
    cdf p a b x ≤ cdf p a b y := by
  have m := Nat.mul_le_mul_left p (show x-a ≤ y-a by omega)
  exact (Nat.le_div_iff_mul_le (by omega : 0 < b-a)).mpr
    (Nat.le_trans (Nat.div_mul_le_self _ _) m)

theorem endPoint (p a b : Nat) (h : a < b) : cdf p a b b = p := by
  unfold cdf
  rw [Nat.mul_div_cancel _ (by omega)]

theorem coherent (p h t u : Nat) (xs : List (Nat × Nat)) (hp : p ≤ 10000)
    (ht : t < h) (hu : u ≤ h) :
    let a := mass h t xs
    let b := mass h h xs
    let q := cdf p a b (mass h u xs)
    a < b ∧ cdf p a b a = 0 ∧ q ≤ p ∧ q + (p-q) + (10000-p) = 10000 := by
  have ab := increasing h xs ht
  have hi : mass h u xs ≤ mass h h xs := by
    by_cases v : u = h
    · exact v ▸ Nat.le_refl _
    · exact Nat.le_of_lt (increasing h xs (by omega))
  have m := monotone p _ _ _ _ ab hi
  rw [endPoint _ _ _ ab] at m
  exact ⟨ab,by simp [cdf],m,by omega⟩

def odds (p f : Nat) := 10000*p / (p + (10000-p)*f)
theorem pooled (p f g : Nat) (hp : p ≤ 10000) (hf : 1 ≤ f) (h : f ≤ g) :
    odds p g ≤ odds p f := by
  have a := Nat.mul_le_mul_left (10000-p) hf
  rw [Nat.mul_one] at a
  have b := Nat.mul_le_mul_left (10000-p) h
  apply (Nat.le_div_iff_mul_le (by omega : 0 < p+(10000-p)*f)).mpr
  exact Nat.le_trans (Nat.mul_le_mul_left _ (Nat.add_le_add_left b p))
    (Nat.div_mul_le_self _ _)

end Timing107
