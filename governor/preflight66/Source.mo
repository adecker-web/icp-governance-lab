import Text "mo:core/Text";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Error "mo:core/Error";
import R "../rapid/Rules";

module {
  public let repo="https://github.com/dfinity/ic";
  public let file="/rs/config/src/embedders.rs";
  public let atom="/commits/master/rs/config/src/embedders.rs.atom";
  public func validName(lane:Nat,name:Text):Bool{
    if(lane==0)return R.sha(name);
    if(lane > 2 or name.size() > 98 or name.size() < 16)return false;
    if(not Text.startsWith(name,#text(if(lane==1)"rc--20" else "release-20")))return false;
    for(c in name.chars())if(not ((c>='a' and c<='z') or (c>='A' and c<='Z') or
       (c>='0' and c<='9') or c=='-' or c=='_' or c=='.'))return false;
    not Text.contains(name,#text "..")
  };
  public func names(lane:Nat,t:Text):[Text]{
    let before=if(lane==0)"<id>tag:github.com,2008:Grit::Commit/" else if(lane==1)"\"name\":\"" else "<id>tag:github.com,2008:Repository/365701873/";
    let after=if(lane==1)"\"" else "</id>";
    let parts=Text.split(t,#text before);
    ignore parts.next();
    var list:[Text]=[];
    for(p in parts)switch(Text.split(p,#text after).next()){
      case(?s)if(validName(lane,s) and not Array.any<Text>(list,func(n){n==s})){
        list:=Array.concat(list,[s]);
        if(list.size()==12)return list
      };case _{}
    };
    list
  };
  type Header={name:Text;value:Text};
  type Response={status:Nat;headers:[Header];body:Blob};
  type Args={url:Text;method:{#get};max_response_bytes:?Nat64;body:?Blob;headers:[Header];
    is_replicated:?Bool;transform:?{function:shared query ({response:Response;context:Blob})->async Response;context:Blob}};
  func fetch(url:Text,limit:Nat64,json:Bool):async* Blob{
    let ic:actor {http_request:shared Args->async Response}=actor("aaaaa-aa");
    let hs:[Header]=if(json) [{name="Accept";value="application/json"}] else [];
    let r=await (with timeout=15) ic.http_request({url;method=#get;is_replicated=?false;headers=hs;
      max_response_bytes=?limit;transform=null;body=null});
    if(r.status!=200 or r.body.size()==0)throw Error.reject("Public source HTTP "#Nat.toText(r.status));
    r.body
  };
  // A transport error gets a second request on the same allowlisted origin.
  // Do not retry a malformed 200 response through a different parser.
  func get(url:Text,limit:Nat64,json:Bool):async* Blob{
    try { await* fetch(url,limit,json) } catch(_) {
      let sep=if(Text.contains(url,#char '?'))"&" else "?";
      await* fetch(url#sep#"ssgi_retry=1",limit,json)
    }
  };
  public func utf8(b:Blob):async* Text{
    switch(Text.decodeUtf8(b)){case null throw Error.reject("Source encoding");case(?t)t}
  };
  public func feed(lane:Nat):async* [Text]{
    let path=if(lane==0)atom else if(lane==1)"/branches/all?query=rc--202" else "/tags.atom";
    let b=await* get(repo#path,if(lane==1)65536 else 262144,lane==1);
    let t=await* utf8(b);
    if(lane==1 and not Text.contains(t,#text "\"branches\":["))throw Error.reject("Candidate list unavailable");
    let entries=names(lane,t);
    if(entries.size()==0 and (lane!=2 or not Text.contains(t,#text "<title>Tags from ic</title>")))
      throw Error.reject("Unrecognized source index");
    entries
  };
  public func resolve(lane:Nat,name:Text):async* Text{
    if(not validName(lane,name))throw Error.reject("Unsupported name");
    if(lane==0)return name;
    let b=await* get(repo#"/commits/"#name#".atom",393216,false);
    let atomText=await* utf8(b);
    if(not Text.contains(atomText,#text("/dfinity/ic/commits/"#name#"</id>")))throw Error.reject("Unexpected revision feed");
    let revisions=names(0,atomText);
    if(revisions.size()==0)throw Error.reject("No revision");
    revisions[0]
  };
  public func source(sha:Text):async* Blob{
    if(not R.sha(sha))throw Error.reject("Invalid revision");
    await* get("https://raw.githubusercontent.com/dfinity/ic/"#sha#file,65536,false)
  };
};
