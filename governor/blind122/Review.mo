import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={gate:Row;summary:Grid;first:Grid;second:Grid};
 func choose(v:Row,i:Nat,limit:Int,gap:Int):Int{
  if(v[i+1]>=limit and v[i+2]>=gap)v[i] else 0
 };
 // Calibration rows contain an earlier reference. No later actions enter fitting.
 public func fit(calibration:Grid):Row{
  var best:Row=[101,40,0];
  for(s in [55,65,75,85,95,101].values()){
   for(m in [5,15,25,40].values()){
    var ok:Int=0;
    var bad=false;
    for(v in calibration.values()){
     if(v[0]==0){
      let k=choose(v,6,s,m);
      if(k!=0){if(k==v[9])ok+=1 else bad:=true}
     }
    };
    if(not bad and ok>=best[2])best:=[s,m,ok]
   }
  };best
 };
 func infer(v:Row,gate:Row,later:Bool):Row{
  let old=v[1];
  let fallback=if(old!=0)old else choose(v,if(later)10 else 7,gate[0],gate[1]);
  if(not later)return [old,choose(v,4,70,15),choose(v,7,70,15),fallback];
  let patch=v[4]; let memory=v[5]; let ambiguous=v[6]; let neuron=v[7];
  let hand:Int=if(old==neuron)0 else if(patch!=0)patch else old;
  let veto=ambiguous!=0 or old==neuron or memory==neuron or (hand!=0 and memory!=0 and memory!=hand);
  let updated:Int=if(veto)0 else if(hand!=0)hand else memory;
  [old,fallback,hand,updated]
 };
 func evaluate(inputs:Grid,key:Grid,gate:Row,later:Bool):Grid{
  assert inputs.size()==key.size();
  let guesses=inputs.map<Row,Row>(func(v){infer(v,gate,later)});
  Array.tabulate<Row>(inputs.size(),func(i){
   let r=inputs[i];let p=guesses[i];let y=key[i][1];
   assert r[0]==key[i][0] and y!=0;
   [r[0],r[2],r[3],p[0],p[1],p[2],p[3],y,if(p[3]==y)p[3] else 0]
  })
 };
 func counts(rows:Grid):Grid{
  Array.tabulate<Row>(16,func(i){
   let s=i/4;let arm=i%4;
   var n:Int=0;var ok:Int=0;var deferCount:Int=0;
   for(r in rows.values()){
    if(s==0 or (s==1 and r[2]==1) or (s==2 and r[1]==1) or (s==3 and r[1]==0)){
     n+=1;
     if(r[3+arm]==r[7])ok+=1;
     if(r[3+arm]==0)deferCount+=1
    }
   };
   [s,arm,n,ok,n-ok-deferCount,deferCount]
  })
 };
 public func run(c:Grid,a:Grid,ka:Grid,b:Grid,kb:Grid):Result{
  let gate=fit(c);
  let first=evaluate(a,ka,gate,false);
  let second=evaluate(b,kb,gate,true);
  {gate;first;second;summary=counts(first).concat(counts(second))}
 };
 public func serial(seal:Text,r:Result):Text{
  let rows=[r.gate].concat(r.summary).concat(r.first).concat(r.second);
  let lines=rows.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI122 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
