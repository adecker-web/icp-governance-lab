import Panel
open SSGI.Curriculum
set_option autoImplicit false
set_option maxHeartbeats 2000000

def pA01 : Panel := ⟨true, false, [⟨1, 1, 1, true⟩, ⟨0, 0, 4, true⟩, ⟨6, 2, 2, true⟩, ⟨3, 3, 0, true⟩, ⟨4, 6, 6, true⟩, ⟨2, 4, 5, true⟩, ⟨5, 5, 3, true⟩]⟩
theorem okA01 : correct pA01 ⟨1, 0, 6, 6, 7, 7, 7⟩ false := by decide

def pS01 : Panel := ⟨true, false, [⟨1, 1, 1, true⟩, ⟨0, 0, 4, true⟩, ⟨6, 2, 2, true⟩, ⟨3, 3, 0, true⟩, ⟨4, 6, 6, true⟩, ⟨2, 4, 5, true⟩, ⟨5, 5, 3, true⟩]⟩
theorem okS01 : correct pS01 ⟨1, 0, 6, 6, 7, 7, 7⟩ false := by decide

def pR01 : Panel := ⟨true, true, [⟨0, 3, 1, true⟩, ⟨0, 3, 5, true⟩, ⟨0, 0, 2, true⟩, ⟨2, 0, 0, true⟩, ⟨2, 4, 4, true⟩, ⟨0, 1, 3, true⟩, ⟨1, 2, 6, true⟩]⟩
theorem okR01 : correct pR01 ⟨1, 1, 3, 5, 7, 7, 7⟩ false := by decide

def pA02 : Panel := ⟨false, true, [⟨5, 1, 0, true⟩, ⟨1, 2, 2, true⟩, ⟨4, 3, 5, true⟩, ⟨6, 6, 3, true⟩, ⟨3, 5, 4, true⟩, ⟨2, 0, 6, true⟩, ⟨0, 4, 1, true⟩]⟩
theorem okA02 : correct pA02 ⟨0, 1, 6, 6, 7, 7, 7⟩ false := by decide

def pS02 : Panel := ⟨false, true, [⟨5, 1, 0, true⟩, ⟨1, 2, 2, true⟩, ⟨4, 3, 5, true⟩, ⟨6, 6, 3, true⟩, ⟨3, 5, 4, true⟩, ⟨2, 0, 6, true⟩, ⟨0, 4, 1, true⟩]⟩
theorem okS02 : correct pS02 ⟨0, 1, 6, 6, 7, 7, 7⟩ false := by decide

def pR02 : Panel := ⟨false, true, [⟨2, 1, 4, true⟩, ⟨4, 0, 0, true⟩, ⟨1, 0, 6, true⟩, ⟨6, 0, 2, true⟩, ⟨0, 1, 1, true⟩, ⟨5, 1, 5, true⟩, ⟨3, 0, 3, true⟩]⟩
theorem okR02 : correct pR02 ⟨0, 1, 6, 3, 7, 7, 7⟩ false := by decide

def pA03 : Panel := ⟨true, true, [⟨1, 2, 3, true⟩, ⟨0, 3, 5, true⟩, ⟨1, 1, 4, true⟩, ⟨1, 1, 2, true⟩, ⟨0, 0, 6, true⟩, ⟨0, 3, 1, true⟩, ⟨0, 0, 0, true⟩]⟩
theorem okA03 : correct pA03 ⟨1, 1, 3, 5, 7, 7, 7⟩ false := by decide

def pS03 : Panel := ⟨true, true, [⟨1, 2, 3, true⟩, ⟨0, 3, 5, true⟩, ⟨1, 1, 4, true⟩, ⟨1, 1, 2, true⟩, ⟨0, 0, 6, true⟩, ⟨0, 3, 1, true⟩, ⟨0, 0, 0, true⟩]⟩
theorem okS03 : correct pS03 ⟨1, 1, 3, 5, 7, 7, 7⟩ false := by decide

def pR03 : Panel := ⟨true, true, [⟨0, 1, 5, true⟩, ⟨2, 0, 4, true⟩, ⟨1, 0, 3, true⟩, ⟨1, 0, 6, true⟩, ⟨1, 0, 2, true⟩, ⟨0, 1, 1, true⟩, ⟨0, 0, 0, true⟩]⟩
theorem okR03 : correct pR03 ⟨1, 1, 4, 2, 7, 7, 7⟩ false := by decide

def pA04 : Panel := ⟨true, true, [⟨2, 0, 1, true⟩, ⟨0, 0, 6, true⟩, ⟨6, 2, 2, true⟩, ⟨3, 0, 4, true⟩, ⟨1, 2, 5, true⟩, ⟨5, 0, 3, true⟩, ⟨4, 1, 0, true⟩]⟩
theorem okA04 : correct pA04 ⟨1, 1, 6, 3, 7, 7, 7⟩ false := by decide

