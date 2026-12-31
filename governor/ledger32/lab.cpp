// Finite, query-only evaluation. The Wasm contains the inputs and learned parameters,
// never a scoring key, a credentials store, a source feed, or a public update method.
#include "infer.hpp"
#include "../build/p5/positions.hpp"
#include "rules.hpp"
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
 void digest(const u8*,u32,u8*);
 void* memset(void* p,int c,unsigned long n){auto d=(volatile u8*)p;while(n--)*d++=c;return p;}
 void* memcpy(void* p,const void* q,unsigned long n){auto d=(volatile u8*)p;auto s=(const volatile u8*)q;while(n--)*d++=*s++;return p;}
}
static audit::Job job;
static Transformer model;
constexpr u32 count=sizeof claims32/sizeof claims32[0];
static_assert(count==42);
struct Record{
 u8 pins[32],tip[32];
 u16 decisions[count];
};
static_assert(sizeof(Record)==148);
static Record record;
static void publish(){
 u8 hash[32];
 digest(reinterpret_cast<const u8*>(&record),sizeof record,hash);
 certify(hash,32);
}
static u32 completed,ticks;
static u64 opened,spent;
static const u64 lifetime=7200ULL*1000000000ULL;
static void boot(){
 codec.init();opened=clock_ns();
 for(unsigned i=0;i<32;i++){
    record.pins[i]=pins32[i];record.tip[i]=tip32[i];
 }
 publish();schedule(opened+1000000);
}
API("canister_init") void init(){boot();}
API("canister_post_upgrade") void upgrade(){boot();}
API("canister_global_timer") void tick(){
 if(completed>=count||clock_ns()-opened>=lifetime||++ticks>count*40)return;
 // Yield below the per-task limit, including between cases. No timer remains after completion.
 do{
   const auto &r=claims32[completed];
   if(!job.prompt.count)job.begin(r.text,r.data);
   if(job.pos>=job.prompt.count)return;
   model.forward(job.prompt.tokens[job.pos],job.pos);
   if(++job.pos==job.split)job.route=audit::read(model,0,6);
   if(job.pos==job.prompt.count){
     const int direct=audit::read(model,6,3);
     const auto v=audit::check(r,blocks32,sizeof blocks32/sizeof blocks32[0],job.route);
     record.decisions[completed]=1+job.route+(direct<<3)+(v.routed<<5)+(v.typed<<7)+(v.joint<<9);
     completed++;job=audit::Job{};publish();
     if(completed>=count)break;
   }
 }while(counter(0)<27000000000ULL);
 spent+=counter(0);
 if(completed<count&&ticks<count*40&&clock_ns()-opened<lifetime)schedule(clock_ns()+1000000);
}
API("canister_query progress") void progress(){
 // The IC makes the certificate available only during a certified query.
 // Its certified_data leaf authenticates the 148-byte record, not telemetry.
 u8 proof[12288];
 u32 n=present()?cert_size():0;
 if(n>sizeof proof)n=0;
 if(n)cert_copy(proof,0,n);
 const u8 h[]={68,73,68,76,1,109,123,1,0};
 const u32 total=sizeof record+24+n;
 const u8 length[]={u8((total&127)|(total>=128?128:0)),u8(total>>7)};
 append(h,sizeof h);append(length,total>=128?2:1);
 append(&record,sizeof record);append(&completed,4);append(&ticks,4);append(&opened,8);append(&spent,8);
 if(n)append(proof,n);
 reply();
}
