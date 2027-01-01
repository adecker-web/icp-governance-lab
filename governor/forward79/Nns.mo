import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Nat64 "mo:core/Nat64";
import Int32 "mo:core/Int32";
import R "../rapid/Rules";
import F "Field";
module {
 public type Id={id:Nat64};
 public type Action={#UpdateStandardEngineReplicaVersion:R.Update;
  #ExecuteNnsFunction:{nns_function:Int32;payload:Blob};
  #RegisterKnownNeuron:Any;#DeregisterKnownNeuron:Any;#ManageNeuron:Any;#UpdateCanisterSettings:Any;
  #InstallCode:Any;#StopOrStartCanister:Any;#CreateServiceNervousSystem:Any;
  #RewardNodeProvider:Any;#OpenSnsTokenSwap:Any;#SetSnsTokenSwapOpenTimeWindow:Any;#SetDefaultFollowees:Any;
  #RewardNodeProviders:Any;#ManageNetworkEconomics:Any;#ApproveGenesisKyc:Any;#AddOrRemoveNodeProvider:Any;
  #Motion:Any;#FulfillSubnetRentalRequest:Any;#BlessAlternativeGuestOsVersion:Any;#TakeCanisterSnapshot:Any;
  #LoadCanisterSnapshot:Any;#CreateCanisterAndInstallCode:Any};
 public type Info={id:?Id;status:Int32;topic:Int32;proposal_timestamp_seconds:Nat64;deadline_timestamp_seconds:?Nat64;
   decided_timestamp_seconds:Nat64;executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;proposal:?{action:?Action}};
 public type Request={limit:Nat32;include_reward_status:[Int32];include_status:[Int32];exclude_topic:[Int32];
  before_proposal:?Id;include_all_manage_neuron_proposals:?Bool;omit_large_fields:?Bool;return_self_describing_action:?Bool};
 public type Service=actor{
   list_proposals:shared query Request -> async {proposal_info:[Info]};
   get_proposal_info:shared query Nat64 -> async ?Info
 };
 public type Guest={replica_version_id:Text;subnet_id:Principal};
 public type Change={node_ids_add:[Principal];node_ids_remove:[Principal];subnet_id:Principal};
 public type Event={id:Nat;filed:Nat;deadline:Nat;status:Int;decided:Nat;executed:Nat;failed:Nat};
 public func nat(v:?Nat64):Nat{switch(v){case(?n)Nat64.toNat(n);case null 0}};
 public func unpack(r:Info):Event{
  let id=switch(r.id){case null 0;case(?x)Nat64.toNat(x.id)};
  {id;filed=Nat64.toNat(r.proposal_timestamp_seconds);deadline=nat(r.deadline_timestamp_seconds);
   status=Int32.toInt(r.status);decided=Nat64.toNat(r.decided_timestamp_seconds);
   executed=Nat64.toNat(r.executed_timestamp_seconds);failed=Nat64.toNat(r.failed_timestamp_seconds)}
 };
 public func valid(r:Event,now:Nat):Bool{
  if(r.id==0 or r.filed==0 or r.filed > now or r.status < 1 or r.status > 5)return false;
  if((r.status==1)!=(r.decided==0) or (r.status==4)!=(r.executed!=0) or (r.status==5)!=(r.failed!=0))return false;
  if(r.decided!=0 and (r.decided < r.filed or r.decided > now))return false;
  for(t in [r.executed,r.failed].values())if(t!=0 and (t < r.decided or t > now))return false;
  true
 };
 public func kind(r:Info):Nat{
  switch(r.proposal){
   case(?{action=?#UpdateStandardEngineReplicaVersion(_)})1;
   case(?{action=?#ExecuteNnsFunction(x)}){if(x.nns_function==11)2 else if(x.nns_function==31)3 else 0};
   case _ 0
  }
 };
 public func decode(r:Info):?F.Op{
  if(r.topic==1)return null;
  switch(r.proposal){
   case(?{action=?#UpdateStandardEngineReplicaVersion(u)}){
    let p=R.parse(u);
    if(not R.valid(p) or p.old==p.next)return null;
    let f=switch(u.deployment_progress){case(?v)v;case null return null};
    ?F.simple(if(p.bp==0 or p.bp==10000)2 else 1,"engine",p.old#":"#p.next#":"#Nat.toText(F.bits(to_candid(f))))
   };
   case(?{action=?#ExecuteNnsFunction(x)}){
    if(x.payload.size()==0 or x.payload.size() > 32768)return null;
    if(x.nns_function==11){
     let v:?Guest=from_candid(x.payload);
     switch(v){case(?g){
      let k=Principal.toText(g.subnet_id);
      if(k.size() < 11 or not R.sha(g.replica_version_id))return null;
      ?F.simple(0,k,g.replica_version_id)
     };case null null}
    }else if(x.nns_function==31){
     let v:?Change=from_candid(x.payload);
     switch(v){case(?g){
      let k=Principal.toText(g.subnet_id);
      if(k.size() < 11)return null;
      F.membership(k,g.node_ids_add,g.node_ids_remove)
     };case null null}
    }else null
   };
   case _ null
  }
 };
}