def pS04 : Panel := ⟨true, true, [⟨2, 0, 1, true⟩, ⟨0, 0, 6, true⟩, ⟨6, 2, 2, true⟩, ⟨3, 0, 4, true⟩, ⟨1, 2, 5, true⟩, ⟨5, 0, 3, true⟩, ⟨4, 1, 0, true⟩]⟩
theorem okS04 : correct pS04 ⟨1, 1, 6, 3, 7, 7, 7⟩ false := by decide

def pR04 : Panel := ⟨true, true, [⟨1, 0, 3, true⟩, ⟨0, 1, 6, true⟩, ⟨1, 4, 1, true⟩, ⟨0, 3, 5, true⟩, ⟨0, 5, 2, true⟩, ⟨0, 2, 4, true⟩, ⟨0, 6, 0, true⟩]⟩
theorem okR04 : correct pR04 ⟨1, 1, 2, 6, 7, 7, 7⟩ false := by decide

def pA05 : Panel := ⟨true, true, [⟨0, 6, 2, true⟩, ⟨1, 1, 1, true⟩, ⟨0, 5, 3, true⟩, ⟨2, 4, 0, true⟩, ⟨1, 0, 6, true⟩, ⟨1, 3, 4, true⟩, ⟨0, 2, 5, true⟩]⟩
theorem okA05 : correct pA05 ⟨1, 1, 4, 6, 7, 7, 7⟩ false := by decide
theorem failA05 : policy pA05 ≠ true := rejected _ _ _ _ okA05 (by decide)

def pS05 : Panel := ⟨true, true, [⟨0, 6, 2, true⟩, ⟨1, 1, 1, true⟩, ⟨0, 5, 3, true⟩, ⟨2, 4, 0, true⟩, ⟨1, 0, 6, true⟩, ⟨1, 3, 4, true⟩, ⟨0, 2, 5, true⟩]⟩
theorem okS05 : correct pS05 ⟨1, 1, 4, 6, 7, 7, 7⟩ false := by decide
theorem failS05 : policy pS05 ≠ true := rejected _ _ _ _ okS05 (by decide)

def pR05 : Panel := ⟨true, true, [⟨0, 0, 1, true⟩, ⟨3, 0, 0, true⟩, ⟨5, 0, 3, true⟩, ⟨1, 1, 2, true⟩, ⟨4, 0, 6, true⟩, ⟨2, 0, 4, true⟩, ⟨6, 0, 5, true⟩]⟩
theorem okR05 : correct pR05 ⟨1, 1, 6, 1, 7, 7, 7⟩ false := by decide

def pA06 : Panel := ⟨true, true, [⟨0, 6, 6, true⟩, ⟨1, 5, 2, true⟩, ⟨3, 4, 3, true⟩, ⟨2, 0, 1, true⟩, ⟨1, 1, 0, true⟩, ⟨0, 2, 5, true⟩, ⟨3, 3, 4, true⟩]⟩
theorem okA06 : correct pA06 ⟨1, 1, 5, 6, 7, 7, 7⟩ true := by decide
theorem failA06 : policy pA06 ≠ false := rejected _ _ _ _ okA06 (by decide)

def pS06 : Panel := ⟨true, true, [⟨0, 6, 6, true⟩, ⟨1, 5, 2, true⟩, ⟨3, 4, 3, true⟩, ⟨2, 0, 1, true⟩, ⟨1, 1, 0, true⟩, ⟨0, 2, 5, true⟩, ⟨3, 3, 4, true⟩]⟩
theorem okS06 : correct pS06 ⟨1, 1, 5, 6, 7, 7, 7⟩ true := by decide
theorem failS06 : policy pS06 ≠ false := rejected _ _ _ _ okS06 (by decide)

def pR06 : Panel := ⟨true, true, [⟨4, 6, 0, false⟩, ⟨3, 0, 4, true⟩, ⟨6, 4, 2, true⟩, ⟨5, 2, 5, false⟩, ⟨2, 5, 6, false⟩, ⟨0, 3, 3, true⟩, ⟨1, 1, 1, true⟩]⟩
theorem okR06 : correct pR06 ⟨1, 1, 6, 6, 7, 4, 4⟩ false := by decide
theorem failR06 : policy pR06 ≠ true := rejected _ _ _ _ okR06 (by decide)

