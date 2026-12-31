import CD "mo:core/CertifiedData";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import SHA "mo:sha2/Sha256";
import F "Frozen";
import M "Model";

// Only immutable public parameters and queries. No external calls or timers.
persistent actor Impact {
  func now():Nat { Int.abs(Time.now())/1_000_000_000 };
  let trained=M.fit();
  let issued=now();
  func encode(index:Nat,x:[Nat]):Text {
    Text.join(Array.map<Nat,Text>(M.run(trained,index,x),Nat.toText).values(),",") # "\n"
  };
  let wire="SSGI65 " # F.tag # " " # Nat.toText(issued) # "\n" #
    encode(0,F.sample) # encode(1,[1,90,2500,2500,250000,10000]) #
    encode(2,[1000,50000,16,1000,0,20000,1000,50000,16,1000,1100,20000]);
  do { CD.set(SHA.fromBlob(#sha256,Text.encodeUtf8(wire))) };
  public query func snapshot():async {wire:Text;proof:?Blob;clock:Nat}{
    {wire;proof=CD.getCertificate();clock=now()}
  };
  public query func project(index:Nat,x:[Nat]):async [Nat]{
    M.run(trained,index,x)
  };
};
