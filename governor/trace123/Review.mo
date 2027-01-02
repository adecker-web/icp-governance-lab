import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={summary:Grid;files:Grid;installs:Grid;cases:Grid};
 func bit(b:Bool):Int{if(b)1 else 0};
 func count(xs:Grid,filter:Row->Bool):Int{
  var n:Int=0;for(x in xs.values())if(filter(x))n+=1;n
 };
 // A conflict remains visible even when a different source is unavailable.
 public func decide(n:Int,b:Int,p:Int,executed:Int):Row{
  if(n < -1 or n > 1 or b < -1 or b > 1 or p < -1 or p > 1 or executed < 0 or executed > 1)return [];
  let pre=Int.min(n,b);
  [pre,bit(pre==1 and p==1 and executed==1)]
 };
 func roll(xs:Grid):Row{
  [xs.size(),count(xs,func(r){r[2]==r[1]}),count(xs,func(r){r[3]==r[1]}),
   count(xs,func(r){r[4]==1}),count(xs,func(r){r[5]==1}),count(xs,func(r){r[12]==1}),
   count(xs,func(r){r[12]== -1}),count(xs,func(r){r[6]==1}),count(xs,func(r){r[13]==1}),
   count(xs,func(r){r[15]==1}),count(xs,func(r){r[9]==1}),count(xs,func(r){r[11]==1 and r[9]==0}),
   count(xs,func(r){r[8] > 0})]
 };
 public func run(programs:Grid,machines:Grid,cases:Grid):Result{
  let files=programs.map<Row,Row>(func(r){
   assert r.size()==12;
   let d=decide(r[4],r[5],r[6],r[9]);
   let copies=count(machines,func(m){m[3]==r[0]});
   r.concat(d).concat([copies,bit(d[1]==1 and r[7]==1 and r[8] > 0)])
  });
  let installs=machines.map<Row,Row>(func(m){
   let matches=count(files,func(r){r[0]==m[3] and r[13]==1});
   m.concat([bit(matches==1)])
  });
  let later=Array.filter<Row>(files,func(r){r[0] > 139000});
  let other:Row=[installs.size(),count(installs,func(r){r[2]==1}),count(installs,func(r){r[4]==1}),
    cases.size(),count(cases,func(r){r[3]==1}),count(cases,func(r){r[1]==1 and r[2]==0 and r[4]==2})];
  {summary=[roll(files),roll(later),other];files;installs;cases}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.installs else if(k==2)r.cases else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.installs).concat(r.cases);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI123 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
