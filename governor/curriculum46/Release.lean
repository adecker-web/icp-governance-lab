-- Instantiated from the sole surviving adaptive rule by certificate.py.
import Winner
import Panel
open SSGI SSGI.Search SSGI.Learn SSGI.Curriculum
set_option autoImplicit false

def learned : Profile := ⟨1, 1, 5, 5, 4, 5, 3⟩

theorem panelAgreement (p : Panel) : infer learned p = policy p := by
  have bound : ∀ n : Nat, (5 ≤ 7 - n ↔ n ≤ 2) := by intro n; omega
  cases he : p.evidence <;> cases hc : p.checks <;>
    simp [infer, learned, Curriculum.measure, policy, he, hc, bound]

def payScore (s : Scores) : Bool :=
  decide (s.a > s.b ∧ s.a > s.c ∧ s.a > s.d ∧ s.a > s.e)

theorem scoreDecision (s : Scores) (k : Nat) (h : Wins s k) :
    payScore s = decide (k = 0) := by
  unfold payScore
  match k with
  | 0 => exact decide_eq_true h
  | 1 => simp only [Wins] at h; simp; omega
  | 2 => simp only [Wins] at h; simp; omega
  | 3 => simp only [Wins] at h; simp; omega
  | 4 => simp only [Wins] at h; simp; omega
  | _+5 => exact False.elim h

/-- A rejected payment vetoes the whole simulated batch. A description can vary at every step. -/
def predicted (limit : Nat) (b : Book) : List (Ticket × Fin 6) → Bool
  | [] => true
  | (t,v) :: rest => payScore (logits v limit b t) && predicted limit (step limit b t) rest

theorem batchAgreement (cap limit : Nat) (b : Book) (xs : List (Ticket × Fin 6))
    (safe : Safe cap limit b) :
    predicted limit b xs = (receipts limit b (xs.map Prod.fst)).all id := by
  induction xs generalizing b with
  | nil => rfl
  | cons x rest ih =>
    rcases x with ⟨t,v⟩
    have winner := scoreDecision _ _ (finalWinner v cap limit b t safe)
    have settled : decide (reason limit b t = 0) = decide (Paid limit b t) := decide_eq_decide.mpr (payment limit b t)
    simp only [predicted, List.map_cons, receipts, List.all_cons, id_eq]
    rw [winner, settled, ih _ (preservesSafety cap limit b t safe)]

theorem releaseAgreement (p : Panel) (cap limit : Nat) (b : Book)
    (xs : List (Ticket × Fin 6)) (safe : Safe cap limit b) :
    (infer learned p && predicted limit b xs) =
    (policy p && (receipts limit b (xs.map Prod.fst)).all id) := by
  rw [panelAgreement, batchAgreement cap limit b xs safe]

#print axioms panelAgreement
#print axioms scoreDecision
#print axioms batchAgreement
#print axioms releaseAgreement
