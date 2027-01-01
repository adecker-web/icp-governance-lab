import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import M "Learn";
import D "../build/94/Data";
persistent actor Lab {
 let model=M.fit();
 let state=M.serial(D.tag,model);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func predict(rows:M.Matrix):async [M.Matrix]{
  assert rows.size()<=32;
  for(r in rows.values())assert r.size()<=10;
  Array.map<M.V,M.Matrix>(rows,func(x){M.forecast(model,x)})
 }
}
