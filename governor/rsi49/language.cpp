// Restrict generation to one of the eight single-byte action tokens A..H.
// Use the actual tied output projection before applying the learned residual.
#include "codec.hpp"
#include "positions.hpp"
#include <array>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <memory>
#include <vector>
using namespace lm;
struct Row {
    char text[256];
    std::array<float,D+8> features;
};
int main() {
    codec.init();
    std::vector<Row> rows;
    Row line{};
    while (std::fgets(line.text,sizeof(line.text),stdin)) {
        line.text[std::strcspn(line.text,"\n")]=0;
        rows.push_back(line);
    }
    if(rows.size()!=48) return 1;
    #pragma omp parallel for schedule(dynamic)
    for(unsigned j=0;j<rows.size();++j) {
        auto &r=rows[j];
        auto model=std::make_unique<Transformer>();
        Tokens t{};
        t.tokens[t.count++]=1;
        t.add("user\nICP review. Pick a check. A permission B ID C balance D budget E evidence F diversity G support H control.\n");
        t.add(r.text);
        t.add("\nCheck:");
        if(t.count>=MAX)std::abort();
        for (int i=0;i<t.count;i++)model->forward(t.tokens[i],i);
        std::memcpy(r.features.data(),model->hidden,sizeof(model->hidden));
        for (int k=0;k<8;k++)r.features[D+k]=model->logit(codec.single['A'+k]);
    }
    for(const auto &r:rows)
        if(std::fwrite(r.features.data(),sizeof(float),D+8,stdout)!=D+8)return 2;
}
