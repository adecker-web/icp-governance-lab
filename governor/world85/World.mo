import Array "mo:core/Array";
import Nat "mo:core/Nat";
import P "../adaptive81/Plan";
import M "Learn";
module {
 type V=P.V;type Packet=P.Packet;
 type Context={n:Nat;m:V;next:V;rev:V;env:V;u:Nat;v:Nat;risk:V;method:Nat;order:Nat};
 type Inspect={#ok:Context;#stop:Nat};
 let schedules:Packet=[[0,1,2,3],[0,1,3,2],[0,1,3,4],[0,1,4,3],[0,2,1,3],[0,4,1,3],
  [1,0,2,3],[1,0,3,2],[1,0,3,4],[1,0,4,3],[1,2,0,3],[1,4,0,3],[2,0,1,3],[2,1,0,3],[4,0,1,3],[4,1,0,3]];
 func stop(k:Nat):Packet{[[k,if(k==3)1 else 2]]};
 func hold(x:Packet):Bool{x.size() > 0 and x[0].size() > 3 and x[0][3]==1};
 func valid(x:Packet):Bool{
  for(a in x.values()){
   if(a.size() > 128)return false;
   for(n in a.values())if(n > 9007199254740991)return false
  };true
 };
 func block(h:V):Nat{
  if(h[3]==1)3 else if(h[3]==2)4 else if(h[2] > 120)2 else if(h[4]!=0)5 else if(h[5]!=15)6 else 0
 };
 func inspect(models:[M.Model],x:Packet):Inspect{
  if(hold(x))return #stop(3);
  if(x.size()!=6 or x[0].size()!=9 or x[5].size()!=13 or not valid(x))return #stop(0);
  let h=x[0];let s=x[1];let m=x[2];let t=x[3];let g=x[4];let e=x[5];let n=s.size();
  if(h[0] > 1 or h[1]==0 or h[3] > 2 or h[4] > 1 or h[6] > 1 or h[7] > 4 or h[8] > 1 or n < 4 or m.size()==0 or m[0]!=2 or g.size()==0 or g[0]!=1)return #stop(0);
  let why=block(h);if(why!=0)return #stop(why);
  let a=[h[1],h[1],h[2],0,0,0];
  let b=P.plan([a,s,m,s]);let c=P.plan([a,t,g,t]);
  if(b[0][0]!=1 or c[0][0]!=1 or b[2].size() < 4 or c[2]==t)return #stop(0);
  if(e[0] > 10000 or e[1] > n or e[2] > n or e[3]==0 or e[4]==0 or e[5]==0 or e[12] > Nat.min(m[2],e[1]))return #stop(0);
  for(i in e.keys())if(i > 0 and e[i] > 1000)return #stop(0);
  let u=M.token(m,n,h[6]);let v=M.token(g,n,h[6]);let i=if(h[7]==4)6 else 4;
  let p=models[h[0]][u];let q=models[h[0]][v];
  #ok({n;m;next=b[2];rev=c[2];env=e;u;v;method=h[7];order=h[8];risk=[p[i],p[i+4],q[i],q[i+4]]})
 };
 func trace(w:Context,a:V,z:Nat):Packet{
  let e=w.env;var m=false;var g=false;var r=false;var t=false;
  Array.tabulate<V>(4,func(i){
   let j=a[i];let other=if(j==0)g else m;
   let down=Nat.sub(e[1],if(m)e[12] else 0)+(if(i!=0 and z==1)e[2] else 0);
   let work=if(j==0)Nat.max(1,Nat.max(w.m[1],w.m[2])) else if(j==1)1 else 0;
   m:=m or j==0;g:=g or j==1;r:=r or j==2;t:=t or j==3;
   let n=if(m)w.next.size() else w.n;let f=Nat.sub(n,1)/3;let off=Nat.min(n,down+work);
   let primary=if(off > f)0 else e[5]+(if(g and j!=1)e[6] else 0);
   let cap=primary+(if(r)e[7] else 0);
   let served=Nat.min(e[3]+(if(t)e[4] else 0),cap);let missed=Nat.sub(e[3]+e[4],served);
   let review=if(j > 1)0 else ((if(r)4 else 10)*w.risk[2*j]+(if(other)5 else 16)*w.risk[2*j+1]+5000)/10000;
   let fee=if(j==0)w.m[1]+w.m[2] else if(j==1)2 else if(j==2)3 else if(j==3)1 else 0;
   let spend=n*e[8]+(if(r)e[9] else 0)+fee+review;
   [j,n,f,off,if(off > f)1 else 0,cap,served,missed,spend,e[10]*served,review,spend+missed*(e[10]+e[11])]
  })
 };
 func choose(w:Context):Packet{
  let traces=Array.tabulate<[Packet]>(2,func(z){
   Array.map<V,Packet>(schedules,func(a){trace(w,a,z)})
  });
  let costs=Array.tabulate<V>(2,func(z){
   Array.map<Packet,Nat>(traces[z],func(t){var v=0;for(r in t.values())v+=r[11];v})
  });
  func weighted(i:Nat,j:Nat):Nat{costs[0][i]*Nat.sub(10000,w.env[0])+costs[1][j]*w.env[0]};
  func greedy(z:Nat):Nat{
   var best=0;
   for(i in schedules.keys()){
    label compare for(k in schedules[i].keys()){
     let a=traces[z][i][k];let b=traces[z][best][k];
     if(a[11]!=b[11] or a[0]!=b[0]){
      if(a[11] < b[11] or (a[11]==b[11] and a[0] < b[0]))best:=i;
      break compare
     }
    }
   };best
  };
  var a=0;var b=0;
  if(w.method==3){a:=if(w.order==0)2 else 8;b:=a}
  else if(w.method==2){a:=greedy(0);b:=greedy(1)}
  else if(w.method==1){
   for(i in schedules.keys())if(weighted(i,i) < weighted(a,b)){a:=i;b:=i}
  }else{
   var started=false;
   for(first in [0,1,2,4].values()){
    var x=16;var y=16;
    for(i in schedules.keys())if(schedules[i][0]==first){
     if(x==16 or costs[0][i] < costs[0][x])x:=i;
     if(y==16 or costs[1][i] < costs[1][y])y:=i
    };
    if(not started or weighted(x,y) < weighted(a,b)){a:=x;b:=y;started:=true}
   }
  };
  let h=Array.concat<Nat>([1,2,w.u,w.v,a,b,costs[0][a],costs[1][b]],w.risk);
  Array.concat<V>([h,schedules[a],schedules[b]],Array.concat(traces[0][a],traces[1][b]))
 };
 public func advise(models:[M.Model],x:Packet):Packet{
  switch(inspect(models,x)){case(#stop k)stop(k);case(#ok w)choose(w)}
 };
 public func resume(models:[M.Model],x:Packet,proof:Packet):Packet{
  if(hold(x) or hold(proof))return stop(3);
  let w=switch(inspect(models,x)){case(#stop k)return stop(k);case(#ok v)v};
  if(proof.size()!=3 or not valid(proof) or proof[0].size()!=8)return stop(0);
  let h=proof[0];let j=h[0];let v=h[1];
  if(h[3] > 2 or h[4] > 1 or h[6] > 1 or h[7] > 1)return stop(0);
  let k=block(h);if(k!=0)return stop(k);
  let a=choose(w);
  if(j!=a[1][0] or v < x[0][1] or (j < 2 and v==x[0][1]) or h[7]!=(if(j==2)1 else 0)
    or proof[1]!=(if(j==0)w.next else x[1]) or proof[2]!=(if(j==1)w.rev else x[3]))return stop(7);
  let q=a[1+h[6]];[[1,2],[q[1],q[2],q[3]]]
 }
}
