#include "codec.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
#include <cstring>
#include <cstdlib>
using namespace lm;
#include "decision.hpp"
#include <vector>
#include <memory>
struct Row{int label[3];char text[1700],evidence[800];float features[3][D+6];State st;};
int batch(){
    std::vector<Row> rows;
    char line[3200];
    while(std::fgets(line,sizeof line,stdin)){
        Row r{};
        if(std::sscanf(line,"%d %d %d\t%1699[^\t]\t%799[^\n]",&r.label[0],&r.label[1],&r.label[2],r.text,r.evidence)!=5)return 2;
        rows.push_back(r);
    }
    #pragma omp parallel for schedule(dynamic)
    for(unsigned j=0;j<rows.size();j++){
        auto &r=rows[j];State &st=r.st;
        auto m=std::make_unique<Transformer>();
        st.begin(r.text,r.evidence);
        for(int f=0;f<3;f++){
            while(st.pos<st.s.count){m->forward(st.s.tokens[st.pos],st.pos);st.pos++;}
#ifdef FIT
            if(r.label[f]<0||r.label[f]>=choices[f])std::abort();
            std::memcpy(r.features[f],m->hidden,D*sizeof(float));
            for(int k=0;k<choices[f];k++)r.features[f][D+k]=m->logit(mask[f][k]);
            st.advance(r.label[f]);
#else
            choose(st,*m);
#endif
        }
        if(st.pos>=MAX)std::abort();
    }
    for(const auto&r:rows){
#ifdef FIT
        if(std::fwrite(r.features,sizeof r.features,1,stdout)!=1)return 4;
#else
        const auto&s=r.st;
        std::printf("%u %u %u %u %u %u %u\n",s.emitted[0],s.emitted[1],s.emitted[2],s.gap[0],s.gap[1],s.gap[2],s.pos);
#endif
    }
    return 0;
}
int main(int argc,char**argv){
    codec.init();
    if(argc>1&&std::strcmp(argv[1],"complete")==0){
        static Transformer m;
        Tokens s;s.add(argc>2?argv[2]:"The capital of France is");
        if(!s.count)return 2;
        for(int p=0;p<s.count;p++)m.forward(s.tokens[p],p);
        for(int j=0;j<18&&s.count<MAX;j++){
            int tok=m.greedy();if(tok<=2)break;
            std::fwrite(codec.words[tok],1,codec.lengths[tok],stdout);m.forward(tok,s.count++);
        }
        std::puts("");return 0;
    }
    return batch();
}
