import CD "mo:core/CertifiedData";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import SHA "mo:sha2/Sha256";
import F "Frozen";
import M "Model";

// Train once on the published history. No public updates, votes or ledger writes.
persistent actor Outlook {
  func now():Nat { Int.abs(Time.now())/1_000_000_000 };
  let trained=M.fit();
  let issued=now();
  let first=M.run(trained,0,F.opening);
  let wire="SSGI64 " # F.tag # " " # Nat.toText(issued) # "\n" #
    Text.join(Array.map<Nat,Text>(first,Nat.toText).values(),",") # "\n";
  do {CD.set(SHA.fromBlob(#sha256,Text.encodeUtf8(wire)))};
  public query func snapshot():async {wire:Text;proof:?Blob;clock:Nat}{
    {wire;proof=CD.getCertificate();clock=now()}
  };
  public query func project(index:Nat,x:[Nat]):async [Nat]{
    if(index >= F.dates.size() or not M.valid(x)) return [];
    M.run(trained,index,x)
  };
};
