namespace Ensemble120

theorem previous_only (origin horizon now : Nat)
    (eligible : origin + horizon + 2 ≤ now) : origin + horizon < now := by omega

theorem disjoint (a b h j : Nat) (separate : a + h ≤ b)
    (within : a < j ∧ j ≤ a + h) : ¬(b < j ∧ j ≤ b + h) := by omega

theorem pair_conserves (p w : Nat) (valid : p ≤ 2) (bonus : w = 1 ∨ w = 2) :
    w*p + w*(2-p) = 2*w := by rcases bonus with rfl | rfl <;> omega

theorem total_after_period (mass w : Nat) :
    20*(4+mass)+20*w = 20*(4+(mass+w)) := by omega

theorem bounded_influence (mass won : Nat) (limit : won ≤ 8*mass) :
    0 < 16+won ∧ 5*(16+won) < 2*(20*(4+mass)) := by omega

theorem fixed_cap (mass won : Nat) (windows : mass ≤ 24) (limit : won ≤ 8*mass) :
    16+won ≤ 208 ∧ 20*(4+mass) ≤ 560 := by omega

theorem round_bound (n d : Nat) (hd : 0 < d) :
    (2*n+d)/(2*d) * (2*d) ≤ 2*n+d ∧ 2*n+d < ((2*n+d)/(2*d)+1)*(2*d) := by
  constructor
  · exact Nat.div_mul_le_self _ _
  · rw [Nat.add_mul, Nat.one_mul, Nat.mul_comm ((2*n+d)/(2*d)) (2*d)]
    have h := Nat.div_add_mod (2*n+d) (2*d)
    have hm := Nat.mod_lt (2*n+d) (by omega : 0 < 2*d)
    omega

theorem rank_exists (n : Nat) (enough : n ≥ 10) :
    1 ≤ (4 * (n + 1) + 4) / 5 ∧ (4 * (n + 1) + 4) / 5 ≤ n := by omega

theorem interval (value radius : Nat) :
    value - radius ≤ value ∧ value ≤ value + radius := by omega

end Ensemble120
