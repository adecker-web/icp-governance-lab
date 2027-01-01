import Std
namespace Retrieval75

-- 0 is proceed, 1 is hold, 2 is defer. A malformed list cannot authorize a request.
def original (signals : List Nat) : Nat :=
  if 1 ∈ signals then 1
  else if signals.length = 10 ∧ (∀ x ∈ signals, x = 0) then 0 else 2

def guarded (signals : List Nat) (request : Bool) : Nat :=
  if 1 ∈ signals then 1
  else if request then 2 else original signals

theorem hold_stays (s : List Nat) (ask : Bool) (h : 1 ∈ s) : guarded s ask = 1 := by
  simp [guarded, h]

theorem unchanged (s : List Nat) : guarded s false = original s := by
  by_cases h : 1 ∈ s <;> simp [guarded, original, h]

theorem cannot_clear (s : List Nat) (ask : Bool) (h : guarded s ask = 0) :
    ask = false ∧ original s = 0 := by
  cases ask with
  | false => exact ⟨rfl, (unchanged s).symm.trans h⟩
  | true =>
    by_cases blocked : 1 ∈ s <;> simp [guarded, blocked] at h

theorem complete (s : List Nat) (ask : Bool) (h : guarded s ask = 0) :
    s.length = 10 ∧ ∀ x ∈ s, x = 0 := by
  have old := (cannot_clear s ask h).2
  by_cases blocked : 1 ∈ s
  · simp [original, blocked] at old
  · by_cases pass : s.length = 10 ∧ ∀ x ∈ s, x = 0
    · exact pass
    · simp [original, blocked, pass] at old

theorem defer_stays (s : List Nat) (ask : Bool) (h : original s = 2) :
    guarded s ask = 2 := by
  have clear : 1 ∉ s := by
    intro bad
    simp [original, bad] at h
  cases ask <;> simp [guarded, clear, h]

end Retrieval75
