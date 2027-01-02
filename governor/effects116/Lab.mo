import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/116/Data";
import R "Replay";
actor Lab {
 transient let report=R.run(D.history,D.quotes,D.days,D.outside,D.window,D.delay);
 transient let state=R.serial(D.seal,report);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func project(floor:Nat,cut:Nat):async R.Grid{R.project(D.history,D.quotes,floor,cut)};
 public query func timing(seconds:Nat):async R.Row{R.timing(D.window,seconds)};
 public query func forecast():async R.Grid{[report[1],report[2],report[3]]}
}
