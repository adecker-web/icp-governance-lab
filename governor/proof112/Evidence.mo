import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Sim "../transitions77/Model";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit(groups:[Matrix]):Matrix{
  assert groups.size()==3;
  groups.map<Matrix,V>(func(g){
   assert g.size()==20;
   Array.tabulate<Nat>(96,func(j){
    var s=0;for(row in g.values()){assert row.size()==96 and row[j]<=2048;s+=row[j]};s
   })
  })
 };
 func rank(head:Matrix,x:V):V{
  let d=head.map<V,Nat>(func(row){
   var total=0;
   for(j in row.keys()){
    let a=20*x[j];let b=row[j];let delta=Nat.sub(Nat.max(a,b),Nat.min(a,b));total+=delta*delta
   };total
  });
  let order:V=[0,1,2];
  order.sort(func(i,j){if(d[i]==d[j])Nat.compare(i,j) else Nat.compare(d[i],d[j])})
 };
 func step(before:V,op:V):V{
  if(before.size()==0)return [];
  let packet=if(op[0]==2) [2,before.size(),op[1],op[2]].concat(before).concat(op.sliceToArray(3,op.size()))
   else [op[0]].concat(before).concat(op.sliceToArray(1,op.size()));
  let ans=Sim.simulate(packet);
  ans.sliceToArray(1,ans.size())
 };
 public func generate(head:Matrix,x:V,p:Matrix):Matrix{
  let m=p[0];let order=rank(head,x);
  let attempts=if(order[0]==m[1])1 else 2;
  let ok=attempts==1 or order[1]==m[1];
  let after=if(ok)step(p[1],p[2]) else [];
  var chain:V=[];
  if(ok and p[3].size()!=0){
   chain:=p[1];
   var i=4;while(i < p.size()){chain:=step(chain,p[i]);i+=1};
   chain:=step(chain,p[2])
  };
  let code=if(m[4]!=1)1 else if(m[5]!=0)m[5] else if(not ok)6 else if(after.size()==0)2 else if(p[3].size()!=0)3 else 0;
  [[code,order[0],order[1],attempts],m,p[1],p[2],after,p[3],chain]
 };
 // Second implementation for trusted, canonical source packets only.
 // Validate node identities and effects directly, without calling the simulator.
 func independent(s:V,op:V):V{
  if(s.size()==0)return [];
  if(op[0]==1)return [op[1]];
  if(op[0]==0){
   if(s[0]==op[1] and (s[2]==0 or s[1]==op[2]) or s[2]==10000 and s[1]==op[1])return [op[1],op[2],op[3]];
   return []
  };
  let add=op.sliceToArray(3,3+op[1]);let drop=op.sliceToArray(3+op[1],op.size());
  for(v in drop.values())if(not s.contains(Nat.equal,v))return [];
  for(v in add.values())if(s.contains(Nat.equal,v))return [];
  s.filter(func(v){not drop.contains(Nat.equal,v)}).concat(add).sort(Nat.compare)
 };
 public func inspect(head:Matrix,x:V,p:Matrix,r:Matrix):Nat{
  if(r.size()!=7 or r[0].size()!=4 or r[1]!=p[0] or r[2]!=p[1] or r[3]!=p[2] or r[5]!=p[3])return 7;
  let m=p[0];let d=rank(head,x);let tries=if(d[0]==m[1])1 else 2;
  let hit=tries==1 or d[1]==m[1];
  let expected=if(hit)independent(p[1],p[2]) else [];
  var chain:V=[];
  if(hit and p.size() > 4){
   chain:=p[1];for(i in p.keys())if(i>=4)chain:=independent(chain,p[i]);
   chain:=independent(chain,p[2])
  };
  if(expected!=r[4] or chain!=r[6])return 7;
  var code=0;
  if(p.size() > 4)code:=3;
  if(expected.size()==0)code:=2;
  if(not hit)code:=6;
  if(m[5]!=0)code:=m[5];
  if(m[4]!=1)code:=1;
  if(r[0]==[code,d[0],d[1],tries])code else 7
 };
 public func find(sources:[Matrix],id:Nat):?Nat{
  for(i in sources.keys())if(sources[i][0][0]==id)return ?i;
  null
 }
}
