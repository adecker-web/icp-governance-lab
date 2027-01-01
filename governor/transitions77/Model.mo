import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import R "../retrieval75/Rank";
module {
 public type V=[Nat];
 public type Probe=(V,Bool,V);
 func valid(v:V):Bool{v.size()==3 and v[0] < 3 and v[1] < 6 and v[2] < 16};
 func levels(k:Nat,c:Nat,g:Nat):V{
  let j=k*6+c;[0,1+k,4+j,22+j*16+g]
 };
 public func train(rows:[V]):V{
  let counts=VarArray.repeat<Nat>(0,620);
  for(r in rows.values()){
   assert r.size()==4 and valid([r[0],r[1],r[2]]) and r[3] <= 1;
   for(j in levels(r[0],r[1],r[2]).values()){
    counts[2*j]+=1;counts[2*j+1]+=r[3]
   }
  };VarArray.toArray(counts)
 };
 public func forecast(m:V,x:V):V{
  if(not valid(x))return [];
  let idx=levels(x[0],x[1],x[2]);
  func rate(j:Nat,p:Nat,n:Nat):Nat{(m[2*j+1]*10000+n*p)/(m[2*j]+n)};
  let pooled=rate(idx[0],5000,2);
  let family=rate(idx[1],5000,2);
  let context=rate(idx[2],family,8);
  let lab=if(m[2*idx[3]]==m[2*idx[2]])context else rate(idx[3],context,8);
  [lab,context,family,pooled]
 };
 public func simulate(v:V):V{
  let n=v.size();
  if(n==0)return [0];
  let k=v[0];
  if(k==3 and n==1)return [2];
  if(k==1 and n==3 and v[1] > 0 and v[2] > 0)return [1,v[2]];
  if(k==0 and n==7){
   if(v[1]==0 or v[2]==0 or v[4]==0 or v[5]==0 or v[3] > 10000 or v[6] > 10000)return [0];
   if((v[1]==v[4] and v[2]==v[5]) or (v[3]==0 and v[1]==v[4]) or (v[3]==10000 and v[2]==v[4]))return [1,v[4],v[5],v[6]];
   return [0]
  };
  if(k!=2 or n < 4 or n > 260)return [0];
  let a=v[1];let b=v[2];let c=v[3];
  if(a==0 or b+c==0 or n!=4+a+b+c)return [0];
  func segment(i:Nat,len:Nat):V{Array.tabulate<Nat>(len,func(j){v[i+j]})};
  let before=segment(4,a);let add=segment(4+a,b);let remove=segment(4+a+b,c);
  for(row in [before,add,remove].values()){
   var previous=0;
   for(x in row.values()){if(x <= previous)return [0];previous:=x}
  };
  func has(row:V,x:Nat):Bool{for(y in row.values())if(y==x)return true;false};
  for(x in remove.values())if(not has(before,x))return [0];
  for(x in add.values())if(has(before,x))return [0];
  let result=Array.filter<Nat>(Array.concat(before,add),func(x){not has(remove,x)});
  if(result.size()==0)return [0];
  Array.concat([1],Array.sort<Nat>(result,Nat.compare))
 };
 public func gate((signals,prior,v):Probe):Nat{
  R.gate(signals,prior or simulate(v)[0]!=1)
 };
 public func serialize(tag:Text,m:V):Text{
  "SSGI77 "#tag#"\n"#Text.join(Array.map<Nat,Text>(m,Nat.toText).values(),",")#"\n"
 }
}
