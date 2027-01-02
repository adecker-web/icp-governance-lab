// Export only the last hidden state, candidate logits and native decisions.
// Use the original reviewer's chosen tokens for the next two fields.
#include "codec.hpp"
#include "../build/p5/positions.hpp"
#include "decision.hpp"
#include <cstdio>
#include <cstdlib>
#include <memory>
#include <vector>
using namespace lm;
struct Packet {
    char text[1700], evidence[800];
    float data[3][584]{};
};
int main(){
    codec.init();
    std::vector<Packet> packets;
    char line[3200];
    while(std::fgets(line,sizeof line,stdin)){
        Packet p{};
        if(std::sscanf(line,"%*d %*d %*d\t%1699[^\t]\t%799[^\n]",p.text,p.evidence)!=2)return 2;
        packets.push_back(p);
    }
    if(packets.size()!=173)return 3;
    #pragma omp parallel for schedule(dynamic)
    for(int i=0;i<int(packets.size());++i){
        auto& p=packets[i];
        auto model=std::make_unique<Transformer>();
        State st{};
        st.begin(p.text,p.evidence);
        for(int f=0;f<3;f++){
            if(st.s.count>=MAX)std::abort();
            while(st.pos<st.s.count){
                model->forward(st.s.tokens[st.pos],st.pos);
                ++st.pos;
            }
            auto& row=p.data[f];
            for(int j=0;j<D;j++)row[j]=model->hidden[j];
            for(int k=0;k<choices[f];++k)row[D+k]=model->logit(mask[f][k]);
            choose(st,*model);
            row[582]=st.emitted[f];
            row[583]=st.gap[f];
        }
    }
    for(auto& p:packets)
        if(std::fwrite(p.data,sizeof p.data,1,stdout)!=1)return 4;
}
