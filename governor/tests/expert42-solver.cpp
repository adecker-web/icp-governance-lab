// Exercise the same C++ arithmetic used by the canister with new inputs.
#include <cstdio>
#include <cstdint>
using u64=uint64_t;using u8=uint8_t;using u16=uint16_t;using i64=int64_t;using i16=int16_t;
constexpr int DIM=576;
static const i16 router[13][577]={};
static const u8 tools[54][3]={};
static const int operands[54][38]={};
#include "../expert42/solve.hpp"
int main(){
 int x[38];
 while(std::fread(x,sizeof(int),38,stdin)==38){
   for(int k=0;k<12;k++){
     auto v=solve(k,x);
     if(std::fwrite(&v,sizeof v,1,stdout)!=1)return 1;
   }
 }
 return 0;
}
