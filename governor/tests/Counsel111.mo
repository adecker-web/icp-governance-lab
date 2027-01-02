import Char "mo:core/Char";
import Debug "mo:core/Debug";
import M "../dissent110/Learn";
import D "../build/111/Data";
import G "../counsel111/Govern";
import New "../counsel111/Learn";
let h=G.fit(D.pairs);
assert G.review(h,[],[],[])==[0];
let m=M.fit(D.lessons,D.archive);
assert M.predict(m,[])==[0];
assert m.size()==101;
assert M.predict(m,[0,43200,9000,7000,0,47,7,8,4000,1,2,3,4,145900,1800000000])==[0];
assert M.predict(m,[0,0,7000,7001,0,47,7,8,4000,1,2,3,4,145900,1800000000])==[0];
assert M.predict(m,[0,0,9000,7000,7001,47,7,8,4000,1,2,3,4,145900,1800000000])==[0];
let out=M.predict(m,[0,0,9000,7000,0,0,7,8,4000,1,2,3,4,145900,1800000000]);
assert out[4]==4 and out[2]==7000;
let x:G.V=[1,1,1,101,100,0,0,0,0,6000,8000,0,1,2,3,4,1,2,3,1,2,3,4,5,6,7,1,2,3,4,5,6,7,2,3,4,5,6,7,1,2,3,4,5,6,7,1,1,1,1,1,1,2,0];
let p:G.Matrix=[[24,0],[2,1,6000],[0,2,1,8000],[0,2,1,7000]];
for(v in D.pairs.values()){let r=G.review(h,x,v,p);assert r[1]==3 and r[4]==0};
assert New.predict(m,[])==[0];
var chunk="";
for(c in New.serial(D.rule,m,D.keys,D.rows,h,G.market(D.burn)).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
