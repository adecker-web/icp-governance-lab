import Std
set_option autoImplicit false
namespace Concepts

def effects : List Nat := [1,2,5,8]
-- Four bits per setting. A requirement carries both grant and duty.
def encode (a b : Nat) (condition : Bool) : Nat :=
  (a + b * 256) * (if condition then 16 else 1)
def versions : List Nat :=
  effects.flatMap fun a => effects.flatMap fun b => [encode a b true, encode a b false]

def errors (m : Nat) : List Nat → Nat
  | [] => 0
  | q::qs =>
     (if (m.testBit (q / 2)).toNat = q % 2 then 0 else 1) + errors m qs

def surviving (log : List Nat) : List Nat :=
  versions.filter fun x => errors x log ≤ 1

abbrev checked (log : List Nat) (m : Nat) : Prop :=
  log.length ≤ 13 ∧ (log.all fun a => a < 32) = true ∧
  errors m log = 1 ∧ surviving log = [m]

theorem uniqueCodes : versions.Nodup ∧ versions.length = 32 := by decide

theorem recover (truth selected : Nat) (log : List Nat)
    (covers : truth ∈ versions) (bound : errors truth log ≤ 1)
    (resolved : surviving log = [selected]) : truth = selected := by
  have h : truth ∈ surviving log := List.mem_filter.mpr ⟨covers,by simpa using bound⟩
  simpa [resolved] using h

-- If two environments agree on all the primitives of this grammar,
-- their effects agree at every nesting depth.
inductive Draft where
  | atom (word : Nat)
  | guard (link : Nat) (fact : Bool) (part : Draft)
  | both (a b : Draft)

def run (meaning : Nat → Nat) : Draft → Nat
  | .atom w => meaning w
  | .guard k b p => if meaning k = b.toNat then run meaning p else 0
  | .both a b => run meaning a ||| run meaning b

theorem substitute (f g : Nat → Nat) (h : ∀ x, f x = g x) (d : Draft) :
    run f d = run g d := by
  induction d with
  | atom w => exact h w
  | guard k b p ih => simp only [run,h k,ih]
  | both a b ha hb => simp only [run,ha,hb]

#print axioms Concepts.uniqueCodes
#print axioms Concepts.recover
#print axioms Concepts.substitute
end Concepts
