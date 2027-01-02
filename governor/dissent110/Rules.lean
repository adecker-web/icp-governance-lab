namespace Dissent110

def move (p cap low d : Nat) : Nat :=
  if 5000 ≤ p then max low (p - min d 2500) else min cap (p + min d 2500)

def crosses (p q : Nat) : Prop := ¬(5000 ≤ p ↔ 5000 ≤ q)
def support (p proposed n bad : Nat) : Prop :=
  2 ≤ bad ∧ n < 2*bad ∧ crosses p proposed

def guardCall (p candidate proposed n bad : Nat) : Nat :=
  if ¬(5000 ≤ p ↔ 5000 ≤ candidate) ∧
      ¬(2 ≤ bad ∧ n < 2*bad ∧ ¬(5000 ≤ p ↔ 5000 ≤ proposed)) then
    if 5000 ≤ p then 5000 else 4999
  else candidate

theorem evidence (p c h n k : Nat)
    (flip : crosses p (guardCall p c h n k)) : support p h n k := by
  unfold support crosses at *
  unfold guardCall at flip
  split at flip
  · split at flip <;> omega
  · omega

theorem bounded (p cap low d h n k : Nat) (lo : low ≤ p) (hi : p ≤ cap) :
    let q := guardCall p (move p cap low d) h n k
    low ≤ q ∧ q ≤ cap ∧ q ≤ p + 2500 ∧ p ≤ q + 2500 := by
  have bounds : low ≤ move p cap low d ∧ move p cap low d ≤ cap ∧
      p ≤ move p cap low d + 2500 ∧ move p cap low d ≤ p + 2500 := by
    unfold move
    split <;> omega
  generalize move p cap low d = c at *
  dsimp only [guardCall]
  split
  · split <;> omega
  · omega

theorem unchanged (p cap low h n k : Nat) (lo : low ≤ p) (hi : p ≤ cap) :
    guardCall p (move p cap low 0) h n k = p := by
  have raw : move p cap low 0 = p := by unfold move; split <;> omega
  rw [raw]
  simp [guardCall]

theorem trust_bound (d w n : Nat) (hw : w ≤ n) :
    d * (w+1) / (n+2) ≤ d := by
  have hd := Nat.mul_le_mul_left d (show w+1 ≤ n+2 by omega)
  exact Nat.div_le_of_le_mul (by rw [Nat.mul_comm (n+2) d]; exact hd)

theorem excludes_future (deadline now delay : Nat) (pending : now ≤ deadline) :
    ¬ (deadline + delay < now) := by omega

end Dissent110
