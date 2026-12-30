import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Nat8 "mo:core/Nat8";
import Nat64 "mo:core/Nat64";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Error "mo:core/Error";
import SHA "mo:sha2/Sha256";

module {
  public func digest(t:Text):Blob {SHA.fromBlob(#sha256,Text.encodeUtf8(t))};
  type Header={name:Text;value:Text};
  type Response={status:Nat;headers:[Header];body:Blob};
  type Args={url:Text;method:{#post;#get;#head};max_response_bytes:?Nat64;body:?Blob;headers:[Header];
    is_replicated:?Bool;transform:?{function:shared query ({response:Response;context:Blob})->async Response;context:Blob}};
  // Anonymous, read-only CBOR request for this canister's data certificate (committed root and IC time).
  public func body(id:Principal,expiry:Nat64):Blob{
    let who=Principal.toBlob(id);
    assert who.size()==10;
    let ts=Blob.fromArray(Array.tabulate<Nat8>(8,func(i){Nat8.fromNat(Nat64.toNat((expiry >> Nat64.fromNat((7-i)*8)) & 255))}));
    Blob.fromArray(Array.flatten<Nat8>(Array.map<Blob,[Nat8]>([
      "\d9\d9\f7\a1\67content\a6\6crequest_type\65query\6bcanister_id\4a",who,
      "\6bmethod_name\67witness\63arg\46DIDL\00\00\66sender\41\04\6eingress_expiry\1b",ts
    ],Blob.toArray)))
  };
  public func take(id:Principal):async* Blob{
    let ic:actor {http_request:shared Args->async Response}=actor("aaaaa-aa");
    let url="https://icp-api.io/api/v3/canister/" # Principal.toText(id) # "/query";
    let res=await (with timeout=22) ic.http_request({url;method=#post;is_replicated=?false;
      headers=[{name="Content-Type";value="application/cbor"}];max_response_bytes=?32768;transform=null;
      body=?body(id,Nat64.fromNat(Int.abs(Time.now()))+120_000_000_000)});
    if(res.status!=200 or res.body.size()==0)throw Error.reject("IC query returned " # debug_show(res.status));
    res.body
  };
}
