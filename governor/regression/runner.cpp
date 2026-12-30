// Emit a framed test suite for an independent host WebAssembly engine.
#include <cstdint>
#include <cstdio>
#include <cstdlib>
using u8=uint8_t;
using u32=uint32_t;
static void require(bool b){if(!b)std::abort();}
#define HOST_TEST
#include "fixtures.hpp"
int main(){
    u8 packet[fixtures::requestLen];
    while(std::fread(packet,1,sizeof packet,stdin)==sizeof packet){
        fixtures::runSuite(packet,[](u32 k,u32 size,u8 oldResult,u8 newResult){
            u8 h[11]={u8(k)};
            fixtures::write(h+1,size);h[5]=oldResult;h[6]=newResult;
            fixtures::write(h+7,fixtures::w.n);
            std::fwrite(h,1,sizeof h,stdout);
            std::fwrite(fixtures::w.buf,1,fixtures::w.n,stdout);
        });
    }
}
