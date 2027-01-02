namespace Prediction118

theorem closed_training_window (j h t : Nat) (eligible : j + h ≤ t)
    (positive : 0 < h) : j < t ∧ j + h < t + h := by omega

theorem score_before_use (t horizon now : Nat) (positive : 0 < horizon)
    (seen : t + horizon ≤ now) : t < now := by omega

-- Adjacent windows can share a level, but no daily change can belong to both.
theorem no_shared_change (a b h day : Nat) (gap : a + h ≤ b)
    (inFirst : a < day ∧ day ≤ a + h) : ¬ (b < day ∧ day ≤ b + h) := by omega

theorem test_windows (start step i j : Nat) (ordered : i < j) :
    start + i * step + step ≤ start + j * step := by
  rw [Nat.add_assoc, ← Nat.succ_mul]
  exact Nat.add_le_add_left (Nat.mul_le_mul_right step ordered) start

theorem rank_within_sample (n : Nat) (enough : n ≥ 10) :
    1 ≤ (4 * (n + 1) + 4) / 5 ∧ (4 * (n + 1) + 4) / 5 ≤ n := by omega

theorem calibrated_range (v r y : Nat) :
    v - r ≤ y ∧ y ≤ v + r ↔ v ≤ y + r ∧ y ≤ v + r := by omega

theorem strict_win (a b c : Nat) :
    a < min b c ↔ a < b ∧ a < c := by omega

theorem scoring_after_target (target now : Nat)
    (mature : target + 2 * 86400 ≤ now) : target < now := by omega

end Prediction118
