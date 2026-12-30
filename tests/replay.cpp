#include "../src/work.hpp"
#include <cstdio>
#include <vector>
#include <cstdlib>
using namespace circuit;
static Model m;
int main(int argc,char **argv) {
    u32 d=argc>1?std::atoi(argv[1]):64;
    if(!d||d>MAX_D) return 1;
    std::vector<float> w(parameters(d));
    m.bind(d,w.data());m.reset();
    printf("init %u %u\n",parameters(d),m.fingerprint());
    float loss=0;
    for(u32 i=0;i<n_lm;i++){
        auto r=m.train(task(i,1));
        if(!__builtin_isfinite(r.loss)||r.loss>75) return 2;
        loss+=r.loss;
        if(i%1000==999){printf("lm %u %f %u\n",i+1,loss/1000,m.fingerprint());loss=0;}
    }
    printf("pretrained %u %u\n",n_lm,m.fingerprint());
    for(u32 epoch=0;epoch<4;epoch++) {
        loss=0;
        for(u32 i=0;i<n_train;i++){
            auto r=m.train(task(i,2));
            if(!__builtin_isfinite(r.loss)) return 3;
            loss+=r.loss;
        }
        printf("train %u %f %u\n",epoch+1,loss/n_train,m.fingerprint());
    }
    for(u32 i=0;i<n_test;i++) printf("test %u %.7f\n",i,score(m,test_set[i]));
}
