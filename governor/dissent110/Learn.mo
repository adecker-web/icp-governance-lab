import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Old "../recall109/Learn";

module {
 public type V=[Nat];
 public type Matrix=[V];
 func delta(a:Nat,b:Nat):Nat{if(a>=b)Nat.sub(a,b) else Nat.sub(b,a)};
 func scheduled(t:Nat):Bool{t==0 or t==21600};
 func valid(x:V):Bool{
  x.size()==15 and x[13] > 0 and x[13]<=4294967295 and x[14]<=4294967295 and x[14] > x[1]
 };
 func minority(a:V):Bool{a[6] > 0 and 2*a[6]<=a[5]};
 func specialist(a:V,high:Bool):(Nat,Nat){
  if(minority(a) and a[4]!=2){
   var i=16;
   while(i < a.size()){
    if(a[i+5]==1 and (if(high)a[i+4] < a[14] else a[i+4] > a[14]))return (a[i],a[i+4]);
    i+=6
   }
  };
  (0,a[14])
 };
 public func fit(rows:Matrix,archive:Matrix):Matrix{
  let base=Old.fit(rows);
  assert archive.size()<=46;
  let memory=Array.tabulate<V>(archive.size(),func(i){
   let r=archive[i];
   assert r.size()==16 and r[15]<=1;
   assert valid(r.sliceToArray(0,15)) and scheduled(r[1]);
   for(k in archive.keys())if(k < i)assert archive[k][13]!=r[13] or archive[k][1]!=r[1];
   for(v in rows.values())assert v[1]+r[1] < r[14];
   let a=Old.predict(base,r.sliceToArray(0,13));assert a[0]==1;
   let (mask,_)=specialist(a,r[3]>=5000);
   [r[13],r[14]+86400,r[0],r[1],r[3],r[6],mask,r[15]]
  });
  let header:Matrix=[[base.size()]];
  header.concat(base).concat(memory)
 };
 public func predict(m:Matrix,x:V):V{
  if(not valid(x))return [0];
  let start=m[0][0]+1;
  let a=Old.predict(m.sliceToArray(1,start),x.sliceToArray(0,13));
  if(a[0]!=1)return [0];
  let p=x[3];let high=p>=5000;
  let (mask,localP)=specialist(a,high);
  var help=0;var tries=0;var near=0;var errors=0;var n=0;var bad=0;
  for(i in m.keys())if(i>=start){
   let r=m[i];
   if(r[0]!=x[13] and r[1] < x[14] and r[2]==x[0] and r[3]==x[1] and (r[4]>=5000)==high){
    let wrong=(r[7]==1)!=high;
    if(mask!=0 and r[6]==mask){tries+=1;if(wrong)help+=1};
    if(4*delta(r[5],x[6])<=Nat.max(1,Nat.max(r[5],x[6]))){
     near+=1;if(wrong)errors+=1;
     if(delta(r[4],p)<=1000){n+=1;if(wrong)bad+=1}
    }
   }
  };
  let status=if(not scheduled(x[1]))5 else if(a[4]==2)4 else
    (if(minority(a))1 else 0)+(if(errors > 0)2 else 0);
  let mean=(2*p+10000*(if(high)Nat.sub(n,bad) else bad))/(n+2);
  let expert=if(status < 4)delta(a[14],localP)*(help+1)/(tries+2) else 0;
  let history=if(status < 4 and n>=2 and bad > 0 and (if(high)mean < p else mean > p))delta(p,mean) else 0;
  func move(d:Nat):Nat{
   let c=Nat.min(2500,d);
   if(high)Nat.max(x[4],Nat.sub(Nat.max(p,c),c)) else Nat.min(x[2],p+c)
  };
  let candidate=move(Nat.max(expert,history));
  let veto=(candidate>=5000)!=high and (bad < 2 or 2*bad<=n or (move(history)>=5000)==high);
  let q=if(veto){if(high)5000 else 4999} else candidate;
  [1,x[2],q,p,status,mask,help,tries,near,errors,n,bad,mean,expert,history,
   candidate,if(veto)1 else 0,a[14],localP,a[2],a[5],a[6]]
 };
 func csv(x:V):Text{x.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(rule:Text,m:Matrix,keys:[Text],rows:Matrix):Text{
  assert keys.size()==rows.size();
  var s="SSGI110 "#rule#"\n";
  for(v in m.values())s#=csv(v)#"\n";
  for(i in rows.keys()){
   let answer=predict(m,rows[i]);assert answer[0]==1;
   s#=keys[i]#" "#csv(rows[i])#" "#csv(answer)#"\n"
  };s
 }
}
