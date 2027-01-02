import Char "mo:core/Char";
import Debug "mo:core/Debug";
import M "../dissent110/Learn";
import D "../build/112/Data";
import G "../proof112/Evidence";
import New "../proof112/Learn";
let h=G.fit(D.groups);

let m=M.fit(D.lessons,D.archive);
assert M.predict(m,[])==[0];
assert m.size()==101;
assert M.predict(m,[0,43200,9000,7000,0,47,7,8,4000,1,2,3,4,145900,1800000000])==[0];
assert M.predict(m,[0,0,7000,7001,0,47,7,8,4000,1,2,3,4,145900,1800000000])==[0];
assert M.predict(m,[0,0,9000,7000,7001,47,7,8,4000,1,2,3,4,145900,1800000000])==[0];
let out=M.predict(m,[0,0,9000,7000,0,0,7,8,4000,1,2,3,4,145900,1800000000]);
assert out[4]==4 and out[2]==7000;
for(i in D.sources.keys()){
 let x=D.features[i];let p=D.sources[i];let cert=G.generate(h,x,p);
 assert G.inspect(h,x,p,cert)==cert[0][0];
 assert G.inspect(h,x,p,[])==7;
 assert G.inspect(h,x,D.sources[(i+1)%D.sources.size()],cert)==7
};
assert G.find(D.sources,141307)==null;
assert New.predict(m,[])==[0];
var chunk="";
for(c in New.serial(D.rule,m,D.keys,D.rows,h,D.sources,D.features,D.motions).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
