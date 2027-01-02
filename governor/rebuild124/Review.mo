import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={summary:Grid;files:Grid;tests:Grid;paths:Grid;extra:Grid};
 func bit(b:Bool):Int{if(b)1 else 0};
 func count(xs:Grid,filter:Row->Bool):Int{
  var n:Int=0;for(x in xs.values())if(filter(x))n+=1;n
 };
 public func decide(n:Int,r:Int,i:Int,b:Int):Row{
  for(x in [n,r,i,b].values())if(x < -1 or x > 1)return [];
  let m=Int.min(n,Int.min(r,i));
  let consistent=if(b== -1) -1 else m;
  [consistent,bit(m==1 and b==1)]
 };
 public func run(evidenceRows:Grid,tests:Grid,paths:Grid,extra:Grid,context:Row):Result{
  let files=evidenceRows.map<Row,Row>(func(r){
   assert r.size()==6;
   r.concat(decide(r[2],r[3],r[4],r[5]))
  });
  func matches(i:Nat):Int{count(files,func(r){r[i]==1})};
  let evidence:Row=[files.size(),matches(2),matches(3),matches(4),matches(6),
   count(files,func(r){r[6]== -1}),count(files,func(r){r[6]==0}),
   count(files,func(r){r[5]!=0}),matches(7),count(files,func(r){r[5]== -1})];
  func test(k:Nat):Row{[count(tests,func(t){t[k]==t[1]}),count(tests,func(t){t[k]==0})]};
  let total:Row=[tests.size()];
  let scores=total.concat(test(2)).concat(test(3)).concat(test(5)).concat(test(6)).concat([
   count(tests,func(t){t[4] < 10000}),count(tests,func(t){t[4] < 10000 and t[3]==t[1]})]);
  let size:Row=[extra.size(),count(extra,func(t){t[6]==1})];
  func tally(k:Nat):Row{[count(extra,func(t){t[k]==t[1]}),count(extra,func(t){t[6]==1 and t[k]==0})]};
  let external=size.concat(tally(2)).concat(tally(3)).concat(tally(5));
  {summary=[evidence,scores,context,external];files;tests;paths;extra}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.tests else if(k==2)r.paths else if(k==3)r.extra else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.tests).concat(r.paths).concat(r.extra);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI124 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
