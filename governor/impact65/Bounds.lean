-- Implications of explicit modeling assumptions, independent of empirical accuracy.
namespace Impact65

theorem noLookahead (t filed : Nat) (mature : t + 604800 < filed) :
    t < filed ∧ t + 604800 ≠ filed := by omega

theorem beforeDecision (issued receipt vote : Nat) (order : issued ≤ receipt)
    (early : receipt < vote) : issued < vote := by omega

theorem staged (a b : Nat) (inc : a < b) :
    a < (a+b+1)/2 ∧ (a+b+1)/2 ≤ b := by omega

theorem reduced (a b : Nat) (step : a + 1 < b) :
    (a+b+1)/2 < b := by omega

theorem splitExposure (a b : Nat) (inc : a ≤ b) :
    (a+b+1)/2 - a + (b - (a+b+1)/2) = b - a := by omega

-- Observed large and small events plus the two missing sets of potential outcomes.
theorem partialID (yl ys nl ns largeOnSmall smallOnLarge : Int)
    (a : 0 ≤ largeOnSmall) (b : largeOnSmall ≤ ns)
    (c : 0 ≤ smallOnLarge) (d : smallOnLarge ≤ nl) :
    yl - ys - nl ≤ (yl + largeOnSmall) - (ys + smallOnLarge) ∧
    (yl + largeOnSmall) - (ys + smallOnLarge) ≤ yl - ys + ns := by omega

theorem unidentifiedSign (yl ys nl ns : Int)
    (a : 0 ≤ yl) (b : yl ≤ nl) (c : 0 ≤ ys) (d : ys ≤ ns) :
    yl - ys - nl ≤ 0 ∧ 0 ≤ yl - ys + ns := by omega

theorem protectedFloor (gross room awards floor : Nat) (bound : room + floor ≤ gross) :
    floor ≤ gross - min room awards := by omega

theorem unlock (liquid locked moved : Nat) (h : moved ≤ locked) :
    liquid + moved + (locked - moved) = liquid + locked := by omega

theorem improves (gross avoid cost burn demand : Int) :
    gross - avoid + cost - demand < gross - burn ↔ cost + burn < avoid + demand := by omega

theorem floorPreventsFlat (gross avoid cost demand room : Int)
    (within : avoid ≤ room) (short : demand < gross - room + cost) :
    0 < gross - avoid + cost - demand := by omega

theorem enoughBurn (scaled gross : Nat) :
    gross ≤ scaled / 10000 ↔ gross * 10000 ≤ scaled := by omega

end Impact65
#print axioms Impact65.noLookahead
#print axioms Impact65.beforeDecision
#print axioms Impact65.staged
#print axioms Impact65.reduced
#print axioms Impact65.splitExposure
#print axioms Impact65.partialID
#print axioms Impact65.unidentifiedSign
#print axioms Impact65.protectedFloor
#print axioms Impact65.unlock
#print axioms Impact65.improves
#print axioms Impact65.floorPreventsFlat
#print axioms Impact65.enoughBurn
