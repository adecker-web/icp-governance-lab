import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";

import Principal "mo:core/Principal";
import Text "mo:core/Text";
import List "mo:core/List";

import R "../rapid/Rules";
module {
 public type Op={k:Nat;key:Text;arg:Text;add:[Text];remove:[Text]};
 public type Snap={v:Nat;ns:Nat;value:Text;members:[Text]};
 public let engine="standard_engine_replica_version";
 public let none:Snap={v=0;ns=0;value="";members=[]};
 public func simple(k:Nat,key:Text,arg:Text):Op{{k;key;arg;add=[];remove=[]}};
 public func names(a:[Text]):Text{Text.join(a.values(),",")};
 public func contains(a:[Text],s:Text):Bool{for(x in a.values())if(x==s)return true;false};
 public func touch(a:Op,b:Op):Bool{
  if(a.k!=3 or b.k!=3)return false;
  for(n in Array.concat(a.add,a.remove).values())if(contains(b.add,n) or contains(b.remove,n))return true;
  false
 };
 public func sorted(a:[Text]):Bool{
  var last="";
  for(n in a.values()){if(n.size() < 11 or n.size() > 64 or n <= last)return false;last:=n};
  true
 };
 public func membership(key:Text,a:[Principal],b:[Principal]):?Op{
  func convert(xs:[Principal]):[Text]{Array.sort<Text>(Array.map<Principal,Text>(xs,Principal.toText),Text.compare)};
  let add=convert(a);let remove=convert(b);
  if(add.size()+remove.size()==0 or add.size()+remove.size() > 64 or not sorted(add) or not sorted(remove))return null;
  for(n in add.values())if(contains(remove,n))return null;
  ?{k=3;key;arg=names(add)#":"#names(remove);add;remove}
 };
 public func apply(state:[Text],q:Op):[Text]{
  if(q.k!=3 or state.size()==0 or not sorted(state))return [];
  for(x in q.remove.values())if(not contains(state,x))return [];
  for(x in q.add.values())if(contains(state,x))return [];
  let kept=Array.filter<Text>(state,func(x){not contains(q.remove,x)});
  let out=Array.sort<Text>(Array.concat(kept,q.add),Text.compare);
  if(out.size() > 128)return [];out
 };
 public func targets(s:Snap,q:Op,others:[Op]):(Text,Text){
  if(q.k!=3)return(q.arg,q.arg);
  let alone=names(apply(s.members,q));
  if(others.size() > 3)return(alone,"");
  var stage=s.members;
  for(x in others.values()){
   if(x.k!=3 or x.key!=q.key)return(alone,"");
   stage:=apply(stage,x)
  };
  (alone,names(apply(stage,q)))
 };
 // Minimal bounded reader for RegistryGetValueResponse and the relevant SubnetRecord fields.
 class Reader(b:Blob){
  public var ok=true;var i=0;
  public func done():Bool{not ok or i>=b.size()};
  func byte():Nat{if(done()){ok:=false;return 0};i+=1;Nat8.toNat(b[i-1])};
  public func uint():Nat{
   var m=1;var v=0;
   while(ok and m <= 2**63){let c=byte();v+=c%128*m;if(c < 128 and v < 2**64)return v;m*=128};
   ok:=false;0
  };
  func advance(n:Nat){if(i+n > b.size()){ok:=false;return};i+=n};
  public func bytes():Blob{
   let n=uint();let start=i;advance(n);
   if(not ok)return "";
   Blob.fromArray(Array.tabulate<Nat8>(n,func(j){b[start+j]}))
  };
  public func floatBits():Nat{
   var x=0;var j=0;
   while(j < 8){x+=byte()*2**(j*8);j+=1};
   if(x==2**63)0 else x
  };
  public func skip(tag:Nat){
   if(tag < 8){ok:=false;return};
   switch(tag%8){case 0{ignore uint()};case 1 advance(8);case 2 advance(uint());case 5 advance(4);case _{ok:=false}}
  }
 };
 public func bits(b:Blob):Nat{
  if(b.size() < 8)return 2**64;
  var x=0;var j=0;
  while(j < 8){j+=1;x:=x*256+Nat8.toNat(b[Nat.sub(b.size(),j)])};
  if(x==2**63)0 else x
 };
 public func decode(b:Blob,k:Nat):Snap{
  if(b.size() > 131072 or k > 3)return none;
  let f=Reader(b);var version=0;var ns=0;var value:Blob="";var seen=false;
  while(not f.done())switch(f.uint()){
   case 16{if(version!=0)return none;version:=f.uint()};
   case 26{if(seen)return none;seen:=true;value:=f.bytes()};
   case 40{if(ns!=0)return none;ns:=f.uint()};
   case _ return none
  };
  if(not f.ok or not seen or ns==0 or version==0)return none;
  if(k==1 or k==2){
   let state=R.decode(b,18446744073709551615);
   if(state.version==0)return none;
   let p=state.pair;
   let fields=Reader(value);var progress=0;
   while(not fields.done()){
    let tag=fields.uint();
    if(tag==25){
     if(value.size() < 8 or not fields.ok)return none;
     progress:=fields.floatBits()
    }else fields.skip(tag)
   };
   if(not fields.ok)return none;
   return {v=version;ns;value=p.old#":"#p.next#":"#Nat.toText(progress);members=[]}
  };
  let g=Reader(value);let list=List.empty<Text>();var rev="";
  while(not g.done()){
   let tag=g.uint();
   if(tag==26){
    let x=g.bytes();
    if(x.size()==0 or x.size() > 29 or List.size(list)>=128)return none;
    List.add(list,Principal.toText(Principal.fromBlob(x)))
   }else if(tag==74){
    if(rev!="")return none;
    rev:=switch(Text.decodeUtf8(g.bytes())){case(?s)s;case null return none}
   }else g.skip(tag)
  };
  if(not g.ok)return none;
  let members=Array.sort<Text>(List.toArray(list),Text.compare);
  if(not sorted(members) or members.size()==0 or (k==0 and not R.sha(rev)))return none;
  {v=version;ns;members;value=if(k==3)names(members) else rev}
 };
 public func request(key:Text,v:Nat):Blob{
  let bytes=Text.encodeUtf8(key);
  assert bytes.size() < 128;
  let out=List.empty<Nat8>();
  if(v!=0){
   let t=List.empty<Nat8>();List.add<Nat8>(t,8);var n=v;
   while(n>=128){List.add(t,Nat8.fromNat(128+n%128));n/=128};
   List.add(t,Nat8.fromNat(n));List.add<Nat8>(out,10);List.add(out,Nat8.fromNat(List.size(t)));List.append(out,t)
  };
  List.add<Nat8>(out,18);List.add(out,Nat8.fromNat(bytes.size()));List.addAll(out,bytes.values());
  Blob.fromArray(List.toArray(out))
 };
}
