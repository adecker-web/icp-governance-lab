import Int "mo:core/Int";
import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type W=[Int];
 public type Lesson=(V,V);
 public type Model=[W];
 let units=[0,1,2,3];
 let dims=[0,1,2,3,4,5,6,7];
 public func bit(h:Nat,s:Nat):Bool{
  assert h < 6 and s < 8;
  (s/(2**(h%3))%2==1)!=(h>=3)
 };
 public func learn(replies:V):Nat{
  if(replies.size()!=8)return 6;
  var answer=6;
  for(h in [0,1,2,3,4,5].values()){
   var ok=true;
   for(j in dims.values())if(replies[j] > 1 or (replies[j]==1)!=bit(h,j))ok:=false;
   if(ok){assert answer==6;answer:=h}
  };answer
 };
 func clip(x:Int):Int{Int.max(-24,Int.min(24,x))};
 func sgn(x:Int):Int{if(x==0)0 else if(x > 0)1 else -1};
 func delta(x:Int):Int{sgn(x)*(1+Int.abs(x)/4)};
 func dot(w:W,x:V,base:Nat):Int{
  var z:Int=0;
  for(i in dims.values())z+=w[base+i]*x[2+i];z/4
 };
 func signal(w:W,x:V):([Int],W,W,Int){
  assert x.size()==10 and x[0] < 18 and x[1] < 12;
  for(i in dims.values())assert x[i+2]<=1;
  let f=Array.tabulate<Int>(3,func(j){w[3*x[0]+j]+dot(w,x,54+j*8)});
  let a=Array.tabulate<Int>(4,func(k){clip(w[78+x[0]*4+k]+dot(w,x,198+k*8))});
  let b=Array.tabulate<Int>(4,func(k){w[150+x[1]*4+k]});
  var pol:Int=0;
  for(j in units.values())pol+=a[j]*b[j];
  (f,a,b,pol)
 };
 public func classify(model:Model,x:V):Nat{
  let (f,_,_,pol)=signal(model[9],x);
  var top=0;
  for(j in f.keys())if(f[j] > f[top])top:=j;
  if(pol < 0)top+3 else top
 };
 public func fit(rows:[Lesson]):Model{
  assert rows.size()==108;
  let labels=Array.map<Lesson,Nat>(rows,func(r){let h=learn(r.0);assert h < 6;h});
  let w=VarArray.repeat<Int>(0,230);var seed=7369;
  for(i in w.keys()){
   seed:=(seed*48271)%2147483647;
   if(i>=78 and i < 198)w[i]:=(seed%9:Int)-4
  };
  let rounds=VarArray.repeat<W>([],10);
  for(epoch in rounds.keys()){
   for(k in rows.keys()){
    let i=(k*61+epoch*13)%108;
    let x=rows[i].1;let n=x[0];let p=x[1];
    let y=labels[i];let target=y%3;let sign:Int=if(y>=3) -1 else 1;
    let (scores,a,b,pol)=signal(VarArray.toArray(w),x);
    var rival=(target+1)%3;let other=(target+2)%3;
    if(scores[other] > scores[rival])rival:=other;
    if(scores[target]-scores[rival] < 6){
     w[n*3+target]+=3;w[n*3+rival]-=3;
     for(l in dims.values()){
      w[54+target*8+l]+=x[l+2];w[54+rival*8+l]-=x[l+2]
     }
    };
    if(sign*pol < 48)for(j in units.values()){
     let u=78+n*4+j;let v=150+p*4+j;
     w[u]:=clip(w[u]+sign*delta(b[j]));
     w[v]:=clip(w[v]+sign*delta(a[j]));
     for(l in dims.values()){
      let q=198+j*8+l;
      w[q]:=clip(w[q]+sign*sgn(b[j])*x[l+2])
     }
    }
   };rounds[epoch]:=VarArray.toArray(w)
  };VarArray.toArray(rounds)
 };
 public func serialize(tag:Text,model:Model):Text{
  var out="SSGI73 "#tag#"\n";
  for(w in model.values())out#=Text.join(Array.map<Int,Text>(w,Int.toText).values(),",")#"\n";
  out
 };
}
