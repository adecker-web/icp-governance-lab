// Disposable application only. Rows contain seven public Gen 2 output bytes.
// Both versions use one page, a little-endian length and ordered records.
using u32=unsigned;
using u64=unsigned long long;
using u8=unsigned char;
#define SYS(f) __attribute__((import_module("ic0"),import_name(#f)))
#define API(f) extern "C" __attribute__((export_name(f)))
extern "C" {
 SYS(msg_arg_data_size) u32 size();
 SYS(msg_arg_data_copy) void input(void*,u32,u32);
 SYS(msg_reply_data_append) void write(const void*,u32);
 SYS(msg_reply) void reply();
 SYS(stable64_size) u64 pages();
 SYS(stable64_grow) u64 grow(u64);
 SYS(stable64_read) void load(u64,u64,u64);
 SYS(stable64_write) void save(u64,u64,u64);
}
static constexpr u32 maxBytes=190*7;
static u8 row[maxBytes];
static void answer(u32 n){write(&n,4);reply();}
static u32 length(){
 u32 n=0;
 if(pages())load((u32)&n,0,4);
 if(n>maxBytes||n%7)__builtin_trap();
 return n;
}
API("canister_update append") void append(){
 const u32 extra=size();
 u32 n=length();
 if(!extra||extra%7||extra>maxBytes-n)__builtin_trap();
 if(!pages()&&grow(1)!=0)__builtin_trap();
 input(row,0,extra);
 save(n+4,(u32)row,extra);
 n+=extra;
 save(0,(u32)&n,4);
 answer(n/7);
}
API("canister_query records") void records(){
 const u32 n=length();
 if(n)load((u32)row,4,n);
 write(row,n);reply();
}
API("canister_query version") void version(){answer(VERSION);}
#ifdef LIBRARY
// The generated library exports plain functions, never extra IC endpoints.
#include "library.inc"
#endif
