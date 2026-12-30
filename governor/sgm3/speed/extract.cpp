// Offline teacher-forced extraction for the fixed Phase 23 training set.
// Build against the generated Phase 22 header used by sgm3/lessons.py.
// The deployment and original native implementation do not import this file.
#define FIT
#include "codec.hpp"
#include "../build/p5/positions.hpp"
#include "decision.hpp"
#include <algorithm>
#include <array>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <memory>
#include <numeric>
#include <string>
#include <vector>
#include <omp.h>
using namespace lm;
#ifdef BATCH_VNNI
#include "batch.hpp"
#endif

namespace {
struct Sample {
    Tokens prompt{};
    int end[3]{};
    float features[3][D+6]{};
};
static_assert(sizeof(Sample::features)==3*582*4);
bool parse(const std::string& line,Sample& v){
    // The published lessons have three single-digit labels and two ASCII fields.
    if(line.size()<9||line[1]!=' '||line[3]!=' '||line[5]!='\t')return false;
    auto sep=line.find('\t',6);
    if(sep==std::string::npos||sep<7||sep>6+138||sep+1==line.size()||line.size()>sep+1+128)return false;
    for(size_t j=6;j<line.size();++j)if(j!=sep&&(line[j]<' '||line[j]>'~'))return false;
    State st{};
    st.begin(line.substr(6,sep-6).c_str(),line.c_str()+sep+1);
    for(int f=0;f<3;++f){
        int id=line[2*f]-'0';
        if(id<0||id>=choices[f]||st.s.count>=MAX-1)return false;
        v.end[f]=st.s.count;
        // Only prior reference tokens condition a prediction. Never append the target action.
        if(f<2)st.advance(id);
    }
    v.prompt=st.s;
    return v.prompt.count<MAX;
}
int prefix(const Sample& a,const Sample& b){
    // Recompute at least the final prompt token to recover the first hidden state.
    int n=0,limit=std::min(a.end[0],b.end[0])-1;
    while(n<limit&&a.prompt.tokens[n]==b.prompt.tokens[n])++n;
    return n;
}
void capture(Sample& row,int f,Transformer& model){
    std::memcpy(row.features[f],model.hidden,D*sizeof(float));
    for(int k=0;k<choices[f];++k)row.features[f][D+k]=model.logit(mask[f][k]);
}
}

int main(){
    const auto start=std::chrono::steady_clock::now();
    codec.init();
    std::vector<Sample> rows;
    std::string line;
    std::ios::sync_with_stdio(false);
    while(std::getline(std::cin,line)){
        if(rows.size()>=648||!parse(line,rows.emplace_back())){
            std::cerr<<"Expected at most 648 Phase 23 training rows with valid labels and ASCII inputs\n";
            return 2;
        }
    }
    if(!std::cin.eof()||rows.empty())return 2;
    std::vector<int> order(rows.size());
    std::iota(order.begin(),order.end(),0);
    std::stable_sort(order.begin(),order.end(),[&](int i,int j){
        auto& a=rows[i].prompt;auto& b=rows[j].prompt;
        return std::lexicographical_compare(a.tokens,a.tokens+a.count,b.tokens,b.tokens+b.count);
    });
    int total=0,shared=0;
    #pragma omp parallel reduction(+:total,shared)
    {
        auto model=std::make_unique<Transformer>();
        const Sample* previous=nullptr;
#ifdef BATCH_VNNI
        auto batch=std::make_unique<Batch>();
#endif
        // Static contiguous ranges keep similar prompts together. Each thread
        // owns a cache. Causal attention never consults a position after itself.
        #pragma omp for schedule(static)
        for(size_t i=0;i<order.size();++i){
            auto& row=rows[order[i]];
            int pos=previous?prefix(*previous,row):0;
            total+=row.prompt.count;
            shared+=pos;
#ifdef BATCH_VNNI
            int f=0;
            while(pos<row.prompt.count){
                int n=std::min(Batch::capacity,row.prompt.count-pos);
                batch->forward(*model,row.prompt.tokens+pos,pos,n);
                while(f<3&&row.end[f]<=pos+n){
                    auto& state=batch->output[row.end[f]-pos-1];
                    std::memcpy(model->hidden,state,sizeof state);
                    capture(row,f,*model);
                    ++f;
                }
                pos+=n;
            }
#else
            for(int f=0;f<3;++f){
                for(;pos<row.end[f];++pos)model->forward(row.prompt.tokens[pos],pos);
                capture(row,f,*model);
            }
#endif
            previous=&row;
        }
    }
    for(auto& r:rows)if(std::fwrite(r.features,sizeof r.features,1,stdout)!=1)return 4;
    if(std::fflush(stdout)!=0)return 4;
    std::cerr<<rows.size()<<" rows, "<<total<<" tokens, "<<shared<<" prefix hits, "
             <<std::chrono::duration<double>(std::chrono::steady_clock::now()-start).count()<<" seconds\n";
}
