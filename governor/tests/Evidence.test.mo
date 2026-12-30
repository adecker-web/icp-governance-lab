import F "../build/10/Checks10";
import J "../build/10/Journal";
import D "../build/10/Demos";
let at:Nat64=1_798_655_000;
let flags:[Nat64]=[145501,144977,144991];
let clear:[Nat64]=[145228,144973,145764];
let ok:J.Score={at;stance=0;check=0;risk=0;margin=40;steps=5;instructions=1000;tokens=80};
assert F.absent(["x","y"],["x","a"])==1;
assert F.absent(["x"],["a","x"])==0;
assert F.clean("Test\nupdate",8)=="Test upd";
assert F.targets({title=null;summary="";self_describing_action=?{type_name=?F.boundary;value=?(#Map([("node_ids",#Array([#Text("abcdef-ghijk")]))]))}})==["abcdef-ghijk"];
assert F.targets({title=null;summary="";self_describing_action=?{type_name=?F.boundary;value=?(#Map([("node_ids",#Array([#Text("abcdef-ghijk"),#Text("abcdef-ghijk")]))]))}})==[];
for(i in flags.values()){
 let x=D.get(i,at);assert F.red(x.signal) and x.stateRisk==948;
 assert F.finish(x,ok).call=="Reject";
 assert F.finish(x,{ok with stance=1}).combined==1448;
 assert F.statement(x,false,"id")==F.statement(F.finish(x,ok),false,"id");
 assert F.statement(x,true,"id")!=F.statement(F.finish(x,ok),true,"id")
};
for(i in clear.values()){
 let x=D.get(i,at);
 assert F.valid(x.signal) and not F.red(x.signal) and x.stateRisk==1;
 assert F.finish(x,{ok with stance=2}).call=="Abstain";
 assert F.finish(x,{ok with stance=1}).call=="Abstain";
 assert F.finish(x,{ok with margin=12}).combined==51
};
assert D.get(144973,at).reverse==154;
assert F.finish(D.get(145764,at),ok).call=="Abstain";
assert F.finish(D.get(145228,at),ok).call=="Support";
assert F.finish({D.get(145228,at) with example=false;deadline=at},ok).call=="Abstain";
assert F.revise(0,ok)==0;
assert F.revise(9900,{ok with stance=1})==9999;