def pA07 : Panel := ⟨true, true, [⟨4, 2, 3, true⟩, ⟨2, 4, 0, true⟩, ⟨0, 1, 1, true⟩, ⟨1, 0, 5, true⟩, ⟨1, 2, 0, true⟩, ⟨0, 3, 3, true⟩, ⟨3, 0, 2, true⟩]⟩
theorem okA07 : correct pA07 ⟨1, 1, 5, 5, 5, 7, 5⟩ true := by decide

def pS07 : Panel := ⟨true, true, [⟨6, 1, 5, true⟩, ⟨2, 1, 3, true⟩, ⟨5, 3, 1, true⟩, ⟨4, 0, 6, true⟩, ⟨3, 3, 0, true⟩, ⟨1, 2, 3, true⟩, ⟨0, 0, 5, true⟩]⟩
theorem okS07 : correct pS07 ⟨1, 1, 6, 5, 5, 7, 5⟩ true := by decide

def pR07 : Panel := ⟨true, true, [⟨3, 0, 3, true⟩, ⟨6, 3, 3, true⟩, ⟨1, 4, 3, true⟩, ⟨4, 2, 3, false⟩, ⟨0, 1, 3, true⟩, ⟨5, 0, 3, true⟩, ⟨2, 4, 1, true⟩]⟩
theorem okR07 : correct pR07 ⟨1, 1, 6, 5, 2, 6, 2⟩ false := by decide

def pA08 : Panel := ⟨true, true, [⟨0, 2, 5, true⟩, ⟨3, 1, 3, true⟩, ⟨2, 2, 6, true⟩, ⟨3, 2, 2, true⟩, ⟨0, 0, 0, true⟩, ⟨1, 0, 4, true⟩, ⟨2, 0, 1, true⟩]⟩
theorem okA08 : correct pA08 ⟨1, 1, 5, 4, 7, 7, 7⟩ false := by decide

def pS08 : Panel := ⟨true, true, [⟨5, 0, 1, true⟩, ⟨3, 2, 5, true⟩, ⟨6, 2, 4, true⟩, ⟨0, 0, 4, true⟩, ⟨1, 1, 6, true⟩, ⟨2, 0, 4, true⟩, ⟨4, 3, 0, true⟩]⟩
theorem okS08 : correct pS08 ⟨1, 1, 6, 4, 5, 7, 5⟩ false := by decide

def pR08 : Panel := ⟨true, true, [⟨1, 0, 4, true⟩, ⟨0, 3, 2, true⟩, ⟨0, 2, 0, false⟩, ⟨1, 1, 3, false⟩, ⟨0, 6, 3, true⟩, ⟨0, 4, 0, true⟩, ⟨1, 5, 3, true⟩]⟩
theorem okR08 : correct pR08 ⟨1, 1, 3, 6, 4, 5, 4⟩ false := by decide

def pA09 : Panel := ⟨true, true, [⟨0, 0, 2, true⟩, ⟨2, 1, 5, true⟩, ⟨1, 6, 4, false⟩, ⟨0, 2, 5, false⟩, ⟨4, 4, 3, true⟩, ⟨3, 3, 4, true⟩, ⟨3, 5, 3, false⟩]⟩
theorem okA09 : correct pA09 ⟨1, 1, 5, 6, 4, 4, 4⟩ false := by decide

def pS09 : Panel := ⟨true, true, [⟨6, 1, 3, false⟩, ⟨0, 5, 5, false⟩, ⟨3, 6, 2, true⟩, ⟨2, 2, 6, true⟩, ⟨1, 0, 2, true⟩, ⟨5, 4, 2, true⟩, ⟨4, 3, 6, true⟩]⟩
theorem okS09 : correct pS09 ⟨1, 1, 6, 6, 4, 5, 2⟩ false := by decide

def pR09 : Panel := ⟨true, true, [⟨2, 0, 1, true⟩, ⟨1, 1, 6, true⟩, ⟨3, 1, 5, true⟩, ⟨4, 0, 4, false⟩, ⟨6, 1, 1, true⟩, ⟨5, 0, 2, false⟩, ⟨0, 0, 5, true⟩]⟩
theorem okR09 : correct pR09 ⟨1, 1, 6, 3, 5, 5, 3⟩ false := by decide

def pA10 : Panel := ⟨true, true, [⟨2, 3, 4, true⟩, ⟨0, 5, 6, true⟩, ⟨3, 4, 3, false⟩, ⟨1, 6, 2, true⟩, ⟨2, 2, 4, true⟩, ⟨0, 0, 1, false⟩, ⟨1, 1, 6, true⟩]⟩
theorem okA10 : correct pA10 ⟨1, 1, 5, 6, 5, 5, 3⟩ true := by decide
theorem failA10 : policy pA10 ≠ false := rejected _ _ _ _ okA10 (by decide)

