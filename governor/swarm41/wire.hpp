#pragma once
#define SYS(n) __attribute__((import_module("ic0"),import_name(#n)))
#define API(n) extern "C" __attribute__((export_name(n)))
namespace lab {
using u8=unsigned char;using u16=unsigned short;using u32=unsigned int;using u64=unsigned long long;
using i16=short;using i64=long long;
constexpr int Q=48,DIM=576;
struct Input {i16 h[Q][DIM];};
struct Flags {u16 mask[32];};
struct Response {u32 team,stage;Flags flags;u8 bits[Q][12];u16 extra,end;};
static_assert(sizeof(Input)==55296&&sizeof(Flags)==64&&sizeof(Response)==652);
extern "C" {
 SYS(msg_arg_data_size) u32 length();
 SYS(msg_arg_data_copy) void copy(void*,u32,u32);
 SYS(msg_reply_data_append) void append(const void*,u32);
 SYS(msg_reply) void reply();
 void* memset(void* p,int c,unsigned long n){auto b=(volatile u8*)p;while(n--)*b++=u8(c);return p;}
 void* memcpy(void* p,const void* q,unsigned long n){auto b=(volatile u8*)p;auto a=(const volatile u8*)q;while(n--)*b++=*a++;return p;}
}
static u32 envelope(u8 *out,u32 n){
 const u8 h[]={68,73,68,76,1,109,123,1,0};
 for(int i=0;i<9;i++)out[i]=h[i];u32 pos=9;
 do{out[pos++]=u8(n&127)|(n>127?128:0);n>>=7;}while(n);
 return pos;
}
static bool unwrap(void* p,u32 size){
 u8 header[16],received[16];u32 n=envelope(header,size);
 if(length()!=n+size)return false;
 copy(received,0,n);for(u32 k=0;k<n;k++)if(received[k]!=header[k])return false;
 copy(p,n,size);return true;
}
static void output(const void* p,u32 size,const void* cert=nullptr,u32 count=0){
 u8 h[16];u32 n=envelope(h,size+count);
 append(h,n);if(size)append(p,size);if(count)append(cert,count);reply();
}
}
