import Nat "mo:core/Nat";
import Array "mo:core/Array";
import Text "mo:core/Text";
import S "Safety";
module {
  // The public runner supplies evidence. Recompute the two policy calls and
  // enforce one record per proposal on the Lab, with no caller-controlled time.
  public func digits(v:[Nat]):Text{Text.join(Array.map<Nat,Text>(v,Nat.toText).values(),"")};
  public func valid(line:Text,now:Nat):Bool{
    if(line.size() > 170)return false;
    let a=Text.split(line,#char ' ');
    let ?num=a.next() else return false;
    let ?id=Nat.fromText(num) else return false;
    let ?date=a.next() else return false;
    let ?filed=Nat.fromText(date) else return false;
    let ?hash=a.next() else return false;
    let ?input=a.next() else return false;
    let ?decision=a.next() else return false;
    if(id==0 or id > 18_446_744_073_709_551_615 or num!=Nat.toText(id) or date!=Nat.toText(filed)
       or filed < 1798761600 or filed >= 1806388800 or filed > now or a.next()!=null or
       hash.size()!=64 or input.size()!=10)return false;
    for(c in hash.chars())if(not ((c>='a' and c<='f') or (c>='0' and c<='9')))return false;
    var v:[Nat]=[];
    for(c in input.chars()){
      let n=if(c=='0')0 else if(c=='1')1 else if(c=='2')2 else return false;
      v:=Array.concat(v,[n])
    };
    decision==digits(S.evaluate(v))
  };
  public func trials():[Nat]{
    var latest=0;var replay=0;var pauses=0;var bad=0;
    var i=0;
    while(i < 240){
      let f=i%10;
      let r=S.drill(i/10,f);
      if(r[0]==0)latest+=1 else if(r[0]==1)replay+=1 else pauses+=1;
      if((r[0]==2)!=(f==5 or f==6 or f==9) or
       (r[0]!=2 and (r[3]!=24 or r[4]+r[5]+r[6]+r[7]+r[8]!=40000)))bad+=1;
      i+=1
    };
    [latest,replay,pauses,bad]
  }
};
