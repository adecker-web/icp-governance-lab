namespace Direction103

-- Project zero into the interval, then move in the supported direction.
def nearest (lo hi : Int) := if 0 < lo then lo else if hi < 0 then hi else 0

theorem conservative (lo hi v : Int) (hl : lo ≤ v) (hr : v ≤ hi) :
    (nearest lo hi = 0 ∧ lo ≤ 0 ∧ 0 ≤ hi) ∨
    (0 < nearest lo hi ∧ nearest lo hi ≤ v) ∨
    (v ≤ nearest lo hi ∧ nearest lo hi < 0) := by
  unfold nearest
  split <;> try split
  all_goals omega

theorem wider (a b c d : Int) (l : a ≤ b) (m : b ≤ c) (r : c ≤ d) :
    (nearest a d).natAbs ≤ (nearest b c).natAbs := by
  unfold nearest
  split <;> try split
  all_goals repeat' split
  all_goals omega

def update (p q step : Int) := max q (min 10000 (p + max (-1000) (min 1000 step)))

theorem bounded (p q step : Int) (hq : 0 ≤ q) (hp : q ≤ p) (hc : p ≤ 10000) :
    q ≤ update p q step ∧ update p q step ≤ 10000 ∧
    p - 1000 ≤ update p q step ∧ update p q step ≤ p + 1000 := by
  unfold update
  omega

theorem preserve (p q : Int) (h : q ≤ p) (hc : p ≤ 10000) :
    update p q 0 = p := by
  unfold update
  omega

theorem keepSide (p q d : Int) (h : q ≤ p) (hc : p ≤ 10000)
    (far : p < 4000 ∨ 6000 ≤ p ∨ 5000 ≤ q) :
    (5000 ≤ update p q d ↔ 5000 ≤ p) := by
  unfold update
  omega

theorem exact_scale (n : Nat) (ha : 1 ≤ n) (hb : n ≤ 10) : 2520 % n = 0 := by
  have cases : n = 1 ∨ n = 2 ∨ n = 3 ∨ n = 4 ∨ n = 5 ∨ n = 6 ∨ n = 7 ∨ n = 8 ∨ n = 9 ∨ n = 10 := by omega
  rcases cases with h|h|h|h|h|h|h|h|h|h <;> subst n <;> decide
end Direction103
