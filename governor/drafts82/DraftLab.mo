import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import P "../adaptive81/Plan";
import D "../build/82/Data";
import Draft "Drafts";
persistent actor DraftLab {
 let model=P.fit(D.rows);
 let state=Draft.serialize(D.tag,model);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {model:Text;proof:?Blob}{
  {model=state;proof=CD.getCertificate()}
 };
 public query func propose(rows:[P.Packet]):async [P.Packet]{
  assert rows.size()<=40;
  var size=0;
  for(row in rows.values()){
   assert row.size()<=6;
   for(values in row.values())size+=values.size()
  };
  assert size<=8192;
  Array.map<P.Packet,P.Packet>(rows,func(row){Draft.propose(model,row)})
 }
}
