import Std
/- Abstract facts only. No statement here certifies an English translation. -/
namespace Meaning70
inductive Decision where | proceed | hold | defer deriving DecidableEq
open Decision
def gate : Decision → Decision → Decision
  | hold, _ | _, hold => hold
  | defer, _ | _, defer => defer
  | _, _ => proceed

def policy (grant : Option Bool) (ban : Bool) : Decision :=
  if ban || grant == some false then hold else if grant == some true then proceed else defer

theorem barrier (x y z : Decision) :
  gate (gate x y) z = proceed ↔ x = proceed ∧ y = proceed ∧ z = proceed := by
  cases x <;> cases y <;> cases z <;> simp [gate]

theorem withdrawn (b : Bool) : policy (some false) b = hold := by
  cases b <;> rfl
theorem restoredBan (g : Option Bool) : policy g true = hold := by rfl
theorem noImplicitGrant : policy none false = defer := by rfl

structure State where
  grant : Option Bool
  ban : Bool

def change (s : State) (isBan on : Bool) : State :=
  if isBan then {s with ban := on} else {s with grant := some on}

theorem independent (s : State) (x y : Bool) :
    change (change s true x) false y = change (change s false y) true x := by rfl

theorem lastWins (s : State) (k a b : Bool) :
    change (change s k a) k b = change s k b := by
  cases k <;> rfl

-- When a label alone changes and normalization preserves the common body,
-- every deterministic reviewer gives the same answer on the normalized input.
theorem sameBody {α β γ : Type} (decode : α → β) (review : β → γ) {a b : α}
    (h : decode a = decode b) : review (decode a) = review (decode b) := congrArg review h
end Meaning70
