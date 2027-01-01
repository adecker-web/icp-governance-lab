import Debug "mo:core/Debug";
import Char "mo:core/Char";
import P "../adaptive81/Plan";
import B "../adaptive81/Bridge";
import F "../forward79/Field";
import D "../build/81/Data";
let m=P.fit(D.rows);
let s=[1,2,2000];let f=[0,1,2,8000];
func test(t:P.V):P.Packet{P.plan([[1,2,0,1,0,0],s,f,t])};
assert test([1,2,4000])==[[7,2],[0,1,2,6000],[1,2,6000]];
assert test([1,2,10000])==[[3,2],[],[]];
assert test([1,2,8000])==[[2,2],[],[]];
assert test([1,3,4000])==[[4,2],[],[]];
assert test(s)==[[13,2],[],[]];
assert P.plan([[1,1,0,0,0,1]])==[[10,1],[],[]];
assert P.plan([[1,1,121,0,0,0],s,f,s])==[[12,2],[],[]];
assert P.plan([[1,1,0,0,1,0],s,f,s])==[[9,2],[],[]];
assert P.plan([[1,2,0,0,0,0],s,f,s])==[[5,2],f,[1,2,8000]];
assert P.plan([[1,2,0,1,0,0],[1,2],[2,2,1,3,4,1],[1,2,3,5]])==[[6,2],[2,1,1,4,1],[2,3,4,5]];
assert P.plan([[1,2,0,1,0,0],[1,2],[2,1,1,3,1],[2,3,4]])==[[2,2],[],[]];
assert P.forecast(m,[4,0,0])==[];
let pair="aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb:";
func snap(v:Nat,bits:Text):F.Snap{{v;ns=v;value=pair#bits;members=[]}};
let q=F.simple(1,"engine",pair#"4605380978949069210");
switch(B.encode(q,snap(1,"4603579539098121011"),snap(2,"4607182418800017408"),0,false)){
 case(?v)assert P.plan(v.packet)[0][0]==3;case null assert false
};
assert B.encode(q,snap(1,"4603579539098121012"),snap(2,"4607182418800017408"),0,false)==null;
var chunk="";
for(c in P.serialize(D.tag,m).chars()){
 if(c=='\n')chunk#="|" else chunk#=Char.toText(c);
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
