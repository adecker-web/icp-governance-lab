import Debug "mo:core/Debug";
import Char "mo:core/Char";
import D "../build/117/Data";
import R "../behavior117/Response";
assert R.run(D.paths,[])==[];
assert R.envelope(D.paths,[8,0,0,0,0,0])==[];
assert R.envelope(D.paths,[0,0,0,0,-1,0])==[];
assert R.run(D.paths,[0,0,0,20001,0,0])==[];
assert R.run(D.paths,[0,0,10001,0,0,0])==[];
assert R.run(D.paths,[0,1136,0,0,0,10000])[5][5]==1;
assert R.run(D.paths,[0,1137,0,0,0,0])[5][5]== -1;
assert R.run(D.paths,[0,0,0,0,0,10000])[5][4]==9584287;
assert R.run(D.paths,[0,0,0,0,0,10000])[5][7]==243864667;
assert R.envelope(D.paths,D.settings[1])[5][0]==2;
assert R.stocks(D.balances)[2][5]==334;
assert R.providers(D.stats)[5][1]==19;
var chunk="";
for(c in R.serial(D.seal,D.stats,D.balances,D.paths,D.settings).chars()){
 if(c=='\n')chunk#="|" else chunk#=c.toText();
 if(chunk.size()>=240){Debug.print(chunk);chunk:=""}
};
Debug.print(chunk);
