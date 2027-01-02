namespace Rebuild124
-- Assumes a faithful projection. No theorem below asserts code safety, intent or a correct vote.
inductive Verdict where
 | conflict
 | missing
 | matchFile
 deriving DecidableEq
open Verdict

def metadata (n r i : Verdict) : Bool :=
  decide (n = matchFile ∧ r = matchFile ∧ i = matchFile)

def identity (n r i b : Verdict) : Bool :=
  metadata n r i && decide (b = matchFile)

theorem exact (n r i b : Verdict) :
    identity n r i b = true ↔ n = matchFile ∧ r = matchFile ∧ i = matchFile ∧ b = matchFile := by
  simp [identity, metadata, and_assoc]

theorem noBuild (n r i : Verdict) : identity n r i missing = false := by
  simp [identity]

theorem wrongTarget (n r i : Verdict) : identity n r i conflict = false := by
  simp [identity]

theorem noFiling (r i b : Verdict) : identity missing r i b = false := by
  simp [identity, metadata]

theorem differentRevision (n i b : Verdict) : identity n conflict i b = false := by
  simp [identity, metadata]

theorem differentInterface (n r b : Verdict) : identity n r conflict b = false := by
  simp [identity, metadata]

def timely (found : Bool) (opened start finish deadline decided : Nat) : Prop :=
  found = true ∧ 0 < opened ∧ opened ≤ start ∧ start ≤ finish ∧ finish < deadline ∧ decided = 0

theorem closed (found : Bool) (o a z d t : Nat) (h : d ≤ z) : ¬ timely found o a z d t :=
  fun w => (Nat.not_lt_of_ge h) w.2.2.2.2.1

theorem decidedAlready (found : Bool) (o a z d t : Nat) (ht : t ≠ 0) : ¬ timely found o a z d t :=
  fun w => ht w.2.2.2.2.2

theorem missingEvidence (o a z d t : Nat) : ¬ timely false o a z d t := by
  simp [timely]

structure Version where
  root : Nat
  governance : Nat
  rest : List Nat

def replaceRoot (v : Version) (r : Nat) : Version := { v with root := r }

theorem otherComponents (v : Version) (r : Nat) :
    (replaceRoot v r).governance = v.governance ∧ (replaceRoot v r).rest = v.rest := by
  exact ⟨rfl,rfl⟩

theorem reusedComponent (v : Version) : (replaceRoot v v.governance).root = (replaceRoot v v.governance).governance := rfl

theorem distinctKeys (v : Version) (a b : Nat) (h : a ≠ b) : replaceRoot v a ≠ replaceRoot v b :=
  fun same => h (congrArg Version.root same)
end Rebuild124