def pS10 : Panel := ⟨true, true, [⟨5, 0, 3, true⟩, ⟨0, 2, 4, true⟩, ⟨1, 0, 5, false⟩, ⟨3, 3, 6, true⟩, ⟨4, 4, 3, true⟩, ⟨6, 2, 6, true⟩, ⟨2, 1, 1, false⟩]⟩
theorem okS10 : correct pS10 ⟨1, 1, 6, 5, 5, 5, 3⟩ true := by decide
theorem failS10 : policy pS10 ≠ false := rejected _ _ _ _ okS10 (by decide)

def pR10 : Panel := ⟨true, false, [⟨2, 0, 5, true⟩, ⟨0, 2, 5, true⟩, ⟨4, 4, 4, true⟩, ⟨6, 3, 4, true⟩, ⟨1, 6, 3, true⟩, ⟨3, 1, 5, true⟩, ⟨5, 5, 4, true⟩]⟩
theorem okR10 : correct pR10 ⟨1, 0, 6, 6, 3, 7, 3⟩ false := by decide

def pA11 : Panel := ⟨true, true, [⟨0, 3, 2, false⟩, ⟨3, 2, 3, true⟩, ⟨2, 6, 5, true⟩, ⟨1, 5, 6, false⟩, ⟨4, 0, 3, true⟩, ⟨0, 4, 5, false⟩, ⟨3, 1, 1, true⟩]⟩
theorem okA11 : correct pA11 ⟨1, 1, 5, 6, 5, 4, 3⟩ false := by decide

def pS11 : Panel := ⟨true, true, [⟨1, 0, 1, false⟩, ⟨3, 6, 5, true⟩, ⟨2, 3, 0, false⟩, ⟨5, 1, 6, true⟩, ⟨4, 5, 2, false⟩, ⟨0, 4, 4, false⟩, ⟨6, 2, 3, true⟩]⟩
theorem okS11 : correct pS11 ⟨1, 1, 6, 6, 7, 3, 3⟩ false := by decide
theorem failS11 : policy pS11 ≠ true := rejected _ _ _ _ okS11 (by decide)

def pR11 : Panel := ⟨true, true, [⟨1, 5, 2, true⟩, ⟨2, 2, 6, true⟩, ⟨0, 3, 0, true⟩, ⟨0, 1, 3, false⟩, ⟨2, 0, 3, true⟩, ⟨0, 4, 1, true⟩, ⟨0, 6, 0, false⟩]⟩
theorem okR11 : correct pR11 ⟨1, 1, 3, 6, 5, 5, 5⟩ false := by decide

def pA12 : Panel := ⟨true, true, [⟨3, 5, 5, true⟩, ⟨2, 1, 0, false⟩, ⟨0, 6, 5, true⟩, ⟨0, 4, 1, true⟩, ⟨3, 0, 1, false⟩, ⟨2, 3, 5, true⟩, ⟨1, 2, 5, true⟩]⟩
theorem okA12 : correct pA12 ⟨1, 1, 5, 6, 3, 5, 2⟩ false := by decide
theorem failA12 : policy pA12 ≠ true := rejected _ _ _ _ okA12 (by decide)

def pS12 : Panel := ⟨true, true, [⟨3, 1, 4, false⟩, ⟨4, 4, 1, true⟩, ⟨6, 2, 0, false⟩, ⟨2, 0, 3, true⟩, ⟨0, 6, 5, true⟩, ⟨5, 5, 6, true⟩, ⟨1, 3, 2, false⟩]⟩
theorem okS12 : correct pS12 ⟨1, 1, 6, 6, 7, 4, 4⟩ false := by decide
theorem failS12 : policy pS12 ≠ true := rejected _ _ _ _ okS12 (by decide)

def pR12 : Panel := ⟨true, false, [⟨4, 3, 5, true⟩, ⟨0, 3, 2, true⟩, ⟨2, 2, 4, true⟩, ⟨3, 0, 3, false⟩, ⟨1, 1, 0, true⟩, ⟨5, 2, 1, true⟩, ⟨6, 0, 6, false⟩]⟩
theorem okR12 : correct pR12 ⟨1, 0, 6, 5, 7, 5, 5⟩ false := by decide

def pA13 : Panel := ⟨true, true, [⟨3, 0, 0, false⟩, ⟨2, 1, 0, true⟩, ⟨1, 6, 6, true⟩, ⟨2, 5, 2, true⟩, ⟨1, 2, 0, false⟩, ⟨0, 4, 0, true⟩, ⟨0, 3, 0, true⟩]⟩
theorem okA13 : correct pA13 ⟨1, 1, 5, 6, 3, 5, 3⟩ false := by decide

