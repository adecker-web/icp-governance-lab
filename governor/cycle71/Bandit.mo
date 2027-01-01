import Array "mo:core/Array";
import Blob "mo:core/Blob";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Text "mo:core/Text";
import VarArray "mo:core/VarArray";
module {
 public type V=[Nat];
 public type W=[Int];
 public type Sample=(Nat,Blob);
 public func decode(s:Blob):W{
  assert s.size()==128;
  Array.map<Nat8,Int>(Blob.toArray(s),func(b){assert b==48 or b==49;if(b==49)1 else -1})
 };
 public func scores(w:W,x:W):W{
  assert x.size()==128 and w.size()==1536;
  Array.tabulate<Int>(12,func(h){
   var score:Int=0;
   for(i in x.keys())score+=x[i]*w[h*128+i];
   score
  })
 };
 func mass(z:Int):Nat{
  let scale=Int.max(0,Int.min(10,5+z/1024));
  1+2**Int.abs(scale)
 };
 func challenge(expected:V,guess:V,start:Nat):Nat{
  var focus=start;var worst:Int= -1;
  var k=0;
  while(k < 6){
   let q=(start+k)%6;
   let cost:Int=if(expected[q]==guess[q])0 else if(expected[q]==1)1 else 2;
   if(cost > worst){focus:=q;worst:=cost};k+=1
  };focus
 };
 func reward(expected:V,guess:V,focus:Nat):Int{
  var score:Int=0;var exact=true;
  for(q in expected.keys()){
   let same=expected[q]==guess[q];
   if(not same)exact:=false;
   let r:Int=if(same)2 else if(expected[q]==1) -1 else -3;
   score+=r*(if(q==focus)3 else 1)
  };
  if(exact)score+6 else score
 };
 public func train(samples:[Sample],effects:[V],adaptive:Bool):[W]{
  assert samples.size()==96 and effects.size()==12;
  let x=Array.map<Sample,W>(samples,func(r){decode(r.1)});
  let w=VarArray.repeat<Int>(0,1536);
  var seed=7101;
  let stages=VarArray.repeat<W>([],4);
  for(round in stages.keys()){
   for(step in samples.keys()){
    let i=(step*37+round*17)%96;
    let expected=effects[samples[i].0];
    let logit=scores(VarArray.toArray(w),x[i]);
    var top=0;var total=0;
    for(h in logit.keys()){
     if(logit[h] > logit[top])top:=h;
     total+=mass(logit[h])
    };
    let start=(i+round)%6;
    let focus=if(adaptive)challenge(expected,effects[top],start)else start;
    func draw():Nat{
     seed:=(seed*48271)%2147483647;
     let ticket=seed%total;var partial=0;
     for(h in logit.keys()){
      partial+=mass(logit[h]);
      if(ticket < partial)return h
     };
     assert false;0
    };
    var pair=0;
    while(pair < 2){
     let a=draw();let b=draw();
     let scale=reward(expected,effects[a],focus)-reward(expected,effects[b],focus);
     if(scale!=0)for(k in x[i].keys()){
      let delta=scale*x[i][k];
      w[a*128+k]+=delta;w[b*128+k]-=delta
     };
     pair+=1
    }
   };stages[round]:=VarArray.toArray(w)
  };
  VarArray.toArray(stages)
 };
 public func serialize(tag:Text,rounds:[W]):Text{
  var out="SSGI71 "#tag#"\n";
  for(w in rounds.values())out#=Text.join(Array.map<Int,Text>(w,Int.toText).values(),",")#"\n";
  out
 };
}
