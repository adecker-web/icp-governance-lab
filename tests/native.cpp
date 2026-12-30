#include "../src/model.hpp"
#include <cstdio>
#include <cmath>
#include <vector>
#include <cassert>
#include <cstdlib>
using namespace circuit;
static Model net;
void check() {
    for(int i=0;i<=1000;i++){
        float x=i*(-0.02f);
        assert(std::abs(exp_neg(x)/std::exp(x)-1)<2e-6f);
        assert(std::abs(nll(std::exp(x))+x)<3e-6f);
    }
    // Central differences for every weight of a miniature model.
    constexpr u32 d=8;
    std::vector<float> w(parameters(d));
    net.bind(d,w.data()); net.reset();
    auto start=w; auto s=example(1,false); net.forward(s); net.backward(s,1);
    auto updated=w;
    for(u32 i=0;i<w.size();i++) w[i]=start[i];
    float err=0,mag=0,peak=0;
    for(u32 i=0;i<w.size();i++) {
        const float delta=0.001f;
        w[i]=start[i]+delta; float a=net.forward(s).loss;
        w[i]=start[i]-delta; float b=net.forward(s).loss;
        w[i]=start[i];
        float g=(a-b)/(2*delta), back=start[i]-updated[i];
        float diff=std::abs(g-back);
        if(diff>peak) peak=diff;
        mag+=back*back; err+=diff*diff;
    }
    printf("%zu weights | gradient L2 error %.6f | max absolute error %.6f\n",w.size(),sqrt(err/mag),peak);
    assert(sqrt(err/mag)<0.015 && peak<0.003);
    for(u32 i=0;i<12;i++) for(u32 j=0;j<4;j++) {
        auto t=example(i,false),v=example(j,true);
        assert(t.first!=v.first || t.second!=v.second);
    }
}
int main(int argc,char **argv) {
    check();
    u32 d=argc>1?std::atoi(argv[1]):128;
    u32 steps=argc>2?std::atoi(argv[2]):192;
    if(!d||d>MAX_D||steps>10000) return 2;
    std::vector<float> w(parameters(d));
    net.bind(d,w.data()); net.reset();
    for(u32 i=0;i<=steps;i++){
        if(i==0||i==steps||i==4||i==12||i==48) {
            double loss=0; u32 hits=0;
            for(u32 j=0;j<4;j++) {
                auto s=example(j,true); auto r=net.forward(s);
                loss+=r.loss; hits+=(r.predicted==s.target);
            }
            printf("d=%u p=%u step=%u heldout=%.6f correct=%u/4 fp=%u\n",d,parameters(d),i,loss/4,hits,net.fingerprint());
            if(argc==1 && i==steps) assert(hits==4 && loss/4<0.5);
        }
        if(i<steps) net.train(example(i,false));
    }
}
