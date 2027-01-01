namespace Evidence101

def project (p q low high z : Int) : Int :=
  max (max q (max (min low p) (p - 490))) (min (min (p + 490) (max high p)) (p + 490*z))

theorem guarded (p q low high z : Int) (hq : 0 ≤ q) (hp : q ≤ p) (h : p ≤ 10000)
    (hl : 0 ≤ low) (hu : high ≤ 10000) :
    let r := project p q low high z
    q ≤ r ∧ r ≤ 10000 ∧ p-490 ≤ r ∧ r ≤ p+490 ∧ min low p ≤ r ∧ r ≤ max high p := by
  unfold project
  omega

theorem stable (p q low high : Int) (h : q ≤ p) :
    project p q low high 0 = p := by
  unfold project
  omega

def worst (a b c d e : Nat) := max a (max b (max c (max d e)))

-- A challenger may erase any of the four context signals, or none.
theorem reward_bound (a b c d e y : Nat)
    (h : y = a ∨ y = b ∨ y = c ∨ y = d ∨ y = e) :
    a + y ≤ a + worst a b c d e := by
  unfold worst
  omega

theorem ablation (a b c d e : Nat) :
    2*a ≤ a + worst a b c d e := by
  unfold worst
  omega

theorem receipt_cutoff (t age event : Nat) (h : t + age ≤ event) :
    ¬ event < t + age := by omega
end Evidence101
