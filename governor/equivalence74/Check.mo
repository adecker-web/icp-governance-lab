import Array "mo:core/Array";
import Logic "../semantics73/Check";
import Safety "../integrated68/Safety";
import Registry "../semantics73/Network";
module {
 public type V=[Nat];
 public type Row={text:Text;forms:[[V]];examples:V;v:V};
 public type Request={id:Nat;text:Text;examples:V;facts:V;proof:[V];stop:Nat};

 // Convert each conjunction back to worlds without using JS mask minimization.
 func accepts(k:Nat,s:Nat):Bool{
  for(j in [0,1,2].values()){
   let digit=k/(3**j)%3;
   if(digit!=0 and (digit==1)!=(s/(2**j)%2==1))return false
  };
  true
 };
 public func equivalent(proof:[V],report:V):Bool{
  if(proof.size()!=2 or report.size() < 5 or report[0]!=0 or report.size()%2==0)return false;
  for(j in proof.keys()){
   if(proof[j].size() > 8)return false;
   for(k in proof[j].values())if(k > 26)return false;
   var mask=0;
   for(s in [0,1,2,3,4,5,6,7].values()){
    var hit=false;
    for(k in proof[j].values())if(accepts(k,s))hit:=true;
    if(hit)mask+=2**s
   };
   var p=3+j;
   while(p < report.size()){
    if(report[p]!=mask)return false;
    p+=2
   }
  };true
 };
 public func resolve(data:[Row],q:Request):V{
  if(q.id>=data.size() or q.stop > 2 or q.facts.size()!=3)return [2,2,5];
  for(f in q.facts.values())if(f > 2)return [2,2,5];
  let row=data[q.id];
  let v=Array.tabulate<Nat>(10,func(i){if(i==9)Safety.join(row.v[i],q.stop) else row.v[i]});
  let r=Logic.verify({forms=row.forms;observations=row.examples;facts=q.facts;v});
  let before=r[2];
  func reject(code:Nat):V{[before,Safety.join(before,2),code]};
  if(q.text!=row.text or q.examples!=row.examples or Registry.learn(q.examples)==6)return reject(5);
  if(r[0]!=0)return reject(3);
  if(not equivalent(q.proof,r))return reject(6);
  for(f in q.facts.values())if(f==2)return reject(4);
  if(r[1]!=0 or v[7]!=2)return [before,before,if(r[1]==2)7 else 0];
  var after=0;
  for(i in v.keys())if(i!=7)after:=Safety.join(after,v[i]);
  [before,after,if(after==0)1 else 2]
 }
};
