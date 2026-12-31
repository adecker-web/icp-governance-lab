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
theorem round1_row6 : firstDiff 5 4 4 := by decide
#print axioms round1_row6
theorem round1_row7 : firstDiff 11 15 2 := by decide
#print axioms round1_row7
theorem round1_row10 : firstDiff 8 9 0 := by decide
#print axioms round1_row10
theorem round1_row11 : firstDiff 8 9 0 := by decide
#print axioms round1_row11
theorem round1_row12 : firstDiff 9 8 0 := by decide
#print axioms round1_row12
theorem round1_row13 : firstDiff 9 8 0 := by decide
#print axioms round1_row13
theorem round1_row14 : firstDiff 14 15 0 := by decide
#print axioms round1_row14
theorem round1_row15 : firstDiff 11 13 1 := by decide
#print axioms round1_row15
theorem round1_row20 : firstDiff 14 11 0 := by decide
#print axioms round1_row20
theorem round1_row24 : firstDiff 13 12 0 := by decide
#print axioms round1_row24
theorem round1_row25 : firstDiff 11 10 0 := by decide
#print axioms round1_row25
theorem round1_row26 : firstDiff 11 14 0 := by decide
#print axioms round1_row26
theorem round1_row27 : firstDiff 11 10 0 := by decide
#print axioms round1_row27
theorem round1_row29 : firstDiff 14 11 0 := by decide
#print axioms round1_row29
theorem round1_row30 : firstDiff 10 14 2 := by decide
#print axioms round1_row30
theorem round1_row32 : firstDiff 14 12 1 := by decide
#print axioms round1_row32
theorem round1_row33 : firstDiff 10 15 0 := by decide
#print axioms round1_row33
theorem round1_row34 : firstDiff 14 12 1 := by decide
#print axioms round1_row34
theorem round1_row36 : firstDiff 11 13 1 := by decide
#print axioms round1_row36
theorem round1_row37 : firstDiff 11 10 0 := by decide
#print axioms round1_row37
theorem round1_row39 : firstDiff 15 13 1 := by decide
#print axioms round1_row39
theorem round1_row41 : firstDiff 11 12 0 := by decide
#print axioms round1_row41
theorem round1_row48 : firstDiff 14 11 0 := by decide
#print axioms round1_row48
