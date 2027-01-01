import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import R "../retrieval75/Rank";
import F "../transitions77/Model";
import D "../build/80/Data";

module {
 public type V=[Nat];
 public type Packet=[V];
 public let day=86_400_000_000_000;
 public let week=604_800_000_000_000;
 func ok(x:V):Bool{x.size()==3 and x[0] < 4 and x[1]<=1 and x[2] < 16};
 func cells(k:Nat,r:Nat,g:Nat):V{[0,k+1,5+k*2+r,13+32*k+16*r+g]};
 public func fit(rows:[V]):V{
  let a=VarArray.repeat<Nat>(0,423);
  for(x in rows.values()){
   assert x.size()==5 and ok([x[0],x[1],x[2]]) and x[3]<=1 and x[4]<=1;
   for(i in cells(x[0],x[1],x[2]).values()){
    a[i*3]+=1;a[i*3+1]+=x[3];a[i*3+2]+=x[4]
   }
  };VarArray.toArray(a)
 };
 public func forecast(m:V,x:V):V{
  if(not ok(x))return [];
  let a=cells(x[0],x[1],x[2]);let k=a[1];let r=a[2];let g=a[3];
  func n(i:Nat):Nat{m[i*3]};
  func horizon(j:Nat):V{
   func rate(i:Nat,p:Nat,w:Nat):Nat{(m[i*3+j]*10000+p*w)/(n(i)+w)};
   let pooled=rate(0,5000,2);
   let group=if(n(k)==0)pooled else rate(k,5000,2);
   let recent=if(n(r)==n(k))group else rate(r,group,8);
   let lab=if(n(g)==n(r))recent else rate(g,recent,8);
   [lab,recent,group,pooled,10000]
  };
  Array.concat(horizon(1),horizon(2))
 };
 public func serialize(tag:Text,m:V):Text{
  "SSGI80 "#tag#"\n"#Text.join(Array.map<Nat,Text>(m,Nat.toText).values(),",")#"\n"
 };
 public func guard(signals:V):Nat{R.gate(signals,true)};
 public func supply(x:V):V{
  if(x.size()!=7)return [];
  let y=x[0];let t=D.annual;
  if((y!=1 and y!=5 and y!=10 and y!=20) or x[1] > 7300 or x[2] > 10000 or x[3] > 10000)return [];
  for(i in [4,5,6].values())if(x[i] > 20000000)return [];
  func save(period:Nat):Nat{
   let days=Nat.sub(period*365,Nat.min(period*365,x[1]));
   Nat.min(Nat.sub(t[0],t[2])*Nat.sub(10000,x[3]),t[3]*x[2])*days/3650000
  };
  let ref=Nat.sub(t[0],t[1])*y;let z=Nat.sub(y,1);
  let early=save(y);let late=save(z);
  [Nat.sub(ref,early)+y*x[4],ref,Nat.sub(ref,late)+z*x[4],Nat.sub(ref,early)+y*x[5]+x[6],early,late,y*t[2]]
 };
 func part(v:V,i:Nat,n:Nat):V{Array.tabulate<Nat>(n,func(j){v[i+j]})};
 func drop(v:V,i:Nat):V{part(v,i,Nat.sub(v.size(),i))};
 func ordered(a:V):Bool{var n=0;for(x in a.values()){if(x<=n)return false;n:=x};true};
 func valid(k:Nat,s:V):Bool{
  if(k==1)return s.size()==1 and s[0] > 0;
  if(k==0)return s.size()==3 and s[0] > 0 and s[1] > 0 and s[0]!=s[1] and s[2]<=10000;
  k==2 and s.size() > 0 and s.size()<=128 and ordered(s)
 };
 func operation(k:Nat,v:V):Bool{
  if(v.size()==0 or v[0]!=k)return false;
  if(k!=2)return valid(k,drop(v,1));
  if(v.size() < 4 or v[1]+v[2] > 64 or v[1]+v[2]+3!=v.size())return false;
  let a=part(v,3,v[1]);let b=drop(v,3+v[1]);
  if(not ordered(a) or not ordered(b))return false;
  for(i in a.values())for(j in b.values())if(i==j)return false;
  true
 };
 func step(s:V,op:V):V{
  let k=op[0];
  let head:V=if(k==2){[2,s.size(),op[1],op[2]]} else [k];
  let y=F.simulate(Array.concat(Array.concat(head,s),drop(op,if(k==2)3 else 1)));
  if(y[0]!=1)return [];
  let out=drop(y,1);
  if(valid(k,out))out else []
 };
 // [hours, strict], initial state, focal request, optional substitute, timed later edits.
 // All four branches advance on the same clock. Index 1 omits the focal request.
 public func run(b:Packet):Packet{
  if(b.size() < 4 or b.size() > 36)return [];
  for(row in b.values()){
   if(row.size() > 128)return [];
   for(n in row.values())if(n > 9_007_199_254_740_991)return []
  };
  let config=b[0];let s=b[1];let f=b[2];let alt=b[3];
  if(config.size()!=2 or config[0]==0 or config[0] > 168 or config[1] > 1 or f.size()==0)return [];
  let k=f[0];let wait=config[0]*(day/24);let strict=config[1]==1;
  if(not valid(k,s) or not operation(k,f))return [];
  let target=step(s,f);
  if(target.size()==0 or target==s)return [];
  let sub:V=if(alt.size()!=0 and operation(k,alt))step(s,alt) else [];
  if(alt.size()!=0 and (sub.size()==0 or sub==target or sub==s))return [];
  let current:[var V]=[var target,s,s,sub];
  let applied:[var Nat]=[var 1,0,0,1];
  let blocked=VarArray.repeat<Nat>(0,4);let stale=VarArray.repeat<Nat>(0,4);
  let duration=VarArray.repeat<Nat>(0,4);let contrast=VarArray.repeat<Nat>(0,4);
  var two:Packet=[];var cursor=4;var elapsed=0;var waiting=true;
  label timeline loop{
   var at=if(two.size()==0)day*2 else week;
   if(waiting)at:=Nat.min(at,wait);
   if(cursor < b.size()){
    let next=b[cursor];
    if(next.size() < 2 or next[0] < elapsed or next[0] > week)return [];
    at:=Nat.min(at,next[0])
   };
   let delta=Nat.sub(at,elapsed);elapsed:=at;
   for(i in current.keys())if(current[i].size()!=0){
    if(current[i]==target)duration[i]+=delta;
    if(current[i]!=current[1])contrast[i]+=delta
   };
   if(cursor < b.size() and b[cursor][0]==at){
    let op=drop(b[cursor],1);cursor+=1;
    if(not operation(k,op))return [];
    let expected=current[0];
    for(i in current.keys())if(current[i].size()!=0){
     let value:V=if(strict and current[i]!=expected){[]} else step(current[i],op);
     if(i==0 and (value.size()==0 or value==expected))return [];
     if(value.size()==0)blocked[i]+=1 else current[i]:=value
    };
    continue timeline
   };
   if(waiting and at==wait){
    waiting:=false;
    if(current[2]!=s)stale[2]:=1;
    let delayed:V=if(strict and stale[2]==1){[]} else step(current[2],f);
    if(delayed.size()!=0){current[2]:=delayed;applied[2]:=1}
   };
   if(at==2*day)two:=VarArray.toArray(current);
   if(at==week)break timeline
  };
  Array.tabulate<V>(4,func(i){
   if(current[i].size()==0)return [];
   Array.concat([applied[i],blocked[i],stale[i],duration[i],contrast[i],two[i].size()],Array.concat(two[i],current[i]))
  })
 }
}
