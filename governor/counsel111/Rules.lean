namespace Counsel111

def combine (p q lo med hi rev n : Nat) : Nat :=
  let r := (6*med + lo + hi) / 8
  if ¬ (5000 ≤ r ↔ 5000 ≤ p) ∧ ((5000 ≤ q ↔ 5000 ≤ p) ∨ 10*rev < 9*n) then
    if 5000 ≤ p then 5000 else 4999
  else r

theorem crossing (p q a b c k n : Nat)
    (flip : ¬ (5000 ≤ combine p q a b c k n ↔ 5000 ≤ p)) :
    (¬ (5000 ≤ q ↔ 5000 ≤ p)) ∧ 9*n ≤ 10*k := by
  unfold combine at flip
  dsimp only at flip
  split at flip
  · split at flip <;> omega
  · omega

theorem bounded (p q a b c k n low cap : Nat)
    (h : low ≤ a ∧ a ≤ b ∧ b ≤ c ∧ c ≤ cap)
    (j : low ≤ p ∧ p ≤ cap ∧ p ≤ a+2500 ∧ c ≤ p+2500) :
    let v := combine p q a b c k n
    low ≤ v ∧ v ≤ cap ∧ v ≤ p+2500 ∧ p ≤ v+2500 := by
  dsimp only [combine]
  split
  · split <;> omega
  · omega

def disposition (gate : Nat) (signal : Bool) : Nat :=
  if gate ≠ 0 then gate else if signal then 0 else 11

theorem veto (gate : Nat) (h : gate ≠ 0) (signal : Bool) :
    disposition gate signal = gate := by simp [disposition,h]

theorem step (margin norm : Nat) (hn : 0 < norm) :
    margin < (margin / norm + 1) * norm :=
  by
    rw [Nat.add_mul, Nat.one_mul, Nat.mul_comm (margin / norm)]
    have h := Nat.mod_add_div margin norm
    have hlt := Nat.mod_lt margin hn
    omega

end Counsel111