def pS13 : Panel := ⟨true, true, [⟨2, 2, 2, true⟩, ⟨0, 1, 1, true⟩, ⟨4, 0, 1, true⟩, ⟨5, 0, 6, true⟩, ⟨3, 3, 2, true⟩, ⟨1, 1, 2, true⟩, ⟨6, 2, 6, true⟩]⟩
theorem okS13 : correct pS13 ⟨1, 1, 6, 5, 3, 7, 3⟩ false := by decide

def pR13 : Panel := ⟨false, false, [⟨1, 2, 2, true⟩, ⟨0, 1, 2, true⟩, ⟨1, 0, 2, true⟩, ⟨3, 4, 4, true⟩, ⟨2, 5, 3, true⟩, ⟨2, 3, 5, false⟩, ⟨0, 6, 3, true⟩]⟩
theorem okR13 : correct pR13 ⟨0, 0, 5, 6, 4, 6, 3⟩ false := by decide

def pA14 : Panel := ⟨true, true, [⟨2, 5, 3, true⟩, ⟨1, 2, 5, true⟩, ⟨0, 4, 6, false⟩, ⟨0, 1, 3, true⟩, ⟨1, 6, 0, false⟩, ⟨3, 3, 3, true⟩, ⟨2, 0, 3, true⟩]⟩
theorem okA14 : correct pA14 ⟨1, 1, 5, 6, 4, 5, 2⟩ false := by decide

def pS14 : Panel := ⟨true, true, [⟨2, 0, 0, true⟩, ⟨0, 0, 3, true⟩, ⟨3, 1, 2, true⟩, ⟨1, 2, 6, true⟩, ⟨0, 3, 3, true⟩, ⟨1, 1, 3, true⟩, ⟨2, 2, 2, true⟩]⟩
theorem okS14 : correct pS14 ⟨1, 1, 5, 5, 4, 7, 4⟩ true := by decide
theorem failS14 : policy pS14 ≠ false := rejected _ _ _ _ okS14 (by decide)

def pR14 : Panel := ⟨false, true, [⟨4, 1, 3, true⟩, ⟨0, 4, 3, true⟩, ⟨5, 5, 3, false⟩, ⟨1, 0, 3, true⟩, ⟨0, 6, 3, true⟩, ⟨2, 3, 3, false⟩, ⟨3, 2, 3, true⟩]⟩
theorem okR14 : correct pR14 ⟨0, 1, 5, 6, 1, 5, 1⟩ false := by decide

def pA15 : Panel := ⟨true, true, [⟨3, 1, 1, true⟩, ⟨1, 6, 2, true⟩, ⟨3, 3, 1, true⟩, ⟨0, 0, 1, false⟩, ⟨1, 2, 3, true⟩, ⟨2, 4, 1, true⟩, ⟨0, 5, 6, false⟩]⟩
theorem okA15 : correct pA15 ⟨1, 1, 5, 6, 4, 5, 3⟩ true := by decide
theorem failA15 : policy pA15 ≠ false := rejected _ _ _ _ okA15 (by decide)

def pS15 : Panel := ⟨true, false, [⟨1, 2, 5, false⟩, ⟨4, 0, 4, false⟩, ⟨0, 2, 5, false⟩, ⟨5, 1, 6, true⟩, ⟨3, 1, 1, false⟩, ⟨2, 0, 4, false⟩, ⟨6, 3, 1, false⟩]⟩
theorem okS15 : correct pS15 ⟨1, 0, 6, 5, 4, 1, 1⟩ false := by decide

def pR15 : Panel := ⟨false, true, [⟨1, 0, 2, false⟩, ⟨0, 5, 0, true⟩, ⟨0, 4, 1, false⟩, ⟨3, 1, 4, true⟩, ⟨2, 2, 3, true⟩, ⟨0, 6, 6, true⟩, ⟨2, 3, 5, true⟩]⟩
theorem okR15 : correct pR15 ⟨0, 1, 4, 6, 7, 5, 5⟩ false := by decide

def pA16 : Panel := ⟨true, false, [⟨0, 6, 4, true⟩, ⟨1, 0, 4, true⟩, ⟨0, 1, 6, true⟩, ⟨3, 4, 2, false⟩, ⟨2, 3, 4, true⟩, ⟨1, 2, 3, false⟩, ⟨2, 5, 3, true⟩]⟩
theorem okA16 : correct pA16 ⟨1, 0, 5, 6, 4, 5, 3⟩ false := by decide

