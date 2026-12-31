-- Statements about the public definitions. Performance is measured separately.
namespace Outlook64

theorem cutoff (priorStart cutoff target : Nat)
    (done : priorStart + 604800 ≤ cutoff) (gap : cutoff + 259200 = target) :
    priorStart + 604800 < target := by omega

theorem disjoint (start t : Nat) (early : t < start + 604800) :
    ¬ (start + 604800 ≤ t) := by omega

theorem rollbackOrder (oldStep newStep oldAt newAt : Nat)
    (lower : newStep < oldStep) (later : oldAt < newAt) :
    ¬ (newStep = oldStep ∨ oldAt = newAt) := by omega

theorem reconcile (opening closing burned issued : Int)
    (flow : issued = closing - opening + burned) :
    closing = opening + issued - burned := by omega

theorem baseCase (issued burned : Int) :
    issued - 0 + 0 - burned = issued - burned := by omega

theorem breakEven (issued avoided costs burns : Int) :
    issued - avoided + costs - burns ≤ 0 ↔ issued + costs - burns ≤ avoided := by omega

theorem obligations (issued avoided costs burns : Int)
    (limited : avoided ≤ issued) (excess : burns < costs) :
    0 < issued - avoided + costs - burns := by omega

theorem cuts (issued costs burns a b : Int) (more : a ≤ b) :
    issued - b + costs - burns ≤ issued - a + costs - burns := by omega

theorem wholeUnits (product needed : Nat) :
    product / 10000 ≥ needed ↔ product ≥ 10000 * needed := by omega

theorem advisory (prior ready : Bool) (approved : (prior && ready) = true) :
    prior = true := by cases prior <;> simp_all

end Outlook64
#print axioms Outlook64.cutoff
#print axioms Outlook64.disjoint
#print axioms Outlook64.rollbackOrder
#print axioms Outlook64.reconcile
#print axioms Outlook64.baseCase
#print axioms Outlook64.breakEven
#print axioms Outlook64.obligations
#print axioms Outlook64.cuts
#print axioms Outlook64.wholeUnits
#print axioms Outlook64.advisory
