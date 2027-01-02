import Char "mo:core/Char";
import Debug "mo:core/Debug";
import Array "mo:core/Array";
import M "../policy113/Learn";
import D "../build/113/Data";
let model=M.fit(D.lessons);
assert M.distances(model,[])==[];
assert M.breakEven([0,500,100,0,0])==[];
assert M.breakEven([1,500,100,2,3])==[110];
assert M.breakEven([5,0,501,3,4])==[108];
assert M.breakEven([10,500,1000,10,20])==[160];
assert M.review(model,[],[],[])==[];
let out=Array.tabulate<M.V>(D.keys.size(),func(i){M.review(model,D.x[i],D.flags[i],D.tags[i])});
for(i in D.keys.keys()){
 assert out[i].size()==20;
 assert M.review(model,D.x[i],[],D.tags[i])==[];
 assert M.review(model,D.x[i],D.flags[i],[])==[]
};
var chunk="";
for(c in M.serial(D.seal,model,D.keys,out).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
