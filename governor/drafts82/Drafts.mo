import Array "mo:core/Array";
import Nat "mo:core/Nat";
import P "../adaptive81/Plan";
import Local "../transitions77/Model";
module {
 type V=P.V;
 type Packet=P.Packet;
 public func serialize(tag:Text,m:V):Text{"SSGI82 "#tag#"\n"#P.csv(m)#"\n"};
 func sub(v:V,i:Nat,n:Nat):V{Array.tabulate<Nat>(n,func(j){v[i+j]})};
 func rest(v:V,i:Nat):V{sub(v,i,Nat.sub(v.size(),i))};
 func from(t:V,f:V):Nat{if(t[0]==f[1] and t[1]==f[2])t[2] else 0};
 func units(t:V,f:V):Nat{
  if(f[0]==2)Nat.max(f[1],f[2])
  else if(f[0]==1)1 else Nat.max(1,Nat.sub(f[3],from(t,f)))
 };
 func transition(t:V,f:V):V{
  let op=if(f[0]==2)Array.concat<Nat>([2,t.size(),f[1],f[2]],Array.concat(t,rest(f,3)))
    else Array.concat<Nat>([f[0]],Array.concat(t,rest(f,1)));
  let v=Local.simulate(op);
  if(v[0]!=1 or v.size() > 129){[]} else rest(v,1)
 };
 func measure(t:V,goal:V,ops:Packet,work:Nat,cost:Nat):V{
  var state=t;var largest=0;
  for(f in ops.values()){
   let next=transition(state,f);
   if(next.size()==0)return [2,0,0];
   if(next==state)return [6,0,0];
   if(f[0]==0 and (f[3] < from(state,f) or f[3] > from(state,f)+2000))return [3,0,0];
   if(f[0]==2){
    if(f[1]+f[2] > 4)return [3,0,0];
    if(next.size() < Nat.min(t.size(),goal.size()) or next.size() > Nat.max(t.size(),goal.size()))return [4,0,0]
   };
   largest:=Nat.max(largest,units(state,f));state:=next
  };
  if(state!=goal)return [5,0,0];
  let peak=Nat.sub(largest*10000+work,1)/work;
  [0,peak,peak+cost*Nat.sub(ops.size(),1)]
 };
 func split(t:V,f:V,n:Nat,work:Nat):Packet{
  func end(j:Nat):Nat{j*(work/n)+Nat.min(j,work%n)};
  func part(k:Nat,j:Nat,offset:Nat):V{
   let lo=Nat.min(k,end(j));
   sub(f,offset+lo,Nat.sub(Nat.min(k,end(j+1)),lo))
  };
  Array.tabulate<V>(n,func(j){
   if(f[0]==0)return [0,f[1],f[2],from(t,f)+end(j+1)];
   let a=part(f[1],j,3);let b=part(f[2],j,3+f[1]);
   Array.concat<Nat>([2,a.size(),b.size()],Array.concat(a,b))
  })
 };
 public func propose(m:V,input:Packet):Packet{
  let packet=Array.tabulate<V>(Nat.min(input.size(),4),func(i){input[i]});
  let r=P.plan(packet);let why=r[0][0];let guard=r[0][1];
  let reference:V=[0,1,0,0,0];
  func stop(reason:Nat):Packet{[[reason,guard,0,0,0,0],reference]};
  if(input.size()!=5 or input[4].size()!=1 or input[4][0] > 3)return stop(if(guard==1)10 else 0);
  if(r[1].size()==0)return stop(why);
  let raw=input[2];let t=input[3];let f=if(raw[0]==2)r[1] else raw;
  let goal=transition(t,f);
  if(goal.size()==0 or goal==t)return stop(0);
  let k=if(f[0]==2)3 else if(f[0]==1)0 else if(f[3]==0 or f[3]==10000)2 else 1;
  let risk=P.forecast(m,[k,0,0])[2];let costs=[1500+risk/4,500,1500,5000];
  let cost=costs[input[4][0]];let work=units(t,f);
  var rows:Packet=[reference];var winner=0;
  func add(origin:Nat,ops:Packet){
   let score=measure(t,goal,ops,work,cost);
   var row:V=[origin,score[0],score[1],score[2],ops.size()];
   for(op in ops.values())row:=Array.concat(row,Array.concat<Nat>([op.size()],op));
   if(score[0]==0 and (winner==0 or score[2] < rows[winner][3]))winner:=rows.size();
   rows:=Array.concat<V>(rows,[row])
  };
  add(1,[raw]);if(f!=raw)add(2,[f]);
  var n=2;while(n <= Nat.min(8,work)){add(3,split(t,f,n,work));n+=1};
  Array.concat<V>([[why,guard,risk,cost,work,winner]],rows)
 }
}
