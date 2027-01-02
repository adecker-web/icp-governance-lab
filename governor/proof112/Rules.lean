namespace Proof112

def combine (p q lo hi rev n : Nat) : Nat :=
  let r := (lo + hi) / 2
  if ¬ (5000 ≤ r ↔ 5000 ≤ p) ∧ ((5000 ≤ q ↔ 5000 ≤ p) ∨ 10*rev < 9*n) then
    if 5000 ≤ p then 5000 else 4999
  else r

theorem crossing (p q a c k n : Nat)
    (flip : ¬ (5000 ≤ combine p q a c k n ↔ 5000 ≤ p)) :
    (¬ (5000 ≤ q ↔ 5000 ≤ p)) ∧ 9*n ≤ 10*k := by
  unfold combine at flip
  dsimp only at flip
  split at flip
  · split at flip <;> omega
  · omega

theorem bounded (p q a c k n low cap : Nat)
    (h : low ≤ a ∧ a ≤ c ∧ c ≤ cap)
    (j : low ≤ p ∧ p ≤ cap ∧ p ≤ a+2500 ∧ c ≤ p+2500) :
    let v := combine p q a c k n
    low ≤ v ∧ v ≤ cap ∧ v ≤ p+2500 ∧ p ≤ v+2500 := by
  dsimp only [combine]
  split
  · split <;> omega
  · omega

theorem ranks (belowLeft aboveLeft belowRight aboveRight : Nat)
    (bounds : 2*belowLeft < 1272 ∧ 2*aboveLeft ≤ 1272 ∧
              2*belowRight ≤ 1272 ∧ 2*aboveRight < 1272) :
    belowLeft < 636 ∧ aboveLeft ≤ 636 ∧ belowRight < 637 ∧ aboveRight ≤ 635 := by
  omega

def mayConfirm (source claim family transition independent : Bool) (parents : Nat) :=
  source && claim && family && transition && independent && (parents == 0)

theorem soundGate (s c f t i : Bool) (p : Nat)
    (h : mayConfirm s c f t i p = true) :
    s = true ∧ c = true ∧ f = true ∧ t = true ∧ i = true ∧ p = 0 := by
  simpa [mayConfirm, and_assoc] using h

end Proof112
