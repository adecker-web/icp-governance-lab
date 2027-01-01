import Blob "mo:core/Blob";
import Array "mo:core/Array";
import VarArray "mo:core/VarArray";
import Nat "mo:core/Nat";
import Nat8 "mo:core/Nat8";
import Int "mo:core/Int";
import Text "mo:core/Text";
import P "../adaptive81/Plan";
import D "../build/87/Data";

module {
 public type V=P.V;
 public type Matrix=[V];
 type Layer=[[Int]];
 public type Model={docs:Matrix;rates:[Matrix];heads:[[Layer]];bounds:[Matrix]};
 let widths:V=[2,7,9,5,5,5,5,6,6,7,5,5,5,5,5,5,9,9,7,6,4,5,5,5,98];
 let docWidths:V=[3,5,5,5,5,5,5,5,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9,9];
 let cells=318;
 func vec(n:Nat,f:Nat->Nat):V{Array.tabulate<Nat>(n,f)};
 public func unpack(b:Blob,n:Nat):Matrix{
  let a=b.toArray();assert a.size()%n==0;
  Array.tabulate<V>(a.size()/n,func(i){vec(n,func(j){Nat8.toNat(a[n*i+j])})})
 };
 func valid(x:V):Bool{
  if(x.size() < 25)return false;
  for(j in widths.keys())if(x[j]>=widths[j])return false;
  if(x[3] > x[4] or x[5] > x[6] or x[6] > x[13] or x[5] > x[21] or x[21] > x[13] or x[11] > x[4] or x[12] > x[4])return false;
  if(x[0]==1)x[1]==5 and x[18] < 6 and x[19] < 5
  else x[18]==6 and x[19]==5 and x[24]!=0
 };
 func ids(x:V,docs:Matrix,kind:Nat):V{
  let n=if(kind==1)23 else if(x[24]==0)24 else if(kind==3)32 else 48;
  var pos=1;
  vec(n,func(i){
   if(i==0)return 0;
   if(i < 24){let k=pos+x[i];pos+=widths[i];return k};
   let j=Nat.sub(i,24);let k=pos+docs[x[24]][j];pos+=docWidths[j];k
  })
 };
 func features(x:V):V{
  [0,1+(if(x[0]==1)x[16] else x[1]*9+x[2]),64+(if(x[0]==1)x[18] else x[5]),70+x[11]]
 };
 func top(a:V):Nat{
  var b=0;for(j in a.keys())if(a[j] > a[b])b:=j;b
 };
 func norm(a:V):V{
  var d=0;for(v in a.values())d+=v;
  var s=0;let out=VarArray.tabulate<Nat>(a.size(),func(j){let q=a[j]*10000/d;s+=q;q});
  out[top(a)]+=Nat.sub(10000,s);out.toArray()
 };
 func read(prior:V,idx:V,get:(Nat,Nat)->Int):V{
  let z=Array.tabulate<Int>(prior.size(),func(j){
   var s:Int=0;for(i in idx.values())s+=get(i,j);s
  });
  var best=z[0];for(n in z.values())best:=Int.max(best,n);
  norm(vec(prior.size(),func(j){(prior[j]+2)*D.scale[Nat.min(320,Int.abs(best-z[j]+8)/16)]}))
 };
 func counts(rows:Matrix,k:Nat):Matrix{
  let a=VarArray.repeat<Nat>(0,75*k);
  for(x in rows.values()){
   assert valid(x) and x[25] < k;
   for(i in features(x).values())a[i*k+x[25]]+=1
  };
  Array.tabulate<V>(75,func(i){vec(k,func(j){a[i*k+j]})})
 };
 func learn(fit:Matrix,update:Matrix,docs:Matrix,kind:Nat,prior:V):Layer{
  let k=prior.size();let w=VarArray.repeat<Int>(0,cells*k);
  func get(i:Nat,j:Nat):Int{w[i*k+j]};
  func pass(batch:Matrix,feedback:Bool){
   for(x in batch.values()){
    let y=x[25];assert valid(x) and y < k;
    let f=ids(x,docs,kind);
    let p=read(prior,f,get);
    let mult:Int=if(feedback and top(p)!=y)2 else 1;
    for(j in p.keys()){
     let target:Int=if(j==y)10000 else 0;
     let step=mult*(target-p[j])/(if(feedback)2600 else 1300);
     if(step!=0)for(i in f.values())w[i*k+j]+=step
    }
   }
  };
  pass(fit,false);pass(fit,false);if(kind!=2)pass(update,true);
  Array.tabulate<[Int]>(cells,func(i){Array.tabulate<Int>(k,func(j){get(i,j)})})
 };
 func raw(m:Model,x:V):Matrix{
  let g=x[0];let a=m.rates[g];let prior=a[0];
  let pool=norm(vec(prior.size(),func(i){prior[i]+2}));let idx=features(x);
  Array.tabulate<V>(8,func(j){
   if(j < 4){
    let h=m.heads[g][j];
    return read(prior,ids(x,m.docs,j),func(i,z){h[i][z]})
   };
   if(j==4)return pool;
   let v=a[idx[Nat.sub(j,4)]];
   norm(vec(v.size(),func(i){10000*v[i]+12*pool[i]}))
  })
 };
 public func fit(rows:Matrix,update:Matrix,cal:Matrix,docs:Matrix):Model{
  assert docs.size()==98;
  func group(a:Matrix,g:Nat):Matrix{Array.filter<V>(a,func(x){x[0]==g})};
  let rates=Array.tabulate<Matrix>(2,func(g){counts(group(rows,g),2+2*g)});
  let heads=Array.tabulate<[Layer]>(2,func(g){
   let f=group(rows,g);let u=group(update,g);
   Array.tabulate<Layer>(4,func(j){learn(f,u,docs,j,rates[g][0])})
  });
  let m:Model={docs;rates;heads;bounds=[]};
  let bounds=Array.tabulate<Matrix>(2,func(g){
   let c=group(cal,g);
   let scores=Array.map<V,V>(c,func(x){
    let p=raw(m,x);vec(9,func(i){if(i==8)x[25] else Nat.sub(10000,p[i][x[25]])})
   });
   Array.tabulate<V>(8,func(i){vec(2+2*g,func(j){
    let col=Array.filter<V>(scores,func(v){v[8]==j});
    let rank=(9*(col.size()+1)+9)/10;
    if(rank > col.size())return 10000;
    Array.sort<Nat>(vec(col.size(),func(h){col[h][i]}),Nat.compare)[Nat.sub(rank,1)]
   })})
  });
  {m with bounds}
 };
 public func forecast(m:Model,row:V):Matrix{
  if(row.size() > 0 and row[0]==1)return [[3,1]];
  if(row.size()!=27 or row[0] > 2)return [[0,2]];
  for(n in row.values())if(n > 9007199254740991)return [[0,2]];
  if(row[0]==2)return [[4,2]];
  if(row[1] > 120)return [[2,2]];
  let x=vec(25,func(i){row[i+2]});if(not valid(x))return [[0,2]];
  let q=m.bounds[x[0]];let p=raw(m,x);var defer=false;
  let a=Array.tabulate<V>(8,func(i){
   let v=p[i];var mask=0;let best=top(v);
   for(k in v.keys())if(10000<=v[k]+q[i][k])mask+=2**k;
   if(mask==0)mask:=2**best;
   if(i==0)defer:=mask!=2**best or v[best] < 6000;
   v.concat([mask])
  });
  [[if(defer)5 else 1,2]].concat(a)
 };
 public func serial(tag:Text,m:Model,forward:Matrix):Text{
  func lines(rows:Matrix):Text{Text.join(Array.map<V,Text>(rows,P.csv).values(),"\n")#"\n"};
  var s="SSGI87 "#tag#"\n"#lines(m.docs);
  for(a in m.rates.values())s#=lines(a);
  for(g in m.heads.values())for(h in g.values()){
   s#=lines(Array.map<[Int],V>(h,func(v){vec(v.size(),func(j){assert v[j]>= -1000000;Int.abs(v[j]+1000000)})}))
  };
  for(q in m.bounds.values())s#=lines(q);
  for(x in forward.values())s#=lines(forecast(m,x));s
 }
}
