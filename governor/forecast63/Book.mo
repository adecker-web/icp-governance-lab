import M "Model";
import F "Frozen";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";

module {
  public type Filing = {id:Nat;at:Nat;topic:Nat};
  type Pending = {day:Nat;k:Nat;issued:Nat;x:M.X;var cursor:Nat;var first:?Filing;var lost:Bool};
  public type State = {
    base:M.Hist;updates:M.Hist;var counts:[Nat];var items:[Pending];
    var wire:Text;var last:Nat;var scans:Nat;var lastSlot:Nat;
    var latest:?Filing;var managed:?Filing;origin:Nat;var missed:Nat;
  };
  public func slot(t:Nat) : Nat { Nat.sub(t,68400)/86400 };
  public func start(t:Nat) : State {
    {base=M.fit();updates=M.empty();var counts=[0,0];var items=[];
     var wire="SSGI63 " # F.tag # " " # Nat.toText(slot(t)) # "\n";var last=0;var scans=0;
     var latest=null;var managed=null;var lastSlot=0;origin=slot(t);var missed=0}
  };
  public func management(topic:Nat) : Bool {topic==8 or topic==17};
  public func emit(s:State,nums:[Nat]){
    let fields=Array.map<Nat,Text>(nums,Nat.toText);
    s.wire #= Text.join(fields.values(),",") # "\n"
  };
  // A subset cannot arrive before its superset. Cap its CDF at each
  // horizon. Keep the unfettered model and all controls in the same record.
  public func constrain(probs:[Nat],all:[Nat]) : [Nat] {
    var subset = 0;var broad = 0;var prev = 0;
    Array.tabulate<Nat>(5,func(i){
      subset += probs[i];broad += all[i];
      let upper=Nat.min(subset,broad);
      let m=Nat.sub(upper,prev);prev:=upper;m
    })
  };
  func issue(s:State,k:Nat,t:Nat,latest:Filing,prior:Filing,all:[Nat]) : [Nat] {
    let day=slot(t);
    let x=M.context(k,t,prior.at,latest.topic);
    let probs=M.predict(s.base,s.updates,x);
    let bound=if (k==0) probs else all;
    let record=Array.concat<Nat>(probs,constrain(probs,bound));
    emit(s,Array.concat<Nat>([1,day,k,t,latest.id,latest.topic,latest.at,prior.id,prior.at,s.counts[k]],record));
    let r:Pending={day;k;issued=t;x;var cursor=0;var first=null;var lost=false};
    s.items := Array.concat<Pending>(s.items,[r]);probs
  };
  func settle(s:State,r:Pending,t:Nat,from:Nat){
    while (r.cursor < 4 and from >= r.issued+M.horizons[r.cursor]+600) {
      let deadline=r.issued+M.horizons[r.cursor];
      let (flag,id,at,topic) : (Nat,Nat,Nat,Nat) = if (r.lost) (2,0,0,0) else switch (r.first) {
        case (?a) {if (a.at <= deadline) (1,a.id,a.at,a.topic) else (0,0,0,0)};
        case null (0,0,0,0)
      };
      emit(s,[2,r.day,r.k,r.cursor,t,flag,id,at,topic]);
      r.cursor += 1;
      if (r.cursor == 4 and not r.lost) {
        let y=switch (r.first) {case null 4;case (?a) M.bin(Nat.sub(a.at,r.issued))};
        M.observe(s.updates,r.x,y);
        s.counts := if (r.k==0) [s.counts[0]+1,s.counts[1]] else [s.counts[0],s.counts[1]+1]
      }
    }
  };
  // Input is a validated newest-first snapshot with the prior watermark in view,
  // or a fresh snapshot after an explicit loss of coverage.
  public func scan(s:State,rows:[Filing],anchored:Bool,from:Nat,t:Nat):Bool{
    assert rows.size() > 0 and t >= from and from >= s.last;
    let old=s.wire.size();
    let floor=switch(s.latest){case null 0;case (?r) r.id};
    let latest=rows[0];
    assert latest.id >= floor and latest.at <= t;
    let gap=s.last > 0 and (not anchored or t > s.last+7200);
    if (gap) {
      s.missed+=1;emit(s,[3,t,s.last]);
      for (r in s.items.values()) if (r.first==null) r.lost:=true
    };
    var seen=false;
    for (a in rows.values()){
      if (not seen and management(a.topic)) {s.managed:=?a;seen:=true};
      if (a.id > floor) for (r in s.items.values()){
        if (not r.lost and a.at > r.issued and a.at <= r.issued+604800 and (r.k==0 or management(a.topic))){
          // Newest first. Retain the earliest filing, breaking ties on ID.
          switch (r.first) {
            case null r.first:=?a;
            case (?v) {if (a.at < v.at or (a.at==v.at and a.id < v.id)) r.first:=?a}
          }
        }
      }
    };
    if (not anchored and not seen) s.managed:=null;
    s.latest:=?latest;
    for (r in s.items.values()) settle(s,r,t,from);
    s.items:=Array.filter<Pending>(s.items,func(r){r.cursor < 4});
    let d=slot(t);
    if (d > s.lastSlot and d < s.origin+90) {
      switch (s.managed) {
        case (?prior) {let all=issue(s,0,t,latest,latest,[]);ignore issue(s,1,t,latest,prior,all);s.lastSlot:=d};
        case null {}
      }
    };
    s.scans+=1;s.last:=t;
    old != s.wire.size()
  };
};
