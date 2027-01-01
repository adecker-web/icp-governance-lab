import Array "mo:core/Array";
import Nat "mo:core/Nat";
import P "../adaptive81/Plan";
import D "../drafts82/Drafts";
import M "Learn";
import Local "../transitions77/Model";
module {
 type V=P.V;type Packet=P.Packet;
 public func token(f:V):Nat{
  if(f[0]==1)return 0;
  if(f[0]==2)return (if(f[2]==0)6 else if(f[1]==0)7 else if(f[1]==f[2])8 else 9);
  if(f[3]==0)5 else if(f[3]==10000)4 else if(f[3]<=2000)1 else if(f[3]<=5000)2 else 3
 };
 func slice(a:V,i:Nat,n:Nat):V{Array.tabulate<Nat>(n,func(j){a[i+j]})};
 func drop(a:V,i:Nat):V{slice(a,i,Nat.sub(a.size(),i))};
 func has(a:V,x:Nat):Bool{for(y in a.values())if(y==x)return true;false};
 func stop(reason:Nat):Packet{[[reason,if(reason==10)1 else 2,0,0,0,0,0,0,0,0,0,0,0,0,0]]};
 public func advise(m:M.Model,base:V,x:Packet):Packet{
  if(x.size() > 1 and x[1].size() > 5 and x[1][5]==1)return stop(10);
  if(x.size()!=5 or x[0].size()!=2 or x[0][0] > 2 or (x[0][1]!=1 and x[0][1]!=6))return stop(0);
  let d=D.propose(base,[x[1],x[2],x[3],x[4],[0]]);
  let h=d[0];if(h[5]==0)return stop(h[0]);
  let i=token(x[3]);let p=m[x[0][0]][i];let j=if(x[0][1]==6)1 else 0;
  func best(prob:Nat,short:Bool):(Nat,Nat){
   var index=0;var score=0;
   var r=2;while(r < d.size()){
    let a=d[r];
    if(a[1]==0){
     let cost=if(short)a[4] else a[3]+2*Nat.min(10000,Nat.sub(a[4],1)*prob);
     if(index==0 or cost < score){index:=Nat.sub(r,1);score:=cost}
    };r+=1
   };(index,score)
  };
  let (selected,adjusted)=best(p[j],false);
  let (short,_)=best(0,true);let (action,_)=best(p[2+j],false);let (frozen,_)=best(m[0][i][j],false);
  let a=d[selected+1];
  let header:V=[h[0],h[1],i+1,p[0],p[1],p[2],p[3],h[3],selected,h[5],short,action,frozen,adjusted,a[4]];
  var pos=5;
  Array.tabulate<V>(1+a[4],func(k){
   if(k==0)return header;
   let size=a[pos];let op=slice(a,pos+1,size);pos+=1+size;op
  })
 };
 public func recover(m:M.Model,base:V,x:Packet,e:Packet):Packet{
  let plan=advise(m,base,x);let h=plan[0];
  let prior=if(e.size() > 0 and e[0].size() > 6)e[0][6] else 0;
  if(h[1]==1 or prior==1)return [[5,1]];
  if(h[0]==11 or prior==2)return [[6,2]];
  if(h[14]==0 or e.size()!=3 or e[0].size()!=11 or e[1].size() > 128)return [[4,2]];
  for(v in e.values())for(n in v.values())if(n > 9007199254740991)return [[4,2]];
  let a=e[0];let t=e[1];let j=a[0];let v=a[1];let end=a[2];
  if(j < 1 or j>=h[14] or e[2].size()!=j or end<=v or a[3] > 120 or a[4]!=1 or prior!=0 or a[5] > 1)return [[4,2]];
  var prev=x[1][1];for(version in e[2].values()){if(version<=prev)return [[4,2]];prev:=version};
  if(prev!=v)return [[4,2]];
  if(a[5]!=0)return [[7,2]];
  for(bit in drop(a,7).values())if(bit!=1)return [[9,2]];
  var goal=x[4];var s=goal;let f=x[3];var lost=false;
  var l=1;while(l < plan.size()){
   let op=plan[l];
   if(f[0]==2){
    if(l<=j){
     for(n in slice(op,3,op[1]).values())if(has(t,n)==false)lost:=true;
     for(n in drop(op,3+op[1]).values())if(has(t,n))lost:=true
    };
    goal:=drop(Local.simulate(Array.concat<Nat>([2,goal.size(),op[1],op[2]],Array.concat(goal,drop(op,3)))),1)
   }else goal:=drop(op,1);
   if(l==j)s:=goal;l+=1
  };
  if(s==t)return [[10,2]];
  var next=f;
  if(f[0]==2){
   if(lost)return [[3,2]];
   let plus=Array.filter<Nat>(goal,func(n){not has(s,n)});
   let minus=Array.filter<Nat>(s,func(n){not has(goal,n)});
   next:=Array.concat<Nat>([2,plus.size(),minus.size()],Array.concat(plus,minus))
  }else if(t.size()!=3 or s[0]!=t[0] or s[1]!=t[1] or t[2] < s[2] or t[2] > goal[2])return [[8,2]];
  let adjusted=advise(m,base,[x[0],[v,end,a[3],1,0,0],s,next,t]);
  if(adjusted[0][0]==2)return [[2,2]];
  if(adjusted[0][14]==0)return [[0,2]];
  Array.concat<V>([[1,2]],adjusted)
 }
}
