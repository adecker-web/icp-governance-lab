import Debug "mo:core/Debug";
import Char "mo:core/Char";
import P "../adaptive81/Plan";
import D "../build/82/Data";
import Draft "../drafts82/Drafts";
let m=P.fit(D.rows);
for(i in D.inputs.keys()){
 let out=Draft.propose(m,D.inputs[i]);
 assert out==D.expected[i];
 assert out[0][1]==1 or out[0][1]==2
};
var chunk="";
for(c in Draft.serialize(D.tag,m).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
