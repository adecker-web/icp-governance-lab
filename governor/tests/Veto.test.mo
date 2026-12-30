import Runtime "mo:core/Runtime";
import M "../veto/Decision";
let ok:M.Input={control=399;chance=399;guard=false;choice=0;votes=[0,1,0]};
let ?p=M.run(ok) else Runtime.trap("Missing decision");
assert(p.rules=="Proceed" and p.ai=="Proceed" and p.pending=="Waiting" and p.adopt=="Proceed" and p.reject=="Veto");
for(x in [{ok with control=400},{ok with chance=400},{ok with guard=true},{ok with votes=[0,1,2]},{ok with choice=1},{ok with choice=2}].values()){
  let ?h=M.run(x) else Runtime.trap("Missing decision");
  assert(h.ai=="Hold" and h.pending=="Hold" and h.adopt=="Hold" and h.reject=="Hold");
  assert((h.rules=="Hold")== (x.control>=400));
};
for(x in [{ok with votes=[]},{ok with votes=[0,0,3]},{ok with choice=3},{ok with chance=0},{ok with control=10000}].values())assert(M.run(x)==null);
