import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
module {
 public type Row=[Nat];
 public type Grid=[Row];
 let e8=100000000;
 let safe=9007199254740991;
 func ceil(n:Nat,d:Nat):Nat{n/d+(if(n%d==0)0 else 1)};
 func gap(a:Nat,b:Nat):Nat{Nat.sub(Nat.max(a,b),Nat.min(a,b))};
 func med(a:Nat,b:Nat,c:Nat):Nat{Nat.max(Nat.min(a,b),Nat.min(c,Nat.max(a,b)))};
 func quote(r:Row):Nat{Nat.max(r[1],r[2])};
 func sum(v:Row):Nat{var s=0;for(n in v.values())s+=n;s};
 public func count(rows:Grid,at:Nat):Row{
  var opened=0;var closed=0;var unknown=0;
  for(r in rows.values()){
   if(r[0] > 0 and r[0]<=at)opened+=1;
   if(r[1] > 0 and r[1]<=at and r[2]==3)closed+=1;
   if(r[2]==0)unknown+=1;
  };
  [rows.size(),opened,closed,unknown]
 };
 public func fee(scope:Row,cost:Nat,bps:Nat):Row{
  if(cost==0 or cost > 100000000000000 or bps==0 or bps > 10000 or scope[1]==0 or scope[2]==0)return [];
  let a=ceil(cost*10000,scope[1]*bps);let b=ceil(cost*10000,scope[2]*bps);
  if(a > safe or b > safe)return [];
  [a,b]
 };
 public func price(group:Grid,periods:Nat,x:Nat,floor:Nat):Row{
  let rate=Nat.max(x,floor);
  if(periods==0 or periods > 60 or x==0 or floor==0 or rate > 10000000 or group.size()==0 or group.size() > 64)return [];
  var total=0;var lo=0;var hi=0;
  for(v in group.values()){
   if(v.size()!=4 or v[0]==0 or v[0] > 10000 or v[1]==0 or v[1] > v[2] or v[2] > 100000000 or v[0]*14!=v[3]*12)return [];
   let units=v[0]*periods;total+=units;lo+=units*v[1];hi+=units*v[2];
  };
  let upper=ceil(hi*e8,rate);
  if(hi > safe or upper > safe)return [];
  [total,lo,hi,lo*e8/rate,upper]
 };
 // Historical provider payments scaled by the share of proposed slots.
 func scale(group:Grid,r:Row,periods:Nat):Nat{
  var s=0;var j=3;
  for(v in group.values()){
   s+=r[j]*quote(r)*periods*v[0]/(v[3]*e8);j+=1;
  };s
 };
 public func run(group:Grid,h:Grid,scope:Row,swap:Row,filed:Nat,periods:Nat):Grid{
  assert h.size()==12 and group.size()==9 and swap[1]==swap[2]+swap[3];
  var n=0;
  let totals=h.map<Row,Nat>(func(r){
   if(r[0]+600 < filed)n+=1;
   assert r.size()==group.size()+3;
   sum(Array.tabulate<Nat>(group.size(),func(j){r[j+3]}))
  });
  assert n>=3;
  let last=h[n-1];
  let proxy=med(scale(group,h[n-3],periods),scale(group,h[n-2],periods),scale(group,last,periods));
  let losses=VarArray.repeat<Nat>(0,4);
  let trials=VarArray.repeat<Row>([],9);
  // Learn the winning model using earlier losses only. Compute the loss
  // separately for each provider before adding across providers.
  var i=0;
  while(i < 9){
   let a=h[i];let b=h[i+1];let c=h[i+2];let y=h[i+3];
   let rate=Nat.max(c[2],med(a[1],b[1],c[1]));
   var best=0;
   if(losses[1] < losses[0])best:=1;
   if(losses[2] < losses[best])best:=2;
   let result=VarArray.repeat<Nat>(0,10);
   result[0]:=totals[i+3];result[9]:=best;
   var j=3;
   while(j < y.size()){
    let f=[c[j],(a[j]+b[j]+c[j])/3,med(a[j]*quote(a),b[j]*quote(b),c[j]*quote(c))/rate];
    var k=0;
    while(k < 4){
     let p=f[if(k==3)best else k];let e=gap(p,y[j]);
     result[1+k]+=p;result[5+k]+=e;losses[k]+=e;
     k+=1
    };
    j+=1
   };
   trials[i]:=result.toArray();i+=1
  };
  let first:Grid=[scope,swap,price(group,periods,last[1],last[2]),
   [proxy,last[1],last[2],n,h.size()*group.size(),sum(totals)],losses.toArray(),totals];
  first.concat(trials.toArray())
 };
 func csv(v:Row):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(seal:Text,g:Grid):Text{
  "SSGI115 "#seal#"\n"#g.map<Row,Text>(csv).values().join("\n")#"\n"
 }
}
