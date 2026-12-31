import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Char "mo:core/Char";
import VarArray "mo:core/VarArray";
import F "Frozen";

module {
  public type V=[Nat];
  let keys=["MAX_GLOBALS","MAX_FUNCTIONS","MAX_CUSTOM_SECTIONS","MAX_NUMBER_EXPORTED_FUNCTIONS","MAX_NUMBER_EXPORTS","MAX_SUM_EXPORTED_FUNCTION_NAME_LENGTHS"];
  public func valid(x:V):Bool {
    if(x.size()!=6)return false;
    for(i in x.keys())if(x[i] > 1_000_000_000 or (x[i]==0 and i!=0 and i!=4))return false;
    true
  };
  // A deliberately narrow parser for literal declarations bound to the default fields.
  // Zero encodes absence, never a known zero cap or a guarantee of unlimited capacity.
  public func parse(raw:Text):V{
    let values=VarArray.repeat<Nat>(0,6);
    let bound=VarArray.repeat<Nat>(0,6);
    let names=Array.map<Text,Text>(keys,Text.toLower);
    for(line in Text.split(raw,#char '\n')){
      let s=Text.trim(line,#predicate(Char.isWhitespace));
      if(Text.startsWith(s,#text "pub") or Text.startsWith(s,#text "const ") or Text.startsWith(s,#text "max_")){
        for(i in keys.keys()){
          if(Text.startsWith(s,#text(names[i]#":"))){
            if(s!=names[i]#": "#keys[i]#",")return [];
            bound[i]+=1
          };
          if(Text.contains(s,#text("const "#keys[i]#":"))){
            let head="const "#keys[i]#": usize = ";
            var digits="";
            for(prefix in ["","pub ","pub(crate) "].values())switch(Text.stripStart(s,#text(prefix#head))){
              case(?z)digits:=z;case null{}
            };
            let v=switch(Text.stripEnd(digits,#char ';')){case null return [];case(?z)z};
            if(v.size()==0 or v.size() > 14 or values[i]!=0)return [];
            for(c in v.chars())if(c!='_' and (c < '0' or c > '9'))return [];
            let num=switch(Nat.fromText(Text.replace(v,#char '_',""))){case null return [];case(?n)n};
            if(num==0)return [];
            values[i]:=num
          }
        }
      }
    };
    let caps=Array.tabulate<Nat>(6,func(i){values[i]});
    for(i in caps.keys())if(bound[i]!=(if(caps[i]==0)0 else 1))return [];
    if(valid(caps))caps else []
  };
  func accept(limit:Nat,load:Nat):Nat{if(load <= limit)1 else 0};
  // Per dimension: index, cap, change, probes below/at/above, reference result,
  // warning bit, and first workload count separated by two known limits.
  public func run(a:V,b:V):V{
    if(not valid(a) or not valid(b))return [];
    Array.flatten<Nat>(Array.map<Nat,V>(F.order,func(i){
      let x=a[i];let y=b[i];let r=F.profiles[i];
      let change=if(x==y)0 else if(x==0)1 else if(y==0)2 else if(y < x)3 else 4;
      if(y==0)return [i,0,change,2,2,2,2,0,0];
      let hit=if(y < r and (x>=r or (i==4 and x==0)))1 else 0;
      let witness=if(x > y)y+1 else 0;
      [i,y,change,accept(y,Nat.sub(y,1)),accept(y,y),accept(y,y+1),accept(y,r),hit,witness]
    }))
  };
};
