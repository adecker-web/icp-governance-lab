// Exact feasibility for binary questions about one consequence in one context.
#include <algorithm>
#include <bit>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <sstream>
#include <string>
#include <unordered_map>
#include <vector>
#include <unordered_set>
#include <iomanip>
using U=uint64_t;
struct State{U fresh,spent;bool operator==(const State&)const=default;};
struct Hash{
 size_t operator()(State s)const{
  return (s.fresh*0xc6a4a7935bd1e995ULL)^std::rotl(s.spent*0x9e3779b97f4a7c15ULL,27);
 }
};
static int volume(State s,int t){return std::popcount(s.fresh)*(t+1)+std::popcount(s.spent);}
static State child(State s,U keep){return {s.fresh&keep,(s.spent&keep)|(s.fresh&~keep)};}
struct Bounds{int fail=-1,pass=100,move=-1;};
struct Option{int j,rank;State a,b;};
// At depth t the answer tree has at most 2^t leaves. A fresh possibility
// needs t+1 transcripts (pad an early exit), a spent possibility needs one.
// Identical columns and their complements induce the same two subgames.
// A constant column has an answer that leaves the whole state unchanged.
struct Solver{
 U masks[16]{};
 std::unordered_map<State,Bounds,Hash> memo;
 bool feasible(State s,int t){
  U u=s.fresh|s.spent;
  if(std::has_single_bit(u))return true;
  if(t==0||volume(s,t)>(1<<t))return false;
  auto &v=memo[s];
  if(v.pass<=t)return true;
  if(v.fail>=t)return false;
  Option list[16];int n=0;
  for(int j=0;j<16;j++){
   U q=masks[j]&u;
   if(!q||q==u)continue;
   bool dup=false;
   for(int i=0;i<n;i++){U p=masks[list[i].j]&u;if(p==q||p==(q^u)){dup=true;break;}}
   if(dup)continue;
   State a=child(s,q),b=child(s,~q);
   int left=volume(a,t-1),right=volume(b,t-1);
   if(left<right){std::swap(a,b);std::swap(left,right);}
   if(left<=(1<<(t-1)))list[n++]={j,left,a,b};
  }
  std::sort(list,list+n,[](const Option &x,const Option &y){return x.rank!=y.rank?x.rank<y.rank:x.j<y.j;});
  for(int i=0;i<n;i++){
   const auto &o=list[i];
   if(feasible(o.a,t-1)&&feasible(o.b,t-1)){v.pass=t;v.move=o.j;return true;}
  }
  v.fail=t;return false;
 }
 // Export a decision tree and a separate adversarial response for every
 // nonconstant probe in every reachable failure state. A JS verifier with
 // no optimization heuristics replays both certificates.
 void upper(State s,int t){
  if(std::has_single_bit(s.fresh|s.spent))return;
  const auto &v=memo.at(s);
  assert(t>=v.pass&&v.move>=0&&v.move<16);
  std::cout<<std::hex<<v.move;
  upper(child(s,~masks[v.move]),t-1);
  upper(child(s,masks[v.move]),t-1);
 }
 std::unordered_set<State,Hash> seen[19];
 bool fails(State s,int t)const{
  if(std::has_single_bit(s.fresh|s.spent))return false;
  if(t==0||volume(s,t)>(1<<t))return true;
  auto f=memo.find(s);
  return f!=memo.end()&&f->second.fail>=t;
 }
 void lower(State s,int t){
  assert(fails(s,t));
  if(!t||volume(s,t)>(1<<t)||!seen[t].insert(s).second)return;
  U u=s.fresh|s.spent;unsigned code=0;
  for(int j=0;j<16;j++){
   U q=masks[j]&u;
   if(!q||q==u)continue;
   auto a=child(s,~q),b=child(s,q);
   if(!fails(a,t-1)){assert(fails(b,t-1));code|=1u<<j;}
  }
  std::cout<<std::hex<<std::setw(4)<<std::setfill('0')<<code;
  for(int j=0;j<16;j++){
   U q=masks[j]&u;
   if(q&&q!=u)lower(child(s,(code>>j)&1?q:~q),t-1);
  }
 }
};
int main(){
 std::string line;bool emitted=false;
 while(std::getline(std::cin,line)){
  std::stringstream r(line);Solver s;unsigned m;int n=0;
  while(r>>m){
   assert(m<65536&&n<64);
   for(int j=0;j<16;j++)if((m>>j)&1)s.masks[j]|=U(1)<<n;
   n++;
  }
  assert(n>0);
  State root{~U(0)>>(64-n),0};
  int d=0;
  while(!s.feasible(root,d)){++d;assert(d<=18);}
  std::cout<<std::dec<<n<<" "<<d<<" ";
  s.upper(root,d);std::cout<<" ";
  // A single tight lower certificate suffices for the global worst case.
  if(n==62&&!emitted){s.lower(root,d-1);emitted=true;}
  std::cout<<std::endl;
 }
}
