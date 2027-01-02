import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/117/Data";
import R "Response";
actor Lab {
 transient let state=R.serial(D.seal,D.stats,D.balances,D.paths,D.settings);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func simulate(x:R.Row):async R.Grid{R.run(D.paths,x)};
 public query func compare(x:R.Row):async R.Grid{R.envelope(D.paths,x)};
 public query func providers():async R.Grid{R.providers(D.stats)};
 public query func holders():async R.Grid{R.stocks(D.balances)}
}
