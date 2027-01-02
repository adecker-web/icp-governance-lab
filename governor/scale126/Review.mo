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
 public func run(files:Grid,cases:Grid,history:Grid,extra:Grid,context:Row):Result{
  let tests=cases.map<Row,Row>(func(t){
   assert t.size()==8;
   t.concat(decide(t[4],t[5],t[6],t[7]))
  });
  let paths=history.map<Row,Row>(func(t){
   assert t.size()==11;
   t.concat([prob(t[5],t[6]),prob(t[7],t[8]),prob(t[9],t[10])])
  });
  let held=files.filter(func(t){t[2]==2});
  let accuracy:Row=[held.size()].concat(Array.tabulate<Int>(11,func(i){
   count(held,func(t){t[1]==t[6+i]})
  })).concat([count(held,func(t){t[8]==t[12]}),count(held,func(t){t[10]==t[14]})]);
  func loss(k:Nat):Int{
   var total:Int=0;
   for(t in paths.values()){let diff=t[k]-10000*t[4];total+=diff*diff};total
  };
  let risk:Row=[paths.size(),count(paths,func(t){t[4]==1}),loss(11),loss(12),loss(13)];
  func score(k:Nat):Row{[
   count(tests,func(t){t[3]==0 and t[k]==1}),count(tests,func(t){t[3]==1 and t[k]!=1}),
   count(tests,func(t){t[k]==1}),count(tests,func(t){t[k]==0})
  ]};
  let valid=count(tests,func(t){t[3]==1});
  {summary=[accuracy,risk,[tests.size(),valid],score(4),score(8),score(9),[0,valid,0,tests.size()],context];
   files;tests;paths;extra}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.tests else if(k==2)r.paths else if(k==3)r.extra else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.tests).concat(r.paths).concat(r.extra);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI126 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
