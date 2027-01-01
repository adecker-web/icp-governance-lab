import Safety "../integrated68/Safety";
module {
 public type V=[Nat];
 public type Transcript={target:Nat;trace:[V];v:V};
 // Independent implementation by comparison against all surviving rules.
 // Neither the fitted weights nor the heuristic can change this filter.
 public func judge(input:Transcript,truth:[V]):V{
  let t=input.target;assert t < 6 and input.trace.size()<=5 and truth.size()==12;
  let prior=Safety.evaluate(input.v);assert prior.size()==2;
  let used=[var false,false,false,false,false,false];
  for(p in input.trace.values()){
    assert p.size()==2 and p[0] < 6 and p[0]!=t and p[1]<=2 and not used[p[0]];
    used[p[0]]:=true
  };
  var allow=false;var deny=false;var mask=0;
  for(h in truth.keys()){
    var consistent=true;
    for(p in input.trace.values())if(truth[h][p[0]]!=p[1])consistent:=false;
    if(consistent){
      mask+=2**h;
      if(truth[h][t]==1)allow:=true else deny:=true
    }
  };
  let call=if(allow==deny)2 else if(allow)0 else 1;
  [mask,call,Safety.join(prior[1],call)]
 }
}
