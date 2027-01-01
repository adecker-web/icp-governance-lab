// Offline check against the original specialist decoder. No deployment hooks.
#include "codec.hpp"
#include "../build/p5/positions.hpp"
#include "decision.hpp"
#include "../build/p5/relative.hpp"
#include <cstdio>
#include <cstdlib>
#include <memory>
#include <vector>
using namespace lm;

struct Example {
    char text[1700], evidence[800];
    int differences=0, margins=0;
};

void relativeChoice(State& state, const Transformer& model) {
    int f=state.field, win=0;
    float best=-1e20f, next=best;
    for(int k=0;k<choices[f];++k){
        float z=0;
        if(k+1<choices[f]){
            const auto& w=relative[5*f+k];
            z=w[D];
            for(int d=0;d<D;d++)z+=w[d]*model.hidden[d];
        }
        float score=z+.08f*model.logit(mask[f][k]);
        if(score>best){next=best;best=score;win=k;}
        else if(score>next)next=score;
    }
    float diff=(best-next)*20.f;
    state.gap[f]=diff>255?255:diff>0?u8(diff):0;
    state.advance(win);
}

int main(){
    codec.init();
    char line[3200];
    std::vector<Example> cases;
    while(std::fgets(line,sizeof line,stdin)){
        Example c{};
        if(std::sscanf(line,"%*d %*d %*d\t%1699[^\t]\t%799[^\n]",c.text,c.evidence)!=2)return 2;
        cases.push_back(c);
    }
    #pragma omp parallel for schedule(dynamic)
    for(int i=0;i<int(cases.size());i++){
        auto& c=cases[i];
        auto model=std::make_unique<Transformer>();
        State st{};
        st.begin(c.text,c.evidence);
        for(int f=0;f<3;f++){
            if(st.s.count>=MAX)std::abort();
            while(st.pos<st.s.count){
                model->forward(st.s.tokens[st.pos],st.pos);
                ++st.pos;
            }
            State alt=st;
            choose(st,*model);
            relativeChoice(alt,*model);
            c.differences+=st.emitted[f]!=alt.emitted[f];
            c.margins+=st.gap[f]!=alt.gap[f];
        }
    }
    for(auto& c:cases)std::printf("%d %d\n",c.differences,c.margins);
}
