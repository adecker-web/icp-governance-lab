// Fetch only fixed public hosts. No external text is evaluated as code.
import Array "mo:core/Array";
import Text "mo:core/Text";
import Error "mo:core/Error";
import Nat64 "mo:core/Nat64";
import Nat "mo:core/Nat";
import P "../src/Policy";
import R "../rapid/Rules";
import S "Runtime";
import SHA "mo:sha2/Sha256";
module {
  type Header={name:Text;value:Text};
  type Response={status:Nat;headers:[Header];body:Blob};
  type Args={url:Text;method:{#get};max_response_bytes:?Nat64;body:?Blob;headers:[Header];
    is_replicated:?Bool;transform:?{function:shared query ({response:Response;context:Blob})->async Response;context:Blob}};
  func get(url:Text,limit:Nat64):async* ?Blob{
    let ic:actor {http_request:shared Args->async Response}=actor("aaaaa-aa");
    let r=await (with timeout=22) ic.http_request({url;method=#get;is_replicated=?false;
      headers=[];max_response_bytes=?limit;transform=null;body=null});
    if(r.status==404)return null;
    if(r.status!=200)throw Error.reject("Public data HTTP "#Nat.toText(r.status));
    ?r.body
  };

  public func source(v:Text):async* Text{
    if(not R.sha(v))throw Error.reject("Bad revision");
    let b=await* get("https://raw.githubusercontent.com/dfinity/ic/"#v#"/rs/config/src/embedders.rs",200000);
    let s=switch(b){case(?raw)Text.decodeUtf8(raw);case _ null};
    switch(s){
      case(?z)if(Text.contains(z,#text "MAX_FUNCTIONS"))S.signature(z) else throw Error.reject("Unknown source format");
      case _ throw Error.reject("Release source not available")
    }
  };
  public func result(id:Nat64,old:Text,next:Text):async* ?Text{
    if(not R.sha(old) or not R.sha(next))throw Error.reject("Bad evidence path");
    let b=await* get("https://raw.githubusercontent.com/adecker-web/icp-governance-lab/main/governor/differential/results/"#Nat64.toText(id)#"-"#old#"-"#next#".csv",8000);
    switch(b){case null null;case(?raw)Text.decodeUtf8(raw)}
  };
}
