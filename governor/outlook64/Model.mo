import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import F "Frozen";

module {
  public type V=[Nat];
  public type Sample={start:Nat;mid:Nat;x:V;features:V;y:V};
  public func valid(x:V):Bool {
    let limit=[1,1,10_000_000,100_000_000,100_000_000,100_000_000,5000,5000,5000,5000,5000,5000];
    if (x.size()!=12) return false;
    for (i in x.keys()) if (x[i] > limit[i]) return false;
    x[2] > 0 and x[3] > 0
  };
  func features(x:V):V {
    var n=0;var a=0;var b=0;
    for (i in F.weights[0].keys()){
      n+=x[6+i];a+=x[6+i]*F.weights[0][i];b+=x[6+i]*F.weights[1][i]
    };
    let d=Nat.max(n,1);
    [x[0],x[1],x[2],x[3],x[4],x[5],n,x[9],100*a/d,100*b/d]
  };
  public func fit():[Sample]{
    Array.map<V,Sample>(F.rows,func(r){
      let x=Array.tabulate<Nat>(12,func(i){r[i+2]});
      let y=Array.tabulate<Nat>(6,func(i){r[i+14]});
      assert valid(x) and r[0]+604800+259200 <= F.dates[0][0];
      {start=r[0];mid=r[1];x;features=features(x);y}
    })
  };
  func proximity(a:Nat,b:Nat):Nat {4*(Nat.min(a,b)+1)/(Nat.max(a,b)+1)};
  func distance(a:Nat,b:Nat):Nat {Nat.sub(Nat.max(a,b),Nat.min(a,b))};
  func scale(f:V,s:Sample,date:V,arm:Nat):Nat {
    if (arm==1) return 1;
    let g=s.features;
    var w=2;
    if (f[0]==g[0]) w+=2;
    if (f[1]==g[1]) w+=1;
    var i=2;
    while (i < 8){w+=proximity(f[i],g[i]);i+=1};
    if (arm==0) for (j in [8,9].values()){
      w+=2*Nat.sub(4,Nat.min(4,distance(f[j],g[j])/45))
    };
    let age=Nat.sub(date[0],s.start)/604800;
    w*(if(age <= 4) 4 else if(age <= 12) 3 else 2)*(if(date[1]==s.mid) 4 else 1)
  };
  // The first 38 entries are the joint empirical weights. Then three sets of
  // two probabilities and four levels, before deriving net supply.
  public func run(history:[Sample],index:Nat,x:V):V{
    assert index < F.dates.size() and valid(x);
    let f=features(x);let date=F.dates[index];let n=history.size();
    let a=VarArray.repeat<Nat>(0,n+18);
    for (k in [0,1,2].values()){
      var total=0;
      let nums=VarArray.repeat<Nat>(0,6);
      for(i in history.keys()){
        let s=history[i];let w=scale(f,s,date,k);
        total+=w;
        if(k==0) a[i]:=w;
        for(j in s.y.keys()){
          var v=s.y[j];
          if(k!=1 and (j==2 or j==3)){
            let shifted=2*v+x[j]+1;
            v:=if(shifted > s.x[j]) Nat.sub(shifted,s.x[j])/2 else 0;
          };
          nums[j]+=w*v
        }
      };
      for(j in nums.keys()){
        a[n+6*k+j]:=if(j < 2) ((2*n*nums[j]+total)*1_000_000)/(2*total*(n+1))
           else (nums[j]+total/2)/total
      }
    };
    VarArray.toArray(a)
  };
}
