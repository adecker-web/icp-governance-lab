import Nat8 "mo:core/Nat8";
import Array "mo:core/Array";
import Text "mo:core/Text";
module {
  public type Plans={proposed:Nat64;at:Nat64;word:[Nat8];gram:[Nat8];byWord:[Nat8];byGram:[Nat8]};
  public let empty:Plans={proposed=0;at=0;word=[];gram=[];byWord=[];byGram=[]};
  func pos(v:[Nat8],i:Nat,k:Nat8):Nat8{
    var j=0;
    while(j < 6){if(v[i+j]==k)return Nat8.fromNat(j+1);j+=1};0
  };
  public func valid(a:[Nat8]):Bool{
    if(a.size()!=12)return false;
    for(i in [0,6].values())for(k in [0,1,2,3,4,5].values()){
      if(pos(a,i,Nat8.fromNat(k))==0)return false
    };true
  };
  public func review(own:[Nat8],peer:[Nat8]):[Nat8]{
    if(not valid(own) or not valid(peer))return [];
    for(k in own.values())if(k!=own[0] and k!=peer[0])return [pos(own,0,peer[0]),pos(own,6,peer[6]),k];
    []
  };
  public func code(p:Plans,context:Text):[Nat8]{
    let a=p.word;let b=p.gram;let l=p.byWord;let r=p.byGram;
    if(not valid(a) or not valid(b) or l!=review(a,b) or r!=review(b,a))return [];
    var u=a[0];var v=b[0];
    if(u==v){
      func cost(k:Nat8):Nat8{pos(a,0,k)+pos(b,0,k)};
      let alt=if(cost(l[2])<=cost(r[2]))l[2] else r[2];
      if(r[1]<=l[1])v:=alt else u:=alt
    };
    let shape:Nat8=if(Text.startsWith(context,#text "Workload: small."))0 else if(Text.startsWith(context,#text "Workload: large."))2 else 1;
    [16,u,a[6],v,b[6],shape]
  };
  public func order(c:[Nat8],second:Bool):[Nat]{
    let i=if(second)3 else 1;
    let pre:[[Nat]]=[[5,0,2],[2,0,5],[5,2,0],[0,2,5],[2,5,0],[0,5,2]];
    let post:[[Nat]]=[[1,3,4],[1,4,3],[3,1,4],[3,4,1],[4,1,3],[4,3,1]];
    let u=pre[Nat8.toNat(c[i])];let v=post[Nat8.toNat(c[i+1])];
    [u[0],u[1],u[2],v[0],6,v[1],v[2],5,2]
  };
  public func expected(ops:[Nat],shape:Nat):[Nat]{
    var seed=100+shape;var stableValue=seed;var state=0;var ticks=0;
    var trace:[Nat]=[];let m=12*(shape+1);
    for(op in ops.values()){
      if(op==0)stableValue:=seed;
      if(op==2)ticks:=1;
      if(op==5)state:=3*seed+11;
      let digest=[1059030079,2781882743,363909039][shape];
      let result=[stableValue,digest,1,seed+1,m*(m+1)/2,state,0][op];
      trace:=Array.concat(trace,[result,stableValue,state,ticks]);
      seed:=(seed*31+result%997+stableValue+state+ticks)%1000+100
    };trace
  };
  public func first(v:[Nat],p:Nat,want:[Nat]):?Nat{
    var i=0;var fail=0;
    while(i < 36){
      for(k in [0,36,72].values()){
        if(v[p+i+k]!=want[i] or v[p+108+i+k]!=v[p+108+i])return null
      };
      if(fail==0 and v[p+108+i]!=want[i])fail:=1+i/4;
      i+=1
    };?fail
  };
}
