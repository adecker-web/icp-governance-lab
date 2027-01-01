import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import P "../adaptive81/Plan";
module {
 public type Candidate={id:Nat;filed:Nat;checked:Nat;deadline:Nat;kind:Nat;packet:P.Packet};
 func csv(s:Text):?P.V{
  var a:P.V=[];
  for(z in Text.split(s,#char ',')){
   let ?v=Nat.fromText(z) else return null;
   if(v > 9007199254740991 or a.size()>=128)return null;
   a:=Array.concat<Nat>(a,[v])
  };?a
 };
 public func read(wire:Text,expected:Text,now:Nat):?[Candidate]{
  let ?body=Text.stripStart(wire,#text expected) else return null;
  let lines=Text.split(body,#char '\n');
  let ?head=lines.next() else return null;
  let ?meta=Text.split(head,#char '|').next() else return null;
  let ?v=csv(meta) else return null;
  if(v.size()!=11 or v[1] > now or now > v[1]+150 or v[10]!=1 or v[7]!=0 or v[6]!=0)return null;
  var out:[Candidate]=[];
  for(line in lines)if(line!=""){
   let parts=Text.split(line,#char '|');
   let ?key=parts.next() else return null;
   let ?id=csv(key) else return null;
   if(id.size()!=5 or id[0]==0 or id[1]>=4 or id[2] > id[3] or id[3] > v[1])return null;
   ignore parts.next();ignore parts.next();
   var packet:P.Packet=[];
   while(packet.size() < 4){
    let ?s=parts.next() else return null;let ?a=csv(s) else return null;packet:=Array.concat<P.V>(packet,[a])
   };
   if(packet[0].size()!=6 or packet[2].size()==0 or out.size()>=6)return null;
   let c:Candidate={id=id[0];filed=id[2];checked=id[3];deadline=id[4];kind=id[1];packet};
   out:=Array.concat<Candidate>(out,[c])
  };
  if(out.size()!=v[5])return null;?out
 };
 public func fresh(c:Candidate,t:Nat):?P.Packet{
  if(t < c.checked or t>=c.deadline)return null;
  let a=c.packet[0];let age=a[2]+Nat.sub(t,c.checked);
  if(age > 120)return null;
  ?[[a[0],a[1],age,a[3],a[4],a[5]],c.packet[1],c.packet[2],c.packet[3]]
 }
}
