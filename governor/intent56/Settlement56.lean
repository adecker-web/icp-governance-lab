import Exit
set_option autoImplicit false

namespace SSGI
-- Hypothetical interpretation that freezes settlement of pre-existing entitlements.
def freezeOldClaims (t : Ticket) : Ticket :=
  match t.kind with
  | .convert => { t with kind := .readOnly }
  | _ => t

theorem bothPassTheSafetyTest (cap budget : Nat) (b : Book) (ts : List Ticket)
    (h : Safe cap budget b) :
    (Safe cap budget (run budget b ts) ∧ Preserves b (run budget b ts)) ∧
    (Safe cap budget (run budget b (ts.map freezeOldClaims)) ∧
     Preserves b (run budget b (ts.map freezeOldClaims))) :=
  ⟨allHistories cap budget b ts h, allHistories cap budget b (ts.map freezeOldClaims) h⟩

theorem bothStopNewVotingRewards (budget id x : Nat) (b : Book) :
    let t : Ticket := ⟨id,.voteReward,x⟩
    step budget b t = b ∧ step budget b (freezeOldClaims t) = b :=
  ⟨(reserved budget id x b).1,(reserved budget id x b).1⟩

theorem frozenDueNeverChanges (budget : Nat) (b : Book) (ts : List Ticket) :
    (run budget b (ts.map freezeOldClaims)).due = b.due := by
  induction ts generalizing b with
  | nil => rfl
  | cons t ts ih =>
    change (run budget (step budget b (freezeOldClaims t)) (ts.map freezeOldClaims)).due = b.due
    rw [ih]
    rcases t with ⟨id,k,x⟩
    cases k <;> simp only [freezeOldClaims,step] <;> split <;> try rfl
    all_goals split <;> rfl

theorem distinguishBySettlement (budget id x : Nat) (b : Book)
   (unused : id ∉ b.used) (valid : x ≤ b.due) (positive : 0 < x) :
    let t : Ticket := ⟨id,.convert,x⟩
    (step budget b t).due = b.due - x ∧
    (step budget b t).issued = b.issued + x ∧
    step budget b (freezeOldClaims t) = b ∧
    (step budget b t).due < (step budget b (freezeOldClaims t)).due := by
  simp [step, freezeOldClaims, unused, valid]
  omega

def sample : Book := ⟨0,0,1,0,0,0,0,0,0,0,[]⟩
def claim : Ticket := ⟨7,.convert,1⟩
example : Safe 1 0 sample := by simp [Safe, sample]
#eval [(step 0 sample claim).due,(step 0 sample claim).issued]
#eval [(step 0 sample (freezeOldClaims claim)).due,(step 0 sample (freezeOldClaims claim)).issued]
#print axioms SSGI.bothPassTheSafetyTest
#print axioms SSGI.bothStopNewVotingRewards
#print axioms SSGI.frozenDueNeverChanges
#print axioms SSGI.distinguishBySettlement
end SSGI