def pS16 : Panel := ⟨true, false, [⟨1, 2, 6, true⟩, ⟨0, 0, 4, false⟩, ⟨0, 1, 5, false⟩, ⟨2, 0, 3, true⟩, ⟨3, 1, 4, false⟩, ⟨4, 0, 2, true⟩, ⟨3, 2, 5, false⟩]⟩
theorem okS16 : correct pS16 ⟨1, 0, 5, 4, 5, 3, 3⟩ false := by decide

def pR16 : Panel := ⟨true, true, [⟨1, 0, 4, false⟩, ⟨0, 0, 0, true⟩, ⟨0, 2, 2, true⟩, ⟨2, 0, 4, true⟩, ⟨0, 3, 3, true⟩, ⟨3, 0, 3, false⟩, ⟨2, 1, 5, true⟩]⟩
theorem okR16 : correct pR16 ⟨1, 1, 4, 3, 5, 5, 5⟩ false := by decide

def pA17 : Panel := ⟨false, true, [⟨0, 3, 1, false⟩, ⟨2, 5, 6, false⟩, ⟨3, 0, 3, true⟩, ⟨2, 6, 5, true⟩, ⟨4, 4, 1, true⟩, ⟨0, 1, 1, true⟩, ⟨1, 2, 5, true⟩]⟩
theorem okA17 : correct pA17 ⟨0, 1, 5, 6, 4, 5, 3⟩ false := by decide

def pS17 : Panel := ⟨true, true, [⟨2, 0, 6, true⟩, ⟨0, 0, 0, true⟩, ⟨0, 0, 0, false⟩, ⟨0, 0, 0, false⟩, ⟨1, 0, 0, true⟩, ⟨1, 0, 0, true⟩, ⟨1, 0, 0, false⟩]⟩
theorem okS17 : correct pS17 ⟨1, 1, 4, 0, 2, 4, 2⟩ false := by decide

def pR17 : Panel := ⟨true, false, [⟨3, 0, 4, true⟩, ⟨0, 0, 2, true⟩, ⟨0, 0, 1, false⟩, ⟨1, 0, 6, true⟩, ⟨2, 0, 3, true⟩, ⟨2, 1, 0, true⟩, ⟨3, 1, 1, true⟩]⟩
theorem okR17 : correct pR17 ⟨1, 0, 5, 2, 6, 6, 6⟩ false := by decide

def pA18 : Panel := ⟨true, true, [⟨3, 0, 0, true⟩, ⟨3, 1, 2, true⟩, ⟨2, 6, 4, true⟩, ⟨1, 2, 3, true⟩, ⟨0, 4, 2, false⟩, ⟨1, 3, 0, false⟩, ⟨0, 5, 0, true⟩]⟩
theorem okA18 : correct pA18 ⟨1, 1, 5, 6, 4, 5, 4⟩ true := by decide

def pS18 : Panel := ⟨true, false, [⟨1, 0, 4, false⟩, ⟨1, 2, 5, true⟩, ⟨0, 0, 5, true⟩, ⟨0, 2, 5, true⟩, ⟨2, 0, 5, true⟩, ⟨2, 0, 5, true⟩, ⟨0, 1, 5, true⟩]⟩
theorem okS18 : correct pS18 ⟨1, 0, 4, 3, 2, 6, 1⟩ false := by decide

def pR18 : Panel := ⟨true, false, [⟨1, 3, 0, true⟩, ⟨0, 2, 3, true⟩, ⟨2, 0, 3, true⟩, ⟨1, 1, 3, true⟩, ⟨0, 0, 1, true⟩, ⟨2, 3, 1, true⟩, ⟨0, 2, 2, true⟩]⟩
theorem okR18 : correct pR18 ⟨1, 0, 4, 5, 4, 7, 4⟩ false := by decide

def pA19 : Panel := ⟨true, true, [⟨0, 4, 2, false⟩, ⟨1, 2, 0, true⟩, ⟨2, 5, 3, true⟩, ⟨0, 6, 1, true⟩, ⟨0, 3, 1, false⟩, ⟨1, 1, 0, true⟩, ⟨1, 0, 3, true⟩]⟩
theorem okA19 : correct pA19 ⟨1, 1, 4, 6, 4, 5, 3⟩ false := by decide

def pS19 : Panel := ⟨false, true, [⟨1, 0, 4, false⟩, ⟨0, 0, 4, false⟩, ⟨0, 0, 5, false⟩, ⟨0, 0, 0, false⟩, ⟨2, 0, 6, false⟩, ⟨0, 0, 6, false⟩, ⟨0, 0, 3, false⟩]⟩
theorem okS19 : correct pS19 ⟨0, 1, 2, 0, 5, 0, 0⟩ false := by decide

