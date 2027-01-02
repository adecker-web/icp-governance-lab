import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 // Fit the companion glossary reader in the Lab. The independent whole-sentence
 // head uses fixed-point coefficients fitted off-chain from the same 120 texts.
 public func fit(xs:Grid):Grid{
  assert xs.size()==120;
  Array.tabulate<Row>(6,func(a){
   Array.tabulate<Int>(150,func(j){
    var s:Int=0;var i=20*a;
    while(i < 20*a+20){s+=xs[i][j];i+=1};s
   })
  })
 };
 public func distances(m:Grid,x:Row,scale:Int):Row{
  if(x.size()!=150)return [];
  for(j in x.keys())if(x[j] < 0 or (j < 144 and x[j] > 2048) or (j>=144 and x[j] > 2))return [];
  m.map<Row,Int>(func(c){
   var total:Int=0;
   for(j in x.keys()){let diff=(c[j]-20*x[j])*(if(j < 144)1 else scale);total+=diff*diff};
   total
  })
 };
 public func classify(m:Grid,x:Row):Int{
  if(x.size()!=1152)return -1;
  for(z in x.values())if(Int.abs(z) > 1024)return -1;
  var best=0;var high:Int=0;
  for(i in m.keys()){
   let w=m[i];var s=w[1152];
   for(j in x.keys())s+=x[j]*w[j];
   if(i==0 or s > high){best:=i;high:=s}
  };
  best
 };
 public func critique(rows:Grid,base:Nat):Grid{
  if(base>=rows.size())return [];
  let v=rows[base];let n=v.size();
  if(n < 2 or n > 4)return [];
  let wins=VarArray.repeat<Nat>(0,n);
  let worst=VarArray.repeat<Int>(0,n);
  let where=VarArray.repeat<Nat>(0,n);
  let rival=VarArray.repeat<Nat>(0,n);
  for(i in rows.keys()){
   let r=rows[i];
   if(r.size()!=n)return [];
   for(a in r.keys()){
    var b=if(a==0)1 else 0;
    for(j in r.keys())if(j!=a and r[j] > r[b])b:=j;
    let lead=r[a]-r[b];
    if(lead > 0)wins[a]+=1;
    if(i==0 or lead < worst[a]){worst[a]:=lead;where[a]:=i;rival[a]:=b}
   }
  };
  var firm:Int= -1;var start:Int= -1;var hedge:Int= -1;
  let regret=Array.tabulate<Int>(n,func(i){Int.max(0,-worst[i])});
  for(a in v.keys()){
   var first=true;var safe=true;
   for(b in v.keys())if(b!=a){
    if(v[a]<=v[b])first:=false;
    if(regret[a]>=regret[b])safe:=false
   };
   if(first)start:=a;
   if(safe)hedge:=a;
   if(wins[a]==rows.size())firm:=a
  };
  Array.tabulate<Row>(n+1,func(i){
   if(i==0)return [start,firm,hedge,rows.size()];
   let a=Nat.sub(i,1);
   [v[a],wins[a],regret[a],worst[a],where[a],rival[a]]
  })
 };
 // Exact discounted sums. Divide once, toward zero, at hundredth-ICP resolution.
 public func stress(x:Row):Grid{
  if(x.size()!=12)return [];
  for(z in x.values())if(z < 0 or z > 1_000_000_000)return [];
  if(x[0] < 1 or x[0] > 20 or x[1] < 1 or x[1] > 20)return [];
  let years=Int.min(x[0],x[1]);
  let ratios:Row=[100,50,125];
  let sets=Array.tabulate<Grid>(3,func(k){
   let q:Int=100+5*k;
   var y:Int=0;var pow:Int=1;var den:Int=1;var ann:Int=0;var first:Int=0;
   while(y < years){
    pow*=100;den*=q;ann:=ann*q+pow;
    first:=if(y==0)100 else first*q;y+=1
   };
   func values(o:Nat):Row{
    Array.tabulate<Int>(12,func(j){
     let b=ratios[j/4];let c:Int=if(j%4 < 2)100 else 150;
     let flow=if(j%2==0)ann else ann-first;
     (x[o+2]*b*flow-(x[o+1]*c+x[o+3]*100)*ann-x[o]*c*den)/den
    })
   };
   [values(2),values(6)]
  });
  Array.tabulate<Row>(432,func(i){
   let vs=sets[i/144];[0,vs[0][(i/12)%12],vs[1][i%12]]
  })
 };
 public func supply(paths:Grid):Grid{
  critique(paths.map<Row,Row>(func(v){v.map<Int,Int>(func(s){v[0]-s})}),0)
 };
 func csv(v:Row):Text{v.map<Int,Text>(Int.toText).values().join(",")};
 func lines(t:Grid):Text{t.map<Row,Text>(csv).values().join("\n")#"\n"};
 public func serial(lock:Text,m:Grid,s:[Grid],p:[Grid]):Text{
  var w="SSGI114 "#lock#"\n"#lines(m);
  for(g in s.values())w#=lines(g);
  for(g in p.values())w#=lines(g);
  w
 }
}
