import Array "mo:core/Array";
import Int "mo:core/Int";
import Text "mo:core/Text";
module {
 public type Row=[Int];
 public type Grid=[Row];
 public type Paths=[Grid];
 let one:Int=100000000;
 let bp:Int=10000;
 func whole(x:Int):Int{if(x < 0){(x-one/2)/one} else {(x+one/2)/one}};
 func valid(x:Row):Bool{
  if(x.size()!=6 or x[0] > 7)return false;
  var k=0;
  for(n in x.values()){
   if(n < 0 or n > 20000 or (k!=3 and n > 10000))return false;
   k+=1
  };
  true
 };
 // Liquidity offered is a separate diagnostic and never adds to supply.
 func effect(r:Row,x:Row):Row{
  let base=(r[0]-r[1])*one;
  let mint=r[2]*x[1]*bp;let cost=r[3]*x[2]*x[3];let burn=r[4]*x[4]*bp;
  let left=base-cost-burn;let delta=left-mint;
  let top=if(left<=0){-1} else Int.min(bp,(left-1)/(r[2]*bp));
  let s=if(delta==0)0 else if(delta < 0){-1} else 1;
  [whole(base),whole(mint),whole(cost),whole(burn),whole(delta),s,top,whole(r[5]*x[5]*bp)]
 };
 public func run(paths:Paths,x:Row):Grid{
  if(not valid(x))return [];
  paths[Int.abs(x[0])].map<Row,Row>(func(v){effect(v,x)})
 };
 public func envelope(paths:Paths,x:Row):Grid{
  if(not valid(x))return [];
  Array.tabulate<Row>(20,func(j){
   var win:Int=0;var low:Int=0;var high:Int=0;var limit=bp;var first=true;
   for(p in paths.values()){
    let r=effect(p[j],x);
    if(r[5]==1)win+=1;
    if(first or r[4] < low)low:=r[4];
    if(first or r[4] > high)high:=r[4];
    limit:=Int.min(limit,r[6]);first:=false
   };
   [win,low,high,limit]
  })
 };
 func index(x:Int,y:Int):Int{(x*bp+y/2)/y};
 public func providers(groups:Grid):Grid{
  assert groups.size()==18;
  Array.tabulate<Row>(18,func(i){
   let r=groups[i];let ref=groups[i/6*6+1][6]*r[1];
   assert r[4]+r[5]<=r[0] and r[2]+r[3]<=r[0]*r[1] and r[7]<=r[6] and r[6] > 0;
   [r[0],r[4],r[4]+r[5],r[2],r[3],index(28*r[6],ref),index(28*r[6]+r[9],ref),
    r[7]*bp/r[6],Int.min(bp,(r[7]+r[8])*bp/r[6]),r[8]]
  })
 };
 public func stocks(h:Grid):Grid{
  assert h.size()==365;
  Array.tabulate<Row>(5,func(k){
   let j=k+1;var low:Int=0;var high:Int=0;var n:Int=0;var i=0;
   for(r in h.values()){
    assert Int.abs(r[1]+r[2]-r[3])<=1;
    let t=r[0]-2592000;
    while(h[i][0] < t)i+=1;
    if(h[i][0]==t){
     let d=r[j]-h[i][j];
     if(n==0 or d < low)low:=d;
     if(n==0 or d > high)high:=d;
     n+=1
    }
   };
   let end=h[h.size()-1][j];
   [h[0][j],end,end-h[0][j],low,high,n]
  })
 };
 func csv(v:Row):Text{v.map<Int,Text>(Int.toText).values().join(",")};
 func lines(g:Grid):Text{g.map<Row,Text>(csv).values().join("\n")#"\n"};
 public func serial(seal:Text,groups:Grid,holders:Grid,paths:Paths,settings:Grid):Text{
  var body="SSGI117 "#seal#"\n"#lines(providers(groups))#lines(stocks(holders));
  for(x in settings.values())body#=lines(run(paths,x))#lines(envelope(paths,x));
  body
 }
}