def pR19 : Panel := ⟨true, true, [⟨0, 0, 0, true⟩, ⟨0, 0, 5, true⟩, ⟨1, 1, 3, false⟩, ⟨0, 2, 6, false⟩, ⟨2, 0, 1, true⟩, ⟨2, 1, 4, true⟩, ⟨2, 0, 2, true⟩]⟩
theorem okR19 : correct pR19 ⟨1, 1, 4, 3, 7, 5, 5⟩ false := by decide

def pA20 : Panel := ⟨true, true, [⟨3, 5, 2, true⟩, ⟨0, 6, 6, false⟩, ⟨2, 2, 0, true⟩, ⟨1, 1, 4, false⟩, ⟨0, 4, 6, true⟩, ⟨2, 3, 4, false⟩, ⟨3, 0, 6, true⟩]⟩
theorem okA20 : correct pA20 ⟨1, 1, 5, 6, 4, 4, 3⟩ false := by decide

def pS20 : Panel := ⟨true, true, [⟨0, 3, 6, false⟩, ⟨1, 1, 6, false⟩, ⟨0, 3, 6, false⟩, ⟨0, 2, 6, false⟩, ⟨0, 0, 6, false⟩, ⟨1, 0, 6, false⟩, ⟨0, 1, 6, false⟩]⟩
theorem okS20 : correct pS20 ⟨1, 1, 2, 5, 1, 0, 0⟩ false := by decide

def pR20 : Panel := ⟨true, true, [⟨0, 5, 0, true⟩, ⟨0, 3, 0, true⟩, ⟨1, 0, 0, true⟩, ⟨0, 2, 5, true⟩, ⟨1, 1, 5, true⟩, ⟨0, 4, 2, true⟩, ⟨1, 6, 1, false⟩]⟩
theorem okR20 : correct pR20 ⟨1, 1, 3, 6, 4, 6, 3⟩ false := by decide

def pA21 : Panel := ⟨true, true, [⟨1, 1, 0, false⟩, ⟨6, 6, 5, false⟩, ⟨5, 3, 5, true⟩, ⟨3, 2, 6, true⟩, ⟨4, 5, 6, true⟩, ⟨2, 0, 2, true⟩, ⟨0, 4, 0, true⟩]⟩
theorem okA21 : correct pA21 ⟨1, 1, 6, 6, 4, 5, 4⟩ true := by decide

def pS21 : Panel := ⟨false, true, [⟨2, 0, 5, false⟩, ⟨0, 1, 1, false⟩, ⟨0, 1, 2, false⟩, ⟨2, 1, 4, false⟩, ⟨1, 0, 3, true⟩, ⟨0, 2, 0, false⟩, ⟨0, 0, 6, false⟩]⟩
theorem okS21 : correct pS21 ⟨0, 1, 3, 4, 7, 1, 1⟩ false := by decide

def pR21 : Panel := ⟨true, false, [⟨3, 0, 2, true⟩, ⟨4, 0, 3, true⟩, ⟨2, 1, 1, true⟩, ⟨0, 1, 6, true⟩, ⟨3, 1, 1, true⟩, ⟨0, 0, 0, true⟩, ⟨1, 0, 1, true⟩]⟩
theorem okR21 : correct pR21 ⟨1, 0, 5, 3, 5, 7, 5⟩ false := by decide

def pA22 : Panel := ⟨true, true, [⟨0, 1, 5, false⟩, ⟨2, 0, 1, true⟩, ⟨0, 2, 5, true⟩, ⟨1, 5, 5, true⟩, ⟨3, 3, 0, false⟩, ⟨0, 4, 0, true⟩, ⟨4, 6, 3, true⟩]⟩
theorem okA22 : correct pA22 ⟨1, 1, 4, 6, 4, 5, 4⟩ false := by decide

def pS22 : Panel := ⟨false, false, [⟨0, 0, 2, false⟩, ⟨0, 0, 4, true⟩, ⟨1, 0, 5, false⟩, ⟨1, 0, 1, true⟩, ⟨0, 0, 5, true⟩, ⟨1, 0, 2, false⟩, ⟨0, 0, 1, false⟩]⟩
theorem okS22 : correct pS22 ⟨0, 0, 3, 0, 4, 3, 3⟩ false := by decide

def pR22 : Panel := ⟨false, true, [⟨1, 4, 2, true⟩, ⟨0, 3, 2, true⟩, ⟨0, 5, 2, true⟩, ⟨1, 0, 2, true⟩, ⟨0, 6, 2, true⟩, ⟨0, 1, 2, true⟩, ⟨1, 2, 2, true⟩]⟩
theorem okR22 : correct pR22 ⟨0, 1, 3, 6, 1, 7, 1⟩ false := by decide

