#include "decision.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <vector>
#include <memory>
#ifndef FIT31
#include "heads.hpp"
#endif
using namespace lm;
struct Sample{char text[180];float x[D];int old,action,topic,pos;};
int main(){
    codec.init();
    std::vector<Sample> batch;
    Sample r{};
    while(std::fgets(r.text,sizeof r.text,stdin)){
        r.text[std::strcspn(r.text,"\n")]=0;
        batch.push_back(r);
    }
    #pragma omp parallel for schedule(dynamic)
    for(unsigned j=0;j<batch.size();j++){
        auto m=std::make_unique<Transformer>();
        Sample &s=batch[j];State st{};
        Tokens test{};test.add(s.text);
        if(test.count>=100)std::abort();
        st.begin(s.text,"Economic review. 0 failed. Tests match.");
        for(int f=0;f<3;f++){
            while(st.pos<st.s.count){m->forward(st.s.tokens[st.pos],st.pos);st.pos++;}
            if(f!=2)choose(st,*m);
        }
        if(st.pos>=MAX)std::abort();
#ifdef FIT31
        std::memcpy(s.x,m->hidden,D*sizeof(float));
#else
        s.old=economicAction(*m);s.action=read31(*m,0,3);s.topic=read31(*m,3,6);s.pos=st.pos;
#endif
    }
    for(const auto &s:batch){
#ifdef FIT31
        if(std::fwrite(s.x,sizeof(float),D,stdout)!=D)return 3;
#else
        std::printf("%d %d %d %d\n",s.old,s.action,s.topic,s.pos);
#endif
    }
}
