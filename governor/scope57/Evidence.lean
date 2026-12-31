import Std
set_option autoImplicit false

namespace ScopeEvidence
abbrev Probe := Fin 16 × Bool
abbrev Candidate := Nat × Nat
def cost (m : Nat) (q : Probe) : Nat :=
  if m.testBit q.1.val = q.2 then 0 else 1
def mistakes (m : Nat) : List Probe → Nat
  | [] => 0
  | q::rest => cost m q + mistakes m rest

def advance (q : Probe) (state : List Candidate) : List Candidate :=
  (state.map fun md => (md.1, md.2 + cost md.1 q)).filter fun md => md.2 ≤ 1

def remaining (state : List Candidate) (transcript : List Probe) :=
  transcript.foldl (fun s q => advance q s) state

theorem staysLive (transcript : List Probe) (state : List Candidate) (m d : Nat)
    (h : (m,d) ∈ state) (budget : d + mistakes m transcript ≤ 1) :
    (m,d + mistakes m transcript) ∈ remaining state transcript := by
  induction transcript generalizing state d with
  | nil => simpa [mistakes,remaining] using h
  | cons q rest ih =>
    simp only [mistakes,← Nat.add_assoc] at budget ⊢
    apply ih (advance q state) (d + cost m q) _ budget
    apply List.mem_filter.mpr
    exact ⟨List.mem_map.mpr ⟨(m,d),h,rfl⟩, by simp; omega⟩

theorem noFalseCertification (choices : List Nat) (transcript : List Probe) (truth result : Nat)
    (inside : truth ∈ choices) (reliable : mistakes truth transcript ≤ 1)
    (agrees : ∀ md ∈ remaining (choices.map fun m => (m,0)) transcript, md.1 = result) :
    truth = result := by
  have h : (truth,0) ∈ choices.map (fun m => (m,0)) := List.mem_map.mpr ⟨truth,inside,rfl⟩
  exact agrees _ (staysLive transcript _ truth 0 h (by simpa using reliable))

def potential (state : List Candidate) : Nat :=
  (state.map fun md => 2 - md.2).sum

theorem drop (q : Probe) (state : List Candidate) :
    potential (advance q state) ≤ potential state ∧
    ((∃ md ∈ state, md.2 ≤ 1 ∧ cost md.1 q = 1) →
      potential (advance q state) < potential state) := by
  induction state with
  | nil => simp [potential,advance]
  | cons md tail ih =>
    have hp : potential (md::tail) = 2 - md.2 + potential tail := by simp [potential]
    have hc : cost md.1 q ≤ 1 := by unfold cost; split <;> decide
    have hadd : potential (advance q (md::tail)) =
        (2 - (md.2 + cost md.1 q)) + potential (advance q tail) := by
      simp [potential,advance,List.filter_cons]
      split <;> simp_all <;> omega
    rw [hp,hadd]
    constructor
    · omega
    · rintro ⟨other,hmem,hgood,hdiff⟩
      rcases List.mem_cons.mp hmem with h|h
      · subst other; omega
      · have hlt := ih.2 ⟨other,h,hgood,hdiff⟩
        omega

#print axioms ScopeEvidence.staysLive
#print axioms ScopeEvidence.noFalseCertification
#print axioms ScopeEvidence.drop
end ScopeEvidence
