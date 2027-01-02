import Array "mo:core/Array";
import CD "mo:core/CertifiedData";
import Proof "../rapid/Receipt";
import Base "../dissent110/Learn";
import G "Evidence";
import M "Learn";
import D "../build/112/Data";
actor Lab {
 let model=Base.fit(D.lessons,D.archive);
 let head=G.fit(D.groups);
 let state=M.serial(D.rule,model,D.keys,D.rows,head,D.sources,D.features,D.motions);
 do{CD.set(Proof.digest(state))};
 public query func checkpoint():async {wire:Text;proof:?Blob}{{wire=state;proof=CD.getCertificate()}};
 public query func predict(rows:M.Matrix):async M.Matrix{
  assert rows.size()<=32;
  rows.map<M.V,M.V>(func(x){M.predict(model,x)})
 };
 public query func generate(ids:M.V):async [M.Matrix]{
  assert ids.size()<=32;
  ids.map<Nat,M.Matrix>(func(id){
   let ?i=G.find(D.sources,id) else return [];
   G.generate(head,D.features[i],D.sources[i])
  })
 };
 public query func check(ids:M.V,receipts:[M.Matrix]):async M.V{
  if(ids.size()!=receipts.size() or ids.size() > 32)return [];
  Array.tabulate<Nat>(ids.size(),func(j){
   let ?i=G.find(D.sources,ids[j]) else return 7;
   G.inspect(head,D.features[i],D.sources[i],receipts[j])
  })
 };
 public query func mandate(id:Nat):async M.V{
  for(v in D.motions.values())if(v[0]==id)return v;
  []
 }
}
