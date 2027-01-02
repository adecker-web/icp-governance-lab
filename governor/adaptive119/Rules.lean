namespace Adaptive119

theorem old_outcome (origin horizon now : Nat)
    (eligible : origin + horizon + 2 ≤ now) : origin + horizon < now := by omega

theorem disjoint (a b h j : Nat) (separate : a + h ≤ b)
    (within : a < j ∧ j ≤ a + h) : ¬(b < j ∧ j ≤ b + h) := by omega

theorem weighted_count (n matched : Nat) (subset : matched ≤ n) :
    n ≤ n + matched ∧ n + matched ≤ 2*n := by omega

theorem conservative_threshold (base candidate : Nat) (positive : 0 < base)
    (gain : 100*candidate ≤ 95*base) : candidate < base := by omega

theorem omission_safe (base loss top omittedBase omittedLoss : Int)
    (largest : omittedBase - omittedLoss ≤ top)
    (robust : 0 < base - loss - top) :
    loss - omittedLoss < base - omittedBase := by omega

theorem single_gain_blocked (total best : Int) (dominant : total ≤ best) :
    ¬(0 < total - best) := by omega

theorem cannot_beat_zero (loss top : Int) (a : 0 ≤ loss) (b : 0 ≤ top) :
    ¬(0 < 0 - loss - top) := by omega

theorem rank_exists (n : Nat) (enough : n ≥ 10) :
    1 ≤ (4 * (n + 1) + 4) / 5 ∧ (4 * (n + 1) + 4) / 5 ≤ n := by omega

theorem range_contains_point (value radius : Nat) :
    value - radius ≤ value ∧ value ≤ value + radius := by omega

end Adaptive119
