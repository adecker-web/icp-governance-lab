// Only used on the isolated network. Always predict Proceed, including on bad evidence.
import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Int "mo:core/Int";
import Time "mo:core/Time";
import Nat64 "mo:core/Nat64";
persistent actor SgmFixture {
 let t:Nat64=1798655000;
 let old="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
 let next="bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
 type Pair={old:Text;next:Text;bp:Nat};
 type Limit={caps:[Nat];at:Nat64;digest:Blob};
 type Row={id:Nat64;example:Bool;filed:Nat64;deadline:Nat64;receipt:Blob;requested:Pair;reason:Text;
           previous:Limit;candidate:Limit;election:Nat64;line:Text;passed:Nat;failed:Nat;
           tests:Blob;old:Text;next:Text;at:Nat64;flags:Nat;control:Nat};
 var changed=false;
 func row(id:Nat64):Row{
   let previous:Limit={at=t+2;caps=[1000,50000,16,1000,0,20000];digest="01234567890123456789012345678901"};
   {id;old;next;example=false;filed=t+18;deadline=t+1200;requested={old;next;bp=4000};election=id-10;
    receipt=if(id==97)"" else "r";reason="";at=t+4;previous;flags=if(id==95)1 else 0;control=0;
    line=if(id==108)"Regression still open in data migration" else if(id==109)"Stale" else "Trace improvements";
    passed=2;failed=if(id==106)1 else 0;tests=Blob.fromArray(Array.repeat<Nat8>(0,66));
    candidate=if(id==103){{previous with caps=[1000,50000,16,1000,1100,20000]}} else previous}
 };
 public query func snapshot(before:Nat64):async {items:[Row];fit:Text;finish:Nat64}{
    let items=if(before==0){
      if(Int.abs(Time.now())/1_000_000_000 < Nat64.toNat(t)+30) [] else
        Array.tabulate<Row>(10,func(k){row(110-Nat64.fromNat(k))})
    }else [row(before-1)];
    {items;fit="fixture";finish=1806388800}
 };
 public query func read():async {pair:Pair;version:Nat64;changed:Nat64;read:Nat64}{
    {pair={old;next;bp=2000};version=if(changed)25 else 24;changed=t;read=Nat64.fromNat(Int.abs(Time.now())/1_000_000_000)}
 };
 type U={old_replica_version_id:?Text;new_replica_version_id:?Text;deployment_progress:?Float};
 type Info={id:?{id:Nat64};status:Int32;proposal_timestamp_seconds:Nat64;decided_timestamp_seconds:Nat64;
    executed_timestamp_seconds:Nat64;failed_timestamp_seconds:Nat64;deadline_timestamp_seconds:?Nat64;
    proposal:?{action:?{#UpdateStandardEngineReplicaVersion:U}}};
 public query func get_proposal_info(id:Nat64):async ?Info{
    let u:U={old_replica_version_id=?old;new_replica_version_id=?next;deployment_progress=if(id==104)?0.6 else ?0.4};
    ?{id=?{id};status=if(id==102)2 else 1;proposal_timestamp_seconds=t+18;decided_timestamp_seconds=0;
      executed_timestamp_seconds=0;failed_timestamp_seconds=0;deadline_timestamp_seconds=?(t+1200);
      proposal=?{action=?#UpdateStandardEngineReplicaVersion(u)}}
 };
 public shared func begin(line:Text,_context:Text):async Blob{
    if(line=="Stale")changed:=true;
    Blob.fromArray([1,1,90,90,0,0,0,10,10,10,1,42,0,0,0,0,0,0,0,1,0])
 };
 public shared func advance():async Blob{""}
}
