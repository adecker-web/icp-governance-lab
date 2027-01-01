import Text "mo:core/Text";
import Array "mo:core/Array";
import Debug "mo:core/Debug";
import B "../cycle71/Bandit";
import V "../cycle71/Verifier";
import D "../build/71/Data";
let zero=[0,0,0,0,0,0,0,0,0,0];
let conflict=V.judge({target=0;trace=[[1,1],[2,1],[3,1],[4,1],[5,1]];v=zero},D.truth);
assert conflict[1]==2 and conflict[2]==2;
let missing=V.judge({target=1;trace=[[0,2]];v=zero},D.truth);
assert missing[0]==0 and missing[2]==2;
let a=B.train(D.training,D.truth,true);
let b=B.train(D.training,D.truth,false);
// The WASI debug sink truncates long individual messages at 512 bytes.
var chunk="";
for(c in B.serialize(D.tag,Array.concat(a,b)).chars()){
 if(c=='\n')chunk#="|" else chunk#=Text.fromChar(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
