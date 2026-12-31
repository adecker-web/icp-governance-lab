import F "../impact65/Frozen";
import M "../impact65/Model";
import Array "mo:core/Array";
import Debug "mo:core/Debug";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
let fit=M.fit();
func run(k:Nat,x:[Nat]){
 let r=M.run(fit,k,x);
 assert r.size()==(if(k==0)14 else if(k==1)9 else 6);
 Debug.print(Text.join(Array.map<Nat,Text>(r,Nat.toText).values(),","))
};
for((k,x) in [(0,[]),(0,[1,0,16,16,1]),(0,[1,0,16,30,0]),(0,[1,0,0,10001,0]),
              (1,[1,0,0,0,0,1000001]),(1,[2,0,0,0,0,0]),(2,[]),(3,[])].values()){
  assert M.run(fit,k,x).size()==0
};
for(r in F.rows.values())run(0,[r[0],r[1],r[2],r[3],r[4]]);
for(y in [1,5,10,20].values())for(lag in [0,90,365,7300].values())
 for(share in [0,2500,10000].values())for(reserve in [0,2500,10000].values())
  for(cost in [0,250000].values())for(burn in [0,10000,200000].values())
   run(1,[y,lag,share,reserve,cost,burn]);
run(2,[1000,50000,16,1000,0,20000,1000,50000,16,1000,1100,20000]);
run(2,[1000,50000,16,1000,3000,20000,999,40000,12,800,1100,10000]);
