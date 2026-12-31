import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import S "../integrated68/Safety";
module {
  type V=[Nat];
  public type Entry={mode:Nat;rows:[V];line:Text;v:V;features:Blob};
  func bit(data:[Nat8],i:Nat):Bool{(Nat8.toNat(data[i/8])/(2**(i%8)))%2==1};
  // Balanced binary classifier. Fit all coefficients from labelled feature
  // bytes during installation, independently of the JavaScript evaluator.
  public func learn(samples:[(Nat,Blob)]):[Int]{
    let w=VarArray.repeat<Int>(0,512);
    var positives=0;
    assert samples.size()==96;
    for((y,b) in samples.values()){
      assert y < 2 and b.size()==64;
      positives+=y;
      let sign:Int=if(y==1)1 else -1;
      let data=Blob.toArray(b);
      for(i in w.keys())if(bit(data,i))w[i]+=sign
    };
    assert positives==48;
    VarArray.toArray(w)
  };
  public func serialize(tag:Text,w:[Int]):Text{
    "SSGI69 "#tag#" "#Text.join(Array.map<Int,Text>(w,Int.toText).values(),",")#"\n"
  };
  // Compute the weakest and strongest possible top rule for each side.
  // This implementation does not enumerate the alternative worlds.
  public func authority(rows:[V]):Nat{
    assert rows.size() <= 4;
    let low=[var 0,0,0];let high=[var 0,0,0];
    for(r in rows.values()){
      assert r.size()==3 and r[0]>=1 and r[0]<=2 and r[1]<=3 and r[2]<=2;
      let k=r[0];
      if(r[2]==1)low[k]:=Nat.max(low[k],Nat.max(r[1],1));
      if(r[2]!=0)high[k]:=Nat.max(high[k],if(r[1]==0)3 else r[1])
    };
    if(low[1] > high[2])0 else if(low[2] > 0 and low[2]>=high[1])1 else 2
  };
  public func roster(rows:[V]):Nat{
    if(rows.size()==0)return 7;
    assert rows.size()==7;
    for(r in rows.values()){
      assert r.size()==5 and r[0]<=1;
      for(i in [1,2,3,4].values())assert r[i]>=1 and r[i]<=1_000_000
    };
    func seats(col:Nat,v:Nat):Nat{
      var n=0;for(r in rows.values())if(r[col]==v)n+=1;n
    };
    for(col in [3,4,2].values())for(r in rows.values()){
      if(seats(col,r[col]) > 2)return if(col==2)4 else 3
    };
    // Reachability by transitive closure, in contrast to the local union pass.
    let link=Array.tabulate<[var Bool]>(7,func(i){
      VarArray.tabulate<Bool>(7,func(j){rows[i][3]==rows[j][3] or rows[i][4]==rows[j][4]})
    });
    for(k in rows.keys())for(i in rows.keys())for(j in rows.keys())
      if(link[i][k] and link[k][j])link[i][j]:=true;
    var families=0;var yes=0;var kinds=0;var groups=0;
    for(i in rows.keys()){
      let r=rows[i];var first=true;var family=true;var group=true;
      for(j in rows.keys())if(j < i){
        if(rows[j][1]==r[1]){first:=false;if(rows[j][0]==1)family:=false};
        if(rows[j][0]==1 and link[i][j])group:=false
      };
      if(first)families+=1;
      if(r[0]==1){yes+=1;if(family)kinds+=1;if(group)groups+=1}
    };
    if(families < 4 or kinds < 3)5 else if(yes < 5 or groups < 4)6 else 0
  };
  func wording(line:Text):Nat{
    let t=" "#Text.toLower(line)#" ";
    for(s in [" precedence "," priority is unclear"," uncertain "," absent"," missing"," unclear"," disputed"," unless "," pending "," disagree"].values())
      if(Text.contains(t,#text s))return 9;
    for(s in [" prohibits "," forbids "," barred "," may not "," must not "," vetoes "," disallows "].values())
      if(Text.contains(t,#text s))return 8;
    0
  };
  public func decide(w:[Int],e:Entry):[Int]{
    assert e.line.size() > 0 and e.line.size()<=138 and e.features.size()==64 and e.mode<=3;
    assert (e.mode==1 or e.mode==2) or e.rows.size()==0;
    let base=S.evaluate(e.v);assert base.size()==2;
    let data=Blob.toArray(e.features);
    var score:Int=0;
    for(i in w.keys())if(bit(data,i))score+=w[i] else score-=w[i];
    let doc=if(e.mode==1)authority(e.rows)else if(e.mode==2)roster(e.rows)else if(e.mode==3)wording(e.line)else 0;
    let verdict=if(doc==0)0 else if(doc==2 or doc==7 or doc==9)2 else 1;
    let reason=if(doc==0 and e.mode==3 and score>=0)10 else doc;
    let objection=if(reason==10)2 else verdict;
    [base[0],base[1],S.join(base[0],verdict),S.join(base[1],verdict),S.join(base[1],objection),score,reason,objection]
  }
}
