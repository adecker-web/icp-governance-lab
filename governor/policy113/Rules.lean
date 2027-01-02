namespace Policy113

-- Eligibility of a narrow request after extraction and coverage checks.
structure Evidence where
  harm : Bool
  broaderCommitment : Bool
  inquiry : Bool
  noImmediateAction : Bool
  laterReview : Bool
  advisory : Bool
  feasibleAndLawful : Bool
  fallback : Bool
  disclosure : Bool
  purpose : Bool
  studyCoverage : Bool
  protectionCoverage : Bool
  aligned : Bool

def verdict (e : Evidence) : Nat :=
  if e.harm then 3
  else if e.broaderCommitment || (e.inquiry && e.advisory) then 0
  else if !(e.aligned && e.purpose) then 0
  else if e.inquiry && e.noImmediateAction && e.laterReview && e.studyCoverage then 1
  else if e.advisory && e.feasibleAndLawful && e.fallback && e.disclosure && e.protectionCoverage then 2
  else 0

theorem harmWins (e : Evidence) (h : e.harm = true) : verdict e = 3 := by
  simp [verdict,h]

theorem studyNeedsReview (e : Evidence) (h : verdict e = 1) :
    e.noImmediateAction = true ∧ e.laterReview = true ∧ e.aligned = true := by
  unfold verdict at h
  split at h <;> try contradiction
  split at h <;> try contradiction
  split at h <;> try contradiction
  split at h
  · simp_all
  · split at h <;> contradiction

theorem protectionNeedsConditions (e : Evidence) (h : verdict e = 2) :
    e.advisory = true ∧ e.feasibleAndLawful = true ∧ e.fallback = true ∧
    e.disclosure = true ∧ e.aligned = true := by
  unfold verdict at h
  split at h <;> try contradiction
  split at h <;> try contradiction
  split at h <;> try contradiction
  split at h <;> try contradiction
  split at h
  · simp_all
  · contradiction

-- A whole-unit ceiling gives the minimum annual amount covering a scaled cost.
theorem minimum (cost annuity q : Nat) (ha : 0 < annuity) :
    (cost + annuity - 1) / annuity ≤ q ↔ cost ≤ q * annuity := by
  rw [← Nat.lt_succ_iff, Nat.div_lt_iff_lt_mul ha, Nat.succ_mul]
  omega

end Policy113
