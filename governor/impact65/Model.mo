import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import F "Frozen";

module {
  public type V=[Nat];
  public type Case={ready:Nat;pair:Nat;cell:Nat;rolled:Nat};
  func cell(stage:Nat,start:Nat,end:Nat):Nat {stage*2+(if(end >= start+2000) 1 else 0)};
  public func fit():[Case]{
    Array.map<V,Case>(F.rows,func(r){
      assert r[0] <= r[6] and r[2] < r[3] and r[3] <= 10000 and r[4] <= 2;
      assert r[1] > 0 and r[1] <= F.pairs;
      assert (r[7]==0 and r[8]==0) or (r[7] > 0 and r[8] > r[6] and r[8] <= r[6]+604800);
      {ready=r[6]+604800;pair=r[1];cell=cell(r[4],r[2],r[3]);rolled=if(r[7]==0)0 else 1}
    })
  };
  func bounded(x:V,limits:V):Bool {
    if(x.size()!=limits.size())return false;
    for(i in x.keys())if(x[i] > limits[i])return false;
    true
  };
  func risk(history:[Case],target:Nat):V{
    if(history.size()==0)return [10001,10001,10001];
    var k=0;var n=0;var y=0;var w=0;var v=0;
    for(r in history.values()){
      let weight=F.weights[target][r.cell];
      k+=r.rolled;w+=weight;v+=r.rolled*weight;
      if(r.cell==target){n+=1;y+=r.rolled}
    };
    let pooled=(2*k+1)*5000/(history.size()+1);
    [(v*10000+200*pooled)/(w+200),(y*10000+20*pooled)/(n+20),pooled]
  };
  func rollout(fit:[Case],x:V):V{
    if(not bounded(x,[4102444800,F.pairs,9999,10000,2]))return [];
    if(x[0]==0 or x[2]>=x[3] or (x[4]==0 and x[2]!=0))return [];
    let history=Array.filter<Case>(fit,func(c){c.ready < x[0] and c.pair!=x[1]});
    let half=(x[2]+x[3]+1)/2;
    let bins=VarArray.repeat<Nat>(0,4);
    for(r in history.values())if(r.cell/2==x[4]){
      let i=2*(r.cell%2);
      bins[i]+=1;bins[i+1]+=r.rolled
    };
    let a=risk(history,cell(x[4],x[2],x[3]));
    let b=risk(history,cell(x[4],x[2],half));
    [x[2],x[3],half,history.size(),a[0],a[1],a[2],b[0],b[1],b[2],bins[0],bins[1],bins[2],bins[3]]
  };
  func supply(x:V):V{
    if(not bounded(x,[20,7300,10000,10000,20000000,1000000]))return [];
    let y=x[0];if(y!=1 and y!=5 and y!=10 and y!=20)return [];
    let t=F.annual;
    let days=Nat.sub(365*y,Nat.min(365*y,x[1]));
    let capacity=Nat.sub(t[0],t[2])*Nat.sub(10000,x[3])*days/3650000;
    let potential=t[3]*x[2]*days/3650000;
    let avoided=Nat.min(capacity,potential);
    [t[0]*y,t[1]*y,t[2]*y,capacity,potential,avoided,x[4]*y,t[1]*y*x[5]/10000,Nat.sub(t[0]*y,avoided)+x[4]*y]
  };
  // Apply the independent Phase 11 compatibility profiles to both candidate sizes.
  func checks(x:V):V{
    if(x.size()!=12)return [];
    for(n in x.values())if(n > 1000000000)return [];
    let p=[1000,50000,16,1000,2048,20000];
    Array.tabulate<Nat>(6,func(i){
      if(x[i+6] > 0 and x[i+6] < p[i] and (x[i]>=p[i] or (i==4 and x[i]==0)))1 else 0
    })
  };
  public func run(fit:[Case],index:Nat,x:V):V{
    if(index==0)rollout(fit,x) else if(index==1)supply(x) else if(index==2)checks(x) else []
  };
};
