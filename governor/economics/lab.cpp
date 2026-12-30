#include "model.hpp"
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
}
static economic::Study study;
static void evaluate(){
    if(!economic::run(study))__builtin_trap();
    u8 hash[32];
    digest(reinterpret_cast<const u8*>(&study),sizeof study,hash);
    certify(hash,32);
}
API("canister_init") void init(){ evaluate(); }
API("canister_post_upgrade") void upgrade(){ evaluate(); }
API("canister_query study") void get(){
    u8 proof[16384];
    u32 n=present()?cert_size():0;
    if(n>sizeof proof)__builtin_trap();
    if(n)cert_copy(proof,0,n);
    constexpr u8 head[]={68,73,68,76,1,109,123,1,0};
    const u32 len=sizeof study+n;
    static_assert(sizeof study>=16384&&sizeof study+sizeof proof<2097152);
    const u8 count[]={u8((len&127)|128),u8(((len>>7)&127)|128),u8(len>>14)};
    append(head,sizeof head); append(count,sizeof count);
    append(&study,sizeof study);
    if(n)append(proof,n);
    reply();
}
