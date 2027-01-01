#include "codec.hpp"
#include "positions.hpp"
using namespace lm;
#define EXPORT(n) extern "C" __attribute__((export_name(n)))
extern "C" {
 void *memset(void *ptr,int c,unsigned long n){
    auto p=(volatile u8*)ptr;while(n--)*p++=c;return ptr;
 }
 void *memcpy(void *dst,const void*src,unsigned long n){
    auto p=(volatile u8*)dst;auto q=(const volatile u8*)src;while(n--)*p++=*q++;return dst;
 }
}
static Transformer m;
static char note[139];
static float result[D+2];
EXPORT("init") char *init(){codec.init();return note;}
static int word(const char*s){
 Tokens a;a.add(s);if(a.count!=1)__builtin_trap();return a.tokens[0];
}
static float weight(int token,int j){
 const auto &b=reinterpret_cast<const Block*>(q4+row(D)*token)[j/32];
 return b.d*(int((b.v[j%16]>>(j%32<16?0:4))&15)-8);
}
EXPORT("encode") float *encode(int n){
 if(n<1||n>138)__builtin_trap(); note[n]=0;
 Tokens a;
 a.add("GuestOS release note: ");a.add(note);
 a.add("\nWill any tracked subnet deploy this release within the next 21 rollout days? Reply yes or no.\nAnswer:");
 if(a.count>=MAX)__builtin_trap();
 for(int j=0;j<a.count;j++)m.forward(a.tokens[j],j);
 const int yes=word(" yes"),no=word(" no");
 result[0]=m.logit(yes);result[1]=m.logit(no);
 auto scale=reinterpret_cast<const float*>(q4+V*row(D)+L*layerBytes);
 for(int j=0;j<D;j++){
   if(absf(scale[j])<1.e-10f)__builtin_trap();
   result[2+j]=(m.hidden[j]/scale[j])*(weight(yes,j)-weight(no,j));
 }
 return result;
}
