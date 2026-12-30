// One separately trained five-way head. No voting labels or live-tally inputs.
#define CIRCUIT_CLASSES 5
#define WIDTH_LIMIT 32
#include "../../src/model.hpp"
using namespace circuit;
struct Row {u32 id,label;Field fields[2];};
#include "../build/features.hpp"
static Model model;
static float weights[8*32*32+2050*32];

static void train(){
    model.bind(32,weights);model.reset();
    for(int i=0;i<6;++i)for(auto &r:training)model.train({0,0,r.label,r.fields});
}
static void predict(const Field* fields,u8 *out){
    auto pred=model.forward({0,0,0,fields}).predicted;
    out[0]=u8(pred);out[1]=u8(model.prob[pred]*100+.5f);
}
static void tokens(const u8 *s,u32 size,Field &dest){
    dest.count=0;
    for(u32 i=0;i<size && dest.count<24;){
        u32 h=2166136261u,start=i;
        while(i<size && (s[i]|32)>='a' && (s[i]|32)<='z'){
            h=(h^(s[i]|32))*16777619u; ++i;
        }
        if(start!=i){
            u32 id=h%1023+1,j=0;
            for(;j<dest.count && dest.ids[j]!=id;++j){}
            if(j==dest.count)dest.ids[dest.count++]=u16(id);
        }
        ++i;
    }
    if(!dest.count){dest.ids[0]=0;dest.count=1;}
}
#ifdef __wasm__
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
    SYS(msg_arg_data_size) u32 arg_size();
    SYS(msg_arg_data_copy) void arg_copy(void*,u32,u32);
    SYS(msg_reply_data_append) void append(const void*,u32);
    SYS(msg_reply) void reply();
    SYS(trap) void trap(const char*,u32);
    void *memset(void *ptr,int c,unsigned long n){
        auto p=(volatile u8*)ptr;while(n--)*p++=c;return ptr;
    }
    void *memcpy(void *dst,const void *src,unsigned long n){
        auto p=(volatile u8*)dst;auto q=(const volatile u8*)src;
        while(n--)*p++=*q++;return dst;
    }
}
API("canister_init") void init(){train();}
API("canister_post_upgrade") void upgrade(){train();}
static u8 input[512*1024];
static void require(bool ok){if(!ok)trap("expected vec text",17);}
static u32 read(u32& i,u32 n){
    u32 k=0;
    for(u32 offset=0;offset<=21;offset+=7){
        require(i<n);u32 b=input[i++];k|=(b&127)<<offset;if(!(b&128))return k;
    }
    require(false);return 0;
}
// Canonical Candid encoding of a single vec text. Two bytes per item in reply.
API("canister_query classify") void classify(){
    const u8 prefix[]={68,73,68,76,1,109,113,1,0};
    u32 n=arg_size();require(n>=10 && n<=sizeof input);arg_copy(input,0,n);
    for(u32 k=0;k<sizeof prefix;k++)require(input[k]==prefix[k]);
    u32 i=sizeof prefix,count=read(i,n);require(count<=60);
    u8 out[130]={68,73,68,76,1,109,123,1,0,u8(2*count)};
    for(u32 j=0;j<count;j++){
        u32 len=read(i,n);require(len<=n-i);
        u32 sep=0;while(sep<len && input[i+sep]!=10)sep++;
        Field f[2];tokens(input+i,sep,f[0]);if(sep<len)++sep;
        tokens(input+i+sep,len-sep,f[1]);predict(f,out+10+2*j);i+=len;
    }
    require(i==n);append(out,10+2*count);reply();
}
#else
#include <cstdio>
int main(){
    train();u32 counts[5][5]={};u32 matched=0;
    for(auto &r:holdout){
        u8 result[2];predict(r.fields,result);
        if(result[0]>4||result[1]>100)return 2;
        ++counts[r.label][result[0]];matched+=r.label==result[0];
    }
    printf("Routing task | %u / %zu | fingerprint %u\n",matched,sizeof holdout/sizeof(Row),model.fingerprint());
    for(auto &row:counts){for(u32 c:row)printf("%4u",c);puts("");}
    Field f;tokens((const u8*)"AB 123 ab",9,f);return f.count!=1;
}
#endif
