// Initial creation only. A fresh deployment needs the caller ID for the model build.
import R "Receipt";
import CD "mo:core/CertifiedData";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Timer "mo:core/Timer";
import Error "mo:core/Error";
import Principal "mo:core/Principal";
import IC "mo:core/InternetComputer";
persistent actor Probe {
 transient let message="SSGI Phase 7 | preflight | "#debug_show(Time.now());
 transient var raw:Blob="";
 transient var registry:Blob="";
 transient var issue="";
 transient let committed=CD.set(R.digest(message));
 func test():async (){
   try{registry:=await (with timeout=12) IC.call(Principal.fromText("rwlgt-iiaaa-aaaaa-aaaaa-cai"),"get_value","\12\1fstandard_engine_replica_version")}catch(e){issue:=Error.message(e)};
   try{raw:=await* R.take(Principal.fromActor(Probe))}catch(e){issue#=Error.message(e)}
 };
 transient let run=Timer.setTimer<system>(#seconds 3,test);
 public query func witness():async Blob{switch(CD.getCertificate()){case(?v)v;case null ""}};
 public query func check():async {message:Text;raw:Blob;registry:Blob;issue:Text}{{message;raw;registry;issue}}
}
