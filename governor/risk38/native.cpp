#include "infer.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <vector>
#include <memory>
using namespace lm;
struct Row {char text[256];float h[D];int tokens,intent,action;};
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
   Tokens t{};p38::prompt(t,s);
   for(int i=0;i<t.count;i++)model->forward(t.tokens[i],i);
   r.tokens=t.count;
#ifdef EMBED38
   std::memcpy(r.h,model->hidden,sizeof r.h);
#else
   auto result=p38::predict(*model,std::atoi(r.text));
   r.intent=result.intent;r.action=result.action;
#endif
 }
 for(auto& r:rows){
#ifdef EMBED38
   if(std::fwrite(r.h,sizeof(float),D,stdout)!=D)return 3;
#else
   std::printf("%d %d %d\n",r.intent,r.action,r.tokens);
#endif
 }
}
