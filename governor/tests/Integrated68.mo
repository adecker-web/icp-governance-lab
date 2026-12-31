import S "../integrated68/Safety";
import R "../integrated68/Rules";
assert R.trials()==[24,144,72,0];
assert S.recover([10001,20020],[],[20020,10001,10001],1)==[1,1,0,2,21,9999,9980,10000,10000,1];
assert S.recover([10001,20020],[],[10001,20020,10002],0)[0]==2;
assert S.recover([10001,20020],[10001],[],0)[0]==2;
let good="150001 1798761602 aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa 0000000000 00";
assert R.valid(good,1798761602);
assert not R.valid(good,1798761601);
assert not R.valid(good#" 00",1798761602);
var k=0;
while(k < 240){
 let r=S.drill(k/10,k%10);
 assert r.size()==10;
 k+=1
};
