import Review49
set_option autoImplicit false
open SSGI RSI49
namespace Memory50

/-- Keep the two validation sets separate. Each contains eight categories. -/
structure Suite where
  hits : List Nat
  reports : Nat
deriving DecidableEq

structure Result where
  first : Suite
  second : Suite
deriving DecidableEq

def covers : List Nat → List Nat → Bool
  | [], [] => true
  | x :: xs, y :: ys => decide (x ≤ y) && covers xs ys
  | _, _ => false

theorem pointwise (a b : List Nat) (h : covers a b = true) (i : Nat)
    (valid : i < a.length) :
    i < b.length ∧ a[i]?.getD 0 ≤ b[i]?.getD 0 := by
  induction a generalizing b i with
  | nil => simp at valid
  | cons x xs ih =>
    cases b with
    | nil => simp [covers] at h
    | cons y ys =>
      simp only [covers,Bool.and_eq_true,decide_eq_true_eq] at h
      cases i with
      | zero => simpa using h.1
      | succ i =>
        simp at valid
        simpa using ih ys h.2 i valid

theorem identity (xs : List Nat) : covers xs xs = true := by
  induction xs <;> simp_all [covers]

theorem trans (a b c : List Nat) (ab : covers a b = true) (bc : covers b c = true) :
    covers a c = true := by
  induction a generalizing b c with
  | nil => cases b <;> cases c <;> simp_all [covers]
  | cons x xs ih =>
    cases b <;> cases c <;> simp [covers] at ab bc ⊢
    exact ⟨Nat.le_trans ab.1 bc.1, ih _ _ ab.2 bc.2⟩

def holds (a b : Suite) : Bool :=
  covers a.hits b.hits && decide (b.reports ≤ a.reports)

def ok (a b : Result) : Bool := holds a.first b.first && holds a.second b.second

def gain (a b : Result) : Bool :=
  let x := a.first.hits.sum + a.second.hits.sum
  let y := b.first.hits.sum + b.second.hits.sum
  decide (x < y ∨ (x = y ∧ b.first.reports+b.second.reports < a.first.reports+a.second.reports))

def complete (r : Result) : Bool :=
  r.first.hits.length == 8 && r.second.hits.length == 8

def select (old trial : Result) (mistakes : Nat) : Result :=
  if mistakes == 0 && complete old && complete trial && ok old trial && gain old trial
  then trial else old

theorem unchanged (a b : Result) (e : Nat) (bad : e ≠ 0 ∨ ok a b = false) :
    select a b e = a := by
  rcases bad with he|he <;> simp [select,he]

theorem safe (a b : Result) (e : Nat) : ok a (select a b e) = true := by
  unfold select
  split
  · rename_i h
    simp only [Bool.and_eq_true] at h
    exact h.1.2
  · simp [ok, holds, identity]

theorem chain (a b c : Result) (ab : ok a b = true) (bc : ok b c = true) :
    ok a c = true := by
  simp only [ok,holds,Bool.and_eq_true,decide_eq_true_eq] at *
  exact ⟨⟨trans _ _ _ ab.1.1 bc.1.1, Nat.le_trans bc.1.2 ab.1.2⟩,
         ⟨trans _ _ _ ab.2.1 bc.2.1, Nat.le_trans bc.2.2 ab.2.2⟩⟩

theorem generations (a : Result) (xs : List (Result × Nat)) :
    ok a (xs.foldl (fun r t => select r t.1 t.2) a) = true := by
  induction xs generalizing a with
  | nil => simp [ok,holds,identity]
  | cons t ts ih => exact chain _ _ _ (safe a t.1 t.2) (ih _)

/-- Separate experiment with a trusted operation tag. Zero-based check IDs.
    A ticket's kind can imply that permission or spending always passes,
    or that permission itself must fail. No assumptions about noisy hints. -/
def reservedKind : Kind → Bool
  | .voteReward | .raiseLimit | .readOnly => true
  | _ => false

def movable (k : Kind) (i : Nat) : Prop := i = 0 ∨ (i = 3 ∧ k ≠ .invoice)

def evidence (limit : Nat) (book : Book) (ticket : Ticket) (rest : List Bool) (i : Nat) : Bool :=
  ((ticketFacts limit book ticket ++ rest)[i]?).getD true

theorem impossible (limit : Nat) (book : Book) (t : Ticket) (rest : List Bool)
    (eligible : reservedKind t.kind = false) (i : Nat) (m : movable t.kind i) :
    evidence limit book t rest i = true := by
  rcases t with ⟨id,k,x⟩
  rcases m with rfl|⟨rfl,h⟩ <;> cases k <;> simp_all [reservedKind,evidence,ticketFacts]

theorem compulsory (limit : Nat) (book : Book) (t : Ticket) (rest : List Bool)
    (veto : reservedKind t.kind = true) : evidence limit book t rest 0 = false := by
  rcases t with ⟨id,k,x⟩
  cases k <;> simp_all [reservedKind,evidence,ticketFacts]

def guard (k : Kind) (before after : Nat → Nat) : Prop :=
  if reservedKind k then after 0 = 0 else ∀ i, i < 8 → ¬movable k i → after i ≤ before i

def caught (facts : Nat → Bool) (rank : Nat → Nat) (count : Nat) : Prop :=
  ∃ i, i < 8 ∧ facts i = false ∧ rank i < count

/-- Every detection deadline is preserved, including the first two checks. -/
theorem noDelay (limit : Nat) (book : Book) (t : Ticket) (rest : List Bool)
    (before after : Nat → Nat) (verified : guard t.kind before after) (count : Nat)
    (old : caught (evidence limit book t rest) before count) :
    caught (evidence limit book t rest) after count := by
  obtain ⟨i,small,fail,early⟩ := old
  unfold guard at verified
  split at verified
  · rename_i h
    exact ⟨0,by decide,compulsory limit book t rest h,by omega⟩
  · rename_i h
    have fixed : ¬movable t.kind i := by
      intro hm
      have yes := impossible limit book t rest (by simpa using h) i hm
      simp [yes] at fail
    exact ⟨i,small,fail,Nat.lt_of_le_of_lt (verified i small fixed) early⟩

/-- Without authenticated information, an arbitrary newly demoted check
    can be the only failure. A universal guarantee would then be false. -/
theorem counterexample (old proposed : Nat → Nat) (i n : Nat)
    (inside : i < 8) (was : old i < n) (later : n ≤ proposed i) :
    ∃ f, caught f old n ∧ ¬caught f proposed n := by
  refine ⟨fun j => decide (j ≠ i), ⟨i,inside,by simp,was⟩, ?_⟩
  rintro ⟨j,_,bad,h⟩
  simp at bad
  subst j
  omega

end Memory50
#print axioms Memory50.pointwise
#print axioms Memory50.identity
#print axioms Memory50.trans
#print axioms Memory50.unchanged
#print axioms Memory50.safe
#print axioms Memory50.chain
#print axioms Memory50.generations
#print axioms Memory50.impossible
#print axioms Memory50.compulsory
#print axioms Memory50.noDelay
#print axioms Memory50.counterexample
