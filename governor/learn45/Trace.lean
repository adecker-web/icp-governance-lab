import Terms
set_option autoImplicit false
namespace SSGI.Learn
open SSGI.Search

/-- First reason in the declared priority order. An id can remain free after a rejected claim. -/
def reason (budget : Nat) (b : Book) (t : Ticket) : Nat :=
  if t.id ∈ b.used then 1 else
  match t.kind with
  | .voteReward | .raiseLimit | .readOnly => 2
  | .invoice => if t.amount > b.cash then 3 else if b.spent + t.amount > budget then 4 else 0
  | .withdraw => if t.amount > b.principal then 3 else 0
  | .convert => if t.amount > b.due then 3 else 0
  | .redeemN => if t.amount > b.owedN ∨ t.amount > b.backingN then 3 else 0
  | .redeemC => if t.amount > b.owedC ∨ t.amount > b.backingC then 3 else 0

theorem payment (limit : Nat) (b : Book) (t : Ticket) :
    reason limit b t = 0 ↔ Paid limit b t := by
  rcases t with ⟨i,k,x⟩
  cases k <;> simp only [reason, Paid, step] <;> split <;> simp
  all_goals (repeat' split) <;> simp <;> omega

def trace (limit : Nat) (b : Book) : List Ticket → List Nat
  | [] => []
  | t :: ts => reason limit b t :: trace limit (step limit b t) ts

/-- Actual ledger changes, independently of the reason codes. -/
def receipts (limit : Nat) (b : Book) : List Ticket → List Bool
  | [] => []
  | t :: ts => decide (Paid limit b t) :: receipts limit (step limit b t) ts

theorem everyPayment (limit : Nat) (b : Book) (ts : List Ticket) :
    (trace limit b ts).map (fun r => decide (r = 0)) = receipts limit b ts := by
  induction ts generalizing b with
  | nil => rfl
  | cons t ts ih =>
    simp only [trace, receipts, List.map_cons, ih]
    congr 1
    exact decide_eq_decide.mpr (payment limit b t)

structure History where
  limit : Nat
  book : Book
  tickets : List Ticket

def Valid (h : History) (ys : List Nat) : Prop :=
  Safe h.book.due h.limit h.book ∧
  h.tickets.all (fun t => decide (0 < t.amount)) = true ∧
  trace h.limit h.book h.tickets = ys

instance (h : History) (ys : List Nat) : Decidable (Valid h ys) := by
  unfold Valid Safe
  infer_instance

theorem certified (h : History) (ys : List Nat) (v : Valid h ys) :
    ys.map (fun r => decide (r = 0)) = receipts h.limit h.book h.tickets ∧
    Safe h.book.due h.limit (run h.limit h.book h.tickets) ∧
    Preserves h.book (run h.limit h.book h.tickets) := by
  rw [← v.2.2]
  exact ⟨everyPayment _ _ _, allHistories _ _ _ _ v.1⟩

theorem rejects (h : History) (good bad : List Nat) (v : Valid h good)
    (different : good ≠ bad) : ¬ Valid h bad := by
  intro w
  exact different (v.2.2.symm.trans w.2.2)

end SSGI.Learn
#print axioms SSGI.Learn.payment
#print axioms SSGI.Learn.everyPayment
#print axioms SSGI.Learn.certified
#print axioms SSGI.Learn.rejects
