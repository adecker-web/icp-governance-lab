// Fetch only fixed public hosts. No external text is evaluated as code.
import Array "mo:core/Array";
import Text "mo:core/Text";
import Error "mo:core/Error";
import Nat64 "mo:core/Nat64";
import Nat "mo:core/Nat";
import P "../src/Policy";
import R "../rapid/Rules";
import S "Signal";
import SHA "mo:sha2/Sha256";
module {
  type Header={name:Text;value:Text};
  type Response={status:Nat;headers:[Header];body:Blob};
  type Args={url:Text;method:{#get};max_response_bytes:?Nat64;body:?Blob;headers:[Header];
    is_replicated:?Bool;transform:?{function:shared query ({response:Response;context:Blob})->async Response;context:Blob}};
  public func get(url:Text,limit:Nat64):async* Blob{
    let ic:actor {http_request:shared Args->async Response}=actor("aaaaa-aa");
    let r=await (with timeout=22) ic.http_request({url;method=#get;is_replicated=?false;
      headers=[];max_response_bytes=?limit;transform=null;body=null});
    if(r.status!=200)throw Error.reject("Public data HTTP "#Nat.toText(r.status));
    r.body
  };
  public func limit(v:Text,clock:()->Nat64):async* S.Limit{
    if(not R.sha(v))throw Error.reject("Unsupported revision");
    let b=await* get("https://raw.githubusercontent.com/dfinity/ic/"#v#"/rs/config/src/embedders.rs",65536);
    let raw=switch(Text.decodeUtf8(b)){case null throw Error.reject("Expected source text");case(?s)s};
    let caps=S.parse(raw);
    if(caps.size()!=6)throw Error.reject("Unrecognized embedder constants");
    {at=clock();digest=SHA.fromBlob(#sha256,b);caps}
  };
  // Version-specific forum *titles* are untrusted review cues, never positive features.
  public func reports(feed:Text,versions:[Text],at:Nat64):[S.Notice]{
    let stream=Text.split(feed,#text "id=\"feed-seed\">");
    ignore stream.next();
    let data=switch(stream.next()){case null return [];case(?s)s};
    var list:[S.Notice]=[];
    for(part in Text.split(data,#text "{\"id\":\"")){
      let it=Text.split(P.cut(part,350),#text "\",\"title\":\"");
      let id=switch(it.next()){case(?z)Nat.fromText(z);case null null};
      switch(id,it.next()){
        case(?key,?item)if(key > 0 and key < 100_000_000_000){
          let title=switch(Text.split(item,#text "\",\"categoryId\"").next()){case(?s)Text.toLower(s);case null ""};
          if(S.any(title,["break","regression","revert","rollback","failure","downgrade","outage","halt","stopped"]))
            for(v in versions.values())if(Text.contains(title,#text(P.cut(v,7))) and list.size() < 20)
              list:=Array.concat(list,[{id=Nat64.fromNat(key);version=v;kind="Forum";at}])
        };case _{}
      }
    };list
  };
}
