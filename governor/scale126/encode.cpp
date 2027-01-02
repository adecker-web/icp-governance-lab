// Use the same frozen decoder and BPE as the original specialist.
#include "codec.hpp"
#include "positions.hpp"
#include <cstdio>
#include <memory>
#include <vector>
#include <string>
#include <iostream>
#include <cstring>
using namespace lm;
struct Row {Tokens in;float x[D];};
int main(){
 codec.init();
 for(char c='A';c<='F';c++){
  char letter[]={' ',c,0};Tokens tok;tok.add(letter);
  if(tok.count!=1)return 2;
  std::printf("%d ",int(tok.tokens[0]));
 }
 std::puts("");
 std::vector<Row> rows;
 for(std::string s;std::getline(std::cin,s);){
  auto &r=rows.emplace_back();r.in.add(s.c_str());
  if(r.in.count==0||r.in.count>=MAX)return 3;
  std::printf("%d ",r.in.count);
 }
 std::puts("");std::fflush(stdout);
 #pragma omp parallel for schedule(dynamic)
 for(unsigned i=0;i<rows.size();i++){
  auto &r=rows[i];auto m=std::make_unique<Transformer>();
  for(int j=0;j<r.in.count;j++)m->forward(r.in.tokens[j],j);
  std::memcpy(r.x,m->hidden,D*sizeof(float));
 }
 for(auto &r:rows)if(std::fwrite(r.x,sizeof r.x,1,stdout)!=1)return 4;
}
