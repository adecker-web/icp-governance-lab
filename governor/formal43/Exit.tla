----------------------------- MODULE Exit -----------------------------
EXTENDS Naturals, FiniteSets

\* SSGI proposal only. A verified final decision is an external precondition.
\* Each named claim has a fixed recipient, amount and source book.
CONSTANT Fault
VARIABLES live, staking, locked, rewards, owed, paid, inFlight, used, mint, burn, cash
vars == <<live, staking, locked, rewards, owed, paid, inFlight, used, mint, burn, cash>>
Tickets == {"principal","maturity","nICP","cICP","provider","reviewer"}
NewTokens == {"maturity"}
Work == {"provider","reviewer"}
Amount(t) == IF t \in {"principal","provider"} THEN 2 ELSE 1
Init == /\ live = FALSE /\ staking = TRUE /\ locked = TRUE /\ rewards = TRUE
        /\ owed = [t \in Tickets |-> Amount(t)]
        /\ paid = [t \in Tickets |-> 0]
        /\ inFlight = {} /\ used = {} /\ mint = 0 /\ burn = 0 /\ cash = 3
Cutover == /\ ~live /\ live' = TRUE /\ staking' = FALSE /\ locked' = FALSE
           /\ rewards' = (Fault = 1)
           /\ UNCHANGED <<owed,paid,inFlight,used,mint,burn,cash>>
Start(t) == /\ live /\ t \notin inFlight
            /\ (t \notin used \/ (Fault = 2 /\ t = "principal" /\ paid[t] = Amount(t)))
            /\ inFlight' = inFlight \cup {t}
            /\ UNCHANGED <<live,staking,locked,rewards,owed,paid,used,mint,burn,cash>>
Retry(t) == /\ t \in inFlight
            /\ inFlight' = inFlight \ {t}
            /\ UNCHANGED <<live,staking,locked,rewards,owed,paid,used,mint,burn,cash>>
Commit(t) ==
  LET source == IF Fault = 3 /\ t = "nICP" THEN "cICP" ELSE t
      x == Amount(t)
  IN /\ t \in inFlight
     /\ inFlight' = inFlight \ {t}
     /\ used' = used \cup {t}
     /\ paid' = [paid EXCEPT ![t] = @ + x]
     /\ owed' = [owed EXCEPT ![source] = 0]
     /\ mint' = mint + (IF t \in NewTokens \/ (Fault = 4 /\ t = "principal") THEN x ELSE 0)
     /\ cash' = IF t \in Work THEN cash - x ELSE cash
     /\ burn' = burn + (IF Fault = 5 /\ t = "provider" THEN x ELSE 0)
     /\ UNCHANGED <<live,staking,locked,rewards>>
Next == Cutover \/ (\E t \in Tickets : Start(t) \/ Retry(t) \/ Commit(t))
        \/ (used = Tickets /\ UNCHANGED vars)
Spec == Init /\ [][Next]_vars
ExitTerms == live => (~staking /\ ~locked /\ ~rewards)
SingleUse == /\ used \intersect inFlight = {} /\ \A t \in Tickets : paid[t] <= Amount(t)
Backing == \A t \in Tickets : paid[t] + owed[t] = Amount(t)
Issuance == mint + owed["maturity"] = Amount("maturity")
Funding == cash + paid["provider"] + paid["reviewer"] + burn = 3
Full_Invariant == ExitTerms /\ SingleUse /\ Backing /\ Issuance /\ Funding
Incomplete == used /= Tickets
=============================================================================
