// Finite, query-only evaluation. The Wasm contains the inputs and learned parameters,
// never a scoring key, a credentials store, a source feed, or a public update method.
#include "decision.hpp"
#include "../build/p5/positions.hpp"
#include "questions.hpp"
using namespace lm;
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
 SYS(msg_reply_data_append) void append(const void*,u32);
 SYS(msg_reply) void reply();
 SYS(performance_counter) u64 counter(u32);
 SYS(time) u64 clock_ns();
 SYS(global_timer_set) u64 schedule(u64);
 SYS(certified_data_set) void certify(const void*,u32);
 SYS(data_certificate_present) u32 present();
 SYS(data_certificate_size) u32 cert_size();
 SYS(data_certificate_copy) void cert_copy(void*,u32,u32);
 void* memset(void* p,int c,unsigned long n){auto d=(volatile u8*)p;while(n--)*d++=c;return p;}
 void* memcpy(void* p,const void* q,unsigned long n){auto d=(volatile u8*)p;auto s=(const volatile u8*)q;while(n--)*d++=*s++;return p;}
}
static State job;
static Transformer model;
constexpr u32 count=sizeof inputs/sizeof inputs[0];
static_assert(count<=64&&count>0);
static u8 record[32]; // 2 bits per raw choice + 2 bits per final choice. Zero means unavailable.
static u32 completed,ticks;
static u64 opened,spent;
static const u64 lifetime=7200ULL*1000000000ULL;
static void boot(){
 codec.init();opened=clock_ns();certify(record,32);schedule(opened+1000000);
}
API("canister_init") void init(){boot();}
API("canister_post_upgrade") void upgrade(){boot();}
API("canister_global_timer") void tick(){
 if(completed>=count||clock_ns()-opened>=lifetime||++ticks>count*40)return;
 // Yield below the per-task limit, including between cases. No timer remains after completion.
 do{
   const auto &r=inputs[completed];
   if(!job.s.count)job.begin(r[0],r[1]);
   if(job.pos>=job.s.count||job.s.count>MAX)return;
   model.forward(job.s.tokens[job.pos],job.pos);
   if(++job.pos==job.s.count){
     choose(job,model);
     if(job.field==3){
       auto raw=job.emitted[2];
       auto val=evidence::decide(evidence::signals(r[0],r[1]),raw);
       record[completed/2]|=u8(((raw+1)|((val+1)<<2))<<(4*(completed%2)));
       completed++;job=State{};certify(record,32);
       if(completed>=count)break;
     }
   }
 }while(counter(0)<27000000000ULL);
 spent+=counter(0);
 if(completed<count&&ticks<count*40&&clock_ns()-opened<lifetime)schedule(clock_ns()+1000000);
}
API("canister_query progress") void progress(){
 // The IC makes the certificate available only during a certified query.
 // Its certified_data leaf authenticates the first 32 bytes, not telemetry.
 u8 proof[12288];
 u32 n=present()?cert_size():0;
 if(n>sizeof proof)n=0;
 if(n)cert_copy(proof,0,n);
 const u8 h[]={68,73,68,76,1,109,123,1,0};
 const u32 total=56+n;
 const u8 length[]={u8((total&127)|(total>=128?128:0)),u8(total>>7)};
 append(h,sizeof h);append(length,total>=128?2:1);
 append(record,32);append(&completed,4);append(&ticks,4);append(&opened,8);append(&spent,8);
 if(n)append(proof,n);
 reply();
}
