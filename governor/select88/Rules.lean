namespace Phase88

def stage (seen recent : Bool) : Nat :=
 if seen then (if recent then 1 else 2) else 0

theorem untouched (recent : Bool) : stage false recent = 0 := by rfl
theorem routing (seen recent : Bool) : stage seen recent = 0 ↔ seen = false := by
 cases seen <;> cases recent <;> simp [stage]

theorem completeWindow (t j : Nat) (index : j < 21) :
 t + j*86400 + 25200 + 86400 ≤ t + 21*86400 + 25200 := by omega

def constrained (change : Int) := max (-128) (min 128 (Int.tdiv change 8))

theorem stepBound (change : Int) : -128 ≤ constrained change ∧ constrained change ≤ 128 := by
 unfold constrained
 omega

theorem conditionalCeiling (p timing : Nat) (unit : p ≤ 10000) :
 p * timing / 10000 ≤ timing := by
 have h := Nat.mul_le_mul_right timing unit
 rw [Nat.mul_comm 10000 timing] at h
 omega

def eligible (retained covered strictWin : Bool) : Bool :=
 retained && covered && strictWin

theorem rejectRegression (covered strictWin : Bool) :
 eligible false covered strictWin = false := by rfl

theorem requireEvidence (retained strictWin : Bool) :
 eligible retained false strictWin = false := by
 cases retained <;> rfl
end Phase88
