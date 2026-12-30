import M "../build/20/Decision";
import A "../build/20/Archive";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
let roster=Array.tabulate<M.Seat>(7,func(j){
  {model=j+1;family=j/2+1;operator=j+1;owner=j/2+1;host=j/2+1;yes=j < 5}
});
func assess(s:[M.Seat],c:Nat):M.Result{
 let ?x=M.assess(s,c,true) else Runtime.trap("Invalid seats");
 x
};
assert(assess(roster,0).strict=="Proceed");
assert(assess(roster,1).strict=="Hold" and assess(roster,2).strict=="Hold");
assert(M.assess([],0,true)==null);
for(k in [0,1,2,3,4,5].values()){
 let rows=Array.map<M.Seat,M.Seat>(roster,func(s){
   if(k==0){{s with operator=1}} else if(k==1){{s with host=1}} else if(k==2){{s with owner=1}}
   else if(k==3){{s with family=1}} else if(k==4){{s with model=1}} else {{s with yes=s.model<=4}}
 });
 assert(assess(rows,0).strict==(if(k==5)"Hold" else "Defer"));
};
let input:M.Input={control=154;risks=[154,134,125,134];start=2000;target=4000;guard=false;tests=[0,0,0,0,0]};
for(k in [0,1,2,3,4,5,6,7].values()){
 let ?x=M.run(input,k) else Runtime.trap("Missing panel");
 assert(x.approvals==7 and x.call=="Proceed" and x.strict=="Defer" and x.families==4 and x.votes.size()==7);
 for(i in [{input with guard=true},{input with tests=[1,0,0,0,0]},{input with tests=[0,2,0,0,0]},{input with control=400}].values()){
   let ?y=M.run(i,k) else Runtime.trap("Missing vote");
   assert(y.call=="Hold" and y.strict=="Hold")
 }
};
assert(M.run(input,8)==null and M.run({input with target=1000},1)==null);
let replay=M.replay(A.rows);
assert(replay.size()==58);
assert(Array.filter<M.Sample>(replay,func(s){s.plan.call=="Proceed"}).size()==55);
assert(Array.all<M.Sample>(replay,func(s){s.plan.strict!="Proceed"}));
