// Exact minimax cost for at most two false reports. Each column is an individual effect.
// A state partitions explanations by the number of contradictions already observed.
#include <array>
#include <bit>
#include <cstdint>
#include <iostream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <vector>
#include <algorithm>
#include <cassert>
using namespace std;
using U=uint32_t;
struct State{
 U fresh,once,twice;
 bool operator==(const State&)const=default;
 U active()const{return fresh|once|twice;}
 State follow(U matches)const{
  return {fresh&matches,(once&matches)|(fresh&~matches),(twice&matches)|(once&~matches)};
 }
};
struct Key{
 size_t operator()(State x)const{
  return size_t(x.fresh)*868331761u ^ size_t(x.once)*6364136223846793005ULL ^ size_t(x.twice)*1442695040888963407ULL;
 }
};
struct Entry{int d,pick;};
struct Solver{
 vector<U> cols;
 U same[25]{};
 unordered_map<State,Entry,Key> memo;
 unordered_set<State,Key> written;
 string moves;
 bool done(U a)const{return !(a&~same[countr_zero(a)]);}
 int depth(State x){
  U a=x.active();
  assert(a);
  if(done(a))return 0;
  if(auto it=memo.find(x);it!=memo.end())return it->second.d;
  Entry best{100,-1};
  for(int j=0;j<(int)cols.size();j++){
   const U m=cols[j];
   if(!(a&m)||!(a&~m))continue;
   int d=1+max(depth(x.follow(m)),depth(x.follow(~m)));
   if(d<best.d)best={d,j};
  }
  assert(best.pick>=0);memo.emplace(x,best);
  return best.d;
 }
 void emit(State x){
  if(done(x.active())||!written.insert(x).second)return;
  int j=memo.at(x).pick;
  moves+=char('0'+j);
  emit(x.follow(~cols[j]));emit(x.follow(cols[j]));
 }
};
int main(){
 string label;int n,bits;
 while(cin>>label>>n>>bits){
  assert(n>1&&n<=25&&bits>0&&bits<=8);
  Solver s;vector<int> targets(n);
  s.cols.resize(bits);
  for(int i=0;i<n;i++){
   int value;cin>>value>>targets[i];
   for(int j=0;j<bits;j++)if(value>>j&1)s.cols[j]|=1u<<i;
  }
  for(int i=0;i<n;i++)for(int j=0;j<n;j++)if(targets[i]==targets[j])s.same[i]|=1u<<j;
  State root{(1u<<n)-1,0,0};
  int worst=s.depth(root);s.emit(root);
  cout<<label<<' '<<worst<<' '<<s.memo.size()<<' '<<s.moves<<endl;
 }
}
