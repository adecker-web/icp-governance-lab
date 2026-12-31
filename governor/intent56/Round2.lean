import Std
set_option autoImplicit false
def applies (k j : Nat) : Bool :=
  if k < 8 then decide (k = j)
  else if k < 10 then decide (k = 8 ∧ j = 0)
  else (k - 9).testBit j
def kind (k : Nat) := if k < 8 then 0 else if k < 10 then 1 else 2
abbrev firstDiff (a b j : Nat) : Prop :=
  a < 16 ∧ b < 16 ∧ kind a = kind b ∧ j < [8,1,3][kind a]! ∧
  applies a j ≠ applies b j ∧ ((List.range j).all fun i => applies a i == applies b i) = true
theorem round2_row12 : firstDiff 9 8 0 := by decide
#print axioms round2_row12
theorem round2_row13 : firstDiff 9 8 0 := by decide
#print axioms round2_row13
theorem round2_row18 : firstDiff 9 8 0 := by decide
#print axioms round2_row18
theorem round2_row30 : firstDiff 13 14 0 := by decide
#print axioms round2_row30
theorem round2_row33 : firstDiff 12 15 0 := by decide
#print axioms round2_row33
theorem round2_row35 : firstDiff 12 15 0 := by decide
#print axioms round2_row35
theorem round2_row40 : firstDiff 13 10 0 := by decide
#print axioms round2_row40
theorem round2_row47 : firstDiff 11 14 0 := by decide
#print axioms round2_row47
