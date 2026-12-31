import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import F "Frozen";
module {
  type V=[Nat];
  // Replay the recorded prefix and selected suffix into a separate byte array.
  // mode 1 changes the first restored byte, mode 2 omits the last restored row.
  public func recover(cut:Nat,total:Nat,redo:Nat,mode:Nat):V {
    if(total > 190 or cut+redo > total or mode > 2)return [];
    let n=if(mode==2 and redo > 0)Nat.sub(cut+redo,1) else cut+redo;
    let copied=Array.tabulate<Nat8>(7*n,func(i){
      if(mode==1 and i==cut*7) F.rows[i] ^ 1 else F.rows[i]
    });
    var offset=0;
    while(offset < copied.size() and copied[offset]==F.rows[offset])offset+=1;
    [n,Nat.sub(total,n),offset/7,if(offset==total*7)1 else 0]
  };
  public func assess(v:V):V {
    if(v.size()!=36)return [];
    for(x in v.values())if(x > 1)return [];
    func arm(first:Nat):Nat{
      var ok=v[first];
      for(k in [first+1,first+9].values()){
        var i=1;
        while(i < 8){ok*=v[k+i];i+=1}
      };
      ok
    };
    let a=arm(2);let b=arm(19);
    func all(pos:Nat):Nat{v[3+pos]*v[11+pos]*v[20+pos]*v[28+pos]};
    let verdict=if(v[0]*v[1]*a*v[3]==0)0
      else if(b*v[20]==0)3
      else if(v[11]==v[28]){if(v[11]==1)1 else 4}
      else if(v[11]==1)2 else 5;
    [verdict,a,b,v[2]*v[19],all(5),all(6),all(7)]
  };
  public func digits(v:V):Text{
    Text.join(Array.map<Nat,Text>(v,Nat.toText).values(),"")
  };
  func hex(s:Text,n:Nat):Bool{
    if(s.size()!=n)return false;
    for(c in s.chars())if(not ((c>='a' and c<='f') or (c>='0' and c<='9')))return false;
    true
  };
  public func valid(line:Text):Bool{
    let p=Text.split(line,#char ' ');
    let ?next=p.next() else return false;
    let ?bin=p.next() else return false;
    let ?trace=p.next() else return false;
    let ?bits=p.next() else return false;
    let ?grade=p.next() else return false;
    if(p.next()!=null or not hex(next,40) or not hex(bin,64) or not hex(trace,64)
       or next==F.base or bits.size()!=36 or grade.size()!=7)return false;
    let v=Array.map<Char,Nat>(Text.toArray(bits),func(c){if(c=='0')0 else if(c=='1')1 else 2});
    digits(assess(v))==grade
  };
};
