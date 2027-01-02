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
 public func decide(window:Int,build:Int,overhead:Int,offset:Int):Row{
  for(x in [window,build,overhead,offset].values())if(x < 0 or x > 9007199254740991)return [];
  if(offset >= 3600)return [];
  let n=Int.max(0,Int.min(3600,window-build-overhead));
  [n,bit(offset < n)]
 };
 public func run(evidenceRows:Grid,tests:Grid,paths:Grid,extra:Grid,context:Row):Result{
  let files=evidenceRows.map<Row,Row>(func(r){
   assert r.size()==6;
   r.concat([decide(r[3],r[4],r[5],0)[0]])
  });
  let evidence:Row=[files.size(),count(files,func(r){r[2]==1}),count(files,func(r){r[6]==3600}),
   paths.size(),count(paths,func(r){r[1]== -1}),count(paths,func(r){r[3]==1}),
   count(paths,func(r){r[4]==1}),count(paths,func(r){r[5] > 0}),count(paths,func(r){r[8]==1}),
   extra.size(),count(extra,func(r){r[2]==1})];
  func score(k:Nat):Row{[
   count(tests,func(t){t[k]==t[1]}),count(tests,func(t){t[k]==0 and t[1]!=0}),
   count(tests,func(t){t[k]!=0 and t[1]==0}),count(tests,func(t){t[k]==2})
  ]};
  {summary=[evidence,score(2),score(3),score(4),score(5),score(6),score(7),score(8),context];files;tests;paths;extra}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.tests else if(k==2)r.paths else if(k==3)r.extra else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.tests).concat(r.paths).concat(r.extra);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI125 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
