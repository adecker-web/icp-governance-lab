// Run the complete Gen 2 transformer. Export next-token logits and an
// approximate Jacobian for the final RMS scale (straight-through q13).
#include "codec.hpp"
#include "positions.hpp"
#include <array>
#include <cmath>
#include <iostream>
#include <memory>
#include <vector>
using namespace lm;
static int word(const char* s) {
    Tokens a; a.add(s);
    if(a.count!=1) std::abort();
    return a.tokens[0];
}
static float weight(int token,int j) {
    const auto &b=reinterpret_cast<const Block*>(q4+row(D)*token)[j/32];
    return b.d*(int((b.v[j%16] >> (j%32<16?0:4)) & 15)-8);
}
int main() {
    codec.init();
    const int yes=word(" yes"),no=word(" no");
    const auto* scale=reinterpret_cast<const float*>(q4+V*row(D)+L*layerBytes);
    std::vector<Tokens> rows;
    std::string line;
    while(std::getline(std::cin,line)){
        if(line.empty()||line.size()>138||line.find('\0')!=line.npos)return 1;
        Tokens a;
        a.add("GuestOS release note: ");a.add(line.c_str());
        a.add("\nWill any tracked subnet deploy this release within the next 21 rollout days? Reply yes or no.\nAnswer:");
        if(a.count>=MAX)return 2;
        rows.push_back(a);
    }
    if(rows.empty())return 3;
    std::vector<std::array<float,D+2>> results(rows.size());
    #pragma omp parallel for schedule(dynamic)
    for(size_t i=0;i<rows.size();i++){
        auto model=std::make_unique<Transformer>();
        for(int j=0;j<rows[i].count;j++)model->forward(rows[i].tokens[j],j);
        auto &a=results[i];
        a[0]=model->logit(yes);a[1]=model->logit(no);
        for(int j=0;j<D;j++){
            if(std::abs(scale[j])<1.e-10f)std::abort();
            a[j+2]=(model->hidden[j]/scale[j])*(weight(yes,j)-weight(no,j));
        }
    }
    for(auto &a:results)if(!std::cout.write(reinterpret_cast<char*>(a.data()),sizeof a))return 4;
}
