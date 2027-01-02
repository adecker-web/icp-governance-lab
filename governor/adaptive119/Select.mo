import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={forecasts:Grid;summary:Grid;tests:Grid;details:[Grid];evidence:[Grid]};
 type Run={forecast:Row;summary:Row;tests:Grid;details:Grid;evidence:Grid};
 func rounded(x:Int,d:Int):Int{
  if(x < 0){(x-d/2)/d} else {(x+d/2)/d}
 };
 func options(x:Row,i:Nat,h:Nat,prev:Int):(Int,Row){
  let d=Array.tabulate<Int>(9,func(j){
   let t=Nat.sub(i,j*7);
   assert x[t]>=0 and x[t-7]>=0;
   x[t]-x[t-7]
  });
  var up=0;var down=0;var k=0;
  while(k < 4){if(d[k] > 0)up+=1 else if(d[k] < 0)down+=1;k+=1};
  let state:Int=if(up+down==0)0 else if(up>=3 and d[0] > 0)1 else if(down>=3 and d[0] < 0)2 else 3;
  let swing=(x[i]-x[i-28])*h;
  (state,[x[i],Int.max(0,x[i]+rounded(swing,28)),Int.max(0,x[i]+rounded(swing,56)),
          Int.max(0,x[i]+d.sort(Int.compare)[4]*(h/7)),prev])
 };
 // Evidence rows hold origin, target, condition, weight, outcome, then five past forecasts.
 public func choose(pool:Grid,levels:Row):(Nat,Grid){
  assert pool.size()<=12 and levels.size()==5;
  let loss=Array.tabulate<Int>(5,func(m){
   var sum:Int=0;
   for(r in pool.values())sum+=r[3]*Int.abs(r[4]-r[5+m]);
   sum
  });
  let details=Array.tabulate<Row>(5,func(m){
   var top:Int=0;
   for(r in pool.values()){
    let gain:Int=Int.abs(r[4]-r[5])-Int.abs(r[4]-r[5+m]);
    top:=Int.max(top,gain*r[3])
   };
   let margin=loss[0]-loss[m]-top;
   let allowed=m==0 or (pool.size()>=4 and margin > 0 and 100*loss[m]<=95*loss[0]);
   [m,levels[m],loss[m],margin,if(allowed)1 else 0]
  });
  var best=0;
  for(m in details.keys())if(details[m][4]==1 and loss[m] < loss[best])best:=m;
  (best,details)
 };
 func evaluate(tests:Grid,k:Nat,h:Nat):Row{
  var wins:Int=0;var ties:Int=0;var hits:Int=0;
  let n:Int=tests.size();assert n*h==168;
  for(r in tests.values()){
   let a=Int.abs(r[6]-r[3]);let b=Int.abs(r[13]-r[3]);
   if(a < b)wins+=1 else if(a==b)ties+=1;
   if(r[7]<=r[3] and r[3]<=r[8])hits+=1
  };
  let sums=Array.tabulate<Int>(6,func(m){
   var s:Int=0;
   for(r in tests.values())s+=Int.abs(r[3]-r[if(m==0)6 else 8+m]);
   s
  });
  let counts=Array.tabulate<Int>(5,func(m){tests.filter(func(r){r[5]==m}).size()});
  let head:Row=[k,h,n];
  head.concat(sums).concat([wins,ties,n-wins-ties,hits]).concat(counts)
 };
 func run(x:Row,k:Nat,h:Nat,matched:Row):Run{
  assert matched.size()==39;
  var history:Grid=[];var tests:Grid=[];var i=87;
  loop{
   let (state,levels)=options(x,i,h,matched[history.size()]);
   let complete=history.filter(func(p){p[0]+h+2<=i});
   var pool:Grid=[];var same:Int=0;
   label pick for(p in complete.reverse().values()){
    if(pool.size() > 0 and p[0]+h > pool[pool.size()-1][0])continue pick;
    let weight:Int=if(p[1]==state){same+=1;2} else 1;
    let head:Row=[p[0],p[0]+h,p[1],weight,x[Int.abs(p[0])+h]];
    pool:=pool.concat([head.concat(p.sliceToArray(2,7))]);
    if(pool.size()==12)break pick
   };
   let (best,details)=choose(pool,levels);
   let selected=levels[best];
   if(i>=185 and Nat.sub(i,185)%h==0){
    let past=complete.map<Row,Nat>(func(p){Int.abs(p[7]-x[Int.abs(p[0])+h])}).sort(Nat.compare);
    assert past.size()>=10;
    let radius:Int=past[(4*(past.size()+1)+4)/5-1];
    let mid:Row=[state,best,selected,Int.max(0,selected-radius),selected+radius];
    let body=mid.concat(levels).concat([pool.size(),same]);
    if(i==353){
     let head:Row=[k,h,1798761600,1798761600+86400*h];
     return {forecast=head.concat(body).concat([pool.size()+same,past.size()]);details;evidence=pool;tests;
             summary=evaluate(tests,k,h)}
    };
    let head:Row=[k,h,i,x[i+h]];
    tests:=tests.concat([head.concat(body)])
   };
   let record:Row=[i,state];
   history:=history.concat([record.concat(levels).concat([selected])]);
   i+=7;assert i<=353
  }
 };
 public func train(rows:Grid,matched:Grid):Result{
  assert rows.size()==354 and matched.size()==18;
  let h:[Nat]=[7,14,28];
  let runs=Array.tabulate<Run>(18,func(j){
   run(rows.map<Row,Int>(func(r){r[j/3]}),j/3,h[j%3],matched[j])
  });
  {forecasts=runs.map<Run,Row>(func(r){r.forecast});summary=runs.map<Run,Row>(func(r){r.summary});
   tests=runs.map<Run,Grid>(func(r){r.tests}).flatten();details=runs.map<Run,Grid>(func(r){r.details});
   evidence=runs.map<Run,Grid>(func(r){r.evidence})}
 };
 public func trace(r:Result,index:Nat):Grid{
  if(index>=18){[]} else r.details[index].concat(r.evidence[index])
 };
 public func errors(r:Result,index:Nat,y:Int):Row{
  if(index>=18 or y < 0 or y > 9007199254740991)return [];
  let f=r.forecasts[index];
  let v=Array.tabulate<Int>(6,func(m){Int.abs(y-f[if(m==0)6 else 8+m])});
  v.concat([if(f[7]<=y and y<=f[8])1 else 0])
 };
 func csv(r:Row):Text{r.map<Int,Text>(Int.toText).values().join(",")};
 public func serial(seal:Text,r:Result):Text{
  let rows=r.forecasts.concat(r.summary).concat(r.details.flatten()).concat(r.evidence.flatten()).concat(r.tests);
  "SSGI119 "#seal#"\n"#rows.map<Row,Text>(csv).values().join("\n")#"\n"
 }
}
