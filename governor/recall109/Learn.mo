import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
module {
 public type V=[Nat];
 public type Matrix=[V];
 func valid(x:V):Bool{
  if(x.size()!=13 or x[0] > 3 or x[1]>=43200 or x[2] > 10000 or x[3] > x[2] or
    x[4] > x[3] or x[5] > 47 or x[8] > 10000)return false;
  for(i in x.keys())if(i>=6 and x[i] > 65535)return false;
  true
 };
 func delta(a:Nat,b:Nat):Nat{if(a>=b)Nat.sub(a,b) else Nat.sub(b,a)};
 func rel(a:Nat,b:Nat):Nat{10000*delta(a,b)/Nat.max(1,Nat.max(a,b))};
 func distance(x:V,r:V,m:Nat):Nat{
  var d=0;
  if(m%2==1)d+=rel(x[6],r[4]);
  if(m/2%2==1)d+=rel(x[7],r[5]);
  if(m/4%2==1)d+=delta(x[8],r[6]);
  if(m/8%2==1)d+=(rel(x[9],r[7])+rel(x[10],r[8])+rel(x[11],r[9])+rel(x[12],r[10]))/4;
  d
 };
 func eligible(r:V,x:V):Bool{r[3]==x[0] and (r[2]==0 or r[2] > x[1])};
 func evaluate(pool:Matrix,x:V,m:Nat):V{
  let bound=if(x[1] < 21600)86400 else 108000;
  let gaps=pool.map<V,Nat>(func(r){distance(x,r,m)});
  let cutoff=if(pool.size() > 5)gaps.sort(Nat.compare)[4] else 20000;
  var n=0;var y=0;
  for(i in pool.keys())if(gaps[i]<=cutoff){
   n+=1;
   if(pool[i][2] > 0 and pool[i][2]<=bound)y+=1
  };
  let bad=if(x[3]>=5000)Nat.sub(n,y) else y;
  [m,n,y,bad,10000*(y+1)/(n+2),if(n>=4 and bad*4>=n+3)1 else 0]
 };
 func rank(a:V,b:V):{#less;#equal;#greater}{
  if(a[1]==b[1])Nat.compare(a[0],b[0]) else Nat.compare(a[1],b[1])
 };
 func choose(rows:Matrix,t:Nat):V{
  let split=rows[34][0];
  let parents:V=[1,2,4,8];
  var n=0;var count=0;var base=0;
  let losses=[var 0,0,0,0];
  func example(r:V):V{[r[3],t,0,0,0,47,r[4],r[5],r[6],r[7],r[8],r[9],r[10]]};
  func loss(pool:Matrix,x:V,m:Nat,y:Nat):Nat{
   let err=delta(evaluate(pool,x,m)[4],y);err*err
  };
  for(r in rows.values())if(r[1] < split and (r[2]==0 or r[2] > t)){
   let x=example(r);
   let pool=rows.filter(func(q){q[1] < r[0] and eligible(q,x)});
   if(pool.size()>=5){
    n+=1;
    let y=if(r[2] > 0 and r[2]<=t+86400)10000 else 0;
    for(i in parents.keys())losses[i]+=loss(pool,x,parents[i],y)
   }
  };
  let scores=Array.tabulate<V>(4,func(i){[parents[i],losses[i]]}).sort(rank);
  let a=scores[0][0];let b=scores[1][0];let c=scores[2][0];
  let masks=parents.concat([a+b,a+c,b+c]);
  let validation=[var 0,0,0,0,0,0,0];
  let best=[var 0,0,0,0,0,0,0];
  for(r in rows.values())if(r[0]>=split and (r[2]==0 or r[2] > t)){
   let x=example(r);
   let pool=rows.filter(func(q){q[1] < r[0] and eligible(q,x)});
   if(pool.size()>=5){
    count+=1;
    let y=if(r[2] > 0 and r[2]<=t+86400)10000 else 0;
    let original=loss(pool,x,0,y);
    base+=original;
    for(i in masks.keys()){
     let v=loss(pool,x,masks[i],y);
     validation[i]+=v;
     if(original > v)best[i]:=Nat.max(best[i],Nat.sub(original,v))
    }
   }
  };
  let tried=Array.tabulate<V>(7,func(i){[masks[i],validation[i],best[i]]}).sort(rank);
  let act=tried.filter(func(r){count>=4 and r[1]+r[2] < base});
  let head:V=[Nat.min(act.size(),2),if(act.size() > 0)act[0][0] else 0,if(act.size() > 1)act[1][0] else 0,n,count,base];
  head.concat(scores.flatten()).concat(tried.flatten())
 };
 public func fit(rows:Matrix):Matrix{
  assert rows.size()==52;
  for(i in rows.keys()){
   let r=rows[i];assert r.size()==11 and r[0] < r[1] and r[2]<=Nat.sub(r[1],r[0])+1;
   assert i==0 or r[0]>=rows[Nat.sub(i,1)][0];
   assert valid([r[3],0,0,0,0,47,r[4],r[5],r[6],r[7],r[8],r[9],r[10]])
  };
  let head:Matrix=[choose(rows,0),choose(rows,21600)];head.concat(rows)
 };
 public func predict(m:Matrix,x:V):V{
  if(not valid(x))return [0];
  let meta=m[if(x[1] < 21600)0 else 1];
  let pool=m.sliceToArray(2,m.size()).filter(func(r){eligible(r,x)});
  let team=Array.tabulate<V>(meta[0]+1,func(i){evaluate(pool,x,if(i==0)0 else meta[i])});
  var votes=0;var total=0;
  for(v in team.values()){votes+=v[5];total+=v[4]};
  let avg=total/team.size();
  let action=if(x[5]==0 or x[6]==0 or pool.size() < 4)2 else if(2*votes > team.size())1 else 0;
  let next=if(action==1)Nat.max(x[4],Nat.min(x[2],(3*x[3]+avg)/4)) else x[3];
  let result:V=[1,x[2],next,x[3],action,team.size(),votes,pool.size(),team[0][3],avg];
  result.concat(team.flatten())
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI109 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
