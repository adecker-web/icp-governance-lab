import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Text "mo:core/Text";
import P "../src/Policy";
import H "../hybrid/Decision";
import J "../rapid/Journal";
import R "../rapid/Rules";
import L "Learn";
import C "Cautions";

module {
  public type Row=H.Row and {
    group:Nat;long:Bool;recentFailure:Nat64;index:Nat;chance:Nat;cohort:Nat;roll:Nat;
    historyCount:Nat;incident:Nat64;advice:Text;focus:Nat;resolvedAt:Nat64;observedDecision:Nat64
  };
  public type Signal={id:Nat64;pair:R.Pair;at:Nat64;seen:Nat64;failure:Bool};
  public type Page={
    opened:Nat64;finish:Nat64;close:Nat64;clock:Nat64;lastScan:Nat64;scans:Nat;gaps:Nat;missed:Nat;backlog:Bool;
    count:Nat;failedJobs:Nat;waiting:Nat;unstamped:Nat;active:Nat64;model:Text;registry:R.State;budget:H.Budget;
    issues:[Text];items:[Row];history:Nat;version:Text;fit:Text;alerts:[Signal];daily:[H.Budget];
    uncertain:[Nat64];pending:Nat;loss:Nat64;through:Nat64
  };
  public func group(a:Text):Nat{
    if(a==P.rollout)0 else if(a=="Deploy GuestOS To Some API Boundary Nodes")1 else if(a==P.election)2
    else if(a==R.engine)3 else if(a=="Install Code")4 else if(a=="Change Subnet Membership")5
    else if(a=="Deploy HostOS To Some Nodes")6 else 7
  };
  let n=Nat64.toText;
  let t=Nat.toText;
  public func create(x:H.Row,long:Bool,latest:Nat64,prior:[L.Incident]):Row{
    let g=if(x.engine)3 else group(x.action);
    let recent=if(latest > 0 and latest < x.filed and x.filed-latest<=2_592_000)latest else (0:Nat64);
    let conflict=x.engine and H.isConflict(x.signal);
    let index=g*8+(if(recent==0)0 else 4)+(if(long)2 else 0)+(if(conflict)1 else 0);
    let unknown=x.action=="Motion" or x.action=="Unclassified action" or x.signal=="Late or closed" or
      (x.engine and not conflict and x.signal!="Compatible");
    let chance=if(unknown)0 else if(x.example)L.testFailure[index] else L.failure[index];
    var count=0;var issue:Nat64=0;var last:Nat64=0;
    var cohort=3;var focus=8;var prompt=x.prompt;var evidence=x.evidence;
    let a=x.prior.pair;let b=x.requested;
    if(x.engine){
      let same=a.old==b.old and a.next==b.next;
      let elapsed=if(x.prior.changed > 0 and x.prior.changed < x.filed)x.filed-x.prior.changed else (0:Nat64);
      // No replays, pending actions, later versions or future failures enter memory.
      for(v in prior.values()){
        if(v.id < x.id and v.at < x.filed and v.at > 0 and R.valid(b) and (v.pair.next==b.next or v.pair.old==b.next)){
          count+=1;
          if(v.failure and v.at > last){issue:=v.id;last:=v.at};
          if(not v.failure and v.pair.next==b.next and v.pair.bp==0 and v.at > last){
            for(u in prior.values())if(not u.failure and u.at < v.at and u.pair.old==v.pair.old and u.pair.next==v.pair.next and u.pair.bp > 0){issue:=v.id;last:=v.at}
          }
        }
      };
      if(x.signal=="Compatible" and b.bp > (if(same)a.bp else 0) and (not same or elapsed > 0))
        cohort:=if(not same)0 else if(elapsed < 7200)1 else 2;
      focus:=if(conflict)4 else if(x.signal!="Compatible")6 else if(same and b.bp < a.bp)2
        else if(issue!=0)5 else if(not same or b.bp<=a.bp or b.bp > a.bp+2000 or elapsed==0)3
        else if(cohort==1)1 else if(x.control!="Support")6 else if(b.bp==10000)7 else 0;
      prompt:="Engine review. Previous "#t(a.bp)#" bp. Requested "#t(b.bp)#" bp. Elapsed "#n(elapsed/60)#" minutes. Prior actions "#t(count)#".";
      if(not R.valid(a) or not R.valid(b))prompt:="Engine review. Release state unavailable. Prior actions "#t(count)#".";
      evidence:=C.cards[focus]
    };
    let roll=if(cohort>=3)0 else if(x.example)L.testRoll[cohort] else L.roll[cohort];
    let advice=if(x.control=="Support" and (chance==0 or chance>=500 or roll>=400 or issue!=0))"Abstain" else x.control;
    {x with group=g;long;recentFailure=recent;index;chance;cohort;roll;historyCount=count;incident=issue;
       advice;focus;prompt;evidence;resolvedAt=if(x.executed!=0 or x.failed!=0)x.seen else (0:Nat64);
       observedDecision=if(x.decided!=0)x.seen else (0:Nat64)}
  };
  public func finish(x:Row,s:J.Score):Row{
    let y=H.finish(x,s);
    let call=if(x.advice=="Abstain")"Abstain" else y.call;
    let explanation=if(x.advice!=x.control)"An elevated estimate, unavailable forecast or prior incident blocks support. Inspect the evidence independently."
      else if(y.call=="Abstain" and x.advice=="Support")"The critic did not confirm support. Review service health and the cost of delaying this step."
      else y.explanation;
    {x with score=s;call;explanation}
  };
  public func statement(x:Row,slow:Bool,model:Text):Text{
    // Commit independently to the early forecast and the later language review.
    let common=H.statement(x,slow,model);
    Text.join(["ssgi9.1",L.version,if(x.engine)"1" else "0",t(x.group),if(x.long)"1" else "0",n(x.recentFailure),t(x.index),t(x.chance),
      t(x.cohort),t(x.roll),t(x.historyCount),n(x.incident),x.advice,t(x.focus),common].values(),"|")
  }
}
