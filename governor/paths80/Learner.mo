import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import P "Paths";
import D "../build/80/Data";
persistent actor Learner {
 let model=P.fit(D.rows);
 let state=P.serialize(D.tag,model);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=CD.getCertificate()}
 };
 public query func compare(rows:[P.Packet]):async [P.Packet]{
  assert rows.size()<=32;
  var total=0;
  for(b in rows.values()){
   assert b.size()<=40;
   for(v in b.values())total+=v.size()
  };
  assert total<=8192;
  Array.map<P.Packet,P.Packet>(rows,P.run)
 };
 public query func forecast(rows:[P.V]):async [P.V]{
  assert rows.size()<=128;
  Array.map<P.V,P.V>(rows,func(x){P.forecast(model,x)})
 };
 public query func supply(rows:[P.V]):async [P.V]{
  assert rows.size()<=128;Array.map<P.V,P.V>(rows,P.supply)
 };
 public query func guard(rows:[P.V]):async P.V{
  assert rows.size()<=128;
  for(x in rows.values())assert x.size()<=128;
  Array.map<P.V,Nat>(rows,P.guard)
 }
}
