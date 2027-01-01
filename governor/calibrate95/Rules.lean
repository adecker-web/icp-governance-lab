namespace Phase95

def share (a b : Nat) := 10000 * a / (a + b)
def damp (s n width : Nat) := (s * n / (n + 2)) * (10000 - width) / 10000
def blend (p c w : Nat) := ((10000 - w) * p + w * c) / 10000
def adjust (v delta : Nat) (negative : Bool) :=
  if negative then v - delta else min 10000 (v + delta)
def final (hold p c s n width offset : Nat) (negative : Bool) :=
  if hold ≠ 0 then p
  else adjust (blend p c (damp s n width)) (damp (min 2000 offset) n width) negative

theorem ratio (a b : Nat) (positive : 0 < b) : share a b < 10000 := by
  unfold share
  rw [Nat.div_lt_iff_lt_mul (by omega : 0 < a + b)]
  omega

theorem shrink (s n width : Nat) : damp s n width ≤ s := by
  have h : s*n/(n+2) < s+1 := by
    rw [Nat.div_lt_iff_lt_mul (by omega : 0 < n + 2)]
    simp only [Nat.add_mul, Nat.mul_add, Nat.one_mul]
    omega
  have g := Nat.mul_le_mul_left (s*n/(n+2)) (Nat.sub_le 10000 width)
  unfold damp
  omega

theorem more_uncertain (s n x y : Nat) (h : x ≤ y) : damp s n y ≤ damp s n x := by
  have g := Nat.mul_le_mul_left (s*n/(n+2)) (show 10000-y ≤ 10000-x by omega)
  unfold damp
  omega

theorem more_share (s t n width : Nat) (h : s ≤ t) : damp s n width ≤ damp t n width := by
  have g : s*n/(n+2) ≤ t*n/(n+2) :=
    (Nat.le_div_iff_mul_le (by omega : 0 < n + 2)).mpr
      (Nat.le_trans (Nat.div_mul_le_self _ _) (Nat.mul_le_mul_right n h))
  have k := Nat.mul_le_mul_right (10000 - width) g
  unfold damp
  omega

theorem no_support (s n width : Nat) : damp s 0 width = 0 ∧ damp s n 10000 = 0 := by
  simp [damp]

theorem mix_range (p c w low high : Nat) (hw : w ≤ 10000)
    (lp : low ≤ p) (lc : low ≤ c) (hp : p ≤ high) (hc : c ≤ high) :
    low ≤ blend p c w ∧ blend p c w ≤ high := by
  have rule (t : Nat) : (10000-w)*t + w*t = 10000*t := by
    rw [← Nat.add_mul, Nat.sub_add_cancel hw]
  have lo := Nat.add_le_add (Nat.mul_le_mul_left (10000-w) lp) (Nat.mul_le_mul_left w lc)
  have hi := Nat.add_le_add (Nat.mul_le_mul_left (10000-w) hp) (Nat.mul_le_mul_left w hc)
  rw [rule low] at lo
  rw [rule high] at hi
  unfold blend
  omega

theorem cap (v d : Nat) (neg : Bool) (hv : v ≤ 10000) (hd : d ≤ 2000) :
    adjust v d neg ≤ 10000 ∧ adjust v d neg ≤ v + 2000 ∧ v ≤ adjust v d neg + 2000 := by
  unfold adjust
  split <;> omega

-- With a prior above the cutoff and a lower context estimate, a tie still
-- counts as predicting a start. The strict inequality includes integer rounding.
theorem below_cutoff (p c w t : Nat) (hc : c ≤ p) (hp : t ≤ p) (hw : w ≤ 10000) :
    blend p c w < t ↔ 10000 * (p - t) < w * (p - c) := by
  have h := Nat.mul_le_mul_left w hc
  have g := Nat.mul_le_mul_left 10000 hp
  have e : (10000 - w) * p + w * p = 10000 * p := by
    rw [← Nat.add_mul, Nat.sub_add_cancel hw]
  unfold blend
  rw [Nat.div_lt_iff_lt_mul (by decide : 0 < 10000), Nat.mul_comm t 10000,
      Nat.mul_sub, Nat.mul_sub]
  omega

-- Applies to the blend before the signed correction. The separate sweep also
-- recomputes the correction for every possible initial share on each conflict.
theorem cannot_cross (p c n width a b t : Nat) (hb : 0 < b) (hc : c ≤ p) (hp : t ≤ p)
    (limit : damp 9999 n width * (p - c) ≤ 10000 * (p - t)) :
    t ≤ blend p c (damp (share a b) n width) := by
  have hs : share a b ≤ 9999 := by
    have := ratio a b hb
    omega
  have h := Nat.mul_le_mul_right (p - c) (more_share _ _ n width hs)
  have hw := Nat.le_trans (shrink (share a b) n width) (Nat.le_of_lt (ratio a b hb))
  exact Nat.le_of_not_lt (fun low =>
    (Nat.not_lt_of_ge (Nat.le_trans h limit)) ((below_cutoff _ _ _ _ hc hp hw).mp low))

theorem hold_exact (hold p c s n width offset : Nat) (negative : Bool) (h : hold ≠ 0) :
    final hold p c s n width offset negative = p ∧ blend p c 0 = p ∧ adjust p 0 true = p := by
  simp [final, h, blend, adjust]

theorem bounded (hold p c a b n width offset : Nat) (neg : Bool)
    (hp : p ≤ 10000) (hc : c ≤ 10000) (hb : 0 < b) :
    final hold p c (share a b) n width offset neg ≤ 10000 := by
  have hw := Nat.le_trans (shrink (share a b) n width) (Nat.le_of_lt (ratio a b hb))
  have hv := (mix_range p c _ 0 10000 hw (Nat.zero_le _) (Nat.zero_le _) hp hc).2
  have hd := Nat.le_trans (shrink (min 2000 offset) n width) (Nat.min_le_left _ _)
  unfold final
  split
  · exact hp
  · exact (cap _ _ neg hv hd).1

def stops (flags n mass : Nat) :=
  flags % 16 + (if n = 0 then 16 else 0) + (if mass = 0 then 32 else 0)

theorem missing (flags n mass p c s width offset : Nat) (negative : Bool)
    (h : flags % 16 ≠ 0 ∨ n = 0 ∨ mass = 0) :
    final (stops flags n mass) p c s n width offset negative = p := by
  have hstop : stops flags n mass ≠ 0 := by
    unfold stops
    split <;> split <;> omega
  exact (hold_exact _ _ _ _ _ _ _ _ hstop).1

theorem soft_only (flags n mass : Nat) (h : flags % 16 = 0) (a : n > 0) (b : mass > 0) :
    stops flags n mass = 0 := by
  simp [stops, h, Nat.ne_of_gt a, Nat.ne_of_gt b]

theorem day_bound (chance timing : Nat) (a : chance ≤ 10000) (b : timing ≤ 10000) :
    chance * timing / 10000 ≤ chance ∧ chance * timing / 10000 ≤ timing := by
  have left := Nat.mul_le_mul_left chance b
  have right := Nat.mul_le_mul_right timing a
  omega

end Phase95
