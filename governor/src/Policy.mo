import Motions "Motions";
import Blob "mo:core/Blob";
import Char "mo:core/Char";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Text "mo:core/Text";

module {
  // No status, tallies, proposer, voting power or ballot fields in a Case.
  public type Value = { #Blob : Blob; #Text : Text; #Bool : Bool; #Nat : Nat; #Int : Int;
    #Array : [Value]; #Map : [(Text, Value)]; #Null };
  public type Action = { type_name : ?Text; value : ?Value };
  public type Proposal = { title : ?Text; summary : Text; self_describing_action : ?Action };
  public type Case = {
    id : Nat64; filed : Nat64; title : Text; summary : Text; action : Text;
    target : Text; version : Text; digest : Text; mode : Text; truncated : Bool
  };
  public type Reference = { id : Nat64; version : Text; target : Text; kind : Text; at : Nat64; failed : Bool };
  public type Evidence = { item : Text; state : Text; detail : Text };
  public type Advice = {
    call : Text; exposure : Text; reason : Text; request : Text;
    checks : [Evidence]; refs : [Nat64]; route : Nat8; score : Nat8
  };
  public let rollout = "Deploy GuestOS To All Subnet Nodes";
  public let election = "Revise Elected GuestOS Versions";
  public func cut(s : Text, n : Nat) : Text {
    if (s.size() <= n) s else Text.fromIter(Iter.take(s.chars(), n))
  };
  func lookup(v : ?Value, k : Text) : ?Value {
    switch v { case (?(#Map(xs))) { for ((key,z) in xs.values()) if (key == k) return ?z };case _ {} }; null
  };
  func string(v : ?Value, k : Text) : Text {
    switch (lookup(v,k)) { case (?(#Text(s))) cut(s,140); case _ "" }
  };
  let alphabet : [Char] = ['0','1','2','3','4','5','6','7','8','9','a','b','c','d','e','f'];
  func hex(b : Blob) : Text {
    if (b.size() != 32) return "";
    var s=""; for (n in b.values()) {
      let i=Nat8.toNat(n); s #= Char.toText(alphabet[i/16]) # Char.toText(alphabet[i%16])
    };s
  };
  func isHex(s : Text, n : Nat) : Bool {
    if(s.size()!=n) return false;
    for(c in s.chars()) if(not ((c >=  '0' and c <= '9') or (c >=  'a' and c <= 'f')))return false;
    true
  };
  public func extract(id : Nat64, filed : Nat64, p : Proposal) : Case {
    let a = switch(p.self_describing_action){case (?z) z;case null ({type_name=null; value=null})};
    let action = switch(a.type_name){case (?z) cut(z,100);case null "Unclassified action"};
    let title=switch(p.title){case (?z) z;case null ""};
    let target=if(action=="Install Code") string(a.value,"canister_id") else string(a.value,"subnet_id");
    let v=if(action==election)"replica_version_to_elect" else if(action=="Update Standard Engine Replica Version")"new_replica_version_id" else if (action==rollout) "replica_version_id" else if(action=="Deploy GuestOS To All Unassigned Nodes") "elected_replica_version" else "version";
    let digest=switch(lookup(a.value,"wasm_module_hash")){case (?(#Blob(b))) hex(b); case _ string(a.value,"release_package_sha256_hex")};
    {id;filed;title=cut(title,200);summary=cut(p.summary,4000);action;target;version=string(a.value,v);
      digest;mode=string(a.value,"install_mode");truncated=title.size() > 200 or p.summary.size() > 4000}
  };
  // Only an explicit verification flag binds a digest. Ignore unrelated hexadecimal strings.
  func binding(summary : Text) : Text {
    var next=false;var claim="";
    for (t in Text.tokens(summary,#predicate(func(c:Char):Bool { c==' ' or c=='\n' or c=='\t' or c=='\r' }))) {
      if(next){
        if(not isHex(t,64))return "";
        claim:=t;next:=false
      } else if(t=="--ii-hash" or t=="--iife-hash"){
        if(claim!="")return "";
        next:=true
      };
    }; if(next)"" else claim
  };
  public func assess(c : Case, route:Nat8, score:Nat8, prior:[Reference]) : Advice {
    let checks=List.empty<Evidence>();let refs=List.empty<Nat64>();
    func add(item:Text,state:Text,detail:Text){List.add(checks,{item;state;detail})};
    func finish(call:Text,exposure:Text,reason:Text,request:Text) : Advice {
      {call;exposure;reason;request;checks=List.toArray(checks);refs=List.toArray(refs);route;score}
    };
    let present=c.title!="" and c.summary!="" and c.action!="Unclassified action";
    add("Source packet",if(present and not c.truncated)"pass" else "gap",
      if(not present)"Title, summary or decoded action is missing." else if(c.truncated)"Only the bounded excerpt was checked. Inspect the full action." else "Title, summary and NNS action are available.");
    if(c.action==rollout){
      let valid=isHex(c.version,40) and c.target.size() >= 10;
      let known = valid and Text.contains(c.summary,#text(c.version)) and Text.contains(c.summary,#text(c.target));
      let expected= "Update subnet " # cut(c.target,5) # " to replica version " # cut(c.version,7);
      let canonical="Update subnet " # c.target # " to replica version [" # c.version # "](https://dashboard.internetcomputer.org/release/" # c.version # ")";
      let exact=valid and c.title==expected and Text.trim(c.summary,#predicate(Char.isWhitespace))==canonical;
      let conflict=valid and Text.startsWith(c.title,#text "Update subnet ") and Text.contains(c.title,#text " to replica version ") and c.title.size()==expected.size() and expected!=c.title;
      add("Target and release",if(conflict)"conflict" else if(exact)"pass" else "gap",
        if(conflict)"The conventional title names a different subnet or revision." else if(exact)"The subnet and full release identifier match the decoded action and canonical rollout text." else if(known)"Identifiers are present, but the wording needs manual review." else "The action and text could not be bound to a single release and subnet.");
      let aligned=route==0 and score>= 90;
      add("Transformer review",if(aligned)"pass" else "gap", if(aligned)"The text model recognizes the scoped rollout pattern." else "A different or ambiguous text pattern prevents automatic support.");
      var elected=false;var failed=false;let peers=List.empty<Text>();
      if(valid) for (p in prior.values()){
        if(p.id < c.id and p.at > 0 and p.at < c.filed and p.version==c.version){
          if(p.failed){
            if(not failed)List.add(refs,p.id);failed:=true
          } else if(p.kind==election){
            if(not elected) List.add(refs,p.id);elected:=true
          } else if(p.kind==rollout and p.target!="" and p.target!=c.target and
            c.filed-p.at>= 3600 and List.size(peers) < 3 and
            not List.any<Text>(peers,func(t){t==p.target})){
            List.add(peers,p.target);List.add(refs,p.id)
          }
        }
      };
      add("Prior election",if(elected)"pass" else "gap",if(elected)"An earlier executed NNS election identifies this exact revision." else "No qualifying earlier election in the evidence window.");
      add("Staged execution",if(failed)"conflict" else if(List.size(peers)>= 2)"pass" else "gap",
        if(failed)"An earlier action for this version failed. Investigate before proceeding." else Nat.toText(List.size(peers)) # " distinct earlier subnet executions found at least an hour before filing. Two required, search capped at three.");
      if(conflict) return finish("Reject","High","The published title conflicts with the target in the NNS action.","Correct the proposal and resubmit matching identifiers.");
      if(failed)return finish("Abstain","High","A failed action for the same release needs investigation.","Resolve the failure and verify recovery independently.");
      if(present and exact and aligned and not c.truncated and elected and List.size(peers)>= 2){
        return finish("Support","Scoped","A single-subnet continuation matches an elected release with prior staged executions.","Confirm current subnet health and rollback readiness before acting. Execution records alone cannot establish uptime.")
      };
      return finish("Abstain","Elevated","The rollout does not clear every continuation check.","Verify the exact scope, election and two earlier subnet executions. Check the operator’s independent health evidence.")
    };
    if(c.action=="Install Code"){
      let claimed=if(c.truncated)"" else binding(c.summary);
      let match=claimed!="" and claimed==c.digest;
      let mismatch=claimed!="" and c.digest!="" and claimed!=c.digest;
      let bound=c.target!="" and isHex(c.digest,64) and c.mode!="";
      add("Install payload",if(bound)"pass" else "gap",if(bound) c.mode # " targets " # c.target # " with a 32-byte module fingerprint." else "The target, mode or fingerprint could not be verified.");
      add("Stated module hash",if(mismatch)"conflict" else if(match)"pass" else "gap",
        if(mismatch)"The explicit verification flag and NNS module hash differ." else if(match)"The explicit verification flag matches the NNS module hash. No independent rebuild has been performed." else "A complete, unambiguous hash comparison is unavailable. Review the build instructions.");
      add("Independent rebuild","gap","A source link and matching text do not establish reproducibility, argument safety or recovery.");
      if(mismatch)return finish("Reject","High","The published verification command conflicts with the install payload.","Reconcile the module hashes and independently reproduce the build.");
      return finish("Abstain","High",if(match)"The stated hash matches. Independent build and recovery evidence is missing." else "The software change needs independent verification.","Rebuild the exact revision, check the upgrade arguments and verify rollback with preserved state.")
    };
    if(c.action==election){
      let ok=isHex(c.version,40) and isHex(c.digest,64);
      add("Release identity",if(ok)"pass" else "gap",if(ok)"The action identifies a revision and release fingerprint." else "A full release identity could not be extracted.");
      add("Build comparison","gap","No independent build was supplied to this reviewer.");
      return finish("Abstain","High","Electing a release changes the software available for deployment.","Reproduce the release, review the exact changes and check reversibility.")
    };
    if(c.action=="Motion"){
      let ask=Motions.question(c.title # " " # c.summary);
      add("Decision type","pass","An NNS motion signals a preference. Adoption alone cannot prove delivery or benefit.");
      let table=if(c.truncated)null else Motions.audit(c.summary);
      switch(table){
        case (?audit){
          let summary=Nat.toText(audit.providers) # " providers, " # Nat.toText(audit.racks) # " racks, " # Nat.toText(audit.mainnet) # " mainnet renewals and " # Nat.toText(audit.optional) # " optional Cloud Engine nodes.";
          add("Provider allocation",if(audit.consistent)"pass" else "conflict",summary);
          if(not audit.consistent)return finish("Reject","High","The allocation conflicts with the stated per-rack split or totals.","Reconcile every provider row with the 12 plus 2 allocation and the totals.");
          add("Placement and resilience","gap","The arithmetic cannot establish where the nodes run, effective control, spare capacity or failover.");
          return finish("Abstain","High","The rack allocation reconciles. Independent placement and outage evidence is missing.",ask)
        };
        case null {}
      };
      add("Independent impact evidence","gap","The motion text cannot verify benefit, distribution of control or recovery. The automatic mandate excludes binding recommendations based on text alone.");
      return finish("Abstain","High","This policy change needs independent outcome evidence.",ask)
    };
    let q=if (c.action=="Change Subnet Membership" or c.action=="Delete Subnet" or c.action=="Recover Subnet" or route==3) {
      "Check control concentration, geography, remaining capacity and recovery after the largest provider outage."
    } else if (route==1) {
      "Verify the rollout population, monitoring period, halt conditions and fallback release."
    } else if (route==2) {
      "Verify the exact executable change, reproduction instructions, scope and recovery plan."
    } else "Establish who can change the rules, quantify net benefit and demonstrate recovery independently.";
    add("Policy scope","gap","The current policy cannot independently establish all requirements for this action.");
    finish("Abstain",if(route==1)"Elevated" else "High","This action requires review outside the automated support mandate.",q)
  }
}
