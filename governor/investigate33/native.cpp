#include "infer.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <vector>
#include <memory>
using namespace lm;
struct Sample{char text[512];float x[2][D];int old,route,action,pos;};
int main(){
 codec.init();
 std::vector<Sample> batch;
 Sample r{};
 while(std::fgets(r.text,sizeof r.text,stdin)){
   r.text[std::strcspn(r.text,"\n")]=0;batch.push_back(r);
 }
 #pragma omp parallel for schedule(dynamic)
 for(unsigned j=0;j<batch.size();j++){
   auto m=std::make_unique<Transformer>();Sample &s=batch[j];investigate::Job st{};
   char *data=std::strchr(s.text,'\t');if(!data)std::abort();
   *data++=0;
   int metric=*data++-'0',state=*data++-'0';
   if(metric<0||metric>5||state<0||state>2)std::abort();
   st.begin(s.text);
   for(int f=0;f<2;f++){
     while(st.pos<st.prompt.count){
       m->forward(st.prompt.tokens[st.pos],st.pos);st.pos++;
     }
#ifdef FIT33
     std::memcpy(s.x[f],m->hidden,D*sizeof(float));
#else
     if(!f){
        s.old=investigate::read(*m,11,6);
        s.route=investigate::read(*m,0,6);
        if(s.route==5||s.route!=metric)state=2;
     }else s.action=investigate::read(*m,6,5);
#endif
     if(!f)st.finish(data,state);
   }
   s.pos=st.pos;
 }
 for(const auto &s:batch){
#ifdef FIT33
   if(std::fwrite(s.x,sizeof(float),2*D,stdout)!=2*D)return 3;
#else
   std::printf("%d %d %d %d\n",s.old,s.route,s.action,s.pos);
#endif
 }
}
