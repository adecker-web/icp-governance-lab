import Std
namespace Grounded76

-- Signal values 0, 1 and 2 denote pass, hold and defer.
def original (v : List Nat) : Nat :=
  if 1 ∈ v then 1 else if v.length = 10 ∧ (∀ x ∈ v, x = 0) then 0 else 2

def preceding (v : List Nat) (request : Bool) : Nat :=
  if 1 ∈ v then 1 else if request then 2 else original v

def gate (v : List Nat) (prior valid uncertain : Bool) : Nat :=
  preceding v (prior || !valid || uncertain)

theorem hold (v : List Nat) (p ok u : Bool) (stop : 1 ∈ v) : gate v p ok u = 1 := by
  simp [gate, preceding, stop]

theorem unchanged (v : List Nat) (p : Bool) :
    gate v p true false = preceding v p := by simp [gate]

theorem defer (v : List Nat) (p ok u : Bool) (stop : preceding v p = 2) :
    gate v p ok u = 2 := by
  by_cases h : 1 ∈ v
  · simp [preceding, h] at stop
  · cases p <;> cases ok <;> cases u <;> simp_all [gate, preceding]

theorem damaged (v : List Nat) (p u : Bool) : gate v p false u ≠ 0 := by
  by_cases h : 1 ∈ v <;> simp [gate, preceding, h]

theorem proceed (v : List Nat) (p ok u : Bool) (h : gate v p ok u = 0) :
    p = false ∧ ok = true ∧ u = false ∧ preceding v p = 0 := by
  by_cases stop : 1 ∈ v
  · simp [gate, preceding, stop] at h
  · cases p <;> cases ok <;> cases u <;> simp_all [gate, preceding]

theorem complete (v : List Nat) (p ok u : Bool) (h : gate v p ok u = 0) :
    v.length = 10 ∧ (∀ x ∈ v, x = 0) := by
  obtain ⟨rfl, rfl, rfl, old⟩ := proceed v p ok u h
  by_cases stop : 1 ∈ v
  · simp [preceding, stop] at old
  · by_cases pass : v.length = 10 ∧ (∀ x ∈ v, x = 0)
    · exact pass
    · simp [preceding, original, stop, pass] at old

end Grounded76
