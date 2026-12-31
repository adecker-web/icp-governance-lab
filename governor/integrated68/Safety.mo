import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
module {
  type V=[Nat];
  // 0 proceed, 1 hold, 2 defer. Only a complete set of passes can clear a request.
  public func join(a:Nat,b:Nat):Nat{
    if(a==1 or b==1)1 else if(a==0 and b==0)0 else 2
  };
  // Raw model, technical review, fixed rollout rules, domain proof, source,
  // runtime, recovery, language ambiguity, projected risk, additional evidence.
  public func evaluate(v:V):V{
    if(v.size()!=10)return [];
    for(x in v.values())if(x > 2)return [];
    var baseline=v[2];
    for(i in [3,4,5,6,9].values())baseline:=join(baseline,v[i]);
    let assisted=join(join(v[0],v[1]),join(v[7],v[8]));
    [baseline,join(baseline,assisted)]
  };
  // Transaction 10000*i+a transfers a out of one of four test reserves.
  // A disjoint trusted reference supplies all acknowledged operations in order.
  // Return [plan,duplicates,checkpointKept,rows,paid,r0,r1,r2,r3,restarts].
  // 0 restore, 1 replay, 2 pause. A pause exports no partial state.
  public func recover(expected:V,snapshot:V,tail:V,restart:Nat):V{
    let halt=[2,0,0,0,0,0,0,0,0,0];
    let n=expected.size();
    if(n==0 or n > 64 or snapshot.size() > n or tail.size() > 128 or restart > n)return halt;
    var i=0;
    for(t in expected.values()){
      i+=1;
      if(t/10000!=i or t%10000==0)return halt
    };
    var keep=snapshot.size();
    i:=0;
    for(t in snapshot.values()){
      if(t!=expected[i])keep:=0;
      i+=1
    };
    let seen=VarArray.repeat<Nat>(0,n);
    i:=0;
    while(i < keep){seen[i]:=snapshot[i];i+=1};
    var repeated=0;
    for(t in tail.values()){
      let k=t/10000;
      if(k==0 or k > n or t!=expected[k-1])return halt;
      if(seen[k-1]==t)repeated+=1 else seen[k-1]:=t
    };
    if(Array.any<Nat>(VarArray.toArray(seen),func(v){v==0}))return halt;
    var account=[var 10000,10000,10000,10000];
    var paid=0;
    i:=0;
    var restarted=0;
    while(i < n){
      if(seen[i]!=expected[i])return halt;
      let amount=seen[i]%10000;
      let j=i%4;
      if(amount > account[j])return halt;
      account[j]:=Nat.sub(account[j],amount);
      paid+=amount;i+=1;
      if(restart > keep and i==restart and restarted==0){
        // Drop the in-memory projection, restore its journal and rederive balances.
        let image=VarArray.toArray(seen);
        if(not Array.equal<Nat>(image,expected,Nat.equal))return halt;
        account:=[var 10000,10000,10000,10000];
        paid:=0;i:=0;restarted:=1
      }
    };
    if(paid+account[0]+account[1]+account[2]+account[3]!=40000)return halt;
    [if(keep==n)0 else 1,repeated,keep,n,paid,account[0],account[1],account[2],account[3],restarted]
  };
  public func drill(cut:Nat,fault:Nat):V{
    if(cut>=24 or fault>=10)return [];
    let book=Array.tabulate<Nat>(24,func(j){(j+1)*10000+11+(j*37)%911});
    let snap=Array.tabulate<Nat>(if(fault==0)24 else cut,func(j){
      book[j]+(if(fault==7 and j==0)1 else 0)
    });
    let k=if(fault==7)0 else cut;
    let count=Nat.sub(24,k);
    let tail=Array.tabulate<Nat>(
      if(fault==0)0 else if(fault==5)Nat.sub(count,1)
      else if(fault==2 or fault==3 or fault==6)count+1 else count,
      func(j){
        if(fault==4)book[Nat.sub(23,j)]
        else if(j==count){if(fault==6)book[k]+1 else if(fault==2)book[23] else book[k]}
        else book[k+j]
      });
    let reference=if(fault==9) {[]}  else book;
    recover(reference,snap,tail,if(fault==8)cut+1 else 0)
  };
};