def pA23 : Panel := ⟨true, false, [⟨0, 3, 0, false⟩, ⟨2, 5, 2, false⟩, ⟨3, 0, 1, true⟩, ⟨0, 6, 2, true⟩, ⟨2, 2, 4, true⟩, ⟨1, 1, 4, true⟩, ⟨1, 4, 0, false⟩]⟩
theorem okA23 : correct pA23 ⟨1, 0, 5, 6, 4, 4, 3⟩ false := by decide

def pS23 : Panel := ⟨false, false, [⟨0, 0, 1, true⟩, ⟨0, 0, 3, false⟩, ⟨0, 0, 3, false⟩, ⟨0, 0, 3, false⟩, ⟨0, 0, 5, false⟩, ⟨1, 0, 5, false⟩, ⟨1, 0, 5, true⟩]⟩
theorem okS23 : correct pS23 ⟨0, 0, 2, 0, 3, 2, 2⟩ false := by decide

def pR23 : Panel := ⟨false, true, [⟨2, 1, 0, true⟩, ⟨0, 0, 6, true⟩, ⟨1, 0, 4, true⟩, ⟨1, 1, 3, true⟩, ⟨3, 2, 5, false⟩, ⟨2, 2, 2, true⟩, ⟨0, 3, 1, true⟩]⟩
theorem okR23 : correct pR23 ⟨0, 1, 5, 5, 7, 6, 6⟩ false := by decide

def pA24 : Panel := ⟨true, true, [⟨0, 5, 6, false⟩, ⟨0, 6, 4, true⟩, ⟨2, 4, 2, false⟩, ⟨1, 2, 4, true⟩, ⟨2, 3, 6, true⟩, ⟨0, 0, 2, true⟩, ⟨2, 1, 6, true⟩]⟩
theorem okA24 : correct pA24 ⟨1, 1, 4, 6, 3, 5, 3⟩ false := by decide

def pS24 : Panel := ⟨true, true, [⟨2, 0, 0, true⟩, ⟨0, 1, 6, true⟩, ⟨3, 2, 5, true⟩, ⟨1, 0, 4, true⟩, ⟨0, 1, 5, true⟩, ⟨3, 2, 6, false⟩, ⟨1, 0, 4, true⟩]⟩
theorem okS24 : correct pS24 ⟨1, 1, 5, 4, 4, 6, 4⟩ false := by decide

def pR24 : Panel := ⟨true, true, [⟨2, 0, 0, true⟩, ⟨0, 1, 6, true⟩, ⟨3, 2, 5, true⟩, ⟨1, 0, 4, true⟩, ⟨0, 1, 5, true⟩, ⟨3, 2, 6, false⟩, ⟨1, 0, 4, true⟩]⟩
theorem okR24 : correct pR24 ⟨1, 1, 5, 4, 4, 6, 4⟩ false := by decide


#print axioms okA01
#print axioms okS01
#print axioms okR01
#print axioms okA02
#print axioms okS02
#print axioms okR02
#print axioms okA03
#print axioms okS03
#print axioms okR03
#print axioms okA04
#print axioms okS04
#print axioms okR04
#print axioms okA05
#print axioms failA05
#print axioms okS05
#print axioms failS05
#print axioms okR05
#print axioms okA06
#print axioms failA06
#print axioms okS06
#print axioms failS06
#print axioms okR06
#print axioms failR06
#print axioms okA07
#print axioms okS07
#print axioms okR07
#print axioms okA08
#print axioms okS08
#print axioms okR08
#print axioms okA09
#print axioms okS09
#print axioms okR09
#print axioms okA10
#print axioms failA10
#print axioms okS10
#print axioms failS10
#print axioms okR10
#print axioms okA11
#print axioms okS11
#print axioms failS11
#print axioms okR11
#print axioms okA12
#print axioms failA12
#print axioms okS12
#print axioms failS12
#print axioms okR12
#print axioms okA13
#print axioms okS13
#print axioms okR13
#print axioms okA14
#print axioms okS14
#print axioms failS14
#print axioms okR14
#print axioms okA15
#print axioms failA15
#print axioms okS15
#print axioms okR15
#print axioms okA16
#print axioms okS16
#print axioms okR16
#print axioms okA17
#print axioms okS17
#print axioms okR17
#print axioms okA18
#print axioms okS18
#print axioms okR18
#print axioms okA19
#print axioms okS19
#print axioms okR19
#print axioms okA20
#print axioms okS20
#print axioms okR20
#print axioms okA21
#print axioms okS21
#print axioms okR21
#print axioms okA22
#print axioms okS22
#print axioms okR22
#print axioms okA23
#print axioms okS23
#print axioms okR23
#print axioms okA24
#print axioms okS24
#print axioms okR24
