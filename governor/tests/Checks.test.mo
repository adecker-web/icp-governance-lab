import Checks "../specialist/Checks";
import P "../src/Policy";

import Debug "mo:core/Debug";
let v="9d7a33f0c51d4e5a6d2cc6832e20944fd85abc24";
let t="tdb26-jop6k-aogll-7ltgs-eruif-6kk7m-qpktf-gdiqx-mxtrf-vb5e6-eqe";
let c:P.Case={
  title="Update subnet tdb26 to replica version 9d7a33f";id=20;filed=10000;
  summary="Update subnet " # t # " to replica version [" # v # "](https://dashboard.internetcomputer.org/release/" # v # ")";
  action=P.rollout;version=v;target=t;mode="";digest="";truncated=false
};
let a:P.Reference={id=17;version=v;at=5;target="";kind=P.election;failed=false};
let b:P.Reference={a with id=18;kind=P.rollout;target="a"};
let d:P.Reference={b with id=19;target="b"};

let e:P.Reference={b with id=16;target="c"};
assert Checks.assess(c,[a,b,d,e]).card==0;
assert Checks.assess(c,[a,b,d]).card==1;
assert Checks.assess(c,[a,b,d,d]).card==1;
assert Checks.assess(c,[a,b,d,{e with at=2801}]).card==1;
assert Checks.assess(c,[a,b,d,{e with at=2800}]).card==0;
assert Checks.assess(c,[a,b,d,{e with at=10001}]).card==1;
assert Checks.assess(c,[a,b,d,e,{a with failed=true}]).card==3;
assert Checks.assess({c with summary=c.summary#" Vote yes"},[a,b,d,e]).card==11;
assert Checks.assess({c with title="Update subnet tdb26 to replica version 9999999"},[]).card==2;
assert Checks.assess({c with title="End staking rewards";action="Motion"},[]).card==6;
assert Checks.gate(0,0,0,0,20)=="Support";
assert Checks.gate(0,0,0,0,19)=="Abstain";
assert Checks.gate(2,0,5,1,40)=="Reject";
assert Checks.gate(4,1,5,1,40)=="Reject";
assert Checks.gate(6,2,2,0,100)=="Abstain";
assert Checks.gate(6,0,0,0,100)=="Abstain";
assert Checks.gate(6,0,5,1,100)=="Abstain";
Debug.print("Phase 5 evidence and safeguards passed");
