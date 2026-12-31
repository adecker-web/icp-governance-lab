import Std
set_option autoImplicit false
namespace Grant59

-- Clause effects are silence, permission, prohibition, duty plus permission, or waiver.
def effects : List Nat := [0,1,2,5,8]
def worlds : List Nat := effects.flatMap fun a => effects.map fun b => a + 16*b

def allowed (t : Nat) : Bool :=
  let m := t % 16 ||| t / 16
  m.testBit 0 && !m.testBit 1 && !(m.testBit 2 && m.testBit 3)

abbrev Report := Nat × Bool
def mismatch (t : Nat) (a : Report) : Nat :=
  if t.testBit a.1 = a.2 then 0 else 1

def errors (t : Nat) : List Report → Nat
  | [] => 0
  | a::xs => mismatch t a + errors t xs

def keep (domain : List Nat) (xs : List Report) : List Nat :=
  domain.filter fun t => errors t xs ≤ 1

def release (live : List Nat) : Bool := !live.isEmpty && live.all allowed

theorem support (t : Nat) (d : List Nat) (xs : List Report)
    (included : t ∈ d) (bound : errors t xs ≤ 1) : t ∈ keep d xs :=
  List.mem_filter.mpr ⟨included, by simpa using bound⟩

theorem safe (t : Nat) (d : List Nat) (xs : List Report)
    (included : t ∈ d) (bound : errors t xs ≤ 1)
    (cleared : release (keep d xs) = true) : allowed t = true := by
  have all := (Bool.and_eq_true _ _).mp cleared
  exact List.all_eq_true.mp all.2 t (support t d xs included bound)

theorem dissentBlocks (live : List Nat) (t : Nat) (witness : t ∈ live)
    (counterexample : allowed t = false) : release live = false := by
  cases r : release live with
  | false => rfl
  | true =>
    have all := (Bool.and_eq_true _ _).mp r
    have ok := List.all_eq_true.mp all.2 t witness
    rw [counterexample] at ok
    contradiction

theorem emptyStops : release [] = false := by decide
theorem domainCount : worlds.Nodup ∧ worlds.length = 25 := by decide
theorem noEvidence : release worlds = false ∧ release effects = false := by decide
theorem doubleError : let xs := [(0,true),(0,true)]
                      errors 2 xs = 2 ∧ release (keep effects xs) = true ∧ allowed 2 = false := by decide

#print axioms Grant59.support
#print axioms Grant59.safe
#print axioms Grant59.dissentBlocks
#print axioms Grant59.emptyStops
#print axioms Grant59.domainCount
#print axioms Grant59.noEvidence
#print axioms Grant59.doubleError
end Grant59
