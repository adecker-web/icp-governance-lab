import Array "mo:core/Array";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Selector "../adaptive119/Select";

module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={forecasts:Grid;summary:Grid;tests:Grid;details:[Grid];evidence:[Grid]};
 type Run={forecast:Row;summary:Row;tests:Grid;details:Grid;evidence:Grid};
 func rounded(x:Int,d:Int):Int{if(x < 0){(x-d/2)/d} else {(x+d/2)/d}};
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
 // Column 2 is the pattern-weighted score. Column 3 removes the pattern bonus.
 public func fit(pool:Grid,levels:Row):Grid{
  assert levels.size()==5 and pool.size()<=12;
  Array.tabulate<Row>(5,func(m){
   var weighted:Int=16;var plain:Int=16;var loss:Int=0;
   for(p in pool.values()){
    let w=p[3];assert w==1 or w==2;
    let e=Int.abs(p[5+m]-p[4]);
    var won:Int=0;
    for(j in levels.keys())if(m!=j){
     let other=Int.abs(p[5+j]-p[4]);
     if(e < other)won+=2 else if(e==other)won+=1
    };
    weighted+=w*won;plain+=won;loss+=w*e
   };
   [m,levels[m],weighted,plain,loss]
  })
 };
 public func weighted(details:Grid,col:Nat):Int{
  var total:Int=0;var sum:Int=0;
  for(r in details.values()){
   let w=if(col==0)1 else r[col];assert w > 0;
   total+=w;sum+=w*r[1]
  };
  rounded(sum,total)
 };
 func score(f:Row,y:Int):Row{
  let e=Array.tabulate<Int>(8,func(m){Int.abs(y-f[10+m])});
  e.concat([if(f[8]<=y and y<=f[9])1 else 0])
 };
 func evaluate(tests:Grid,k:Nat,h:Nat):Row{
  let n=tests.size();assert n*h==168;
  let scored=tests.map<Row,Row>(func(r){score(r,r[3])});
  let sums=Array.tabulate<Int>(9,func(j){
   var total:Int=0;
   for(r in scored.values())total+=r[j];
   total
  });
  let head:Row=[k,h,n];head.concat(sums)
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
   let details=fit(pool,levels);
   let value=weighted(details,2);
   if(i>=185 and Nat.sub(i,185)%h==0){
    let past=complete.map<Row,Nat>(func(p){Int.abs(p[7]-x[Int.abs(p[0])+h])}).sort(Nat.compare);
    assert past.size()>=10;
    let radius:Int=past[(4*(past.size()+1)+4)/5-1];
    let selected=levels[Selector.choose(pool,levels).0];
    let points=details.map<Row,Int>(func(r){r[2]});
    let total:Int=20*(4+pool.size()+same);
    var sum:Int=0;
    for(p in points.values()){assert p>=16 and 5*p < 2*total;sum+=p};
    assert sum==total;
    let body:Row=[state,pool.size(),same,past.size(),Int.max(0,value-radius),value+radius,
     value,levels[4],selected,weighted(details,0),levels.sort(Int.compare)[2],levels[0],levels[1],weighted(details,3)];
    let data=body.concat(points).concat([total]);
    if(i==353){
     let head:Row=[k,h,1798761600,1798761600+86400*h];
     return {forecast=head.concat(data);details;evidence=pool;tests;summary=evaluate(tests,k,h)}
    };
    let head:Row=[k,h,i,x[i+h]];tests:=tests.concat([head.concat(data)])
   };
   let record:Row=[i,state];
   history:=history.concat([record.concat(levels).concat([value])]);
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
  score(r.forecasts[index],y)
 };
 func csv(r:Row):Text{r.map<Int,Text>(Int.toText).values().join(",")};
 public func serial(seal:Text,r:Result):Text{
  let rows=r.forecasts.concat(r.summary).concat(r.details.flatten()).concat(r.evidence.flatten()).concat(r.tests);
  "SSGI120 "#seal#"\n"#rows.map<Row,Text>(csv).values().join("\n")#"\n"
 }
}
