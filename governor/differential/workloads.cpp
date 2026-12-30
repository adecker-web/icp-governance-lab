// MIT. Deterministic synthetic application for isolated PocketIC instances only.
using u8=unsigned char;using u32=unsigned;using u64=unsigned long long;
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
 SYS(global_timer_set) u64 timer(u64);
 SYS(time) u64 now();
 SYS(performance_counter) u64 cost(u32);
 SYS(call_new) void call(const void*,u32,const char*,u32,void(*)(u32),u32,void(*)(u32),u32);
 SYS(call_data_append) void send(const void*,u32);
 SYS(call_perform) u32 perform();
}
static u32 state=0,ticks=0;
static volatile u32 data[64*1024];
static u32 number(){u32 x=0;if(size()==4)input(&x,0,4);return x;}
static void answer(u32 x){write(&x,4);reply();}
API("canister_update store") void store(){
 u32 v=number();
 if(!pages()&&grow(1)!=0){answer(0);return;}
 save(0,(u32)&v,4);answer(v);
}
API("canister_query read") void read(){u32 v=0;if(pages())load((u32)&v,0,4);answer(v);}
API("canister_update compute") void compute(){
 u32 n=number()&65535;volatile u32 a=7;
 u64 begin=cost(0);
 for(u32 i=0;i<n;i++)a=a*1664525u+1013904223u;
 u32 digest=a;u64 used=cost(0)-begin;
 write(&digest,4);write(&used,8);reply();
}
API("canister_update arm") void arm(){ticks=0;timer(now()+u64(1+(number()%8))*1000000000ull);answer(ticks);}
API("canister_global_timer") void ring(){ticks++;}
API("canister_query ticks") void elapsed(){answer(ticks);}
API("canister_update echo") void echo(){answer(number()+1);}
static void done(u32){answer(number());}
static void failed(u32){answer(0);}
API("canister_update forward") void forward(){
 u8 dest[29];u32 v;
 if(size()<=4||size()>33){answer(0);return;}
 input(&v,0,4);input(dest,4,size()-4);
 call(dest,size()-4,"echo",4,done,0,failed,0);
 send(&v,4);if(perform())answer(0);
}
API("canister_update touch") void touch(){
 u32 n=(number()&63)+1,total=0;
 for(u32 i=0;i<n;i++){data[i*1024]=i+1;total+=data[i*1024];}
 answer(total);
}
API("canister_update record") void record(){state=number()*3+11;answer(state);}
API("canister_query result") void result(){answer(state);}
