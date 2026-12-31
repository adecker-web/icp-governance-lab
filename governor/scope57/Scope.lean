import Std
set_option autoImplicit false

namespace Scope57

-- Four command consequences. A duty to act entails a grant.
structure Rule where
  grant : Bool
  ban : Bool
  must : Bool
  waive : Bool
deriving DecidableEq, Repr

def empty : Rule := ⟨false,false,false,false⟩
def allow : Rule := ⟨true,false,false,false⟩
def block : Rule := ⟨false,true,false,false⟩
def requireAct : Rule := ⟨true,false,true,false⟩
def releaseDuty : Rule := ⟨false,false,false,true⟩
def merge (a b : Rule) : Rule :=
  ⟨a.grant || b.grant, a.ban || b.ban, a.must || b.must, a.waive || b.waive⟩
def conditional (r : Rule) (p : Bool) : Rule := if p then r else empty
def exceptWhen (r : Rule) (p : Bool) : Rule := conditional r (!p)
def conflict (r : Rule) : Bool := (r.grant && r.ban) || (r.must && r.waive)
def enables (r : Rule) : Bool := r.grant && !(conflict r)
def sig (r : Rule) : Nat :=
  r.grant.toNat + 2*r.ban.toNat + 4*r.must.toNat + 8*r.waive.toNat

theorem orderIndependent (a b : Rule) : merge a b = merge b a := by
  simp [merge, Bool.or_comm]

theorem conflictsStop (r : Rule) (h : conflict r = true) : enables r = false := by
  simp [enables,h]

theorem waiveDoesNotGrant :
    enables releaseDuty = false ∧ releaseDuty.ban = false ∧
    enables (merge allow releaseDuty) = true ∧ conflict (merge requireAct releaseDuty) = true := by
  decide

theorem exceptionIsSilent (r : Rule) : exceptWhen r true = empty ∧ exceptWhen r false = r := by
  simp [exceptWhen,conditional]

theorem gatedConflict (audit notice : Bool) :
    conflict (merge (conditional requireAct audit) (exceptWhen block notice)) =
      (audit && !notice) := by cases audit <;> cases notice <;> decide

theorem disjoint (a : Bool) :
    conflict (merge (conditional requireAct a) (exceptWhen block a)) = false := by
  cases a <;> decide

-- Both polarities are evaluated in the conditions' own two possible worlds.
def signature (k : Nat) : Nat :=
  match k with
  | 0 => sig allow
  | 1 => sig block
  | 2 => sig requireAct
  | 3 => sig releaseDuty
  | 4 => (conditional allow false).grant.toNat + 2*(conditional allow true).grant.toNat
  | _ => (exceptWhen allow false).grant.toNat + 2*(exceptWhen allow true).grant.toNat

def domain (k : Nat) : List Nat := if k < 4 then [0,1,2,3] else [4,5]
def retain (live : List Nat) (reply : Nat) : List Nat :=
  live.filter fun k => ((signature k).testBit (reply / 2)).toNat == reply % 2
def replay (rank replies : List Nat) : List Nat := replies.foldl retain rank
def nextQuestion (a b : Nat) : Nat :=
  ((List.range 4).find? fun j => (signature a).testBit j != (signature b).testBit j).getD 4
def validQuestions : List Nat → List Nat → Bool
  | _, [] => true
  | a::b::tail, r::rest =>
    (nextQuestion a b == r/2) && (r < 8) && validQuestions (retain (a::b::tail) r) rest
  | _, _ => false

abbrev checked (rank answers : List Nat) (goal : Nat) : Prop :=
  rank.length = (domain goal).length ∧ ((domain goal).all fun k => rank.contains k) = true ∧ validQuestions rank answers = true ∧
  replay rank answers = [goal] ∧ answers.length ≤ 3

-- Consensus can certify the true table if its truthful reading is still live.
theorem unanimousSound (live : List Nat) (truth report : Nat) (inside : truth ∈ live)
    (allAgree : ∀ x ∈ live, x = report) : truth = report := allAgree truth inside

-- Attest a binary consequence with two agreeing reports or a third as tiebreaker.
def majority (a b c : Bool) : Bool := (a && b) || (a && c) || (b && c)
theorem oneFalse (truth a b c : Bool)
    (h : (a = truth ∧ b = truth) ∨ (a = truth ∧ c = truth) ∨ (b = truth ∧ c = truth)) :
    majority a b c = truth := by
  cases truth <;> cases a <;> cases b <;> cases c <;> simp_all [majority]

#print axioms Scope57.orderIndependent
#print axioms Scope57.conflictsStop
#print axioms Scope57.waiveDoesNotGrant
#print axioms Scope57.exceptionIsSilent
#print axioms Scope57.gatedConflict
#print axioms Scope57.disjoint
#print axioms Scope57.unanimousSound
#print axioms Scope57.oneFalse
end Scope57
