namespace Phase87
-- Time and guard invariants. The executable implementation has separate regression tests.
theorem beforeSplit (observed delay duration cutoff : Nat)
    (h : observed + delay + duration < cutoff) :
    observed < cutoff ∧ observed + delay < cutoff := by omega

theorem wholeRelease (origin i cutoff : Nat) (day : i < 21)
    (closed : origin + 21 * 86400 + 25200 < cutoff) :
    origin + i * 86400 + 25200 + 86400 < cutoff := by omega

theorem missingClassKept (p : Nat) (unit : p ≤ 10000) :
    10000 - p ≤ 10000 := by omega

theorem closedFeedback (fitted feedback next : Nat)
    (f : fitted < feedback) (g : feedback < next) : fitted < next := by omega

def decision (prior age size confidence : Nat) : Nat :=
 if prior = 1 then 3 else if prior = 2 then 4 else if age > 120 then 2
 else if size = 1 ∧ confidence ≥ 6000 then 1 else 5

theorem hold (a n c : Nat) : decision 1 a n c = 3 := by rfl
theorem blocked (a n c : Nat) : decision 2 a n c = 4 := by rfl
theorem cannotPromote (p a n c : Nat) (h : decision p a n c = 1) :
 p ≠ 1 ∧ p ≠ 2 ∧ a ≤ 120 ∧ n = 1 ∧ c ≥ 6000 := by
 unfold decision at h
 split at h <;> simp_all
 split at h <;> simp_all
 split at h <;> simp_all

theorem fullDenominator (issued deferred total : Nat) (h : issued + deferred = total) :
    total - issued = deferred ∧ total - deferred = issued := by omega
end Phase87
