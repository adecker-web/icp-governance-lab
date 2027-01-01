import Text "mo:core/Text";
import Debug "mo:core/Debug";
import L "../logic72/Logic";
import D "../build/72/Data";
let a=L.fit(D.training);
let zero=[0,0,0,0,0,0,0,0,0,0];
let prior=[0,0,1,0,0,0,0,0,0,0];
let present=[1,2,2];let missing=[2,2,2];let absent=[0,2,2];
assert L.verify({facts=present;v=zero;rules=[[1,0]]},a)==[0,170,0,2,2];
assert L.verify({facts=absent;v=zero;rules=[[1,0]]},a)==[0,170,0,1,1];
assert L.verify({facts=present;v=prior;rules=[[2,0]]},a)==[170,255,0,0,1];
assert L.verify({facts=missing;v=zero;rules=[[2,0],[3,0]]},a)==[170,85,170,2,2];
assert L.verify({facts=missing;v=zero;rules=[[0,0,1,2,39]]},a)==[232,232,0,2,2];
assert L.verify({facts=missing;v=zero;rules=[[0,0,0,36,38]]},a)==[255,255,0,0,0];
var chunk="";
for(c in L.serialize(D.tag,a).chars()){
 if(c=='\n')chunk#="|" else chunk#=Text.fromChar(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
