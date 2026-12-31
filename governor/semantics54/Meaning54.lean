-- Phase 54. Specifications over any table, including a wrong model reading.
-- Does not assume that a free-text phrase was translated correctly.
set_option autoImplicit false
namespace Meaning54
inductive Order where
 | below | equal | above
abbrev Row := Order → Bool
abbrev Table := Bool → Row

def swap : Order → Order
 | .below => .above
 | .equal => .equal
 | .above => .below
def rev (p : Row) (o : Order) := p (swap o)
def neg (p : Row) (o : Order) := !(p o)
def branch (p q : Row) (b : Bool) := if b then p else q
def unlessRow (p q : Row) (b : Bool) := if !b then p else q

theorem reverseTwice (p : Row) : rev (rev p) = p := by
 funext o
 cases o <;> rfl
theorem negativeTwice (p : Row) : neg (neg p) = p := by
 funext o
 simp [neg]
theorem reverseNegative (p : Row) : rev (neg p) = neg (rev p) := by rfl
theorem unlessSwap (p q : Row) : unlessRow p q = branch q p := by
 funext b
 cases b <;> rfl

def possible (f : Option Bool) (b : Bool) : Prop := f = none ∨ f = some b
def evaluate (p : Table) (o : Order) (f : Option Bool) : Option Bool :=
 match f with
 | some b => some (p b o)
 | none => if p false o = p true o then some (p false o) else none
def agree (a b : Option Bool) := if a = b then a else none
def checked (p q : Table) (o : Order) (f : Option Bool) :=
 agree (evaluate p o f) (evaluate q o f)

theorem completes (p : Table) (o : Order) (f : Option Bool) (v : Bool) :
 evaluate p o f = some v ↔ ∀ b, possible f b → p b o = v := by
 cases f with
 | some b =>
   simp [evaluate, possible]
 | none =>
   simp only [evaluate, possible, true_or, forall_const, Bool.forall_bool]
   split <;> simp_all
   intro x y
   exact ‹p false o ≠ p true o› (x.trans y.symm)

theorem agreement (a b : Option Bool) (v : Bool) :
 agree a b = some v ↔ a = some v ∧ b = some v := by
 unfold agree
 by_cases h : a = b
 · simp [h]
 · simp [h]
   intro x y
   exact h (x.trans y.symm)

theorem soundComplete (p q : Table) (o : Order) (f : Option Bool) (v : Bool) :
 checked p q o f = some v ↔
 (∀ b, possible f b → p b o = v) ∧ (∀ b, possible f b → q b o = v) := by
 rw [checked, agreement, completes, completes]

theorem noFalseApproval (p q : Table) (o : Order) (f : Option Bool)
 (h : checked p q o f = some true) (b : Bool) (hb : possible f b) : q b o = true :=
 ((soundComplete p q o f true).mp h).2 b hb

theorem noFalseHold (p q : Table) (o : Order) (f : Option Bool)
 (h : checked p q o f = some false) (b : Bool) (hb : possible f b) : q b o = false :=
 ((soundComplete p q o f false).mp h).2 b hb

theorem missingAuthority (a : Option Bool) : agree a none = none := by
 cases a <;> rfl

theorem noLoss (p q : Table) (o : Order) (f : Option Bool) (h : p = q) :
 checked p q o f = evaluate q o f := by simp [checked, agree, h]

def cap : Row
 | .above => false
 | _ => true
def floorRow : Row
 | .below => false
 | _ => true
theorem strictGain : branch cap cap ≠ branch floorRow floorRow ∧
 checked (branch cap cap) (branch floorRow floorRow) .equal none = some true := by
 constructor
 · intro h
   have t := congrFun (congrFun h false) Order.below
   contradiction
 · rfl

-- Contradiction counts do not depend on how previous answers chose the cells.
abbrev Report := Bool × Order × Bool
def misses (p : Table) : List Report → Nat
 | [] => 0
 | (b,o,r)::xs => misses p xs + if p b o = r then 0 else 1

theorem update (p : Table) (xs : List Report) (b : Bool) (o : Order) (r : Bool) :
 misses p ((b,o,r)::xs) ≤ 1 ↔
 (misses p xs ≤ 1 ∧ p b o = r) ∨ (misses p xs = 0 ∧ p b o ≠ r) := by
 rw [misses]
 split <;> simp_all <;> omega

theorem prefixSurvives (p : Table) (xs ys : List Report)
 (h : misses p (ys ++ xs) ≤ 1) : misses p xs ≤ 1 := by
 induction ys with
 | nil => exact h
 | cons y ys ih =>
   rcases y with ⟨b,o,r⟩
   apply ih
   rw [List.cons_append, update] at h
   omega

theorem singleton (p q : Table) (xs : List Report) (h : misses p xs ≤ 1)
 (allowed : Table → Prop) (hp : allowed p)
 (u : ∀ t, allowed t → misses t xs ≤ 1 → t = q) : q = p := (u p hp h).symm

end Meaning54
#print axioms Meaning54.reverseTwice
#print axioms Meaning54.negativeTwice
#print axioms Meaning54.reverseNegative
#print axioms Meaning54.unlessSwap
#print axioms Meaning54.completes
#print axioms Meaning54.agreement
#print axioms Meaning54.soundComplete
#print axioms Meaning54.noFalseApproval
#print axioms Meaning54.noFalseHold
#print axioms Meaning54.missingAuthority
#print axioms Meaning54.noLoss
#print axioms Meaning54.strictGain
#print axioms Meaning54.update
#print axioms Meaning54.prefixSurvives
#print axioms Meaning54.singleton
