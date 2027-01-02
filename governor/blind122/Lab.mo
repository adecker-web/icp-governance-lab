import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/122/Data";
import L "Review";
actor Lab {
 transient let r=L.run(D.calibration,D.first,D.firstKey,D.second,D.secondKey);
 transient let state=L.serial(D.seal,r);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func scores():async L.Grid{r.summary};
 public query func calibration():async L.Row{r.gate};
 public query func reviews(window:Nat):async L.Grid{
  if(window==0)r.first else if(window==1)r.second else []
 };
 public query func example(window:Nat,index:Nat):async L.Row{
  if(window==0 and index < r.first.size())r.first[index]
  else if(window==1 and index < r.second.size())r.second[index] else []
 }
}
