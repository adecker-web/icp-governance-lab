import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import F "Frozen";

module {
  public let horizons : [Nat] = [21600,86400,259200,604800];
  public type Hist = [var Nat];
  public type X = [Nat]; // target, day type, age band, latest public topic
  public func context(k:Nat,t:Nat,last:Nat,topic:Nat) : X {
    assert last <= t and k < 2;
    let w = (t / 86400 + 4) % 7;
    let age = t - last : Nat;
    [k,if (w == 0 or w == 6) 1 else 0,
      if (age <= 21600) 0 else if (age <= 86400) 1 else if (age <= 259200) 2 else 3,
      if (topic < 19) topic else 0]
  };
  func index(x:X) : Nat { ((x[0]*2+x[1])*4+x[2])*19+x[3] };
  public func empty() : Hist { VarArray.repeat<Nat>(0,2*2*4*19*5) };
  public func observe(h:Hist,x:X,y:Nat) {
    assert y < 5 and x[0] < 2 and x[1] < 2 and x[2] < 4 and x[3] < 19;
    h[index(x)*5+y] += 1
  };
  public func fit() : Hist {
    let h = empty();
    for (r in F.examples.values()) observe(h,r,r[4]);
    h
  };
  public func bin(dt:Nat) : Nat {
    var i = 0;
    for (s in horizons.values()) if (dt > s) i += 1;
    i
  };
  // Floor the four cumulative masses. Adjacent differences partition one million.
  public func masses(a:Hist) : [Nat] {
    var total = 0;
    for (v in a.values()) total += v;
    assert total > 0 and a.size() == 5;
    var sum = 0;var lower = 0;
    Array.tabulate<Nat>(5,func(i){
      sum += a[i];
      let upper = (sum*1_000_000)/total;
      let n = upper - lower : Nat;
      lower := upper;n
    })
  };
  // Return adaptive, pooled, frozen and language-free distributions.
  public func predict(base:Hist,updates:Hist,x:X) : [Nat] {
    let a = VarArray.repeat<Nat>(12,5);let p = VarArray.repeat<Nat>(1,5);
    let f = VarArray.repeat<Nat>(12,5);let c = VarArray.repeat<Nat>(12,5);
    var j = 0;
    while (j < 152){
      let t = j%19;
      let age = (j/19)%4;
      let day = j/76;
      let g = if (age == x[2]) 4 else if (age+1 == x[2] or x[2]+1 == age) 2 else 1;
      let gap = g*(if (x[1]==day) 2 else 1);
      let weight = gap*F.similarity[x[0]][x[3]*19+t];
      var y = 0;
      while(y < 5){
        let i = (x[0]*152+j)*5+y;
        let train = base[i];let new = 2*updates[i];
        p[y] += train;
        f[y] += train*weight;
        c[y] += (train+new)*gap*3;
        a[y] += (train+new)*weight;
        y += 1
      };
      j += 1
    };
    Array.flatten<Nat>([masses(a),masses(p),masses(f),masses(c)])
  };
};
