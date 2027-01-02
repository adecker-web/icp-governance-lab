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
  let tests=cases;
  let ranks=Array.tabulate<Row>(11,func(i){
   let set=if(i < 3)files else if(i < 7)tests else extra;
   let k=if(i < 3)i else (i+1)%4;
   paired(set,k,context[i*2],context[i*2+1])
  });
  let retrieval=Array.tabulate<Row>(3,func(k){
   var hits:Int=0;var rr:Int=0;
   for(t in files.values()){
    let pos=t[14+k];
    assert pos >= 1 and pos <= t[13] and ((pos==1)==(t[17+k]==t[0]));
    if(pos==1)hits+=1;
    rr+=1000000/pos;
   };
   [hits,rr]
  });
  let paths=history.map<Row,Row>(func(t){
   assert t.size()==14 and t[13] < t[2] and t[3]+1209600 <= context[26] and t[10]>=5;
   func forecast(k:Nat):Int{
    assert 0 <= t[k] and t[k] <= t[k+1];
    10000*(t[k]+1)/(t[k+1]+2)
   };
   t.concat([forecast(7),forecast(9),forecast(11)])
  });
  func loss(j:Nat):Int{
   var total:Int=0;
   for(t in paths.values()){let d=t[j]-10000*t[5];total+=d*d};
   total
  };
  let later:Row=[paths.size(),count(paths,func(t){t[5]==1}),loss(14),loss(15),loss(16)];
  let m=ranks[2];
  func leads(k:Nat):Bool{
   let alt=ranks[k];
   m[6] > alt[7] and m[1]-m[2] >= alt[1]-alt[2] and retrieval[2][0] >= retrieval[k][0]
  };
  func holds(k:Nat):Bool{
   ranks[k+2][4] > ranks[k+3][4] and ranks[k+2][4] >= ranks[k][4]
  };
  let verdict:Row=[if(leads(0) and leads(1))1 else 0,if(holds(3) and holds(7))1 else 0];
  {summary=ranks.concat(retrieval).concat([later,verdict,context]);files;tests;paths;extra}
 };
 public func rows(r:Result,k:Nat):Grid{
  if(k==0)r.files else if(k==1)r.tests else if(k==2)r.paths else if(k==3)r.extra else []
 };
 public func serial(seal:Text,r:Result):Text{
  let all=r.summary.concat(r.files).concat(r.tests).concat(r.paths).concat(r.extra);
  let lines=all.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI129 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
