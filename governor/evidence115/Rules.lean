namespace Evidence115

-- The minimum whole price covering a target is characterized by
-- two inequalities, including when exact division is possible.
def covers (fee count bps cost : Nat) : Prop :=
  cost * 10000 ≤ fee * (count * bps)

theorem smallest_fee (fee count bps cost : Nat)
    (enough : covers fee count bps cost)
    (prior : ¬ covers (fee - 1) count bps cost) :
    covers fee count bps cost ∧ ∀ k, covers k count bps cost → fee ≤ k := by
  refine ⟨enough, ?_⟩
  intro k hk
  by_cases h : fee ≤ k
  · exact h
  · exact False.elim (prior (Nat.le_trans hk
      (Nat.mul_le_mul_right _ (show k ≤ fee - 1 by omega))))

theorem collection_impossible (fee count cost : Nat) (h : 0 < cost) :
    ¬ covers fee count 0 cost := by
  unfold covers
  simp
  omega

theorem floor_binds (x y floor amount : Nat) (a : x ≤ floor) (b : y ≤ floor) :
    amount / max x floor = amount / max y floor := by
  rw [Nat.max_eq_right a, Nat.max_eq_right b]

theorem sum_abs_bounds_net (a b : Int) :
    max (a + b) (-(a + b)) ≤ max a (-a) + max b (-b) := by omega

def known (time cutoff : Nat) := 0 < time ∧ time ≤ cutoff

theorem after_cutoff (moment cutoff : Nat) (h : cutoff < moment) :
    ¬ known moment cutoff := by
  unfold known
  omega

theorem paid_net (gross fees paid : Nat) (h : paid + fees = gross) :
    paid = gross - fees ∧ fees ≤ gross := by omega
end Evidence115
