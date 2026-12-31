// Reference continuation. Each three-token branch runs to completion before
// starting another branch, unlike the round-robin IC worker.
#include "fork.hpp"
#include "../build/p5/positions.hpp"
#include <cstdio>
using namespace lm;
int main(){
 codec.init();Tokens t{};p40::context(t);
 auto m=new Transformer;
 for(int j=0;j<t.count;j++)m->forward(t.tokens[j],j);
 std::printf("%d\n",t.count);
 for(int i=0;i<256;i++){
    int flag;if(std::scanf("%d",&flag)!=1)return 2;
    for(int k=0;k<3;k++)m->forward(p40::suffix(i,k,flag),t.count+k);
    std::printf("%u\n",p40::marker(*m));
 }
 delete m;
}
