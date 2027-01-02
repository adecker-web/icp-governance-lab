namespace Trace123
-- This proof assumes faithful input projections. It does not check a protocol or a binary.
inductive State where
 | conflict
 | missing
 | matched
 deriving DecidableEq

open State

def pre (a b : State) : State :=
 if a = conflict ∨ b = conflict then conflict
 else if a = matched ∧ b = matched then matched else missing

def full (a b p : State) (executed : Bool) : Prop :=
 pre a b = matched ∧ p = matched ∧ executed = true

theorem pre_exact (a b : State) : pre a b = matched ↔ a = matched ∧ b = matched := by
 cases a <;> cases b <;> decide

theorem conflict_dominates (a : State) : pre a conflict = conflict := by
 cases a <;> decide

theorem full_sources {a b p : State} {e : Bool} (h : full a b p e) :
 a = matched ∧ b = matched ∧ p = matched ∧ e = true := by
 exact ⟨((pre_exact a b).mp h.1).1, ((pre_exact a b).mp h.1).2, h.2⟩

theorem rejected (a b p : State) : ¬ full a b p false := by
 intro h
 cases h.2.2

theorem missing_source (b p : State) (e : Bool) : ¬ full missing b p e := by
 intro h
 cases (full_sources h).1

theorem unbound_publication (a b : State) (e : Bool) : ¬ full a b missing e := by
 intro h
 cases h.2.1

structure Module where
 role : Nat
 fingerprint : Nat
 deriving DecidableEq

def installed (a b : Module) : Prop := a.role = b.role ∧ a.fingerprint = b.fingerprint

theorem role_required (a b : Module) (different : a.role ≠ b.role) : ¬ installed a b :=
 fun h => different h.1

theorem different_files (a b : Module) (different : a.fingerprint ≠ b.fingerprint) : ¬ installed a b :=
 fun h => different h.2

theorem matching_bytes_insufficient :
 ∃ a b : Module, a.fingerprint = b.fingerprint ∧ ¬ installed a b := by
 exact ⟨⟨1,7⟩,⟨2,7⟩,rfl,role_required _ _ (by decide)⟩

theorem one_target (a b t : Module) (x : installed a t) (y : installed b t) : a = b := by
 cases a; cases b; cases t
 simp [installed] at *
 exact ⟨x.1.trans y.1.symm, x.2.trans y.2.symm⟩

theorem repeated_title (f : String → Nat) (name : String) (a b : Nat) (h : a ≠ b) :
 ¬ (f name = a ∧ f name = b) :=
 fun both => h (both.1.symm.trans both.2)

theorem skip_is_not_advance (skip : Bool) (step : Nat) (h : skip = true) :
 ¬ (skip = false ∧ step > 0) := by
 simp [h]
end Trace123
