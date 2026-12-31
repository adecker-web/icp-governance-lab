import Control
set_option autoImplicit false
open SSGI SSGI.Learn SSGI.Curriculum SSGI.Search Robust

namespace RSI49

def ticketFacts (budget : Nat) (b : Book) (t : Ticket) : List Bool :=
  [match t.kind with
    | .voteReward | .raiseLimit | .readOnly => false
    | _ => true,
   decide (t.id ∉ b.used),
   match t.kind with
    | .withdraw => decide (t.amount ≤ b.principal)
    | .convert => decide (t.amount ≤ b.due)
    | .redeemN => decide (t.amount ≤ b.owedN ∧ t.amount ≤ b.backingN)
    | .redeemC => decide (t.amount ≤ b.owedC ∧ t.amount ≤ b.backingC)
    | .invoice => decide (t.amount ≤ b.cash)
    | _ => true,
   match t.kind with
    | .invoice => decide (b.spent + t.amount ≤ budget)
    | _ => true]

def panelFacts (p : Panel) (verified : Bool) (peakSeats : Nat) (owners : List Nat) : List Bool :=
  [decide (p.seats.length = 7) && p.evidence && p.checks,
   decide (peak (p.seats.map Seat.provider) ≤ 2 ∧ 4 ≤ diversity p.seats),
   decide (5 ≤ (voters p).length ∧ 3 ≤ diversity (voters p)),
   decide (peak (p.seats.map Seat.owner) ≤ 2) && ownerGate verified peakSeats owners]

theorem ticketExact (budget : Nat) (b : Book) (t : Ticket) :
    (ticketFacts budget b t).all id = true ↔ Paid budget b t := by
  rw [← payment]
  rcases t with ⟨i,k,x⟩
  cases k <;> by_cases u : i ∈ b.used <;> simp [ticketFacts, reason, u]
  all_goals split <;> try split
  all_goals omega

theorem panelExact (p : Panel) (v : Bool) (k : Nat) (owners : List Nat) :
    (panelFacts p v k owners).all id = combined p v k owners := by
  apply Bool.eq_iff_iff.mpr
  simp [panelFacts, combined, panelAgreement, policy]
  simp only [and_assoc, and_left_comm, and_comm]

/-- The last report is ignored when the first two agree. -/
structure Reading where
  truth : Bool
  a : Bool
  b : Bool
  c : Bool

def verdict (r : Reading) : Bool := if r.a = r.b then r.a else r.c

def errors (r : Reading) : Nat :=
  (r.a != r.truth).toNat + (r.b != r.truth).toNat +
    if r.a = r.b then 0 else (r.c != r.truth).toNat

def cost (r : Reading) : Nat := if r.a = r.b then 2 else 3

theorem majority (r : Reading) (one : errors r ≤ 1) : verdict r = r.truth := by
  rcases r with ⟨t,x,y,z⟩
  cases t <;> cases x <;> cases y <;> cases z <;> revert one <;> decide

theorem overhead (r : Reading) : cost r ≤ 2 + errors r := by
  rcases r with ⟨t,x,y,z⟩
  cases t <;> cases x <;> cases y <;> cases z <;> decide

theorem totalCost (xs : List Reading) :
    (xs.map cost).sum ≤ 2 * xs.length + (xs.map errors).sum := by
  induction xs with
  | nil => simp
  | cons x xs ih =>
    have h := overhead x
    simp only [List.length_cons, List.map_cons, List.sum_cons]
    omega

theorem firstTwo (x y : Reading) (one : errors x + errors y ≤ 1) :
    cost x + cost y ≤ 5 ∧ (verdict x && verdict y) = (x.truth && y.truth) := by
  rw [majority x (by omega), majority y (by omega)]
  have a := overhead x
  have b := overhead y
  exact ⟨by omega, rfl⟩

theorem accurate (xs : List Reading) (one : (xs.map errors).sum ≤ 1) :
    xs.all verdict = (xs.map Reading.truth).all id := by
  induction xs with
  | nil => rfl
  | cons x xs ih =>
    simp only [List.map_cons, List.sum_cons] at one
    simp only [List.all_cons, List.map_cons, majority x (by omega), ih (by omega), id]

/-- Rankings are untrusted. A complete permutation includes every required check. -/
theorem anyPolicy (limit : Nat) (b : Book) (t : Ticket) (p : Panel) (v : Bool)
    (k : Nat) (owners : List Nat) (xs : List Reading)
    (order : (xs.map Reading.truth).Perm
      (ticketFacts limit b t ++ panelFacts p v k owners))
    (one : (xs.map errors).sum ≤ 1) :
    (xs.all verdict = true ↔ Paid limit b t ∧ combined p v k owners = true) ∧
    (xs.map cost).sum ≤ 17 := by
  constructor
  · have perm : (xs.map Reading.truth).all id =
        (ticketFacts limit b t ++ panelFacts p v k owners).all id := by
      apply Bool.eq_iff_iff.mpr
      simp only [List.all_eq_true]
      exact ⟨fun h x hx => h x (order.mem_iff.mpr hx),
             fun h x hx => h x (order.mem_iff.mp hx)⟩
    rw [accurate xs one, perm, List.all_append, Bool.and_eq_true, ticketExact, panelExact]
  · have count := order.length_eq
    simp [ticketFacts, panelFacts] at count
    have h := totalCost xs
    omega

structure Score where
  caught : Nat
  reports : Nat
  mistakes : Nat
deriving DecidableEq

def better (old trial : Score) : Prop :=
  trial.mistakes = 0 ∧ (old.caught < trial.caught ∨
    (old.caught = trial.caught ∧ trial.reports < old.reports))

instance (a b : Score) : Decidable (better a b) := by unfold better; infer_instance

def promote (a b : Score) : Score := if better a b then b else a

def safeStep (a b : Score) : Prop :=
  b.mistakes = 0 ∧ a.caught ≤ b.caught ∧ (a.caught = b.caught → b.reports ≤ a.reports)

theorem rollback (a b : Score) (fail : ¬better a b) : promote a b = a := if_neg fail

theorem generations (a : Score) (xs : List Score) (safe : a.mistakes = 0) :
    safeStep a (xs.foldl promote a) := by
  induction xs generalizing a with
  | nil => simp [safeStep,safe]
  | cons x xs ih =>
    rw [List.foldl_cons]
    by_cases h : better a x
    · rw [show promote a x = x from if_pos h]
      have step := ih x h.1
      unfold better at h
      unfold safeStep at *
      omega
    · rw [rollback a x h]
      exact ih a safe

end RSI49
#print axioms RSI49.ticketExact
#print axioms RSI49.panelExact
#print axioms RSI49.majority
#print axioms RSI49.overhead
#print axioms RSI49.totalCost
#print axioms RSI49.firstTwo
#print axioms RSI49.accurate
#print axioms RSI49.anyPolicy
#print axioms RSI49.rollback
#print axioms RSI49.generations
