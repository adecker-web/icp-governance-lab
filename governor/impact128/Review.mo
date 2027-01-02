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
 // Check each published cut and compute the entire range over alternate tie orders.
 func paired(rows:Grid,k:Nat,cut:Int,key:Int):Row{
  let j=7+2*k;
  var wins:Int=0;var losses:Int=0;var hits:Int=0;var cost:Int=0;
  var higher:Int=0;var matched:Int=0;var same:Int=0;var other:Int=0;
  var last=0;
  for(t in rows.values()){
   if(t[j+1] > t[j])wins+=1 else if(t[j+1] < t[j])losses+=1;
   if(t[j+1] > cut)higher+=1;
   if(t[j+1]==cut)same+=1;
   if(t[j]==cut)other+=1;
   for(n in [0,1].values()){
    if(t[j+n]==cut and t[5+n]==key)last+=1;
    if(t[j+n] > cut or (t[j+n]==cut and t[5+n] <= key)){
     if(n==1)hits+=1 else cost+=1;
     if(t[j+n]==cut)matched+=1
    }
   }
  };
  assert last==1 and hits+cost==rows.size()/2;
  [rows.size(),wins,losses,rows.size()-wins-losses,hits,cost,
   higher+Int.max(0,matched-other),higher+Int.min(matched,same)]
 };
 public func run(files:Grid,cases:Grid,history:Grid,extra:Grid,context:Row):Result{
  let tests=cases.map<Row,Row>(func(t){
   assert t.size()==9 and Int.abs(t[1])==1 and t[3]>=t[5] and t[2]>=t[6];
   assert (t[5]+t[6])%2==0 and t[7] > 0;
   func amount(x:Int):Int{x*100000000/t[7]};
   let low=t[3]+(if(t[1]==1)t[5] else -(t[5]+t[6])/2);
   let high=low+(if(t[1]==1)t[2] else 0);
   assert amount(t[3])==t[4] and low>=0 and amount(high)<=t[8] and t[4]<=t[8];
   t.concat([amount(low)-t[4],amount(high)-t[4]])
  });
  let paths=history.map<Row,Row>(func(t){
   assert t.size()==8;
   if(t[3] < 0 or t[6] <= 0)t.concat([-1,-1,0]) else {
    let pos=t[3]%t[6];t.concat([0,pos,if(pos==0)0 else 1])
   }
  });
  func effect(d:Int):Row{
   var n:Int=0;var days:Int=0;var low:Int=0;var high:Int=0;
   for(t in tests.values())if(d==0 or d==t[1]){
    n+=1;days+=t[2];low+=t[9];high+=t[10]
   };
   [d,n,days,low,high]
  };
  var seen:Int=0;for(t in paths.values())seen+=t[4];
  let sns:Row=[paths.size(),count(paths,func(t){t[2]==2}),
   count(paths,func(t){t[1] > 0 and t[1] < t[7]}),count(paths,func(t){t[1] > t[7]}),
   seen,count(paths,func(t){t[10]==1})];
  let ranks=Array.tabulate<Row>(4,func(i){paired(if(i < 2)files else extra,i%2,context[2*i],context[2*i+1])});
  {summary=ranks.concat([effect(-1),effect(1),effect(0),sns,context]);files;tests;paths;extra}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.tests else if(k==2)r.paths else if(k==3)r.extra else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.tests).concat(r.paths).concat(r.extra);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI128 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
