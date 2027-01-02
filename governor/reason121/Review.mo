import VarArray "mo:core/VarArray";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Result={training:Grid;summary:Grid;families:Grid;rows:Grid};

 // Each training record starts with a field index. Only the remaining token IDs enter similarity.
 func suggest(examples:Grid,v:Row,start:Nat):Int{
  var best=0;
  var choice:Int = -1;
  for(ex in examples.values()){
   var hits=0;
   var i=1;
   while(i < ex.size()){
    var j=start;
    while(j < v.size() and ex[i]!=v[j]) j+=1;
    if(j < v.size()) hits+=1;
    i+=1
   };
   if(hits > best){best:=hits;choice:=ex[0]}
   else if(hits==best and choice!=ex[0])choice:= -1
  };choice
 };
 func decide(v:Row,book:Grid,initial:Grid,trained:Grid):Row{
  if(v.size()==0)return [-1,-1,0,0,0,0,1];
  if(v[1]!=0)return [-1,-1,0,0,0,0,v[1]];
  let k=v[0];
  assert k >= 0 and k < book.size() and v.size() >= 12;
  let truth=book[Int.abs(k)];
  let a=suggest(initial,v,12);
  let b=suggest(trained,v,12);
  var comparison:Int=2;
  var i=0;
  while(i < 8){
   if(v[4+i]*v[3]!=truth[2+i]*truth[1])comparison:=1;
   i+=1
  };
  let strict:Int=if(v[2]==1)comparison else 0;
  [a,b,if(b==k)comparison else 0,if(a==k)strict else 0,if(b==k)strict else 0,strict,
   if(v[2]!=1)4 else if(b!=k)5 else 0]
 };
 func counts(rows:Grid,key:Grid,group:Int):Grid{
  Array.tabulate<Row>(4,func(j){
   let counts=[var 0:Int,0,0,0,0,0,0];
   var i=0;
   for(r in rows.values()){
    if(group== -1 or group==key[i][0]){
     let expected=key[i][1];
     let p=r[2+j];
     counts[0]+=1;
     if(p==expected)counts[1]+=1;
     if(expected==2)counts[2]+=1;
     if(p==2 and expected==2)counts[3]+=1;
     if(p==2 and expected!=2)counts[4]+=1;
     if(p==1)counts[5]+=1;
     if(p==0)counts[6]+=1;
    };
    i+=1
   };
   counts.toArray()
  })
 };
 public func run(book:Grid,initial:Grid,dev:Grid,inputs:Grid,grading:Grid):Result{
  let trained=initial.concat(dev.filter(func(r:Row):Bool{suggest(initial,r,1)!=r[0]}));
  let training=dev.map<Row,Row>(func(r){[r[0],suggest(initial,r,1),suggest(trained,r,1)]});
  let rows=inputs.map<Row,Row>(func(v){decide(v,book,initial,trained)});
  assert rows.size()==grading.size();
  let families=Array.tabulate<Grid>(5,func(k){counts(rows,grading,k)}).flatten();
  {training;summary=counts(rows,grading,-1);families;rows}
 };
 public func serial(seal:Text,r:Result):Text{
  let rows=r.training.concat(r.summary).concat(r.families).concat(r.rows);
  let lines=rows.map<Row,Text>(func(v){v.map<Int,Text>(Int.toText).values().join(",")});
  "SSGI121 "#seal#"\n"#lines.values().join("\n")#"\n"
 }
}
