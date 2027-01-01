import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import D "../build/89/Data";
module {
 public type V=[Nat];
 public type Matrix=[V];
 public func fit():Matrix{
  let a=Array.tabulate<[var Nat]>(145,func(_){[var 0,0]});
  func add(i:Nat,y:Nat){a[i][0]+=y;a[i][1]+=1};
  func learn(pass:Nat,rows:Matrix){
   for(r in rows.values()){
    assert r.size()==149;
    let f=r[0];let adopted=r[1];
    add(f+3*pass,adopted);
    if(pass==0)add(6,adopted);
    var j=2;
    while(j < r.size()){
     let d=r[j];let w=r[j+1];let s=r[j+2];let y=r[j+4];
     let route=if(s < 2)0 else if(s==2)1 else 2;
     if(pass==0 and (route!=0 or adopted==1)){
      if(route==0)add(7+d,1);
      add(28+route,y);add(31+route*21+d,y);add(94+route*7+w,y)
     };
     if(r[j+3]==1){
      let h=if(s==1)0 else 1;
      for(task in [0,1].values()){
       let outcome=r[j+5+task];
       if(pass==0){add(115+task,outcome);add(117+2*h+task,outcome)};
       add(121+12*pass+6*h+2*f+task,outcome)
      }
     };
     j+=7
    }
   }
  };
  learn(0,D.fit);learn(1,D.cal);
  Array.tabulate<V>(145,func(i){[a[i][0],a[i][1]]})
 };
 public func forecast(m:Matrix,x:V):Matrix{
  let limits:V=[2,10000,20,6,4,1];
  if(x.size()!=6)return [[0]];
  for(i in x.keys())if(x[i] > limits[i])return [[0]];
  let f=x[0];let d=x[2];let w=x[3];let s=x[4];let ask=x[5];
  if(ask==1 and ((s!=1 and s!=4) or d > 14))return [[0]];
  func rate(i:Nat,p:Nat,k:Nat):Nat{(10000*m[i][0]+k*p)/(m[i][1]+k)};
  let family=rate(f,5000,2);let raw=(4*family+x[1])/5;
  let adopt:V=[family,raw,rate(3+f,family,3),rate(3+f,raw,3)];
  let route=if(s < 2)0 else if(s==2)1 else 2;
  let risk=m[7+d][0]+1;let all=m[6][0]+1;
  let rem=adopt.map<Nat,Nat>(func(v){
   if(route!=0)10000 else 10000*v*risk/(v*risk+Nat.sub(10000,v)*all)
  });
  let prior=rate(28+route,5000,2);
  let timing=(2*rate(31+route*21+d,prior,6)+rate(94+route*7+w,prior,8))/3;
  let out:Matrix=[[1,s,timing],adopt,rem,rem.map<Nat,Nat>(func(v){v*timing/10000})];
  if(ask==0)return out;
  let h=if(s==1)0 else 1;
  out.concat(Array.tabulate<V>(2,func(task){
   let pool=rate(115+task,5000,2);
   let priorState=rate(117+2*h+task,pool,3);
   let cell=121+6*h+2*f+task;
   let specific=rate(cell,priorState,5);
   [pool,specific,rate(cell+12,specific,4)]
  }))
 };
 public func serial(tag:Text,m:Matrix):Text{
  func line(v:V):Text{Nat.toText(v[0])#","#Nat.toText(v[1])};
  "SSGI89 "#tag#"\n"#Text.join(m.map<V,Text>(line).values(),"\n")#"\n"
 }
}
