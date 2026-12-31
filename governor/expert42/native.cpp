#include "infer.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <vector>
#include <memory>
using namespace lm;
struct Row {char text[256];float h[D];int tokens,intent,action;unsigned char bits[32];};
int main(){
 codec.init();
 std::vector<Row> rows;
 Row row{};
 while(std::fgets(row.text,sizeof row.text,stdin)){
   row.text[std::strcspn(row.text,"\n")]=0;rows.push_back(row);
 }
 #pragma omp parallel for schedule(dynamic)
 for(unsigned j=0;j<rows.size();j++){
   Row& r=rows[j];
   char *s=std::strchr(r.text,'\t');if(!s)std::abort();
   *s++=0;
   auto model=std::make_unique<Transformer>();
   Tokens t{};p42::prompt(t,s,r.text[0]=='1');
   for(int i=0;i<t.count;i++)model->forward(t.tokens[i],i);
   r.tokens=t.count;
   std::memcpy(r.h,model->hidden,sizeof r.h);
 }
 for(auto& r:rows){
   if(std::fwrite(r.h,sizeof(float),D,stdout)!=D)return 3;
 }
}
