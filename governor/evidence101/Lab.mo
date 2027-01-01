import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import Model "Learn";
import Data "../build/101/Data";
actor Lab {
 let model=Model.fit(Data.lessons);
 let state=Model.serial(Data.rule,model,Data.keys,Data.rows);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func predict(rows:Model.Matrix):async Model.Matrix{
  assert rows.size()<=32;
  for(row in rows.values())assert row.size()<=32;
  rows.map<Model.V,Model.V>(func(x){Model.predict(model.w,x)})
 }
}
