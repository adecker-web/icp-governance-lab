namespace Adaptive99

def share (s total : Nat) := 7500*s/total

theorem share_sum (a b c d : Nat) (p : 0 < a+b+c+d) :
    share a (a+b+c+d) + share b (a+b+c+d) +
    share c (a+b+c+d) + share d (a+b+c+d) ≤ 7500 := by
  let n := a+b+c+d
  have h1 := Nat.div_mul_le_self (7500*a) n
  have h2 := Nat.div_mul_le_self (7500*b) n
  have h3 := Nat.div_mul_le_self (7500*c) n
  have h4 := Nat.div_mul_le_self (7500*d) n
  apply Nat.le_of_mul_le_mul_right _ p
  rw [Nat.add_mul, Nat.add_mul, Nat.add_mul]
  unfold share
  unfold n at *
  omega

theorem weights (a b c d : Nat) (h : a+b+c+d ≤ 7500) :
    let smooth := d+1250
    let clock := 10000-(b+c+smooth)
    clock + b + c + smooth = 10000 ∧ clock ≥ 1250 ∧ smooth ≥ 1250 ∧ c ≤ 7500 := by
  dsimp
  omega

def pool (a b c d p q r s : Nat) := (a*p+b*q+c*r+d*s)/10000

theorem monotone (a b c d p q r s x y z w : Nat)
    (hp : p ≤ x) (hq : q ≤ y) (hr : r ≤ z) (hs : s ≤ w) :
    pool a b c d p q r s ≤ pool a b c d x y z w := by
  have h1 := Nat.mul_le_mul_left a hp
  have h2 := Nat.mul_le_mul_left b hq
  have h3 := Nat.mul_le_mul_left c hr
  have h4 := Nat.mul_le_mul_left d hs
  unfold pool
  omega

theorem anchor (a b c d p : Nat) (h : a+b+c+d=10000) :
    pool a b c d p p p p = p := by
  unfold pool
  rw [← Nat.add_mul, ← Nat.add_mul, ← Nat.add_mul, h]
  omega

theorem within (a b c d p q r s lo hi : Nat) (h : a+b+c+d=10000)
    (u : lo ≤ p ∧ lo ≤ q ∧ lo ≤ r ∧ lo ≤ s) (v : p ≤ hi ∧ q ≤ hi ∧ r ≤ hi ∧ s ≤ hi) :
    lo ≤ pool a b c d p q r s ∧ pool a b c d p q r s ≤ hi := by
  constructor
  · have t := monotone a b c d lo lo lo lo p q r s u.1 u.2.1 u.2.2.1 u.2.2.2
    rwa [anchor a b c d lo h] at t
  · have t := monotone a b c d p q r s hi hi hi hi v.1 v.2.1 v.2.2.1 v.2.2.2
    rwa [anchor a b c d hi h] at t

theorem interior (x y : Nat) :
    let byEnd := min 9999 (max 1 x)
    let soon := min byEnd (max 1 y)
    0 < soon ∧ soon ≤ byEnd ∧ byEnd < 10000 := by
  dsimp
  omega

theorem denominator (total elapsed p : Nat) (nz : 0 < total)
    (limited : elapsed ≤ total) (prob : p < 10000) : p*elapsed < 10000*total := by
  exact Nat.lt_of_le_of_lt (Nat.mul_le_mul_left p limited) (Nat.mul_lt_mul_of_pos_right prob nz)

-- Exploratory rule. Outcome labels are deadline / next-day indicators.
theorem cases_allowed (d n : Nat) (h : n ≤ d) (k : d ≤ 1) :
    (d=0 ∧ n=0) ∨ (d=1 ∧ n=0) ∨ (d=1 ∧ n=1) := by omega

theorem reserve (settled pending allowance cap : Int)
    (h : allowance ≤ cap-settled-pending) :
    settled+(pending+allowance) ≤ cap := by omega

theorem resolve (settled pending reserved actual cap : Int)
    (h : settled+pending ≤ cap) (u : actual ≤ reserved) :
    (settled+actual)+(pending-reserved) ≤ cap := by omega
end Adaptive99
