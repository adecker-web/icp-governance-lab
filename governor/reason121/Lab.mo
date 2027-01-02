import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/121/Data";
import L "Review";
actor Lab {
 transient let r=L.run(D.facts,D.seeds,D.exercises,D.vectors,D.grading);
 transient let state=L.serial(D.seal,r);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func reviews():async L.Grid{r.rows};
 public query func scores():async L.Grid{r.summary.concat(r.families)};
 public query func corrections():async L.Grid{r.training};
 public query func example(index:Nat):async L.Row{if(index < r.rows.size())r.rows[index] else []}
}
