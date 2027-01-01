import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import M "Learn";
import D "../build/86/Data";
persistent actor Lab {
 let model=M.fit(M.unpack(D.fit,19),M.unpack(D.cal,19),M.unpack(D.bits,128),D.weights);
 let state=M.serial(D.tag,model,D.forward);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func predict(rows:M.Matrix):async [M.Matrix]{
  assert rows.size()<=32;
  for(r in rows.values())assert r.size()<=24;
  Array.map<M.V,M.Matrix>(rows,func(x){M.forecast(model,x)})
 }
}
