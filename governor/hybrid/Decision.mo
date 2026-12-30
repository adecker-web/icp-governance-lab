import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Text "mo:core/Text";
import Array "mo:core/Array";
import R "../rapid/Rules";
import J "../rapid/Journal";
import P "../src/Policy";
import M "../src/Motions";
import C "../specialist/Checks";
import Cards "Cards";

module {
  public type Budget={at:Nat64;event:Nat64;rounds:Nat64;pool:Nat64;paid:Nat64;supply:Nat;
    metricsAt:Nat64;staked:Nat64;locked:Nat64;maturity:Nat64};
  public let none:Budget={at=0;event=0;rounds=0;pool=0;paid=0;supply=0;metricsAt=0;staked=0;locked=0;maturity=0};
  public type Row=J.Row and {card:Nat;refs:[Nat64];prompt:Text;evidence:Text;context:Text;source:Text;topic:Text;
    facts:Text;control:Text;reason:Text;request:Text;call:Text;explanation:Text;budget:Budget};
  public type Page={
    opened:Nat64;finish:Nat64;close:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;backlog:Bool;
    count:Nat;failedJobs:Nat;waiting:Nat;unstamped:Nat;active:Nat64;model:Text;registry:R.State;budget:Budget;
    issues:[Text];items:[Row];history:Nat;version:Text
  };
  let n=Nat64.toText;
  let t=Nat.toText;
  let policy="https://docs.internetcomputer.org/references/nns-proposal-types/";
  let engineRule="https://github.com/dfinity/ic/blob/268b728a18514a7b532c329559dfe8287ec89664/rs/registry/canister/src/mutations/do_update_standard_engine_replica_version.rs";
  let economics="https://docs.internetcomputer.org/concepts/network-economics/";
  type Context={topic:Text;context:Text;source:Text};
  func knowledge(card:Nat):Context{
    if(card==13)return {topic="Standard Engines";context="A rollout may change direction while retaining the pair. A new pair requires a settled fleet and a matching starting release.";source=engineRule};
    if(card<=3 or card==11)return {topic="Subnet release";context="Check the elected version and distinct earlier executions. An execution record cannot establish sustained health.";source="https://docs.internetcomputer.org/concepts/evolution-scaling/"};
    if(card==4 or card==5)return {topic="Code installation";context="Compare the declared module digest with the action. Matching values still require an independent build and rollback review.";source=policy};
    if(card==6)return {topic="Voting rights";context="A motion signals a preference. Check who could override the decision, how dissent is represented and how accrued maturity is treated.";source="https://docs.internetcomputer.org/concepts/governance/"};
    if(card==7)return {topic="Economics";context="Distinguish the available reward budget, distributed maturity and minted ICP. A change in one does not establish a change in the others.";source=economics};
    if(card==8)return {topic="Infrastructure";context="Check the allocation and the effect of losing one operator or site. Node counts alone do not measure independent control.";source=policy};
    if(card==9)return {topic="Deployment";context="A release election and a deployment are distinct actions. Check scope, recovery and independently verified build evidence.";source=policy};
    {topic="Policy review";context="Check the exact action, affected parties, potential capture and reversibility. A motion by itself cannot establish implementation.";source=policy}
  };
  func draft(x:J.Row,budget:Budget,card:Nat,refs:[Nat64],prompt:Text,evidence:Text,facts:Text,control:Text,reason:Text,request:Text):Row{
    let k=knowledge(card);
    {x with budget;card;refs;prompt;evidence;facts;control;reason;request;topic=k.topic;source=k.source;
      context=k.context;call="Abstain";explanation="No completed model review. Withhold the hybrid recommendation."}
  };
  public func isConflict(s:Text):Bool{s=="Split changed" or s=="Start mismatch" or s=="Identical releases"};
  public func engine(x:J.Row,refs:[Nat64],budget:Budget):Row{
    let a=x.prior.pair;let b=x.requested;let s=x.signal;
    let known=s=="Compatible" or isConflict(s);
    let evidence=R.packet(if(known)a else R.blank,b);
    let facts=if(known)"Prior "#a.old#" to "#a.next#" at "#t(a.bp)#" bp. Requested "#b.old#" to "#b.next#" at "#t(b.bp)#" bp."
      else "The proposal could not be paired with an unambiguous, current registry state.";
    let canonical=b.bp%100==0 and x.title=="Update "#t(b.bp/100)#"% of Cloud Engines to replica version "#P.cut(b.next,7);
    let dwell=x.prior.changed!=0 and x.prior.changed<=x.filed and x.filed-x.prior.changed>=7200;
    let candidate=s=="Compatible" and a.bp > 0 and a.bp < 10000 and b.bp > a.bp and b.bp<=a.bp+2000
      and a.old==b.old and a.next==b.next and dwell and canonical;
    let control=if(isConflict(s))"Reject" else if(candidate)"Support" else "Abstain";
    let reason=if(s=="Split changed")"The fleet was split. The proposed pair differs from the pair in progress."
      else if(s=="Start mismatch")"The requested starting release differs from the settled release."
      else if(s=="Identical releases")"The submitted old and new releases are identical."
      else if(s=="Concurrent")"Other deployments or incomplete scan coverage could change the starting state."
      else if(not known)"The record was unavailable, unverified or already closed."
      else if(candidate)"This continues the same pair by at most 20 percentage points after two hours, with a matching title."
      else if(b.bp < a.bp and b.old==a.old and b.next==a.next)"A decrease using the same pair is permitted. A rollback still needs incident and recovery evidence."
      else "The transition is compatible but exceeds the limited continuation mandate or lacks matching scope and timing evidence.";
    draft(x,budget,13,refs,"Review a Standard Engine transition.",evidence,facts,control,reason,
      if(isConflict(s))"Confirm the current registry entry and correct the proposed pair before retrying."
      else "Check release election, fleet health and rollback readiness independently. Compatibility alone cannot establish safety.")
  };
  public func general(x:J.Row,c:P.Case,history:[P.Reference],budget:Budget):Row{
    let e=C.assess(c,history);
    let card=e.card;
    let advice=P.assess(c,if(c.action==P.rollout)0 else 5,0,history);
    let audited=if(c.action=="Motion" and not c.truncated)M.audit(c.summary)else null;
    let badTable=switch audited{case(?v)not v.consistent;case null false};
    let proven=card==2 or card==4 or badTable;
    let control=if(proven)"Reject" else if(card==0)"Support" else "Abstain";
    let reason=if(card==0)"The canonical single-subnet scope matches an election and three distinct peers with at least two hours of history."
      else if(card==1)"The release lacks the required verified election or three qualifying peer executions."
      else if(card==3)"Earlier execution of this release failed. Recovery evidence is required."
      else if(card==11)"The release and its target could not be verified against the required text."
      else advice.reason;
    let evidence=Cards.text[card];
    let facts=switch audited{
      case(?v)t(v.providers)#" providers, "#t(v.racks)#" racks, "#t(v.mainnet)#" mainnet nodes and "#t(v.optional)#" optional engine nodes. Arithmetic "#(if(v.consistent)"reconciles." else "conflicts.");
      case null {if(c.action==P.rollout)"Subnet "#c.target#". Release "#c.version#"."
        else if(c.action=="Install Code")"Target "#c.target#". Module digest "#c.digest#"."
        else if(c.truncated)"Partial input. Review the full proposal." else "Public action type · "#c.action}
    };
    let title=if(c.title=="")c.action else c.title;
    let prompt=title#"\n"#P.cut(c.summary,300);
    let req=if(c.action==P.rollout)"Inspect release health, operator impact and the rollback plan." else advice.request;
    draft({x with signal=if(badTable)"Allocation mismatch" else if(card==4)"Digest mismatch" else if(card==2)"Target mismatch"
      else if(card==0)"Staged continuation" else "Review required"},budget,card,e.refs,prompt,evidence,facts,control,reason,req)
  };
  public func finish(x:Row,s:J.Score):Row{
    let eligible=x.example or (x.initial==1 and x.deadline > s.at and x.deadline > x.issued);
    let agree=s.stance==0 and s.check==0 and s.risk==0 and s.margin>=20;
    let call=if(not eligible)"Abstain" else if(x.control=="Reject")"Reject" else if(x.control=="Support" and agree)"Support" else "Abstain";
    let explanation=if(not eligible)"The open review window was unavailable. No directional recommendation."
      else if(call=="Reject")"An explicit conflict takes priority. The model cannot waive it."
      else if(call=="Support")"The rule permits this narrowly scoped continuation and the model agrees. Verify health before acting."
      else if(x.control=="Support")"The second check did not confirm the continuation. Escalate for review."
      else "The evidence does not authorize a directional recommendation. The model cannot expand that authority.";
    {x with score=s;call;explanation}
  };
  // Length-prefix all free text. A rule receipt is independent of any later score and outcome.
  func field(s:Text):Text{t(s.size())#":"#s};
  public func statement(x:Row,slow:Bool,model:Text):Text{
    let b=x.budget;
    let data=[J.statement(x,slow,model),x.action,x.topic,x.context,x.source,x.prompt,x.evidence,x.facts,
      t(x.card),Text.join(Array.map<Nat64,Text>(x.refs,n).values(),","),x.control,x.reason,x.request,
      n(b.at),n(b.event),n(b.rounds),n(b.pool),n(b.paid),t(b.supply),n(b.metricsAt),n(b.staked),n(b.locked),n(b.maturity),
      if(slow)x.call else "",if(slow)x.explanation else ""];
    "ssgi8.1|"#Text.join(Array.map<Text,Text>(data,field).values(),"")
  }
}
