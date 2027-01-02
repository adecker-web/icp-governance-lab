import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/118/Data";
import L "Learn";
actor Lab {
 transient let r=L.train(D.rows);
 transient let state=L.serial(D.seal,r);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func predictions():async L.Grid{r.forecasts};
 public query func backtest():async L.Grid{r.summary};
 public query func matches(index:Nat):async L.Grid{L.trace(r,index)};
 // Arithmetic for an explicitly supplied observation. This query never records an outcome.
 public query func errors(index:Nat,value:Int):async L.Row{L.score(r,index,value)}
}
