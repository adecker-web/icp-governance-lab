namespace Phase90

def blend (a b c d u v w x : Nat) : Nat :=
 (a * u + b * v + c * w + d * x) / 4

-- Includes the integer truncation used by the forecaster.
theorem inRange (a b c d u v w x lo hi : Nat)
    (total : u + v + w + x = 4)
    (al : lo ≤ a) (bl : lo ≤ b) (cl : lo ≤ c) (dl : lo ≤ d)
    (ah : a ≤ hi) (bh : b ≤ hi) (ch : c ≤ hi) (dh : d ≤ hi) :
    lo ≤ blend a b c d u v w x ∧ blend a b c d u v w x ≤ hi := by
 have lower := Nat.add_le_add (Nat.add_le_add (Nat.add_le_add
   (Nat.mul_le_mul_right u al) (Nat.mul_le_mul_right v bl))
   (Nat.mul_le_mul_right w cl)) (Nat.mul_le_mul_right x dl)
 have upper := Nat.add_le_add (Nat.add_le_add (Nat.add_le_add
   (Nat.mul_le_mul_right u ah) (Nat.mul_le_mul_right v bh))
   (Nat.mul_le_mul_right w ch)) (Nat.mul_le_mul_right x dh)
 rw [← Nat.mul_add, ← Nat.mul_add, ← Nat.mul_add, total] at lower
 rw [← Nat.mul_add, ← Nat.mul_add, ← Nat.mul_add, total] at upper
 unfold blend
 omega

theorem unanimous (p u v w x : Nat) (total : u + v + w + x = 4) :
    blend p p p p u v w x = p := by
 unfold blend
 rw [← Nat.mul_add, ← Nat.mul_add, ← Nat.mul_add, total]
 omega

theorem cannotUseFuture (origin event : Nat) (late : origin ≤ event) :
    ¬ event < origin := Nat.not_lt.mpr late

theorem noCreditBeforeComplete (n : Nat) (partialCount : n < 20) :
    n * 21 < 420 := by omega

theorem receiptPrecedesArrival (issued arrival : Nat)
    (cutoff : (issued + 1) * 1000000000 ≤ arrival) :
    issued * 1000000000 < arrival := by omega

end Phase90
