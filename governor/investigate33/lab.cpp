// Finite, query-only evaluation. The Wasm contains the inputs and learned parameters,
// never a scoring key, a credentials store, or a public update method.
#include "infer.hpp"
#include "../build/p5/positions.hpp"
#include "plans.hpp"
using namespace lm;
#define SYS(name) __attribute__((import_module("ic0"),import_name(#name)))
#define API(name) extern "C" __attribute__((export_name(name)))
extern "C" {
 SYS(msg_arg_data_size) u32 arg_size();
 SYS(msg_arg_data_copy) void arg_copy(void*,u32,u32);
 SYS(call_new) void call(const void*,u32,const char*,u32,void(*)(u32),u32,void(*)(u32),u32);
 SYS(call_data_append) void send(const void*,u32);
 SYS(call_perform) u32 perform();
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
#include "anchor.hpp"
#include "chain.hpp"
#include "questions.hpp"
static investigate::Job job;
static Transformer model;
static bool hasFinding;
static proposals::Set worlds[12];
constexpr u32 count=sizeof cases33/sizeof cases33[0];
static_assert(count==40);
struct Decision{u8 old,route,finding,action,guarded,done,pad[2];long long value;};
struct Record{
 u8 pins[32],tip[32],table[32],plans[32];
 u32 state,attempts,worldsDone,verified;
 Decision decisions[count];
};
static_assert(sizeof(Record)==784);
static Record record;
static u32 completed,ticks;
static u64 opened,spent;
static u8 raw[512*1024];
static const u64 lifetime=7200ULL*1000000000ULL;
static void publish(){
 u8 hash[32];
 digest(reinterpret_cast<const u8*>(&record),sizeof record,hash);certify(hash,32);
}
static void wake(){schedule(clock_ns()+1000000);}
static void boot(){
 codec.init();opened=clock_ns();
 for(u32 i=0;i<32;i++)record.pins[i]=pins33[i];
 publish();wake();
}
static void failed(u32){
 record.state=3;publish();
 if(record.attempts<3)schedule(clock_ns()+3000000000ULL);
}
static void received(u32){
 const u32 n=arg_size();
 record.state=4;
 if(n&&n<=sizeof raw){
   arg_copy(raw,0,n);
   if(chain::authenticate(raw,n,record.table)){
     for(u32 i=0;i<32;i++)record.tip[i]=tip33[i];
     record.verified=range33;record.state=1;wake();
   }
   memset(raw,0,n);
 }
 publish();
}
static void fetch(){
 static const u8 ledger[]={0,0,0,0,0,0,0,2,1,1};
 static const char method[]="query_encoded_blocks";
 record.attempts++;record.state=0;publish();
 call(ledger,sizeof ledger,method,sizeof(method)-1,received,0,failed,0);
 send(request33,sizeof request33);
 if(perform())failed(0);
}
API("canister_init") void init(){boot();}
API("canister_post_upgrade") void upgrade(){boot();}
API("canister_global_timer") void tick(){
 if(completed>=count||clock_ns()-opened>=lifetime||++ticks>count*40||record.state==4)return;
 if(record.state==3){if(record.attempts<3)fetch();return;}
 if(record.state==1&&record.worldsDone<12){
   const auto w=record.worldsDone;
   proposals::search(worlds[w],w);
   if(++record.worldsDone==12)digest(reinterpret_cast<const u8*>(worlds),sizeof worlds,record.plans);
   publish();wake();return;
 }
 do{
   const auto& c=cases33[completed];
   if(!job.prompt.count)job.begin(c.text);
   if(job.pos<job.prompt.count){model.forward(job.prompt.tokens[job.pos],job.pos);job.pos++;}
   if(job.pos==job.prompt.count){
     if(job.route<0){
       job.route=investigate::read(model,0,6);job.old=investigate::read(model,11,6);
       // One fixed read serves all overlapping investigations. Send no prompts or labels.
       if(!record.verified){fetch();return;}
     }
     if(record.verified!=range33||record.worldsDone!=12)return;
     const auto audit=chain::check(c,job.route);
     if(!hasFinding){
       hasFinding=true;
       job.finish(c.brief,audit.verdict);
     }else{
       const int act=investigate::read(model,6,5);
       const int guarded=audit.verdict?audit.verdict-1:act;
       record.decisions[completed]={u8(job.old),u8(job.route),u8(audit.verdict),u8(act),u8(guarded),1,{0,0},audit.value};
       hasFinding=false;completed++;job=investigate::Job{};
       if(completed==count)record.state=2;
       publish();if(completed>=count)break;
     }
   }
 }while(counter(0)<27000000000ULL);
 spent+=counter(0);
 if(completed<count&&ticks<count*40&&clock_ns()-opened<lifetime)wake();
}
API("canister_query progress") void progress(){
 // The IC makes the certificate available only during a certified query.
 // Its certified_data leaf authenticates the 784-byte record, not telemetry.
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
