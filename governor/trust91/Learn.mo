import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Earlier "../experts90/Learn";
import D "../build/91/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func loss(p:Nat,y:Nat):Nat{
  let diff=Int.abs((p:Int)-10000*y);diff*diff
 };
 func key(s:Nat,p:V,offset:Nat):Nat{
  var lo=10000;var hi=0;var i=offset;
  while(i < offset+4){
   lo:=Nat.min(lo,p[i]);hi:=Nat.max(hi,p[i]);i+=1
  };
  s*2+(if(hi>=lo+1000)1 else 0)
 };
 func best(v:V):Nat{
  var k=0;for(j in v.keys())if(v[j] < v[k])k:=j;k
 };
 func totals(rows:Matrix):V{
  let t=[var 0,0,0,0];
  for(r in rows.values())for(i in t.keys())t[i]+=loss(r[4+i],r[3]);
  Array.fromVarArray(t)
 };
 func group(rows:Matrix,base:Nat):V{
  let local=best(totals(rows));
  let periods=Array.tabulate<[var Nat]>(7,func(_){[var 0,0,0]});
  var count=0;var pos=0;var posCount=0;var negCount=0;
  var last=0;var lastPos=0;var lastNeg=0;
  var a=0;var b=0;
  // Rows are grouped by release, including after filtering by state.
  for(r in rows.values()){
   let id=r[1];let y=r[3];let fold=periods[r[0]];
   if(last!=id){count+=1;last:=id};
   if(y==1){
    pos+=1;
    if(lastPos!=id){posCount+=1;lastPos:=id}
   }else if(lastNeg!=id){negCount+=1;lastNeg:=id};
   let p=r[4+base];
   let before=loss(p,y);let after=loss((p+r[4+local])/2,y);
   fold[0]+=1;fold[1]+=before;fold[2]+=after;a+=before;b+=after
  };
  var occupied=0;var wins=0;var sensitive=false;
  for(f in periods.values())if(f[0] > 0){
   occupied+=1;if(f[1] > f[2])wins+=1;
   if(a+f[2]<=b+f[1])sensitive:=true
  };
  let reason=if(local==base)1
   else if(count < 8 or occupied < 4 or posCount < 3 or negCount < 3)2
   else if(wins*2<=occupied)3 else if(sensitive)4 else 0;
  let summary:V=[local,reason,rows.size(),pos,count,posCount,negCount,occupied,wins,a,b];
  summary.concat(Array.tabulate<Nat>(21,func(i){periods[i/3][i%3]}))
 };
 public func fit():Matrix{
  assert D.rows.size()==49*21;
  let t=totals(D.rows);let base=best(t);
  let prefix:Matrix=[[base,t[0],t[1],t[2],t[3]]];
  prefix.concat(Array.tabulate<V>(10,func(i){
   group(D.rows.filter(func(r){key(r[2],r,4)==i}),base)
  }))
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let p=Earlier.forecast(D.earlier,x);
  if(p[0][0]==0)return [[0]];
  let s=x[4];let k=key(s,p[2],0);
  let base=m[0][0];let local=m[1+k][0];let reason=m[1+k][1];
  let a=p[2][base];let blend=(a+p[2][local])/2;
  [[1,s,k,base,local,reason],p[2],[p[3][2],a,blend,if(reason==0)blend else a]]
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{Text.join(v.map<Nat,Text>(Nat.toText).values(),",")};
  "SSGI91 "#tag#"\n"#Text.join(m.map<V,Text>(line).values(),"\n")#"\n"
 }
}
