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
   Tokens t{};p40::prompt(t,s);
   for(int i=0;i<t.count;i++)model->forward(t.tokens[i],i);
   r.tokens=t.count;
#ifdef EMBED40
   std::memcpy(r.h,model->hidden,sizeof r.h);
#else
   for(int k=0;k<256;k++)r.bits[k/8]|=p40::review(*model,k)<<(k%8);
   r.intent=p40::classify(*model,p40::oldHead);r.action=p40::classify(*model,p40::newHead);
#endif
 }
 for(auto& r:rows){
#ifdef EMBED40
   if(std::fwrite(r.h,sizeof(float),D,stdout)!=D)return 3;
#else
   std::printf("%d %d %d ",r.intent,r.action,r.tokens); for(auto v:r.bits)std::printf("%02x",v);std::puts("");
#endif
 }
}
