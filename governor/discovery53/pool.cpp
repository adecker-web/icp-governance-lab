// Pool the last feed-forward inputs and outputs over the instruction tokens.
#include "codec.hpp"
#include "positions.hpp"
#include <array>
#include <cstring>
#include <iostream>
#include <memory>
#include <string>
#include <vector>
using namespace lm;
struct State {float input[FF],residual[D],hidden[D];};
int main(){
 codec.init();
 std::string s;
 std::vector<Tokens> rows;std::vector<int> start;
 while(std::getline(std::cin,s)){
  if(s.empty()||s.size()>138)return 1;
  Tokens p;
  p.tokens[p.count++]=1;p.add("user\nRead the payment condition. ");
  auto at=s.find(". ");
  if(at==s.npos)return 2;
  p.add(s.substr(0,at+1).c_str());
  start.push_back(p.count);
  p.add(s.substr(at+1).c_str());
  if(p.count<8||p.count>=MAX)return 2;
  rows.push_back(p);
 }
 if(rows.empty()||rows.size()>512)return 3;
 std::vector<State> result(rows.size());
 #pragma omp parallel for schedule(dynamic)
 for(int i=0;i<(int)rows.size();i++){
  auto m=std::make_unique<Transformer>();
  auto &r=result[i];
  for(int j=0;j<rows[i].count;j++){
   m->forward(rows[i].tokens[j],j);
   if(j<start[i])continue;
   float scale=1.f/(rows[i].count-start[i]);
   for(int d=0;d<FF;d++)r.input[d]+=m->tap[d]*scale;
   for(int d=0;d<D;d++){
    r.residual[d]+=m->pre[d]*scale;
    r.hidden[d]+=m->hidden[d]*scale;
   }
  }
 }
 return std::cout.write((const char*)result.data(),result.size()*sizeof(State))?0:4;
}
