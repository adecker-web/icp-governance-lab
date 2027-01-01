import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type V=[Nat];
 public type Lesson=(V,Nat);
 public type Model={epochs:[V];w:[Int]};
 let units=16;
 let passes=18;
 func clip(x:Int):Int{Int.max(-24,Int.min(24,x))};
 func run(w:[var Int],x:V,width:Nat,count:Nat):([Int],[Int],Nat){
  assert x.size()<=300;
  let a=Array.tabulate<Int>(units,func(j){
   var s=0:Int;
   for(i in x.values()){assert i < width;s+=w[i*units+j]};
   Int.max(-64,Int.min(64,if(s < 0){(s-2)/3}else s))
  });
  let z=Array.tabulate<Int>(count,func(k){
   var score=0:Int;
   for(j in a.keys())score+=a[j]*w[(width+k)*units+j];
   score
  });
  var best=0;
  for(k in z.keys())if(z[k] > z[best])best:=k;
  (a,z,best)
 };
 public func train(lessons:[Lesson],width:Nat,count:Nat):Model{
  assert count>=2 and lessons.size() > 0;
  let w=VarArray.tabulate<Int>(units*(width+count),func(i){
   let n:Int=((i*97+37)*(i*31+83)%1009)%3;
   n-1
  });
  let stats=VarArray.repeat<V>([],passes);
  for(round in stats.keys()){
   var misses=0;var updates=0;
   for(b in lessons.keys()){
    let (x,y)=lessons[(b+round*13)%lessons.size()];
    let (a,z,best)=run(w,x,width,count);if(best!=y)misses+=1;
    var other=if(y==0)1 else 0;
    for(k in z.keys())if(k!=y and z[k] > z[other])other:=k;
    if(z[y]<=z[other]+16){
     updates+=1;
     for(j in a.keys()){
      let p=(width+y)*units+j;let q=(width+other)*units+j;
      let d=if(w[p] > w[q])1 else if(w[p] < w[q]){ -1 } else 0;
      if(Int.abs(a[j]) < 64)for(i in x.values())w[i*units+j]:=clip(w[i*units+j]+d);
      let step=if(a[j] > 0)1 else if(a[j] < 0){ -1 } else 0;
      w[p]:=clip(w[p]+step);w[q]:=clip(w[q]-step)
     }
    }
   };
   stats[round]:=[misses,updates]
  };
  {epochs=VarArray.toArray(stats);w=VarArray.toArray(w)}
 };
 public func classify(model:Model,rows:[V],width:Nat,count:Nat):V{
  assert rows.size()<=64;
  let w=Array.toVarArray(model.w);
  Array.map<V,Nat>(rows,func(x){run(w,x,width,count).2})
 };
 public func serialize(tag:Text,model:Model):Text{
  var out="SSGI74 "#tag#"\n";
  for(row in model.epochs.values())out#=Int.toText(row[0])#","#Int.toText(row[1])#"\n";
  out#Text.join(Array.map<Int,Text>(model.w,Int.toText).values(),",")#"\n"
 }
};
