#include "search.hpp"
using u8=unsigned char;
using u32=unsigned;
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
 SYS(msg_reply_data_append) void append(const void*,u32);
 SYS(msg_reply) void reply();
 SYS(certified_data_set) void certify(const void*,u32);
 SYS(data_certificate_present) u32 present();
 SYS(data_certificate_size) u32 cert_size();
 SYS(data_certificate_copy) void cert_copy(void*,u32,u32);
 void digest(const u8*,u32,u8*);
 void* memset(void* p,int c,unsigned long n){auto d=(volatile u8*)p;while(n--)*d++=c;return p;}
}
static verification::Study record;
static u8 hash[32];
static void solve(){
    if(!verification::run(record))__builtin_trap();
    digest(reinterpret_cast<const u8*>(&record),sizeof record,hash);
    certify(hash,32);
}
API("canister_init") void init(){solve();}
API("canister_post_upgrade") void upgrade(){solve();}
static void respond(const void* data,u32 size){
    u8 proof[16384];
    u32 n=present()?cert_size():0;
    if(n>sizeof proof)__builtin_trap();
    if(n)cert_copy(proof,0,n);
    constexpr u8 header[]={68,73,68,76,1,109,123,1,0};
    static_assert(sizeof record+sizeof proof<2097152);
    u32 len=size+n,i=0;
    u8 length[3];
    do{length[i++]=u8((len&127)|(len>127?128:0));len>>=7;}while(len);
    append(header,sizeof header);append(length,i);append(data,size);
    if(n)append(proof,n);
    reply();
}
API("canister_query proof") void proof(){respond(hash,sizeof hash);}
API("canister_query results") void results(){respond(&record,sizeof record);}
