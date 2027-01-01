import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import P "../adaptive81/Plan";
import D "../build/85/Data";
import M "Learn";
import W "World";
persistent actor Lab {
 let models=[M.fit(D.bits,D.training),M.fit(D.bits,D.mature)];
 let wire=M.serial(D.tag,Array.concat(models[0],models[1]));
 do{CD.set(Proof.digest(wire))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire;proof=CD.getCertificate()}};
 func size(x:P.Packet):Nat{
  assert x.size()<=8;var n=0;for(v in x.values())n+=v.size();n
 };
 public query func advise(rows:[P.Packet]):async [P.Packet]{
  assert rows.size()<=24;var n=0;for(x in rows.values())n+=size(x);assert n<=8192;
  Array.map<P.Packet,P.Packet>(rows,func(x){W.advise(models,x)})
 };
 public query func resume(rows:[[P.Packet]]):async [P.Packet]{
  assert rows.size()<=24;var n=0;
  for(pair in rows.values()){assert pair.size()==2;n+=size(pair[0])+size(pair[1])};assert n<=8192;
  Array.map<[P.Packet],P.Packet>(rows,func(x){W.resume(models,x[0],x[1])})
 }
}
