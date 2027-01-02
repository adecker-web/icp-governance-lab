import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Paths "../paths80/Paths";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public type Head={n:Nat;w:[Int];bias:Int;norm:Nat};
 public func fit(examples:Matrix):Head{
  let n=examples.size()/2;
  assert n==30;
  let sum=VarArray.repeat<Nat>(0,576);
  let direction=VarArray.repeat<Int>(0,576);
  for(i in examples.keys()){
   let h=examples[i];assert h.size()==576;
   for(j in h.keys()){
    assert h[j]<=2048;
    sum[j]+=h[j];
    if(i%2==0)direction[j]-=h[j] else direction[j]+=h[j]
   }
  };
  var bias:Int=0;var norm=0;
  for(j in sum.keys()){
   let w=direction[j];bias+=w*sum[j];norm+=Int.abs(w*w)
  };
  assert norm > 0;
  {n;w=direction.toArray();bias;norm}
 };
 func distinct(a:V):Nat{
  var n=0;
  for(i in a.keys()){
   var first=true;
   for(j in a.keys())if(j < i and a[j]==a[i])first:=false;
   if(first)n+=1
  };n
 };
 func peak(a:V):Nat{
  var best=0;
  for(v in a.values()){
   var n=0;
   for(w in a.values())if(w==v)n+=1;
   best:=Nat.max(n,best)
  };best
 };
 public func review(m:Head,x:V,h:V,p:Matrix):V{
  if(x.size()!=54 or h.size()!=576)return [0];
  for(i in x.keys()){
   let v=x[i];
   if(v > 100000000 or ((i < 3 or i>=47) and v > 2) or
    (i>=5 and i<=8 and v > 1) or (i==9 and v > 10000))return [0]
  };
  let branch=x[11];
  if(branch!=0 and branch!=2 and branch!=3)return [0];
  let paths=Paths.run(p);
  if(paths.size()!=4 or paths[branch].size()==0)return [0];
  let path=paths[branch];let op=p[if(branch==3)3 else 2];
  let target=if(op[0]==0)op[3] else if(op[0]==1)op[1] else Nat.sub(p[1].size()+op[1],op[2]);
  func seats(i:Nat):V{x.sliceToArray(i,i+7)};
  let families=seats(12);let provider=peak(seats(19));let control=peak(seats(26));
  let before=seats(33);let now=seats(40);
  var drift=0;var yes:V=[];
  for(i in families.keys()){
   if(x[47+i]==1)yes:=yes.concat([families[i]]);
   if(now[i]!=before[i])drift+=1
  };
  let f=distinct(families);let diversity=distinct(yes);
  let concentration=peak(now);let was=peak(before);
  var missing=false;
  for(i in x.keys())if(i>=12 and i < 47 and x[i]==0)missing:=true;
  let gate=if(x[0]==2 or x[1]==2)2 else if(x[3] > x[4])3 else
   if(x[5]+x[6]+x[7]+x[8] > 0)4 else
   if(x[0]!=1 or x[1]!=1 or x[2]!=1 or missing)1 else
   if(f < 4 or provider > 2 or control > 2)5 else
   if(yes.size() < 5 or diversity < 3)6 else if(x[9] < 1000)7 else
   if(drift>=3 and concentration>=4 and concentration > was)8 else
   if(path[0]!=1 or path[1]!=0 or path[2]!=0)9 else if(target!=x[10])10 else 0;
  var z:Int= -m.bias;
  for(j in h.keys()){
   if(h[j] > 2048)return [0];
   z+=m.w[j]*h[j]*2*m.n
  };
  let steps=if(gate!=0 and z>=0)Int.abs(z)/m.norm+1 else 0;
  let adjusted=if(z>=steps*m.norm)1 else 0;
  let reason=if(gate!=0)gate else if(adjusted==1)0 else 11;
  [1,reason,if(z>=0)1 else 0,steps,adjusted,target,f,provider,control,yes.size(),diversity,drift,concentration,was,path[0],path[1],path[2]]
 };
 public func market(b:V):Matrix{
  let rows=VarArray.repeat<V>([],Nat.sub(b.size(),30));
  let loss=[var 0,0,0];var positive=0;var n=0;
  for(i in rows.keys()){
   let t=i+30;
   if(t > 60){
    let r=rows[n];let j=r[0];assert j+30 < t;
    let y=if(b[j+30]+b[Nat.sub(j,30)] > 2*b[j])10000 else 0;
    positive+=y/10000;n+=1;
    for(k in loss.keys()){
     let d=Int.abs((r[k+1]:Int)-y);loss[k]+=d*d
    }
   };
   let recent=if(b[t]+b[i+16] > 2*b[i+23])6500 else 3500;
   let rate=10000*(1+positive)/(2+n);
   let w=Array.tabulate<Nat>(3,func(j){1000000000000/(100000000+loss[j])});
   let q=(5000*w[0]+rate*w[1]+recent*w[2])/(w[0]+w[1]+w[2]);
   rows[i]:=[t,5000,rate,recent,q,n,w[0],w[1],w[2]]
  };rows.toArray()
 }
}
