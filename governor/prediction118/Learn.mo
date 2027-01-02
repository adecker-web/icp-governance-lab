import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={forecasts:Grid;summary:Grid;tests:Grid;neighbors:[Grid]};
 type Fit={value:Int;raw:Int;trend:Int;size:Nat;matches:Grid};
 type Run={forecast:Row;summary:Row;tests:Grid;neighbors:Grid};
 func rounded(v:Int):Int{if(v < 0){(v-14)/28} else {(v+14)/28}};
 func fit(x:Row,i:Nat,h:Nat):Fit{
  func valid(j:Nat):Bool{x[j]>=0 and x[j-7]>=0 and x[j-28]>=0};
  assert i>=87 and valid(i);
  let short=x[i]-x[i-7];let long=x[i]-x[i-28];
  let orders=Array.tabulate<Nat>(Nat.sub(i,h+27),func(j){j+28})
   .filter(func(j){valid(j) and x[j+h]>=0});
  assert orders.size()>=21;
  let pool=orders.map<Nat,Row>(func(j){
   let d=4*Int.abs(x[j]-x[j-7]-short)+Int.abs(x[j]-x[j-28]-long);
   [j,d,x[j+h]-x[j]]
  }).sort(func(a,b){if(a[1]==b[1])Int.compare(b[0],a[0]) else Int.compare(a[1],b[1])});
  let raw=pool.sliceToArray(0,21).map<Row,Int>(func(r){r[2]}).sort(Int.compare)[10];
  var chosen:Grid=[];
  label pick for(r in pool.values()){
   for(v in chosen.values())if(Int.abs(v[0]-r[0]) < h)continue pick;
   chosen:=chosen.concat([r]);
   if(chosen.size()==7)break pick
  };
  let deltas=Array.tabulate<Int>(7,func(j){if(j < chosen.size())chosen[j][2] else 0});
  {value=Int.max(0,x[i]+deltas.sort(Int.compare)[3]);raw=Int.max(0,x[i]+raw);
   trend=Int.max(0,x[i]+rounded(long*h));size=pool.size();matches=chosen}
 };
 public func errors(prediction:Row,observed:Int):Row{
  if(prediction.size()!=5 or observed < 0)return [];
  for(v in prediction.values())if(v < 0)return [];
  if(prediction[3] > prediction[0] or prediction[4] < prediction[0])return [];
  [Int.abs(prediction[0]-observed),Int.abs(prediction[1]-observed),Int.abs(prediction[2]-observed),
   if(observed>=prediction[3] and observed<=prediction[4])1 else 0]
 };
 func run(x:Row,k:Nat,h:Nat):Run{
  var past:Grid=[];var tests:Grid=[];var i=87;
  var a:Int=0;var b:Int=0;var c:Int=0;var d:Int=0;var wins:Int=0;var ties:Int=0;var hits:Int=0;
  loop {
   let m=fit(x,i,h);
   if(i>=185 and Nat.sub(i,185)%h==0){
    let done=past.filter(func(r){r[0]+h<=i});
    let errorsSeen=done.map<Row,Nat>(func(r){Int.abs(r[1]-x[Int.abs(r[0])+h])}).sort(Nat.compare);
    assert done.size()>=10;
    let radius:Int=errorsSeen[(4*(done.size()+1)+4)/5-1];
    let triple:Row=[m.value,x[i],m.trend,Int.max(0,m.value-radius),m.value+radius];
    if(i==353){
     let n:Int=tests.size();
     assert n*h==168;
     let head:Row=[k,h,1798761600,1798761600+86400*h,x[i]];
     return {forecast=head.concat(triple).concat([m.size,done.size(),m.raw,m.matches.size()]);
      summary=[k,h,n,a,b,c,wins,ties,n-wins-ties,hits,d];tests;neighbors=m.matches}
    };
    assert i+h<=353;
    let actual=x[i+h];
    let e=errors(triple,actual);
    a+=e[0];b+=e[1];c+=e[2];hits+=e[3];d+=Int.abs(m.raw-actual);
    if(e[0] < e[1])wins+=1 else if(e[0]==e[1])ties+=1;
    let head:Row=[k,h,i,actual];
    tests:=tests.concat([head.concat(triple).concat([m.raw])])
   };
   past:=past.concat([[i,m.value]]);i+=7;
   assert i<=353
  }
 };
 public func train(rows:Grid):Result{
  assert rows.size()==354;
  let horizons:[Nat]=[7,14,28];
  let res=Array.tabulate<Run>(18,func(j){
   let k=j/3;
   run(rows.map<Row,Int>(func(r){r[k]}),k,horizons[j%3])
  });
  {forecasts=res.map<Run,Row>(func(r){r.forecast});summary=res.map<Run,Row>(func(r){r.summary});
   tests=res.map<Run,Grid>(func(r){r.tests}).flatten();neighbors=res.map<Run,Grid>(func(r){r.neighbors})}
 };
 public func trace(r:Result,i:Nat):Grid{if(i>=r.neighbors.size()) {[]} else r.neighbors[i]};
 public func score(r:Result,i:Nat,y:Int):Row{
  if(i>=r.forecasts.size() or y > 9007199254740991)return [];
  errors(r.forecasts[i].sliceToArray(5,10),y)
 };
 func csv(r:Row):Text{r.map<Int,Text>(Int.toText).values().join(",")};
 public func serial(seal:Text,r:Result):Text{
  let rows=r.forecasts.concat(r.summary).concat(r.tests).concat(r.neighbors.flatten());
  "SSGI118 "#seal#"\n"#rows.map<Row,Text>(csv).values().join("\n")#"\n"
 }
}
