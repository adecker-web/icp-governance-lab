import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/126/Data";
import L "Review";
actor Lab {
 transient let r=L.run(D.evidenceRows,D.tests,D.paths,D.extra,D.context);
 transient let state=L.serial(D.seal,r);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func scores():async L.Grid{r.summary};
 public query func reviews(k:Nat):async L.Grid{L.rows(r,k)};
 public query func example(k:Nat,i:Nat):async L.Row{
  let rows=L.rows(r,k);if(i < rows.size())rows[i] else []
 };
 public query func compare(n:Int,r:Int,i:Int,b:Int):async L.Row{
  L.decide(n,r,i,b)
 }
}
