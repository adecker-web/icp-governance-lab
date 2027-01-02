// Same prompt and frozen Gen 2 checkpoint. Return both the answer-position
// activation and the average over the tokens in the clause itself.
#include "codec.hpp"
#include "positions.hpp"
#include <array>
#include <iostream>
#include <memory>
#include <vector>
using namespace lm;
struct Row{Tokens t;int start,end;};
int main(){
    codec.init();
    std::vector<Row> rows;
    std::string s;
    while(std::getline(std::cin,s)){
        if(s.empty()||s.size()>216||s.find('\0')!=s.npos)return 1;
        Row r{};
        r.t.add("Policy clause: "); r.start=r.t.count;
        r.t.add(s.c_str());r.end=r.t.count;
        r.t.add("\nWhich policy question does this address?\nAnswer:");
        if(r.t.count>=MAX||r.end<=r.start)return 2;
        rows.push_back(r);
    }
    if(rows.empty())return 3;
    std::vector<std::array<float,2*D>> out(rows.size());
    #pragma omp parallel for schedule(dynamic)
    for(size_t i=0;i<rows.size();i++){
        auto m=std::make_unique<Transformer>();auto &r=rows[i];
        for(int j=0;j<r.t.count;j++){
            m->forward(r.t.tokens[j],j);
            if(j>=r.start&&j<r.end)for(int k=0;k<D;k++)out[i][D+k]+=m->hidden[k];
        }
        for(int k=0;k<D;k++){out[i][k]=m->hidden[k];out[i][D+k]/=(r.end-r.start);}
    }
    for(auto &v:out)if(!std::cout.write(reinterpret_cast<char*>(v.data()),sizeof v))return 4;
}
