import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={summary:Grid;files:Grid;tests:Grid;paths:Grid;extra:Grid};
 func count(xs:Grid,keep:Row->Bool):Int{
  var n:Int=0;for(x in xs.values())if(keep(x))n+=1;n
 };
 public func decide(a:Int,p:Int,c:Int,r:Int):Row{
  for(x in [a,p,c].values())if(x < -1 or x > 1)return [];
  if(r!=0 and r!=1)return [];
  let base:Int=if(a== -1 or p== -1 or c== -1) -1 else if(a==1 and p==1 and c==1)1 else 0;
  [base,if(base==1 and r==0)0 else base]
 };
 func prob(y:Int,n:Int):Int{
  assert 0 <= y and y <= n;
  10000*(y+1)/(n+2)
 };
 func paired(rows:Grid,k:Nat):Row{
  let j=7+2*k;
  let wins=count(rows,func(t){t[j] < t[j+1]});
  let losses=count(rows,func(t){t[j] > t[j+1]});
  // The ranking is over the 2N presented descriptions. Keys do not encode labels.
  func selected(t:Row,m:Nat):Bool{
   var rank=0;
   for(u in rows.values()){
    for(n in [0,1].values()){
     if(u[j+n] > t[j+m] or (u[j+n]==t[j+m] and u[5+n] < t[5+m]))rank+=1;
    }
   };
   rank < rows.size()/2
  };
  let hits=count(rows,func(t){selected(t,1)});
  let cost=count(rows,func(t){selected(t,0)});
  assert hits+cost==rows.size()/2;
  [rows.size(),wins,losses,rows.size()-wins-losses,hits,cost]
 };
 public func run(files:Grid,cases:Grid,history:Grid,extra:Grid,context:Row):Result{
  let tests=cases.map<Row,Row>(func(t){
   assert t.size()==7;
   t.concat(decide(t[3],t[4],t[5],t[6]))
  });
  let paths=history.map<Row,Row>(func(t){
   assert t.size()==9;
   t.concat([prob(t[5],t[6]),prob(t[7],t[8])])
  });
  func loss(k:Nat):Int{
   var total:Int=0;
   for(t in paths.values()){let diff=t[k]-10000*t[4];total+=diff*diff};total
  };
  let risk:Row=[paths.size(),count(paths,func(t){t[4]==1}),loss(9),loss(10)];
  func score(k:Nat):Row{[
   count(tests,func(t){t[2]==0 and t[k]==1}),count(tests,func(t){t[2]==1 and t[k]!=1}),
   count(tests,func(t){t[k]==1}),count(tests,func(t){t[k]==0}),count(tests,func(t){t[k]== -1})
  ]};
  let valid=count(tests,func(t){t[2]==1});
  let ranks=Array.tabulate<Row>(8,func(i){paired(if(i < 4)files else extra,i%4)});
  {summary=ranks.concat([risk,[tests.size(),valid],score(7),score(8),context]);files;tests;paths;extra}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.tests else if(k==2)r.paths else if(k==3)r.extra else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.tests).concat(r.paths).concat(r.extra);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI127 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
