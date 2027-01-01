import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import F "../forward79/Field";
import R "../rapid/Rules";
import P "Plan";
module {
 public type View={packet:P.Packet;dict:[Text]};
 type Roll={a:Text;b:Text;bp:Nat};
 // Convert only exact basis-point inputs. A rounded display cannot become a guard input.
 func rollout(raw:Text):?Roll{
  let v=Text.split(raw,#char ':');
  let ?a=v.next() else return null;
  let ?b=v.next() else return null;
  let ?x=v.next() else return null;
  if(v.next()!=null or not R.sha(a) or not R.sha(b) or a==b or x.size() > 20)return null;
  let ?bits=Nat.fromText(x) else return null;
  if(bits==0)return ?{a;b;bp=0};
  let unit=2**52;
  let power=bits/unit;
  if(power < 1008 or power > 1023)return null;
  let scale=2**Nat.sub(1075,power);
  let bp=((unit+bits%unit)*10000+scale/2)/scale;
  if(bp > 10000 or F.bits(to_candid(Float.fromInt(bp)/10000.0))!=bits)return null;
  ?{a;b;bp}
 };
 public func encode(q:F.Op,filed:F.Snap,latest:F.Snap,age:Nat,conflict:Bool):?View{
  if(filed.v==0 or latest.v < filed.v or latest.ns < filed.ns or q.k > 3)return null;
  let flags=[filed.v,latest.v,age,if(filed.value!=latest.value)1 else 0,if(conflict)1 else 0,0];
  var dict:[Text]=[];
  func add(xs:[Text]){for(x in xs.values())if(not F.contains(dict,x))dict:=Array.concat<Text>(dict,[x])};
  func key(x:Text):Nat{for(i in dict.keys())if(dict[i]==x)return i+1;0};
  func ids(xs:[Text]):P.V{Array.map<Text,Nat>(xs,key)};
  if(q.k==3){
   if(not F.sorted(filed.members) or not F.sorted(latest.members))return null;
   add(filed.members);add(latest.members);add(q.add);add(q.remove);
   dict:=Array.sort<Text>(dict,Text.compare);
   let op=Array.concat<Nat>([2,q.add.size(),q.remove.size()],Array.concat(ids(q.add),ids(q.remove)));
   return ?{dict;packet=[flags,ids(filed.members),op,ids(latest.members)]}
  };
  if(q.k==0){
   if(not R.sha(filed.value) or not R.sha(latest.value) or not R.sha(q.arg))return null;
   add([filed.value,q.arg,latest.value]);
   return ?{dict;packet=[flags,[key(filed.value)],[1,key(q.arg)],[key(latest.value)]]}
  };
  let ?a=rollout(filed.value) else return null;
  let ?b=rollout(q.arg) else return null;
  let ?c=rollout(latest.value) else return null;
  add([a.a,a.b,b.a,b.b,c.a,c.b]);
  func state(x:Roll):P.V{[key(x.a),key(x.b),x.bp]};
  ?{dict;packet=[flags,state(a),Array.concat<Nat>([0],state(b)),state(c)]}
 }
}
