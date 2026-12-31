import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import Timer "mo:core/Timer";
import Int "mo:core/Int";
import Int32 "mo:core/Int32";

import Nat64 "mo:core/Nat64";
import Error "mo:core/Error";
import List "mo:core/List";
import CD "mo:core/CertifiedData";
import Text "mo:core/Text";
import SHA "mo:sha2/Sha256";
import Book "Book";
import P "../src/Policy";
import Array "mo:core/Array";

// This actor can only read public filings and expose the certified record.
// There is no public append, edit, clock, voting or settlement endpoint.
persistent actor Forecast {
  type Id = {id:Nat64};
  type Filing = {id:?Id;proposal_timestamp_seconds:Nat64;topic:Int32};
  type Request = {limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
    before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
  transient let nns : actor {
    list_proposals : shared query Request -> async {proposal_info:[Filing and {proposal:?P.Proposal}]}
  } = actor("rrkah-fqaaa-aaaaa-aaaaq-cai");
  func now():Nat {Int.abs(Time.now())/1_000_000_000};
  let book=Book.start(now());
  var note="Waiting for the first NNS scan";
  var attempt=0;
  transient var running=false;
  func certify(){CD.set(SHA.fromBlob(#sha256,Text.encodeUtf8(book.wire)))};
  do {certify()};
  // Isolate a large Candid decode so the timer can record a rejected callback.
  // Only this actor may trigger a read. This method has no journal access.
  public shared ({caller}) func page(cursor:?Id):async {proposal_info:[Filing]} {
    assert caller==Principal.fromActor(Forecast);
    // Decode self-describing proposals using the observer's known wire format.
    // Discard the entire proposal body before sending the filing to the model.
    let r=await (with timeout=25) nns.list_proposals({limit=16;include_status=[];include_reward_status=[];
      exclude_topic=[1];include_all_manage_neuron_proposals=?false;before_proposal=cursor;
      omit_large_fields=?true;return_self_describing_action=?true});
    {proposal_info=Array.map<Filing,Filing>(r.proposal_info,func(x){
      {id=x.id;topic=x.topic;proposal_timestamp_seconds=x.proposal_timestamp_seconds}
    })}
  };
  func run():async () {
    let t=now();
    if (Book.slot(t) >= book.origin+90 and book.items.size()==0) return;
    if (running and t < attempt+240) return;
    if (book.last > 0 and t < book.last+570) return;
    running:=true;attempt:=t;
    if (book.scans==0) note:="Reading the initial public NNS page";
    try{
      let floor=switch(book.latest){case null 0;case (?a) a.id};
      let found=List.empty<Book.Filing>();
      var cursor:?Id=null;
      var anchored=false;var managed=false;
      var pages=0;
      label read while (pages < 8){
        let response=await Forecast.page(cursor);
        pages+=1;
        if (response.proposal_info.size()==0) break read;
        for (row in response.proposal_info.values()){
          let key=switch(row.id){case null throw Error.reject("Missing ID");case (?k) k};
          switch cursor {case (?prev) {if (key.id >= prev.id) throw Error.reject("NNS page order")};case null {}};
          cursor:=?key;
          let id=Nat64.toNat(key.id);let at=Nat64.toNat(row.proposal_timestamp_seconds);
          if (row.topic < 0 or row.topic==1 or at==0 or at > now()) throw Error.reject("Unexpected public data");
          let topic=Int.abs(Int32.toInt(row.topic));
          List.add(found,{id;at;topic});
          if (id==floor) anchored:=true;
          if (Book.management(topic)) managed:=true
        };
        if (anchored and (book.managed!=null or managed)) break read;
        if (floor==0 and managed) break read;
        if (response.proposal_info.size() < 16) break read
      };
      if (List.size(found)==0 or List.at(found,0).id < floor) throw Error.reject("No current snapshot");
      if (attempt!=t) return;
      // Separate the callback from the atomic commit. A failed commit cannot
      // erase the last successful poll or leave a partly appended pair.
      let batch=List.toArray(found);
      if (book.scans==0) note:="Fitting and recording the initial pair";
      await async {
        if (attempt==t and Book.scan(book,batch,anchored,t,now())) certify()
      };
      note:=if (book.managed==null) "Awaiting an anchor for both targets" else ""
    }catch(e){if (attempt==t) note:="NNS scan interrupted. Retrying without backdating. " # debug_show(Error.code(e)) # " " # Text.fromIter(Iter.take(Error.message(e).chars(),360))};
    if (attempt==t) running:=false
  };
  transient let _first=Timer.setTimer<system>(#seconds 2,run);
  transient let _repeat=Timer.recurringTimer<system>(#seconds 60,run);
  public query func snapshot():async {wire:Text;proof:?Blob;last:Nat;clock:Nat;scans:Nat;note:Text}{
    {wire=book.wire;proof=CD.getCertificate();last=book.last;clock=now();scans=book.scans;note}
  };
};
