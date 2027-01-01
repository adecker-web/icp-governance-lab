import M "../meaning70/Meaning";
import D "../build/70/Source";
let w=M.learn(D.count,D.samples);
assert w.size()==24;
for((k,b,go) in D.samples.values()){
  assert (w[k]==4 or w[k]== -4) and (go==(b!=(w[k] > 0)))
};
assert M.learn(1,[(0,false,true),(0,true,true)])[0]==0;
assert M.learn(1,[(0,false,true)])[0]==0;
assert M.interpret([[0,1],[1,2],[1,1]],w,true)==1;
assert M.interpret([[0,1],[1,1],[1,2]],w,true)==0;
assert M.interpret([[1,2]],w,true)==2;
assert M.interpret([[0,2],[2,0]],w,true)==2;
assert M.interpret([[0,3]],w,false)==2;
assert M.source([1000,70,1],D.book)==0;
assert M.source([1007,70,1],D.book)==1;
assert M.source([1008,70,1],D.book)==2;
assert M.source([1000,71,1],D.book)==2;
assert M.source([1000,70,2],D.book)==2;
assert M.source([1012,70,1],D.book)==2;
assert M.source([1009,70,1],D.book)==2;
assert M.source([0,0,0],D.book)==2;
assert M.source([1003,70,1],D.book)==0;
