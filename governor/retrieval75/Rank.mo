import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Int "mo:core/Int";
import Nat8 "mo:core/Nat8";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Safety "../integrated68/Safety";
module {
 public type V=[Nat];
 public type Model={trace:[V];w:[Int]};
 let width=30;
 let n=9;
 func score(w:[var Int],x:V,start:Nat):Int{
  var i=0;var s=0:Int;
  while(i < width){let a=x[start+i];assert a<=16;s+=w[i]*a;i+=1};s
 };
 func loss(w:[var Int],a:V):(Int,Nat){
  var k=1;var best=score(w,a,1+width);var j=2;
  while(j < n){
   let s=score(w,a,1+j*width);
   if(s > best){best:=s;k:=j};
   j+=1
  };
  (score(w,a,1)-best,k)
 };
 public func train(packed:[Blob]):Model{
  let rows=Array.map<Blob,V>(packed,func(b){Array.map<Nat8,Nat>(Blob.toArray(b),Nat8.toNat)});
  assert rows.size() > 0;
  let w=VarArray.repeat<Int>(0,width);
  let sum=VarArray.repeat<Int>(0,width);
  let trace=VarArray.repeat<V>([],12);
  for(pass in trace.keys()){
   var errors=0;var updates=0;
   for(j in rows.keys()){
    let a=rows[(j+pass*17)%rows.size()];
    assert a.size()==1+n*width and a[0]<=1;
    var k=0;
    while(k < 1+2*a[0]){
     let (gap,other)=loss(w,a);
     if(k==0 and gap<=0)errors+=1;
     if(gap < 192){
      updates+=1;
      for(i in w.keys())w[i]:=w[i]+a[i+1]-a[1+width*other+i]
     };
     k+=1
    };
    for(i in sum.keys())sum[i]+=w[i]
   };
   trace[pass]:=[errors,updates]
  };
  {w=VarArray.toArray(sum);trace=VarArray.toArray(trace)}
 };
 public func order(model:Model,a:V):V{
  assert a.size()==n*width;
  let w=Array.toVarArray(model.w);
  let z=Array.tabulate<Int>(n,func(i){score(w,a,i*width)});
  let rank=VarArray.tabulate<Nat>(n,func(i){i});
  for(i in rank.keys()){
   var j=i;
   while(j > 0 and z[rank[j]] > z[rank[j-1]]){
    let x=rank[j];rank[j]:=rank[j-1];rank[j-1]:=x;j-=1
   }
  };
  VarArray.toArray(rank)
 };
 // A request for evidence can add one deferral. An independent hold always wins.
 public func gate(signals:V,request:Bool):Nat{
  for(v in signals.values())if(v==1)return 1;
  let r=Safety.evaluate(signals);
  if(r.size()!=2)return 2;
  Safety.join(r[1],if(request)2 else 0)
 };
 public func serialize(tag:Text,m:Model):Text{
  var out="SSGI75 "#tag#"\n";
  for(r in m.trace.values())out#=Int.toText(r[0])#","#Int.toText(r[1])#"\n";
  out#Text.join(Array.map<Int,Text>(m.w,Int.toText).values(),",")#"\n"
 }
}
