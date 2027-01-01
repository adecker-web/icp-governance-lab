import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import List "mo:core/List";
import R "../retrieval75/Rank";
import F "../transitions77/Model";
module {
 public type V=[Nat];
 public type Bundle=[V];
 public type Probe=(V,Bool,Bool,Bundle);
 func feature(x:V):Bool{x.size()==3 and x[0] < 4 and x[1] < 16 and x[2] < 2};
 func cells(k:Nat,g:Nat,p:Nat):V{[k,4+k*16+g,68+k*2+p,76+k*32+g*2+p]};
 public func train(rows:[V]):V{
  let m=VarArray.repeat<Nat>(0,408);
  for(r in rows.values()){
   assert r.size()==4 and feature([r[0],r[1],r[2]]) and r[3] <= 1;
   for(j in cells(r[0],r[1],r[2]).values()){m[2*j]+=1;m[2*j+1]+=r[3]}
  };
  VarArray.toArray(m)
 };
 public func forecast(m:V,x:V):V{
  if(not feature(x))return [];
  let idx=cells(x[0],x[1],x[2]);let k=idx[0];
  func rate(j:Nat,p:Nat,n:Nat):Nat{(m[2*j+1]*10000+n*p)/(m[2*j]+n)};
  let hard=if(k==1 or k==3)10000 else 0;
  let empirical=if(m[2*k]==0)hard else rate(k,0,0);
  let base=rate(k,5000,2);
  func refine(child:Nat,parent:Nat,prior:Nat):Nat{
   if(m[2*child]==m[2*parent])prior else rate(child,prior,8)
  };
  let plain=refine(idx[1],k,base);
  [refine(idx[3],idx[1],plain),plain,refine(idx[2],k,base),empirical,hard]
 };
 func part(v:V,i:Nat,n:Nat):V{Array.tabulate<Nat>(n,func(j){v[i+j]})};
 func tail(v:V,i:Nat):V{part(v,i,Nat.sub(v.size(),i))};
 func has(v:V,x:Nat):Bool{for(y in v.values())if(x==y)return true;false};
 func sorted(v:V):Bool{
  var p=0;
  for(x in v.values()){if(x <= p)return false;p:=x};true
 };
 func engine(v:V):Bool{v.size()==3 and v[0] > 0 and v[1] > 0 and v[2] <= 10000};
 func valid(b:Bundle):Bool{
  if(b.size() < 2 or b.size() > 5)return false;
  for(v in b.values())if(v.size()==0 or v.size() > 128)return false;
  let k=b[1][0];let start=b[0];
  if(k==0 and not engine(start))return false;
  if(k==1 and (start.size()!=1 or start[0]==0))return false;
  if(k==2 and not sorted(start))return false;
  if(k > 2)return false;
  for(i in b.keys())if(i!=0){
   let r=b[i];
   if(r[0]!=k)return false;
   if(k==0 and not engine(tail(r,1)))return false;
   if(k==1 and (r.size()!=2 or r[1]==0))return false;
   if(k==2){
    if(r.size() < 4 or r[1]+r[2]+3!=r.size())return false;
    let add=part(r,3,r[1]);let remove=tail(r,3+r[1]);
    if(not sorted(add) or not sorted(remove))return false;
    for(x in add.values())if(has(remove,x))return false
   }
  };
  true
 };
 func step(state:V,r:V):V{
  if(state.size()==0)return [];
  let prefix:V=if(r[0]==2){[2,state.size(),r[1],r[2]]} else {[r[0]]};
  let arg=Array.concat(Array.concat(prefix,state),tail(r,if(r[0]==2)3 else 1));
  tail(F.simulate(arg),1)
 };
 public func explore(b:Bundle):[V]{
  if(not valid(b))return [];
  let rows=List.empty<V>();
  func walk(path:V,state:V){
   List.add(rows,Array.concat(Array.concat([path.size()],path),state));
   for(j in b.keys())if(j!=0 and not has(path,j))walk(Array.concat(path,[j]),step(state,b[j]))
  };
  walk([],b[0]);List.toArray(rows)
 };
 public func gate((signals,prior,external,b):Probe):Nat{
  R.gate(signals,prior or external or b.size()!=2 or not valid(b) or step(b[0],b[1]).size()==0)
 };
 public func serialize(tag:Text,m:V):Text{
  "SSGI78 "#tag#"\n"#Text.join(Array.map<Nat,Text>(m,Nat.toText).values(),",")#"\n"
 }
}
