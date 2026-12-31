-- Each report is attached to a known cell. No assumption on how queries
-- were chosen or how reliable a learned preference might be.
set_option autoImplicit false
namespace Evidence55
abbrev Cell := Fin 3
abbrev Rule := Cell → Bool
abbrev Log := List (Cell × Bool)
def errors (p : Rule) : Log → Nat
 | [] => 0
 | (i,b)::xs => errors p xs + if p i = b then 0 else 1
def viable (allowed : Rule → Prop) (xs : Log) (p : Rule) :=
 allowed p ∧ errors p xs ≤ 1
def unique (allowed : Rule → Prop) (xs : Log) (p : Rule) :=
 viable allowed xs p ∧ ∀ q, viable allowed xs q → q = p

theorem next (p : Rule) (xs : Log) (i : Cell) (b : Bool) :
 errors p ((i,b)::xs) ≤ 1 ↔
 (errors p xs ≤ 1 ∧ p i = b) ∨ (errors p xs = 0 ∧ p i ≠ b) := by
 rw [errors]
 split <;> simp_all <;> omega

theorem neverReturns (p : Rule) (xs ys : Log) (h : 1 < errors p xs) :
 1 < errors p (ys ++ xs) := by
 induction ys with
 | nil => exact h
 | cons y ys ih =>
   rcases y with ⟨i,b⟩
   rw [List.cons_append, errors]
   omega

theorem certifiedLabel (a : Rule → Prop) (xs : Log) (p q : Rule)
 (hp : a p) (e : errors p xs ≤ 1) (hq : unique a xs q) : q = p :=
 (hq.2 p ⟨hp,e⟩).symm

theorem noConflictingUpdate (a : Rule → Prop) (xs : Log) (p q : Rule)
 (hp : unique a xs p) (hq : unique a xs q) : p = q := hq.2 p hp.1

theorem ambiguityBlocks (a : Rule → Prop) (xs : Log) (p q : Rule)
 (hp : viable a xs p) (hq : viable a xs q) (ne : p ≠ q) :
 ¬ ∃ t, unique a xs t := by
 rintro ⟨t,ht⟩
 exact ne ((ht.2 p hp).trans (ht.2 q hq).symm)

def gate (readout : Option Rule) (j : Cell) : Option Bool := readout.map (fun p => p j)
theorem missingDefers (j : Cell) : gate none j = none := by rfl
theorem accurateGate (a : Rule → Prop) (xs : Log) (p q : Rule)
 (hp : a p) (e : errors p xs ≤ 1) (hq : unique a xs q) (j : Cell) :
 gate (some q) j = some (p j) := by
 rw [certifiedLabel a xs p q hp e hq]
 rfl

-- A preference can choose between trees satisfying the same budget.
-- Every branch of a chosen tree needs its own feasibility check.
theorem splitBudget (n d u v : Nat) (h : n = 1 + max u v) :
 n ≤ d + 1 ↔ u ≤ d ∧ v ≤ d := by omega
theorem minimizeChildren (mass l r x y : Nat) (hl : l ≤ x) (hr : r ≤ y) :
 mass + l + r ≤ mass + x + y := by omega

-- Remaining schedules for a policy with no disagreement include a clean
-- schedule and each future slot. A contradicted policy has just one schedule.
theorem splitCleanMass (remaining weight : Nat) :
 (remaining+2)*weight = (remaining+1)*weight + weight := by
 rw [show remaining+2 = remaining+1+1 by rfl, Nat.add_mul, Nat.one_mul]

-- One update on a training example with self-similarity 1000.
def step (gap : Int) := max 0 ((8000-gap+1999) / 2000)
theorem nonnegative (gap : Int) : 0 ≤ step gap := by unfold step; omega
theorem noExtraStep (gap : Int) (h : 8000 ≤ gap) : step gap = 0 := by
 unfold step
 omega
theorem reachesMargin (gap : Int) : 8000 ≤ gap + 2000 * step gap := by
 unfold step
 omega
theorem smallestInteger (gap k : Int) (hk : 0 ≤ k) (h : 8000 ≤ gap + 2000*k) :
 step gap ≤ k := by
 unfold step
 omega
theorem preservedSum (a b d : Int) : (a+d)+(b-d) = a+b := by omega
end Evidence55
#print axioms Evidence55.next
#print axioms Evidence55.neverReturns
#print axioms Evidence55.certifiedLabel
#print axioms Evidence55.noConflictingUpdate
#print axioms Evidence55.ambiguityBlocks
#print axioms Evidence55.missingDefers
#print axioms Evidence55.accurateGate
#print axioms Evidence55.splitBudget
#print axioms Evidence55.minimizeChildren
#print axioms Evidence55.splitCleanMass
#print axioms Evidence55.nonnegative
#print axioms Evidence55.noExtraStep
#print axioms Evidence55.reachesMargin
#print axioms Evidence55.smallestInteger
#print axioms Evidence55.preservedSum
