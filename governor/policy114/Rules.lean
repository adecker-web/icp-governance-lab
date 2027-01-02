namespace Policy114

-- All figures are increments versus the same reference in a common unit.
def surplus (benefit cost foregone incoming outgoing : Int) : Int :=
  benefit - cost - foregone + incoming - outgoing

theorem transfer_neutral (b c f t : Int) :
    surplus b c f t t = surplus b c f 0 0 := by
  unfold surplus
  omega

def regret (value best : Int) : Int := max 0 (best - value)

theorem strict_win_zero_regret (a b : Int) (h : b < a) :
    regret a b = 0 := by
  unfold regret
  omega

theorem lower_supply (ref a b : Int) :
    ref - b < ref - a ↔ a < b := by omega

def survives (cases : Nat → Bool) (a b : Nat → Int) : Prop :=
  ∀ s, cases s = true → b s < a s

theorem witness_blocks (cases : Nat → Bool) (a b : Nat → Int)
    (i : Nat) (valid : cases i = true) (w : a i ≤ b i) :
    ¬ survives cases a b := by
  intro h
  have win := h i valid
  omega

theorem no_two_survivors (cases : Nat → Bool) (a b : Nat → Int)
    (i : Nat) (valid : cases i = true) (h : survives cases a b) :
    ¬ survives cases b a := by
  intro opposite
  have x := h i valid
  have y := opposite i valid
  omega

theorem extending_cannot_rescue (s t : Nat → Bool) (a b : Nat → Int)
    (subset : ∀ i, s i = true → t i = true) (reject : ¬ survives s a b) :
    ¬ survives t a b := by
  intro h
  exact reject (fun i ok => h i (subset i ok))

end Policy114
