namespace Phase96

def rate (p sum n : Nat) := (2*p+sum)/(2+n)
def calibrate (q : Nat) := (3*q+5000)/4
def crosses (p lo hi : Nat) := (p < 5000 ∧ 5000 ≤ lo) ∨ (5000 ≤ p ∧ hi < 5000)
def result (p q lo hi : Nat) (ready : Bool) :=
  if ready = true ∧ ((p < 5000 ∧ 5000 ≤ lo) ∨ (5000 ≤ p ∧ hi < 5000))
  then calibrate q else p

theorem rate_bounded (p sum n : Nat) (hp : p ≤ 10000) (h : sum ≤ 10000*n) :
    rate p sum n ≤ 10000 := by
  have h' : rate p sum n < 10001 := by
    unfold rate
    rw [Nat.div_lt_iff_lt_mul (by omega : 0 < 2+n)]
    omega
  omega

theorem deletion_bounded (p sum n r : Nat) (hp : p ≤ 10000) (h : sum-r ≤ 10000*(n-1)) :
    rate p (sum-r) (n-1) ≤ 10000 :=
  rate_bounded _ _ _ hp h

theorem monotone (a b : Nat) (h : a ≤ b) : calibrate a ≤ calibrate b := by
  unfold calibrate
  omega

theorem same_side (q : Nat) : calibrate q < 5000 ↔ q < 5000 := by
  unfold calibrate
  omega

theorem bounded (q : Nat) (h : q ≤ 10000) : calibrate q ≤ 10000 := by
  unfold calibrate
  omega

theorem no_evidence (p q lo hi : Nat) : result p q lo hi false = p := by
  simp [result]

theorem reversal (p q lo hi : Nat) (ready : Bool) (a : lo ≤ q) (b : q ≤ hi) :
    (result p q lo hi ready < 5000 ∧ p ≥ 5000 ∨
     result p q lo hi ready ≥ 5000 ∧ p < 5000) ↔ ready = true ∧ crosses p lo hi := by
  unfold result crosses calibrate
  split
  · rename_i h
    exact iff_of_true (by omega) h
  · rename_i h
    exact iff_of_false (by omega) h

theorem supported (p lo hi dropped : Nat) (h : crosses p lo hi)
    (a : lo ≤ dropped) (b : dropped ≤ hi) :
    (p < 5000 ∧ dropped ≥ 5000) ∨ (p ≥ 5000 ∧ dropped < 5000) := by
  unfold crosses at h
  omega

theorem fragile (p q lo hi : Nat) (ready : Bool) (l : lo < 5000) (h : hi ≥ 5000) :
    result p q lo hi ready = p := by
  simp [result, Nat.not_le_of_gt l, Nat.not_lt_of_ge h]

theorem scaled (p t : Nat) (hp : p ≤ 10000) (ht : t ≤ 10000) :
    p*t/10000 ≤ p ∧ p*t/10000 ≤ t := by
  have h := Nat.mul_le_mul_left p ht
  have g := Nat.mul_le_mul_right t hp
  omega
end Phase96
