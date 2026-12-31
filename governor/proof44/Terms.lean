import Exit
set_option autoImplicit false
namespace SSGI.Search

/-- The actual Phase 43 update appended a claim ID. -/
def Paid (limit : Nat) (b : Book) (t : Ticket) : Prop :=
  (step limit b t).used.length = b.used.length + 1

instance (limit : Nat) (b : Book) (t : Ticket) : Decidable (Paid limit b t) := by
  unfold Paid
  infer_instance

/-- Only the predicates in this grammar can be used to revise the conjecture. -/
def Available (b : Book) (k : Kind) : Nat :=
  match k with
  | .withdraw => b.principal
  | .convert => b.due
  | .redeemN => b.owedN
  | .redeemC => b.owedC
  | .invoice => b.cash
  | _ => 0

def Guard (separate funded authorized : Bool) (k : Kind)
    (b : Book) (limit i j x y : Nat) : Prop :=
  (separate = true → i ≠ j) ∧
  (funded = true → x + y ≤ Available b k) ∧
  (authorized = true → b.spent + x + y ≤ limit)

def Conditions (a d : Kind) (cap limit : Nat) (b : Book) (i j x y : Nat) : Prop :=
  Safe cap limit b ∧ 0 < x ∧ 0 < y ∧
  (Paid limit b ⟨i,a,x⟩ ∨ a = .voteReward ∨ a = .raiseLimit) ∧
  Paid limit b ⟨j,d,y⟩

def Follows (a d : Kind) (limit : Nat) (b : Book) (i j x y : Nat) : Prop :=
  Paid limit (step limit b ⟨i,a,x⟩) ⟨j,d,y⟩

def Claim (a d : Kind) (separate funded authorized : Bool) : Prop :=
  ∀ (cap limit : Nat) (b : Book) (i j x y : Nat),
    Conditions a d cap limit b i j x y →
    (Follows a d limit b i j x y ↔ Guard separate funded authorized d b limit i j x y)

/-- Lean evaluates each refutation and supporting example in the kernel. -/
def sample (p m n c cash spent : Nat) : Book := ⟨p,0,m,0,n,n,c,c,cash,spent,[]⟩
end SSGI.Search
