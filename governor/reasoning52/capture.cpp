// Record the inputs and residual output of block 30, after the last row of a language prefix.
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
 std::vector<Tokens> rows;
 while(std::getline(std::cin,s)){
  if(s.empty()||s.size()>138)return 1;
  Tokens p;
  p.tokens[p.count++]=1;p.add("user\nChoose the governance responsibility. ");
  p.add(s.c_str());p.add("\nTopic");
  if(p.count<8||p.count>=MAX)return 2;
  rows.push_back(p);
 }
 if(rows.empty()||rows.size()>512)return 3;
 std::vector<State> result(rows.size());
 #pragma omp parallel for schedule(dynamic)
 for(int i=0;i<(int)rows.size();i++){
  auto m=std::make_unique<Transformer>();
  for(int j=0;j<rows[i].count;j++)m->forward(rows[i].tokens[j],j);
  auto &r=result[i];
  std::memcpy(r.input,m->tap,sizeof r.input);
  std::memcpy(r.residual,m->pre,sizeof r.residual);
  std::memcpy(r.hidden,m->hidden,sizeof r.hidden);
 }
 return std::cout.write((const char*)result.data(),result.size()*sizeof(State))?0:4;
}
