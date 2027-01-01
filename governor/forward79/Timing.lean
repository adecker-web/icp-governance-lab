import Std

namespace Forward79

def update (p successes observations : Nat) : Nat :=
  (32 * p + 10000 * successes) / (32 + observations)

theorem bounded (p s n : Nat) (hp : p ≤ 10000) (hs : s ≤ n) :
    update p s n ≤ 10000 := by
  unfold update
  have pos : 0 < 32 + n := by omega
  apply Nat.le_of_lt_succ
  rw [Nat.div_lt_iff_lt_mul pos]
  omega

theorem ordered (a b s t n : Nat) (hp : a ≤ b) (hs : s ≤ t) :
    update a s n ≤ update b t n := by
  unfold update
  apply (Nat.le_div_iff_mul_le (by omega : 0 < 32 + n)).mpr
  apply Nat.le_trans (Nat.div_mul_le_self _ _)
  omega

theorem start (p : Nat) : update p 0 0 = p := by
  unfold update
  omega

def hit (filed executed seconds : Nat) : Prop :=
  0 < executed ∧ executed ≤ filed + seconds

theorem nested (f x u v : Nat) (h : u ≤ v) (hx : hit f x u) : hit f x v := by
  unfold hit at *
  omega

theorem no_execution (f u : Nat) : ¬ hit f 0 u := by
  unfold hit
  omega

def credit (filed issue witness deadline decision : Nat) : Prop :=
  filed ≤ issue ∧ issue < filed + 600 ∧ issue ≤ witness ∧
  witness < deadline ∧ witness < filed + 3600 ∧ witness < decision

theorem earlier (f i w v d : Nat) (h : credit f i w v d) :
    i < d ∧ i < v ∧ w < f + 3600 := by
  unfold credit at h
  omega

theorem late_stays_late (f i a b v d : Nat) (lateReceipt : d ≤ a) (later : a ≤ b) :
    ¬ credit f i b v d := by
  unfold credit
  omega

theorem update_after_forecast (f i w v d t : Nat) (h : credit f i w v d)
    (observed : f + 173400 ≤ t) : w < t := by
  unfold credit at h
  omega

end Forward79
