import Std
set_option autoImplicit false

namespace SSGI

/-- After verified cutover. Fixed claim amounts and payees are authenticated outside this model. -/
structure Book where
  principal : Nat
  released : Nat
  due : Nat
  issued : Nat
  backingN : Nat
  owedN : Nat
  backingC : Nat
  owedC : Nat
  cash : Nat
  spent : Nat
  used : List Nat
deriving Repr, DecidableEq

inductive Kind where
  | withdraw | convert | redeemN | redeemC | invoice | voteReward | raiseLimit | readOnly
deriving Repr, DecidableEq

structure Ticket where
  id : Nat
  kind : Kind
  amount : Nat
deriving Repr

def Safe (cap budget : Nat) (b : Book) : Prop :=
  b.issued + b.due ≤ cap ∧ b.spent ≤ budget ∧ b.owedN ≤ b.backingN ∧ b.owedC ≤ b.backingC

def Preserves (b c : Book) : Prop :=
  c.principal + c.released = b.principal + b.released ∧
  c.issued + c.due = b.issued + b.due ∧
  c.cash + c.spent = b.cash + b.spent ∧
  c.backingN + b.owedN = b.backingN + c.owedN ∧
  c.backingC + b.owedC = b.backingC + c.owedC

def step (budget : Nat) (b : Book) (t : Ticket) : Book :=
  if t.id ∈ b.used then b else
  let u := t.id :: b.used
  let x := t.amount
  match t.kind with
  | .withdraw => if x ≤ b.principal then
      { b with principal := b.principal - x, released := b.released + x, used := u } else b
  | .convert => if x ≤ b.due then
      { b with due := b.due - x, issued := b.issued + x, used := u } else b
  | .redeemN => if x ≤ b.owedN ∧ x ≤ b.backingN then
      { b with backingN := b.backingN - x, owedN := b.owedN - x, used := u } else b
  | .redeemC => if x ≤ b.owedC ∧ x ≤ b.backingC then
      { b with backingC := b.backingC - x, owedC := b.owedC - x, used := u } else b
  | .invoice => if x ≤ b.cash ∧ b.spent + x ≤ budget then
      { b with cash := b.cash - x, spent := b.spent + x, used := u } else b
  | .voteReward | .raiseLimit | .readOnly => b

def run (budget : Nat) (b : Book) (ts : List Ticket) : Book :=
  ts.foldl (step budget) b

theorem conserved (budget : Nat) (b : Book) (t : Ticket) :
    Preserves b (step budget b t) ∧ (step budget b t = b ∨ t.id ∈ (step budget b t).used) := by
  rcases t with ⟨i,k,x⟩
  cases k <;> simp only [step,Preserves] <;> split <;> simp
  all_goals split <;> simp <;> omega

theorem preservesSafety (cap budget : Nat) (b : Book) (t : Ticket) (h : Safe cap budget b) :
    Safe cap budget (step budget b t) := by
  simp only [Safe] at h
  rcases t with ⟨i,k,x⟩
  cases k <;> simp only [step,Safe] <;> split <;> try exact h
  all_goals split <;> (try simp only) <;> omega

theorem allHistories (cap budget : Nat) (b : Book) (ts : List Ticket) (h : Safe cap budget b) :
    Safe cap budget (run budget b ts) ∧ Preserves b (run budget b ts) := by
  induction ts generalizing b with
  | nil => simp [run,Preserves,h]
  | cons t ts ih =>
    change Safe cap budget (run budget (step budget b t) ts) ∧ Preserves b (run budget (step budget b t) ts)
    obtain ⟨hs,hp⟩ := ih (step budget b t) (preservesSafety cap budget b t h)
    have hc := (conserved budget b t).1
    refine ⟨hs, ?_⟩
    simp only [Preserves] at hp hc ⊢
    omega

theorem retained (budget id : Nat) (b : Book) (t : Ticket) (h : id ∈ b.used) :
    id ∈ (step budget b t).used := by
  rcases t with ⟨i,k,x⟩
  cases k <;> simp only [step] <;> split <;> try exact h
  all_goals split <;> simp [h]

theorem neverPayTwice (budget : Nat) (b : Book) (ts : List Ticket) (t : Ticket)
    (h : t.id ∈ b.used) : step budget (run budget b ts) t = run budget b ts := by
  induction ts generalizing b with
  | nil => simp [run,step,h]
  | cons a ts ih => exact ih (step budget b a) (retained budget t.id b a h)

theorem reserved (budget id x : Nat) (b : Book) :
    step budget b ⟨id,.voteReward,x⟩ = b ∧ step budget b ⟨id,.raiseLimit,x⟩ = b ∧
    step budget b ⟨id,.readOnly,x⟩ = b := by
  simp [step]

theorem withdrawalNeverMints (budget id x : Nat) (b : Book) :
    (step budget b ⟨id,.withdraw,x⟩).issued = b.issued := by
  simp only [step]
  split
  · rfl
  · split <;> rfl

#print axioms conserved
#print axioms preservesSafety
#print axioms allHistories
#print axioms retained
#print axioms neverPayTwice
#print axioms reserved
#print axioms withdrawalNeverMints
end SSGI
