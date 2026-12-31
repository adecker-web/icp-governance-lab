#include "infer.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <vector>
#include <memory>
using namespace lm;
struct Sample{char text[512];float x[2][D];int route,action,pos;};
int main(){
 codec.init();
 std::vector<Sample> batch;
 Sample r{};
 while(std::fgets(r.text,sizeof r.text,stdin)){
   r.text[std::strcspn(r.text,"\n")]=0;batch.push_back(r);
 }
 #pragma omp parallel for schedule(dynamic)
 for(unsigned j=0;j<batch.size();j++){
   auto m=std::make_unique<Transformer>();Sample &s=batch[j];audit::Job st{};
   char *data=std::strchr(s.text,'\t');if(!data)std::abort();
   *data++=0;st.begin(s.text,data);
   for(int f=0;f<2;f++){
     while(st.pos<(f?st.prompt.count:st.split)){
       m->forward(st.prompt.tokens[st.pos],st.pos);st.pos++;
     }
#ifdef FIT32
     std::memcpy(s.x[f],m->hidden,D*sizeof(float));
#else
     if(!f)s.route=audit::read(*m,0,6);
     else s.action=audit::read(*m,6,3);
#endif
   }
   s.pos=st.pos;
 }
 for(const auto &s:batch){
#ifdef FIT32
   if(std::fwrite(s.x,sizeof(float),2*D,stdout)!=2*D)return 3;
#else
   std::printf("%d %d %d\n",s.route,s.action,s.pos);
#endif
 }
}
