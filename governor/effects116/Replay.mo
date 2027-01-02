import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
module {
 public type Row=[Nat];
 public type Grid=[Row];
 public type History=[Grid];
 func csv(v:Row):Text{v.map<Nat,Text>(Nat.toText).values().join(",")};
 public func serial(seal:Text,g:Grid):Text{
  "SSGI116 "#seal#"\n"#g.map<Row,Text>(csv).values().join("\n")#"\n"
 };
 func gap(x:Nat,y:Nat):Nat{Nat.sub(Nat.max(x,y),Nat.min(x,y))};
 func total(a:Grid,k:Nat):Nat{var n=0;for(r in a.values())n+=r[k];n};
 public func timing(window:Nat,delay:Nat):Row{
  if(delay > 2592000 or window==0)return [];
  if(delay < window){ [window,delay,1,Nat.sub(window,delay),0] }
  else [window,delay,0,0,Nat.sub(delay,window)]
 };
 // Per row: ICP paid, adjusted XDR, XDR on affected days, number of
 // affected days, number of odd daily totals, overlapping days.
 public func settle(rows:Grid,x:Nat,f:Nat,p:Nat):Row{
  if(f < 10000 or f > 30000 or (p!=0 and p!=25 and p!=50) or x==0)return [];
  let divisor=Nat.max(f,x);
  var low=0;var high=0;
  for(r in rows.values()){
   assert r[2]<=r[1] and r[4]<=r[3] and r[5]<=r[3] and r[4]<=r[2] and r[2]%2==r[4]%2;
   let extra=if(p==0)r[2] else if(p==25)Nat.sub(r[2],r[4])/2 else 0;
   let lo=r[1]+extra;let hi=if(p==50)lo else lo+r[3];
   low+=lo*100000000/divisor;high+=hi*100000000/divisor
  };
  [low,high]
 };
 public func project(h:History,quotes:Row,f:Nat,p:Nat):Grid{
  if(f < 10000 or f > 30000 or (p!=0 and p!=25 and p!=50))return [];
  let v=Array.tabulate<Row>(6,func(j){settle(h[j+6],quotes[j+6],f,p)});
  let sum:Grid=[[total(v,0),total(v,1)]];
  sum.concat(v)
 };
 public func run(h:History,quotes:Row,days:Row,outside:Grid,window:Nat,delay:Nat):Grid{
  assert h.size()==12 and quotes.size()==12;
  var nd=0;var nr=0;var positive=0;var covered=0;var overlap=0;var t=0;
  for(rows in h.values()){
   nd+=days[t];nr+=rows.size();covered+=total(rows,3);overlap+=total(rows,5);
   for(r in rows.values()){
    if(r[0] > 0)positive+=1;
    let rate=Nat.max(quotes[t],if(t < 6)10000 else 20000);
    assert r[1]*100000000/rate==r[0]
   };
   t+=1
  };
  let coverage:Grid=[[nd,nr,positive,covered,overlap,total(outside,0),total(outside,1)]];
  let rates=[10000,15000,20000];let cuts=[0,25,50];
  let prior=Array.tabulate<Row>(3,func(i){
   let f=rates[i];
   let v=Array.tabulate<Row>(6,func(j){settle(h[j],quotes[j],f,0)});
   [f,total(v,0),v[5][0]*6]
  });
  let paths=Array.tabulate<Row>(9,func(i){
   let f=rates[i/3];let p=cuts[i%3];let a=project(h,quotes,f,p)[0];
   [f,p,a[0],a[1]]
  });
  let monitor=Array.tabulate<Row>(6,func(j){
   let m=h[j+6];let q=quotes[j+6];let observed=total(m,0);
   let old=settle(m,q,10000,50);
   let noCut=settle(m,q,20000,0);let neither=settle(m,q,10000,0);let middle=settle(m,q,15000,25);
   [q,observed,old[0],noCut[0],noCut[1],neither[0],neither[1],middle[0],middle[1]]
  });
  let actual=total(monitor,1);
  assert actual==paths[8][2] and actual==paths[8][3];
  let checks:Grid=[[gap(actual,prior[2][1]),gap(actual,prior[2][2])],timing(window,delay)];
  coverage.concat(prior).concat(paths).concat(monitor).concat(checks)
 }
}
