import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/115/Data";
import R "Review";
actor Lab {
 transient let scope=R.count(D.roster,D.cutoff);
 transient let analysis=R.run(D.regional,D.history,scope,D.swap,D.filed,D.duration);
 transient let state=R.serial(D.seal,analysis);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func fee(costE8:Nat,collectionBps:Nat):async R.Row{R.fee(scope,costE8,collectionBps)};
 public query func price(months:Nat,rate:Nat,floor:Nat):async R.Row{R.price(D.regional,months,rate,floor)};
 public query func month(m:Nat):async R.Row{
  if(m < 4 or m > 12)return [];
  analysis[m+2]
 }
}
