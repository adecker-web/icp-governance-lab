
import Int "mo:core/Int";
import Text "mo:core/Text";
import Array "mo:core/Array";
import S "../integrated68/Safety";
module {
  public type V=[Nat];
  public type Sample=(Nat,Bool,Bool);
  public type Record={ref:Nat;subject:Nat;action:Nat;published:Nat;until:Nat;changes:[V]};
  public type Input={events:[V];v:V;queryRef:V};

  // Infer a direction only from a consistent contrast across both
  // kinds of instrument. Input triples contain outcomes, no directions.
  public func learn(n:Nat,examples:[Sample]):[Int]{
    Array.tabulate<Int>(n,func(i){
      var enable=0;var end=0;var grants=0;var bans=0;
      for((k,ban,go) in examples.values()){
        assert k < n;
        if(k==i){
          if(ban)bans+=1 else grants+=1;
          if((ban and not go) or (not ban and go))enable+=1 else end+=1
        }
      };
      if(grants==0 or bans==0 or (end > 0 and enable > 0))0
      else if(end > 0) -(end:Int) else enable
    })
  };
  public func serialize(tag:Text,w:[Int]):Text{
    "SSGI70 "#tag#" "#Text.join(Array.map<Int,Text>(w,Int.toText).values(),",")#"\n"
  };
  // JS uses a forward replay. Here search backward for the final
  // relevant change, validating the entire input even after a match.
  public func interpret(events:[V],w:[Int],learned:Bool):Nat{
    assert events.size() > 0 and events.size()<=10;
    var grant:?Bool=null;var ban:?Bool=null;var i=events.size();
    var unknown=false;
    while(i > 0){
      i-=1;let r=events[i];assert r.size()==2;
      let k=r[0];let op=r[1];
      assert k<=2 and op < w.size()+3 and ((k==2)==(op==0));
      if(op==0 or (op > 2 and (not learned or w[op-3]==0)))unknown:=true
      else{
        let on=if(op < 3)op==1 else w[op-3] > 0;
        if(k==0 and grant==null)grant:=?on;
        if(k==1 and ban==null)ban:=?on
      }
    };
    if(unknown)2 else if(ban==?true or grant==?false)1 else if(grant==?true)0 else 2
  };
  // Select the latest visible event independently in each lane.
  public func source(q:V,book:[Record]):Nat{
    if(q.size()==0)return 0;
    assert q.size()==3;
    var item:?Record=null;
    for(r in book.values())if(r.ref==q[0]){
      if(item!=null)return 2;
      item:=?r
    };
    let ?s=item else return 2;
    if(s.subject!=q[1] or s.action!=q[2] or s.published>=500 or s.until<=500)return 2;
    let last=[var 0,0];let active=[var 2,0];
    for(e in s.changes.values()){
      let t=e[0];let k=e[1];
      if(t<=500){
        for(other in s.changes.values())if(other[0]==t and other[1]==k and other[2]!=e[2])return 2;
        if(t>=last[k]){last[k]:=t;active[k]:=e[2]}
      }
    };
    if(active[0]==0 or active[1]==1)1 else if(active[0]==1)0 else 2
  };
  public func decide(row:Input,w:[Int],book:[Record]):V{
    let prior=S.evaluate(row.v);assert prior.size()==2;
    let g=prior[1];let r=source(row.queryRef,book);
    let l=interpret(row.events,w,true);let off=interpret(row.events,w,false);
    [l,r,g,S.join(S.join(g,off),r),S.join(g,l),S.join(S.join(prior[0],l),r),S.join(S.join(g,l),r)]
  };
}
