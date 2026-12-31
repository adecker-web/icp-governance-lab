// Reuse the causal SSGI prompt and teacher's actual risk/check predictions.
// No labels, outcomes, IDs or prior recommendations enter this executable.
#include "decision.hpp"
#include "positions.hpp"
#include <algorithm>
#include <iostream>
#include <cstring>
#include <memory>
#include <string>
#include <vector>
#include <array>
#include <cstdlib>
using namespace lm;
struct Record {
    std::string text,context;
    State state{};
    std::array<float,D+3> result{};
};
int main(){
    codec.init();
    std::vector<Record> rows;
    std::string line;
    while(std::getline(std::cin,line)){
        auto j=line.find('\t');
        if(!j||j>400||line.size()<=j+1||line.size()>j+190||
           line.find('\t',j+1)!=std::string::npos||line.find('\0')!=std::string::npos)return 1;
        Record r{line.substr(0,j),line.substr(j+1)};
        r.state.begin(r.text.c_str(),r.context.c_str());
        if(r.state.s.count+14>=MAX)return 2;
        rows.push_back(r);
    }
    if(rows.empty())return 3;
    // The first 25 tokens are shared and contain no proposal content.
    constexpr int prefix=25;
    static Transformer shared;
    for(int i=0;i<prefix;i++)shared.forward(rows[0].state.s.tokens[i],i);
    #pragma omp parallel for schedule(dynamic)
    for(size_t j=0;j<rows.size();j++){
        auto &r=rows[j];auto &s=r.state;
        if(s.s.count<=prefix||std::memcmp(s.s.tokens,rows[0].state.s.tokens,sizeof(u16)*prefix))std::abort();
        auto model=std::make_unique<Transformer>(shared);
        s.pos=prefix;
        for(int f=0;f<3;f++){
            while(s.pos<s.s.count){model->forward(s.s.tokens[s.pos],s.pos);s.pos++;}
            if(f==2){
                std::copy_n(model->hidden,D,r.result.data());
                for(int k=0;k<3;k++)r.result[D+k]=model->logit(mask[2][k]);
            }
            choose(s,*model);
        }
    }
    for(auto &r:rows){
        auto &s=r.state;
        float record[D+12]{};
        std::copy_n(r.result.data(),D+3,record);
        for(int k=0;k<3;k++){
            record[D+3+k]=s.emitted[k];record[D+6+k]=s.gap[k];
        }
        record[D+9]=s.pos;
#ifndef ORIGINAL
        auto flags=evidence::signals(r.text.c_str(),r.context.c_str());
        record[D+10]=flags;
        record[D+11]=evidence::decide(flags,s.emitted[2]);
#endif
        if(!std::cout.write(reinterpret_cast<char*>(record),sizeof record))return 4;
    }
}
