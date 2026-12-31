import B "../forecast63/Book";
import M "../forecast63/Model";
import Debug "mo:core/Debug";

let initial:Nat=1798747200;
let prior:B.Filing={id=100;at=initial-5*86400;topic=8};
let s=B.start(initial);
assert B.scan(s,[prior],false,initial,initial);
assert s.items.size()==2;
let prefix=s.wire;
assert not B.scan(s,[prior],true,initial+600,initial+600);
assert s.wire==prefix;
let a:B.Filing={id=101;at=initial+21600;topic=12};
let b:B.Filing={id=102;at=initial+21601;topic=17};
let c:B.Filing={id=103;at=initial+21605;topic=8};
var clock=initial+3600;
while (clock <= initial+604800+3600) {
  let page=if(clock < initial+21600) [prior] else if(clock==initial+21600) [a,prior] else [c,b,a,prior];
  ignore B.scan(s,page,true,clock,clock);
  if(clock==initial+21600) assert s.items[0].cursor==0;
  if(clock==initial+25200){
    assert s.items[0].cursor==1 and s.items[0].first==?a;
    assert s.items[1].first==?b
  };
  if(clock==initial+604800) assert s.counts==[0,0];
  clock+=3600
};
assert s.counts==[1,1] and s.missed==0;
ignore B.scan(s,[c,b,a,prior],true,clock+8000,clock+8000);
assert s.missed==1;
assert s.items[0].lost;
assert M.bin(604800)==3 and M.bin(604801)==4;
assert B.constrain([2,3,4,0,1],[1,4,1,4,0])==[1,4,1,3,1];
let gap=B.start(initial);
ignore B.scan(gap,[prior],false,initial,initial);
ignore B.scan(gap,[c,b],false,initial+86400,initial+86400);
assert gap.missed==1 and gap.items[0].lost and gap.items[0].cursor==1;
ignore B.scan(gap,[c,b],true,initial+604800+600,initial+604800+600);
assert gap.counts==[0,0];
Debug.print(s.wire);
Debug.print(gap.wire);
