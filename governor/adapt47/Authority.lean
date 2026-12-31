import Watch
import Rosters
open SSGI SSGI.Search SSGI.Learn SSGI.Curriculum
set_option autoImplicit false
set_option maxHeartbeats 2000000
namespace Drift

def owners (p : Panel) : Nat :=
  ((voters p).map Seat.owner).eraseDups.length

/-- Hypothetical additional requirement. All identifiers are assumed accurate. -/
def extended (p : Panel) : Bool := policy p && decide (4 ≤ owners p)

theorem blind : watchPanels.map extended = watchPanels.map policy := by decide

theorem pair : narrow.seats.length = 7 ∧ wide.seats.length = 7 ∧
    Curriculum.measure narrow = learned ∧ Curriculum.measure wide = learned ∧
    policy narrow = true ∧ policy wide = true ∧ owners narrow = 3 ∧ owners wide = 4 ∧
    extended narrow = false ∧ extended wide = true := by decide

/-- This limitation holds for every deterministic model given just the seven measurements. -/
theorem impossible (predict : Profile → Bool) :
    ¬ (∀ p : Panel, p.seats.length = 7 → predict (Curriculum.measure p) = extended p) := by
  intro h
  have a := h narrow (by decide)
  have b := h wide (by decide)
  rw [show Curriculum.measure narrow = learned by decide, show extended narrow = false by decide] at a
  rw [show Curriculum.measure wide = learned by decide, show extended wide = true by decide] at b
  rw [a] at b
  contradiction

/-- The reference is supplied independently. Authorization is an external premise. -/
def gate (candidate : Profile) (spec : Option (Fin 17836)) (authorized : Bool)
    (version : Nat) (obs : List (Profile × Bool)) : Bool :=
  authorized && decide (46 < version) &&
    decide (spec.map (fun i => fromIndex i.val) = some candidate) &&
    allows learned candidate && obs.all fun z => allows candidate z.1 == z.2

theorem requirements (c : Profile) (s : Option (Fin 17836)) (a : Bool) (v : Nat)
    (obs : List (Profile × Bool)) (h : gate c s a v obs = true) :
    a = true ∧ 46 < v ∧ s.map (fun i => fromIndex i.val) = some c ∧
    allows learned c = true ∧ ∀ z ∈ obs, allows c z.1 = z.2 := by
  simpa [gate, Bool.and_eq_true, List.all_eq_true, and_assoc] using h

theorem conflict (c : Profile) (s : Option (Fin 17836)) (a : Bool) (v : Nat)
    (obs : List (Profile × Bool)) (x : Profile)
    (pos : (x,true) ∈ obs) (neg : (x,false) ∈ obs) : gate c s a v obs = false := by
  cases h : gate c s a v obs with
  | false => rfl
  | true =>
    have ok := (requirements c s a v obs h).2.2.2.2
    have d : true = false := (ok _ pos).symm.trans (ok _ neg)
    contradiction

theorem preserves (c : Profile) (s : Option (Fin 17836)) (a : Bool) (v : Nat)
    (obs : List (Profile × Bool)) (h : gate c s a v obs = true) (p : Panel)
    (accept : infer c p = true) : policy p = true := by
  have safe := (requirements c s a v obs h).2.2.2.1
  rw [← panelAgreement]
  simp only [allows, infer, decide_eq_true_eq] at safe accept ⊢
  exact ⟨accept.1, by omega⟩

theorem joint (i : Fin 17836) (p : Panel) (cap limit : Nat) (b : Book)
    (xs : List (Ticket × Fin 6)) (safe : Safe cap limit b) :
    (infer (recover (allows (fromIndex i.val))) p && predicted limit b xs) =
    (infer (fromIndex i.val) p && (receipts limit b (xs.map Prod.fst)).all id) := by
  rw [exactRecovery, batchAgreement cap limit b xs safe]

end Drift
#print axioms Drift.blind
#print axioms Drift.pair
#print axioms Drift.impossible
#print axioms Drift.requirements
#print axioms Drift.conflict
#print axioms Drift.preserves
#print axioms Drift.joint
