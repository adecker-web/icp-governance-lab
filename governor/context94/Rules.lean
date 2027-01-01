namespace Phase94

def joint (chance timing : Nat) : Nat := chance * timing / 10000
def guarded (flag prior candidate : Nat) : Nat := if flag = 0 then candidate else prior

theorem deferral (flag prior candidate timing : Nat) (reject : flag ≠ 0) :
    guarded flag prior candidate = prior ∧
    joint (guarded flag prior candidate) timing = joint prior timing := by
 simp [guarded, reject]

theorem joint_bounds (a t : Nat) (ha : a ≤ 10000) (ht : t ≤ 10000) :
    joint a t ≤ a ∧ joint a t ≤ t := by
 have h := Nat.mul_le_mul_left a ht
 have g := Nat.mul_le_mul_right t ha
 unfold joint
 omega

theorem ratio (total yes prior : Nat) (bound : yes ≤ total) (hp : prior ≤ 10000) :
    (yes * 10000 + 200 * prior) / (total + 200) ≤ 10000 := by
 have h : (yes * 10000 + 200 * prior) / (total + 200) < 10001 := by
  rw [Nat.div_lt_iff_lt_mul (by omega : 0 < total + 200)]
  omega
 omega

theorem one_omission (total w : Nat) (h : w ≤ total) : 200 ≤ 200 + total - w := by omega

theorem stable (lo hi x : Nat) (a : lo ≤ x) (b : x ≤ hi)
    (safe : ¬(lo < 5000 ∧ 5000 ≤ hi)) : (x < 5000 ↔ hi < 5000) := by omega

def path (c r h f t : Nat) : Nat := (((c*3+r)*3+h)*4+f)*4+t
theorem path_bound (c r h f t : Nat) (a : c < 3) (b : r < 3) (d : h < 3)
    (e : f < 4) (g : t < 4) : path c r h f t < 432 := by
 unfold path
 omega
end Phase94
