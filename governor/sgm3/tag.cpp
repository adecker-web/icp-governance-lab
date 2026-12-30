#include <iostream>
#include <string>
#include "evidence.hpp"
int main(){
 std::string text,ctx;
 while(std::getline(std::cin,text,'\t')&&std::getline(std::cin,ctx)){
    unsigned char f[5];measurements(f,text.c_str(),ctx.c_str());
    for(auto v:f)std::cout<<int(v)<<" ";
    auto m=evidence::signals(text.c_str(),ctx.c_str());
    std::cout<<int(m);
    for(int a=0;a<3;a++)std::cout<<" "<<int(evidence::decide(m,a));
    std::cout<<"\n";
 }
}
