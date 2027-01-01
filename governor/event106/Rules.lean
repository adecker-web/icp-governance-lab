namespace Event106

def odds (p f : Nat) := 10000*p / (p + (10000-p)*f)
def cut (support lead : Nat) := if support = 0 then 48 else max 2 (lead+1)

theorem unchanged (p : Nat) (hp : p ≤ 10000) : odds p 1 = p := by
  unfold odds
  rw [Nat.mul_one, Nat.add_sub_of_le hp, Nat.mul_comm, Nat.mul_div_cancel _ (by decide)]

theorem lower (p f g : Nat) (hp : p ≤ 10000) (hf : 1 ≤ f) (h : f ≤ g) :
    odds p g ≤ odds p f := by
  have a := Nat.mul_le_mul_left (10000-p) hf
  rw [Nat.mul_one] at a
  have b := Nat.mul_le_mul_left (10000-p) h
  apply (Nat.le_div_iff_mul_le (by omega : 0 < p+(10000-p)*f)).mpr
  exact Nat.le_trans (Nat.mul_le_mul_left _ (Nat.add_le_add_left b p))
    (Nat.div_mul_le_self _ _)

theorem bounded (p f : Nat) (hp : p ≤ 10000) (hf : 1 ≤ f) :
    odds p f ≤ p ∧ odds p f ≤ 10000 := by
  have h := lower p 1 f hp (by decide) hf
  rw [unchanged _ hp] at h
  omega

theorem belowCut (s lead b : Nat) (hm : b ≤ lead) (hb : b ≤ 47) :
    b < cut s lead := by
  unfold cut
  split <;> omega

theorem call (p f : Nat) (hp : p ≤ 10000) (hf : 1 ≤ f) :
    5000 ≤ odds p f ↔ (10000-p)*f ≤ p := by
  have h := Nat.mul_le_mul_left (10000-p) hf
  rw [Nat.mul_one] at h
  unfold odds
  rw [Nat.le_div_iff_mul_le (by omega)]
  omega

end Event106
