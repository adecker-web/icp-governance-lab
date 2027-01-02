// Last hidden activations of the pinned Gen 2 decoder, before the output projection.
#include "codec.hpp"
#include "positions.hpp"
#include <array>
#include <iostream>
#include <memory>
#include <vector>
using namespace lm;
int main() {
    codec.init();
    std::vector<Tokens> rows;
    std::string line;
    while (std::getline(std::cin,line)) {
        if (line.empty() || line.size()>138 || line.find('\0')!=line.npos) return 1;
        Tokens a;
        a.add("Proposal title: ");
        a.add(line.c_str());
        a.add("\nWhat evidence is needed? Cloud rollout, subnet version or node membership?\nAnswer:");
        if (a.count>=MAX) return 2;
        rows.push_back(a);
    }
    if (rows.empty()) return 3;
    std::vector<std::array<float,D>> out(rows.size());
    #pragma omp parallel for schedule(dynamic)
    for (size_t i=0;i<rows.size();++i) {
        auto model=std::make_unique<Transformer>();
        for (int j=0;j<rows[i].count;j++) model->forward(rows[i].tokens[j],j);
        for (int j=0;j<D;j++) out[i][j]=model->hidden[j];
    }
    for (auto &v:out) if (!std::cout.write(reinterpret_cast<char*>(v.data()),sizeof v)) return 4;
}
