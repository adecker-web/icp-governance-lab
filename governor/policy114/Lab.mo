import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import D "../build/114/Data";
import R "Review";
actor Lab {
 transient let centers=R.fit(D.lessons);
 transient let years=D.paths.map<R.Grid,R.Grid>(R.supply);
 transient let examples=D.examples.map<R.Row,R.Grid>(func(x){R.critique(R.stress(x),144)});
 transient let state=R.serial(D.seal,centers,years,examples);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func classify(x:R.Row):async Int{R.classify(D.ridge,x)};
 public query func distances(x:R.Row):async R.Row{R.distances(centers,x,D.scale)};
 public query func supply(year:Nat):async R.Grid{
  if(year==0 or year > 20)return [];
  years[year-1]
 };
 public query func challenge(x:R.Row):async R.Grid{R.critique(R.stress(x),144)}
}
