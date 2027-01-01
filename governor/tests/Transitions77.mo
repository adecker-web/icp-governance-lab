import Debug "mo:core/Debug";
import Char "mo:core/Char";
import M "../transitions77/Model";
import D "../build/77/Data";
let m=M.train(D.rows);
let clear=[0,0,0,0,0,0,0,0,0,0];
assert M.simulate([3])==[2];
assert M.simulate([2,2,1,1,1,3,2,1])==[1,2,3];
assert M.simulate([2,2,1,1,1,3,3,1])==[0];
assert M.simulate([2,2,1,1,1,3,4,2])==[0];
assert M.simulate([0,1,2,5000,1,2,0])==[1,1,2,0];
assert M.simulate([0,1,2,5000,2,3,0])==[0];
assert M.simulate([0,1,2,10000,2,3,10000])==[1,2,3,10000];
assert M.simulate([0,1,2,0,1,4,10001])==[0];
assert M.simulate([1,2,3])==[1,3];
assert M.forecast(m,[0,6,0])==[];
assert M.gate(clear,false,[1,2,3])==0;
assert M.gate(clear,true,[1,2,3])==2;
assert M.gate(clear,false,[3])==2;
assert M.gate([],false,[1,2,3])==2;
assert M.gate([1,3],true,[])==1;
var chunk="";
for(c in M.serialize(D.tag,m).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
