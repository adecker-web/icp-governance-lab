-- A journal is a sequence of acknowledged application records.
-- No theorem assumes the emulator and a mainnet subnet behave identically.
namespace Rehearse67
variable {α : Type}

theorem acknowledged (saved tail : List α) :
    (saved ++ tail).length = saved.length + tail.length := by simp

theorem replayOrder (xs : List α) (cut : Nat) :
    xs.take cut ++ xs.drop cut = xs := by exact List.take_append_drop cut xs

theorem missingTail (saved : List α) (a : α) (tail : List α) :
    saved ≠ saved ++ (a :: tail) := by
  intro h
  have eq := congrArg List.length h
  simp at eq

theorem missingOne (saved tail : List α) (x : α) :
    saved ++ tail ≠ saved ++ (x :: tail) := by
  intro h
  have eq := congrArg List.length h
  simp at eq

theorem changedByte (saved tail : List α) (x y : α) (different : x ≠ y) :
    saved ++ (x :: tail) ≠ saved ++ (y :: tail) := by simp [different]

theorem sameSize (saved tail : List α) (x y : α) :
    (saved ++ (x :: tail)).length = (saved ++ (y :: tail)).length := by simp

theorem remainder (cut total redo : Nat) (valid : cut + redo ≤ total) :
    cut + redo + (total - (cut + redo)) = total := by omega

theorem replayNeeded (cut total redo : Nat) (valid : cut + redo ≤ total) :
    total - (cut + redo) = 0 ↔ redo = total - cut := by omega

theorem beforeFiling (source test filed : Nat) (bound : source ≤ test) (early : test < filed) :
    source < filed := by omega

theorem sourceAlone (source test filed : Nat) (early : source < filed) (late : filed ≤ test) :
    source < filed ∧ ¬test < filed := by omega

end Rehearse67
#print axioms Rehearse67.acknowledged
#print axioms Rehearse67.replayOrder
#print axioms Rehearse67.missingTail
#print axioms Rehearse67.missingOne
#print axioms Rehearse67.changedByte
#print axioms Rehearse67.sameSize
#print axioms Rehearse67.remainder
#print axioms Rehearse67.replayNeeded
#print axioms Rehearse67.beforeFiling
#print axioms Rehearse67.sourceAlone
